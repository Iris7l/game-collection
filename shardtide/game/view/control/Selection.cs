// 选择与编组。名单里只有编号，不留引用；实体消失后下一帧自动剔除。
using System;
using System.Collections.Generic;
using System.Linq;
using Godot;
namespace Rts.View.Control;

public readonly record struct SubGroup(int Type, int Count);

public sealed class Selection {
    readonly IControlWorld w; List<int> ids = new(); readonly HashSet<int> set = new(); readonly List<SubGroup> subs = new(); int active = -1;
    public readonly List<int>[] Groups = new List<int>[10];
    public event Action Changed; public event Action<int> GroupChanged;
    public Selection(IControlWorld world) { w = world; for (int i = 0; i < 10; i++) Groups[i] = new(); }

    public IReadOnlyList<int> Ids => ids; public int Count => ids.Count; public bool Has(int id) => set.Contains(id);
    public IReadOnlyList<SubGroup> Subs => subs; public int ActiveType => active;
    public bool Own { get; private set; } = true;                       // 选中的是不是自己的；别人的只能看不能指挥
    public bool AnyUnits { get; private set; } public bool AnyWorkers { get; private set; } public bool AnyArmy { get; private set; }

    public void Set(IEnumerable<int> src) { var next = Clean(src, false); if (next.Count == ids.Count && next.TrueForAll(set.Contains)) return; ids = next; Rebuild(); }
    public void Add(IEnumerable<int> src) { if (!Own) ids.Clear(); var all = Clean(ids.Concat(src), true); if (all.Count == ids.Count && Own) return; ids = all; Rebuild(); }
    public void Remove(IEnumerable<int> src) { var r = new HashSet<int>(src); if (ids.RemoveAll(r.Contains) > 0) Rebuild(); }
    public void Toggle(int id) { if (set.Contains(id)) Remove(new[] { id }); else Add(new[] { id }); }
    public void Clear() { if (ids.Count > 0) { ids.Clear(); Rebuild(); } }
    /// 去重、去死者；混有敌我时只留自己的，敌方与中立只能单选一个。
    List<int> Clean(IEnumerable<int> src, bool ownOnly) {
        var o = new List<int>(); int foreign = 0; var seen = new HashSet<int>();
        foreach (int id in src) if (seen.Add(id) && w.TryGet(id, out var e)) { if (e.Rel == Relation.Own) o.Add(id); else if (foreign == 0) foreign = id; }
        if (o.Count == 0 && foreign != 0 && !ownOnly) o.Add(foreign); return o;
    }
    void Rebuild() {
        set.Clear(); subs.Clear(); AnyUnits = AnyWorkers = AnyArmy = false; Own = true;
        var key = new Dictionary<int, (int type, int pri)>(ids.Count); var cnt = new Dictionary<int, int>();
        foreach (int id in ids) {
            set.Add(id); if (!w.TryGet(id, out var e)) continue; key[id] = (e.Type, w.TypeOf(e.Type).Priority); cnt[e.Type] = cnt.GetValueOrDefault(e.Type) + 1;
            if (e.Rel != Relation.Own) Own = false; if (e.Is(EntFlags.Unit)) { AnyUnits = true; if (e.Is(EntFlags.Worker)) AnyWorkers = true; else AnyArmy = true; }
        }
        ids.Sort((a, b) => { var x = key.GetValueOrDefault(a); var y = key.GetValueOrDefault(b); int c = y.pri.CompareTo(x.pri); if (c == 0) c = x.type.CompareTo(y.type); return c != 0 ? c : a.CompareTo(b); });
        foreach (int id in ids) { int t = key.GetValueOrDefault(id).type; if (subs.Count == 0 || subs[^1].Type != t) subs.Add(new(t, cnt.GetValueOrDefault(t))); }
        if (!subs.Exists(s => s.Type == active)) active = subs.Count > 0 ? subs[0].Type : -1;
        Changed?.Invoke();
    }
    public void Cycle(int dir) { if (subs.Count < 2) return; int i = subs.FindIndex(s => s.Type == active); active = subs[((i + dir) % subs.Count + subs.Count) % subs.Count].Type; Changed?.Invoke(); }
    public void SetActive(int type) { if (active != type && subs.Exists(s => s.Type == type)) { active = type; Changed?.Invoke(); } }
    public void ActiveIds(List<int> into) { into.Clear(); foreach (int id in ids) if (w.TryGet(id, out var e) && e.Type == active) into.Add(id); }
    /// 选择面板里的头像被点击：单击只留它，Shift 去掉它，⌘/Ctrl 只留同类，两键同按去掉同类。
    public void ClickIcon(int id, Mods m) {
        if (!w.TryGet(id, out var e)) return; bool sh = (m & Mods.Shift) != 0, same = (m & Mods.Primary) != 0;
        var g = same ? ids.Where(i => w.TryGet(i, out var x) && x.Type == e.Type).ToArray() : new[] { id }; if (sh) Remove(g); else Set(g);
    }
    public void Purge() { if (ids.RemoveAll(i => !w.TryGet(i, out _)) > 0) Rebuild(); }

    // 编组
    void Tidy(int g) => Groups[g].RemoveAll(i => !w.TryGet(i, out _));
    public void Store(int g) { if (ids.Count == 0 || !Own) return; Groups[g].Clear(); Groups[g].AddRange(ids); GroupChanged?.Invoke(g); }
    public void Append(int g) { if (!Own) return; Tidy(g); foreach (int i in ids) if (!Groups[g].Contains(i)) Groups[g].Add(i); GroupChanged?.Invoke(g); }
    public void Steal(int g) { if (ids.Count == 0 || !Own) return; for (int k = 0; k < 10; k++) if (k != g && Groups[k].RemoveAll(set.Contains) > 0) GroupChanged?.Invoke(k); Store(g); }
    public bool Recall(int g) { Tidy(g); if (Groups[g].Count == 0) return false; Set(Groups[g]); return true; }

    /// 一群人的“所在地”：取人最密的一处，而不是平均值，免得散兵把镜头拉到空地上。
    public Vector2 Centre(IReadOnlyList<int> who) {
        Vector2 best = default; int bn = -1; float bd = 0; int step = Math.Max(1, who.Count / 48);
        for (int a = 0; a < who.Count; a += step) {
            if (!w.TryGet(who[a], out var e)) continue; int n = 0; float d = 0; foreach (int b in who) if (w.TryGet(b, out var f)) { float q = f.Ground.DistanceSquaredTo(e.Ground); if (q < 144) { n++; d += q; } }
            if (n > bn || n == bn && d < bd) { bn = n; bd = d; best = e.Ground; }
        }
        if (bn <= 0) return best; Vector2 sum = default; int k = 0; foreach (int b in who) if (w.TryGet(b, out var f) && f.Ground.DistanceSquaredTo(best) < 144) { sum += f.Ground; k++; } return sum / k;
    }
}
