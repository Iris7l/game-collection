// 用到才出现的一句提示：每条一辈子只出一次，几秒后自己淡去，不挡画面，也不接收点击。
using System; using System.Collections.Generic; using Godot;
namespace Rts.Game;
public sealed class Hints {
    public static bool On = true; const string P = "user://hints.cfg"; static HashSet<string> seen; static readonly Dictionary<string, string> T = new() {
        ["mixed"] = "点一下选中栏上方的图标，就能只留下这一种部队", ["idle"] = "有工人没事做，按 ` 键可以找到他们", ["chain"] = "工人会先建完手里的，再去建新的", ["sheet"] = "按 H 键可以查看所有操作" };
    static void Load() { if (seen != null) return; seen = new(); var c = new ConfigFile(); if (c.Load(P) != Error.Ok) return; On = (bool)c.GetValue("h", "on", true); foreach (var k in ((string)c.GetValue("h", "seen", "")).Split(',', StringSplitOptions.RemoveEmptyEntries)) seen.Add(k); }
    public static void Save() { Load(); var c = new ConfigFile(); c.SetValue("h", "on", On); c.SetValue("h", "seen", string.Join(',', seen)); c.Save(P); }
    public static bool Enabled { get { Load(); return On; } set { Load(); On = value; Save(); } }
    string cur; double at = -99, last = -99; public string Text(double now, out float a) { double t = now - at; a = cur == null ? 0 : (float)Math.Clamp(Math.Min(t * 4, (7 - t) * 2), 0, 1); return a > 0 ? cur : null; }
    /// 两条提示之间至少隔二十秒；正有对白时先不出，等下一次机会。
    public void Offer(string k, double now, bool busy) { Load(); if (!On || busy || seen.Contains(k) || now - last < 20) return; seen.Add(k); Save(); cur = T[k]; at = last = now; }
}
