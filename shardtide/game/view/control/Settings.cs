using Godot;
namespace Rts.View.Control;

/// 全部手感参数。默认值取自 23 号规格；存档由宿主负责，也可以直接用 Save/Load。
public sealed class ControlSettings {
    // 镜头
    public float ScrollSpeed = 1f;            // 0.25–2.0，步长 0.05
    public float ScreensPerSecond = 1.2f, AccelTime = 0.12f, StopTime = 0.06f, EdgeBand = 8f;
    public bool EdgeScroll = true, ConfineMouse = true, InvertMiddleDrag;
    public float MinHeight = 18f, MaxHeight = 60f, StartHeight = 34f, PitchDeg = 55f, FovDeg = 28f;
    public int ZoomSteps = 8; public float ZoomTime = 0.12f, RotateTime = 0.18f;
    public float TrackpadPan = 1f, TrackpadZoom = 1f; public bool TrackpadPans = true;   // 关掉后双指上下滑改为缩放（妙控鼠标用户可选）
    // 选择
    public float DragPixels = 6f, DoubleTime = 0.3f, PickSlop = 9f;
    public bool ClearOnEmptyClick, BoxPrefersArmy = true; public int Version = 2;   // 后者：框里有军队时不选工人；按住 Alt 框选则临时反过来
    // 下令
    public float FormationPixels = 24f, FormationHold = 0.10f, AbilityBuffer = 0.25f;
    public bool QuickCast, JumpToIdleWorker = true;
    public float[] Speeds = { 0.5f, 0.75f, 1f, 1.5f, 2f };
    // 画面
    public bool AlwaysShowRoutes, ColorBlind; public float CursorScale = 1f;
    // 语音
    public float VoiceGap = 1.5f; public int VoiceRepeatLimit = 3;

    const string Sec = "control";
    public void Save(string path = "user://control.cfg") {
        var c = new ConfigFile();
        foreach (var f in typeof(ControlSettings).GetFields(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Instance))
            if (!f.FieldType.IsArray) c.SetValue(Sec, f.Name, f.GetValue(this) switch { float v => v, int v => v, bool v => v, _ => default(Variant) });
        c.Save(path);
    }
    public void Load(string path = "user://control.cfg") {
        var c = new ConfigFile(); if (c.Load(path) != Error.Ok) return;
        foreach (var f in typeof(ControlSettings).GetFields(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Instance)) {
            if (!c.HasSectionKey(Sec, f.Name) || f.FieldType.IsArray || f.Name == "Version" || f.Name == nameof(BoxPrefersArmy) && !c.HasSectionKey(Sec, "Version")) continue; var v = c.GetValue(Sec, f.Name);
            if (f.FieldType == typeof(float)) f.SetValue(this, (float)v.AsDouble()); else if (f.FieldType == typeof(int)) f.SetValue(this, v.AsInt32()); else f.SetValue(this, v.AsBool());
        }
    }
}
