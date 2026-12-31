// 决策日志：只存数字，战后复盘时才配成句子，文字模板在 data/log_zh.json 里。
using System;
using System.Collections.Generic;
using System.Numerics;
using Rts.Core;
namespace Rts.AI;

public enum LogKind : byte { Opening, Posture, Scouted, Counter, Expand, Tech, Assault, WaitTide, Pincer, Harass, Kiln, Ambush, Retreat, Evacuate, Defend, Recall, Victory, Learn, Resign, Lapse }
public struct LogEntry { public int Tick; public LogKind Kind; public Vector2 Pos; public int A, B; public float X, Y; }

public sealed class DecisionLog {
    public const int Cap = 512; readonly LogEntry[] e = new LogEntry[Cap]; public int Total; public int Count => Math.Min(Total, Cap);
    public LogEntry this[int i] => e[(Math.Max(0, Total - Cap) + i) % Cap];
    public void Add(int tick, LogKind k, Vector2 p = default, int a = 0, int b = 0, float x = 0, float y = 0) { e[Total % Cap] = new LogEntry { Tick = tick, Kind = k, Pos = p, A = a, B = b, X = x, Y = y }; Total++; }
    public void Io(Ser s) { s.S(ref Total); s.A(e); }
    /// 配成一句中文，供战后时间轴显示。
    public static string Text(in LogEntry l, GameDb db, AiConfig cfg) {
        if (!cfg.LogText.TryGetValue(l.Kind.ToString(), out var t) || t.Length == 0) return "";
        string s = t.Length == 1 ? t[0] : l.Kind is LogKind.Posture or LogKind.Assault or LogKind.Retreat or LogKind.Kiln or LogKind.Tech or LogKind.Expand ? t[Math.Clamp(l.B, 0, t.Length - 1)] : t[(l.Tick / 20) % t.Length];
        string Unit(int k) => (uint)k < (uint)db.U ? db.Units[k].Name : (uint)(k - db.U) < (uint)db.B ? db.Buildings[k - db.U].Name : "未知部队";
        return s.Replace("{unit}", Unit(l.A)).Replace("{unit2}", Unit(l.B)).Replace("{building}", (uint)l.A < (uint)db.B ? db.Buildings[l.A].Name : "建筑").Replace("{tech}", (uint)l.A < (uint)db.Techs.Length ? db.Techs[l.A].Name : "")
            .Replace("{opening}", (uint)l.A < (uint)cfg.Openings.Length ? cfg.Openings[l.A].Name : "").Replace("{n}", l.A.ToString()).Replace("{sec}", ((int)l.X).ToString()).Replace("{odds}", Odds(l.X));
    }
    static string Odds(float r) => r >= 2 ? "胜算很大" : r >= 1.35f ? "略占上风" : r >= .9f ? "势均力敌" : r >= .6f ? "处于下风" : "几乎没有胜算";
}
