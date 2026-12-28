// 可改键的按键表。全部用物理键位，所以换输入法、换键盘布局都不受影响。
// 苹果电脑的冲突：⌃1–9 会切换桌面，⌃方向键打开调度中心，⌃点击被系统当成右键，F1–F12 默认是亮度音量键。
// 因此主修饰键在苹果电脑上是 ⌘，默认方案不含任何功能键。
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Godot;
namespace Rts.View.Control;

[Flags] public enum Mods : byte { None = 0, Primary = 1, Shift = 2, Alt = 4, Control = 8 }   // Control 仅苹果电脑有意义（Primary 已是 ⌘）

public readonly record struct Chord(Key Key, Mods Mods = Mods.None) {
    public bool Empty => Key == Key.None;
    public string Save() => Empty ? "" : $"{(int)Mods}:{(long)Key}";
    public static Chord Load(string s) { var p = s.Split(':'); return p.Length == 2 && int.TryParse(p[0], out int m) && long.TryParse(p[1], out long k) ? new Chord((Key)k, (Mods)m) : default; }
}

public enum GameAction {
    Slot0, Slot1, Slot2, Slot3, Slot4, Slot5, Slot6, Slot7, Slot8, Slot9, Slot10, Slot11,     // 指令格，三行四列
    Group1, Group2, Group3, Group4, Group5, Group6, Group7, Group8, Group9, Group0,            // 只绑主键，修饰键含义固定
    NextSubgroup, PrevSubgroup, IdleWorker, AllIdleWorkers, SelectArmy, SelectArmyOnScreen, SelectMain, SelectProduction,
    JumpToAlert, TogglePause, Slower, Faster,
    PanUp, PanDown, PanLeft, PanRight, RotateLeft, RotateRight, ResetView, ZoomIn, ZoomOut,
    Mark1, Mark2, Mark3, Mark4, SetMark1, SetMark2, SetMark3, SetMark4, Cancel, AllWorkers, Sheet, Count
}

public enum RebindVerdict { Ok, Conflict, SystemReserved, Warning }

public sealed class Keymap {
    public readonly bool Mac;
    readonly Chord[,] map = new Chord[(int)GameAction.Count, 2];
    readonly Dictionary<Chord, GameAction> find = new();
    public event Action Changed;
    public Keymap(bool? mac = null) { Mac = mac ?? OS.GetName() == "macOS"; Reset(); }

    public static bool IsSlot(GameAction a) => a <= GameAction.Slot11;
    public static bool IsGroup(GameAction a) => a >= GameAction.Group1 && a <= GameAction.Group0;
    public static bool IsHold(GameAction a) => a >= GameAction.PanUp && a <= GameAction.RotateRight;

    public void Reset() {
        Array.Clear(map); void B(GameAction a, Key k, Mods m = 0, Key k2 = Key.None, Mods m2 = 0) { map[(int)a, 0] = new(k, m); map[(int)a, 1] = new(k2, m2); }
        Key[] grid = { Key.Q, Key.W, Key.E, Key.R, Key.A, Key.S, Key.D, Key.F, Key.Z, Key.X, Key.C, Key.V };
        for (int i = 0; i < 12; i++) B((GameAction)i, grid[i]);
        for (int i = 0; i < 10; i++) B(GameAction.Group1 + i, i == 9 ? Key.Key0 : Key.Key1 + i);
        B(GameAction.NextSubgroup, Key.Tab); B(GameAction.PrevSubgroup, Key.Tab, Mods.Shift);
        B(GameAction.IdleWorker, Key.Quoteleft); B(GameAction.AllIdleWorkers, Key.Quoteleft, Mods.Shift);
        B(GameAction.SelectArmy, Key.A, Mods.Primary); B(GameAction.SelectArmyOnScreen, Key.A, Mods.Primary | Mods.Shift);
        B(GameAction.SelectMain, Key.B); B(GameAction.SelectProduction, Key.G);
        B(GameAction.JumpToAlert, Key.T); B(GameAction.TogglePause, Key.Space, 0, Key.P); B(GameAction.Slower, Key.Minus); B(GameAction.Faster, Key.Equal);
        B(GameAction.PanUp, Key.Up); B(GameAction.PanDown, Key.Down); B(GameAction.PanLeft, Key.Left); B(GameAction.PanRight, Key.Right);
        B(GameAction.RotateLeft, Key.Bracketleft); B(GameAction.RotateRight, Key.Bracketright); B(GameAction.ResetView, Key.Backslash);
        B(GameAction.ZoomIn, Key.Pageup); B(GameAction.ZoomOut, Key.Pagedown);
        Key[] mk = { Key.Z, Key.X, Key.C, Key.V };
        for (int i = 0; i < 4; i++) { B(GameAction.Mark1 + i, mk[i], Mods.Alt); B(GameAction.SetMark1 + i, mk[i], Mods.Alt | Mods.Shift); }
        B(GameAction.Cancel, Key.Escape); B(GameAction.AllWorkers, Key.N); B(GameAction.SelectArmy, Key.M); B(GameAction.Sheet, Key.H); map[(int)GameAction.SelectArmy, 1] = new(Key.A, Mods.Primary); Index();
    }
    void Index() {
        find.Clear(); for (int a = 0; a < (int)GameAction.Count; a++) for (int s = 0; s < 2; s++) if (!map[a, s].Empty) find.TryAdd(map[a, s], (GameAction)a);
        Changed?.Invoke();
    }
    public Chord Get(GameAction a, int which = 0) => map[(int)a, which];

    public Mods ModsOf(InputEventWithModifiers e) {
        Mods m = 0; if (Mac ? e.MetaPressed : e.CtrlPressed) m |= Mods.Primary; if (e.ShiftPressed) m |= Mods.Shift; if (e.AltPressed) m |= Mods.Alt; if (Mac && e.CtrlPressed) m |= Mods.Control; return m;
    }
    public static Key KeyOf(InputEventKey k) => k.PhysicalKeycode != Key.None ? k.PhysicalKeycode : k.Keycode;

    /// 精确匹配优先；指令格忽略 Shift（按着 Shift 排队时照样能按 A）；编组与持续按住的键忽略全部修饰键。
    public bool TryMatch(Key key, Mods mods, out GameAction a) {
        if (find.TryGetValue(new(key, mods), out a)) return true;
        if ((mods & Mods.Shift) != 0 && find.TryGetValue(new(key, mods & ~Mods.Shift), out a) && IsSlot(a)) return true;
        if (find.TryGetValue(new(key), out a) && (IsGroup(a) || IsHold(a) && (mods & (Mods.Primary | Mods.Control)) == 0)) return true;
        a = default; return false;
    }

    /// 改键前先问一句。Conflict 时 other 是占用者，界面可提示“是否对调”。
    public RebindVerdict Check(GameAction a, Chord c, out GameAction other, out string note) {
        other = a; note = null;
        if (Reserved(c) is string r) { note = r; return RebindVerdict.SystemReserved; }
        if (IsGroup(a) && c.Mods != 0) { note = "编组键只要设定主键就行"; return RebindVerdict.SystemReserved; }
        // 编组键会吃掉同一主键的全部修饰组合，所以要反过来再查一次
        if (find.TryGetValue(c, out other) && other != a || find.TryGetValue(new(c.Key), out other) && other != a && IsGroup(other)) { note = $"这个键已经用于“{Name(other)}”"; return RebindVerdict.Conflict; }
        if (IsGroup(a)) for (int i = 0; i < (int)GameAction.Count; i++) for (int s = 0; s < 2; s++) if (i != (int)a && map[i, s].Key == c.Key) { other = (GameAction)i; note = $"这个键已经用于“{Name(other)}”"; return RebindVerdict.Conflict; }
        other = a;
        if (Mac && c.Key >= Key.F1 && c.Key <= Key.F12) { note = "苹果键盘上要同时按住 fn 键，功能键才有效"; return RebindVerdict.Warning; }
        if (Mac && c.Key == Key.Capslock) { note = "大写锁定键常用来切换输入法，可能没反应"; return RebindVerdict.Warning; }
        return RebindVerdict.Ok;
    }
    public RebindVerdict Rebind(GameAction a, Chord c, int which = 0, bool swap = false) {
        var v = Check(a, c, out var other, out _);
        if (v == RebindVerdict.SystemReserved || v == RebindVerdict.Conflict && !swap) return v;
        var old = map[(int)a, which];
        if (v == RebindVerdict.Conflict) for (int s = 0; s < 2; s++) if (map[(int)other, s] == c) map[(int)other, s] = IsGroup(other) && old.Mods != 0 ? default : old;
        map[(int)a, which] = c; Index(); return v;
    }
    string Reserved(Chord c) {
        if (c.Key is Key.Shift or Key.Ctrl or Key.Alt or Key.Meta) return "请再加一个主键";
        if (c.Key == Key.Escape && c.Mods == 0) return "Esc 只能用来取消和打开菜单";
        if (!Mac) return c == new Chord(Key.F4, Mods.Alt) || c == new Chord(Key.Tab, Mods.Alt) ? "这是系统快捷键，不能使用" : null;
        const string sys = "这是 macOS 的系统快捷键，不能使用";
        bool cmd = (c.Mods & Mods.Primary) != 0, ctrl = (c.Mods & Mods.Control) != 0, sh = (c.Mods & Mods.Shift) != 0, alt = (c.Mods & Mods.Alt) != 0;
        if (cmd && c.Key is Key.Q or Key.W or Key.H or Key.M or Key.Tab or Key.Quoteleft or Key.Space or Key.Comma && cmd) return sys;
        if (cmd && sh && c.Key is >= Key.Key3 and <= Key.Key6) return sys;
        if (cmd && alt && c.Key is Key.Escape or Key.D && cmd && alt) return sys;
        if (ctrl && (c.Key is Key.Up or Key.Down or Key.Left or Key.Right or Key.Space or Key.F or Key.Q || c.Key >= Key.Key0 && c.Key <= Key.Key9)) return sys;
        return null;
    }

    public string Text(GameAction a) { var s = Show(map[(int)a, 0]); return s == "" ? Show(map[(int)a, 1]) : s; }
    public string Show(Chord c) {
        if (c.Empty) return ""; var b = new StringBuilder();
        if (Mac) { if ((c.Mods & Mods.Control) != 0) b.Append('⌃'); if ((c.Mods & Mods.Alt) != 0) b.Append('⌥'); if ((c.Mods & Mods.Shift) != 0) b.Append('⇧'); if ((c.Mods & Mods.Primary) != 0) b.Append('⌘'); }
        else { if ((c.Mods & Mods.Primary) != 0) b.Append("Ctrl+"); if ((c.Mods & Mods.Alt) != 0) b.Append("Alt+"); if ((c.Mods & Mods.Shift) != 0) b.Append("Shift+"); }
        return b.Append(KeyName(c.Key)).ToString();
    }
    static string KeyName(Key k) => k switch {
        Key.Quoteleft => "`", Key.Space => "空格", Key.Tab => "Tab", Key.Escape => "Esc", Key.Up => "↑", Key.Down => "↓", Key.Left => "←", Key.Right => "→", Key.Minus => "-", Key.Equal => "=",
        Key.Bracketleft => "[", Key.Bracketright => "]", Key.Backslash => "\\", Key.Comma => ",", Key.Period => ".", Key.Slash => "/", Key.Semicolon => ";", Key.Apostrophe => "'", Key.Backspace => "退格", Key.Enter => "回车",
        >= Key.Key0 and <= Key.Key9 => ((char)k).ToString(), _ => OS.GetKeycodeString(k)
    };
    static readonly string[] names = {
        "指令格 1", "指令格 2", "指令格 3", "指令格 4", "指令格 5", "指令格 6", "指令格 7", "指令格 8", "指令格 9", "指令格 10", "指令格 11", "指令格 12",
        "编组 1", "编组 2", "编组 3", "编组 4", "编组 5", "编组 6", "编组 7", "编组 8", "编组 9", "编组 0",
        "下一种部队", "上一种部队", "空闲工人", "全部空闲工人", "全部军队", "画面内的军队", "主窑", "全部兵营", "前往最近的警报", "暂停", "放慢", "加快",
        "镜头向上", "镜头向下", "镜头向左", "镜头向右", "镜头左转", "镜头右转", "镜头复位", "拉近", "拉远",
        "前往视角 1", "前往视角 2", "前往视角 3", "前往视角 4", "记下视角 1", "记下视角 2", "记下视角 3", "记下视角 4", "取消", "全部工人", "操作一览" };
    public static string Name(GameAction a) => names[(int)a];

    public void Save(string path = "user://keys.cfg") { var c = new ConfigFile(); for (int a = 0; a < (int)GameAction.Count; a++) c.SetValue("keys", ((GameAction)a).ToString(), map[a, 0].Save() + "," + map[a, 1].Save()); c.Save(path); }
    public bool Load(string path = "user://keys.cfg") {
        var c = new ConfigFile(); if (c.Load(path) != Error.Ok) return false;
        for (int a = 0; a < (int)GameAction.Count; a++) if (c.HasSectionKey("keys", ((GameAction)a).ToString())) { var p = c.GetValue("keys", ((GameAction)a).ToString()).AsString().Split(','); if (p.Length == 2) { map[a, 0] = Chord.Load(p[0]); map[a, 1] = Chord.Load(p[1]); } }
        Index(); return true;
    }
}
