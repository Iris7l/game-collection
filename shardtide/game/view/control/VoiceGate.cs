// 应答的节奏。点击音每次都响；语音至少隔 1.5 秒；连点同一处时先换短句，第四次起只留点击音。
using System;
using Godot;
namespace Rts.View.Control;

public enum VoiceCue { Select, SelectBuilding, Move, Attack, Work, Ability, Retreat, Refuse }
public enum ClickSound { Select, Order, Attack, Place, Cancel, Error, Group }
public sealed class VoiceGate {
    readonly ControlSettings s; double last = -9; int repeat; VoiceCue lastCue; Vector2 lastAt; int lastUnit; double seenAt = -9;
    public event Action<VoiceCue, int, bool> Speak;      // 由谁说、是不是短句
    public event Action<ClickSound> Click;
    public VoiceGate(ControlSettings s) { this.s = s; }
    public void Tap(ClickSound c) => Click?.Invoke(c);
    public void Say(VoiceCue c, int unit, Vector2 at, double now) {
        bool same = c == lastCue && unit == lastUnit && at.DistanceSquaredTo(lastAt) < 4 && now - seenAt < 2.5; repeat = same ? repeat + 1 : 1; lastCue = c; lastAt = at; lastUnit = unit; seenAt = now;
        if (repeat > s.VoiceRepeatLimit || now - last < s.VoiceGap) return; last = now; Speak?.Invoke(c, unit, repeat > 1);
    }
}
