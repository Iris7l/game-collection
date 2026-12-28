// Parent process: hands out matches one at a time to worker processes, appends each finished record to results.jsonl and survives anything a match does.
//   - one process per worker: a crash, stack overflow or endless loop costs one match, not the batch
//   - work is pulled, not pre-sharded, so a slow match does not leave the other workers idle
//   - every record is flushed before the next match is handed out; a half-written last line is cut off on resume
//   - crash and hang are retried once in a fresh process, then recorded as such: they are results, not noise
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
namespace Rts.Tools;

public sealed class BatchMeta { public string Schema { get; set; } = "rts.batch/1"; public string Name { get; set; } public string Fingerprint { get; set; } public string Factory { get; set; } public int Matches { get; set; } public int Rechecks { get; set; } public Plan Plan { get; set; } }
public sealed class Job { public MatchSpec Spec { get; set; } public bool Recheck { get; set; } public int Attempt { get; set; } = 1; }

public static class Batch {
    public static int Run(string planPath, string outDir, int jobs, int limit = int.MaxValue, bool fresh = false, Action<string> log = null) {
        log ??= Console.Error.WriteLine; planPath = Path.GetFullPath(planPath); var plan = Plan.Load(planPath); var specs = plan.Expand(); string fp = plan.Fingerprint(); Directory.CreateDirectory(outDir);
        string metaPath = Path.Combine(outDir, "meta.json"), resPath = Path.Combine(outDir, "results.jsonl");
        if (File.Exists(metaPath)) {
            var old = J.Read<BatchMeta>(File.ReadAllText(metaPath));
            if (old.Fingerprint != fp) {
                if (!fresh) { log($"refused: {outDir} holds results of another build or plan (fingerprint {old.Fingerprint}, now {fp}). Use a new --out, or --fresh to set the old file aside."); return 3; }
                if (File.Exists(resPath)) File.Move(resPath, Path.Combine(outDir, $"results.{old.Fingerprint}.jsonl"), true);
            }
        }
        var done = LoadDone(resPath, out int cut); if (cut > 0) log($"resume: removed an incomplete last line ({cut} bytes)");
        var queue = new ConcurrentQueue<Job>(); int total = 0, rechecks = 0;
        foreach (var s in specs) { total++; if (!done.Contains((s.Id, false))) queue.Enqueue(new Job { Spec = s }); }
        if (plan.RecheckEvery > 0) foreach (var s in specs) if (s.Id % plan.RecheckEvery == 0) { rechecks++; if (!done.Contains((s.Id, true))) queue.Enqueue(new Job { Spec = s, Recheck = true }); }
        File.WriteAllText(metaPath + ".tmp", System.Text.Json.JsonSerializer.Serialize(new BatchMeta { Name = plan.Name, Fingerprint = fp, Factory = plan.Factory, Matches = total, Rechecks = rechecks, Plan = plan }, J.Pretty)); File.Move(metaPath + ".tmp", metaPath, true);
        int todo = Math.Min(limit, queue.Count); log($"{plan.Name}: {total} matches + {rechecks} determinism rechecks, {done.Count} already done, running {todo} with {jobs} workers");
        if (todo == 0) return 0;
        using var file = new FileStream(resPath, FileMode.Append, FileAccess.Write, FileShare.Read); object gate = new(); int finished = 0, bad = 0, issued = 0; var clock = Stopwatch.StartNew(); double nextLog = 5;
        void Record(MatchRecord r) {
            lock (gate) {
                file.Write(Encoding.UTF8.GetBytes(J.ToLine(r) + "\n")); file.Flush(true); finished++; if (r.Status is "crash" or "hang") { bad++; log($"match {r.Id}: {r.Status} {r.Error}"); }
                double el = clock.Elapsed.TotalSeconds; if (el > nextLog || finished == todo) { nextLog = el + 10; log($"{finished}/{todo}  {finished / el:0.0} matches/s  {el:0}s elapsed  ~{(todo - finished) / Math.Max(.01, finished / el):0}s left  bad {bad}"); }
            }
        }
        using var cancel = new CancellationTokenSource(); ConsoleCancelEventHandler h = (_, e) => { e.Cancel = true; cancel.Cancel(); log("stopping after the current matches; run the same command again to continue"); }; Console.CancelKeyPress += h;
        var threads = new List<Thread>();
        for (int w = 0; w < Math.Max(1, jobs); w++) {
            var t = new Thread(() => {
                WorkerProcess p = null;
                try {
                    while (!cancel.IsCancellationRequested && Interlocked.Increment(ref issued) <= limit && queue.TryDequeue(out var job)) {
                        MatchRecord r = null;
                        for (int attempt = 1; attempt <= 2; attempt++) {
                            p ??= new WorkerProcess(planPath); r = p.Play(job, plan.TimeoutSec); r.Recheck = job.Recheck; r.Attempt = attempt;
                            if (r.Status is "crash" or "hang") { p.Dispose(); p = null; } else break;
                        }
                        Record(r);
                    }
                } finally { p?.Dispose(); }
            }) { IsBackground = false, Name = "batch-" + w }; t.Start(); threads.Add(t);
        }
        foreach (var t in threads) t.Join(); Console.CancelKeyPress -= h; return bad > 0 ? 2 : 0;
    }

    /// Reads finished ids; cuts off a truncated last line in place so appending stays valid.
    public static HashSet<(int, bool)> LoadDone(string path, out int cut) {
        var set = new HashSet<(int, bool)>(); cut = 0; if (!File.Exists(path)) return set; byte[] all = File.ReadAllBytes(path); int start = 0, good = 0;
        for (int i = 0; i < all.Length; i++) if (all[i] == '\n') { try { var r = J.Read<MatchRecord>(Encoding.UTF8.GetString(all, start, i - start)); set.Add((r.Id, r.Recheck)); good = i + 1; } catch (System.Text.Json.JsonException) { if (i == all.Length - 1) break; throw new InvalidDataException($"{path}: corrupt line at byte {start}"); } start = i + 1; }
        cut = all.Length - good; if (cut > 0) using (var f = new FileStream(path, FileMode.Open, FileAccess.Write)) f.SetLength(good); return set;
    }
}

/// One child process speaking one JSON object per line on stdin/stdout.
public sealed class WorkerProcess : IDisposable {
    readonly Process p; readonly StringBuilder err = new();
    public WorkerProcess(string planPath) {
        var si = new ProcessStartInfo { FileName = Environment.ProcessPath, RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true, UseShellExecute = false, StandardOutputEncoding = Encoding.UTF8, StandardInputEncoding = new UTF8Encoding(false) };
        string self = typeof(WorkerProcess).Assembly.Location; if (Path.GetFileNameWithoutExtension(Environment.ProcessPath) != Path.GetFileNameWithoutExtension(self)) { if (Path.GetFileNameWithoutExtension(Environment.ProcessPath) != "dotnet") si.FileName = "dotnet"; si.ArgumentList.Add(self); }
        si.ArgumentList.Add("worker"); si.ArgumentList.Add(planPath); si.Environment["DOTNET_TieredCompilation"] = "1"; p = Process.Start(si);
        p.ErrorDataReceived += (_, e) => { if (e.Data != null) lock (err) { if (err.Length < 4000) err.Append(e.Data).Append(" | "); } }; p.BeginErrorReadLine();
    }
    public MatchRecord Play(Job job, double timeoutSec) {
        try { p.StandardInput.WriteLine(J.ToLine(job)); p.StandardInput.Flush(); } catch (IOException e) { return Fail(job, "crash", e.Message); }
        var read = p.StandardOutput.ReadLineAsync(); if (!read.Wait(TimeSpan.FromSeconds(timeoutSec))) { Kill(); return Fail(job, "hang", $"no result after {timeoutSec:0} s"); }
        if (read.Result == null) { p.WaitForExit(2000); Thread.Sleep(50); lock (err) return Fail(job, "crash", err.Length > 0 ? err.ToString() : "worker exited"); }
        return J.Read<MatchRecord>(read.Result);
    }
    static MatchRecord Fail(Job j, string status, string msg) => new() { Id = j.Spec.Id, Pair = j.Spec.Pair, Swapped = j.Spec.Swapped, Group = j.Spec.Group, Map = j.Spec.Map, Seed = j.Spec.Seed.ToString("x16"), Status = status, Error = msg.Length > 1500 ? msg[..1500] : msg, SampleTicks = j.Spec.SampleTicks, Seats = j.Spec.Seats.Select(s => new SeatRecord { Faction = s.Faction, Ai = s.Ai, Style = s.Style, Build = s.Build, Income = s.Income }).ToArray() };
    void Kill() { try { p.Kill(true); p.WaitForExit(3000); } catch (InvalidOperationException) { } }
    public void Dispose() { try { p.StandardInput.Close(); } catch (IOException) { } if (!p.WaitForExit(1500)) Kill(); p.Dispose(); }

    /// Child side.
    public static int Serve(string planPath) {
        var outp = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)) { AutoFlush = true, NewLine = "\n" }; Console.SetOut(Console.Error);   // stray prints from game code must not break the protocol
        var f = Plan.Load(planPath).CreateFactory(); string line;
        while ((line = Console.In.ReadLine()) != null) {
            var job = J.Read<Job>(line); MatchRecord r;
            try { r = MatchRunner.Run(f, job.Spec); } catch (Exception e) { r = Fail(job, "crash", e.ToString().Replace('\n', ' ')); }
            outp.WriteLine(J.ToLine(r));
        }
        return 0;
    }
}
