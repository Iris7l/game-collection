// Eight kinds of ground, each drawn as one player's share. x grows right, y grows down, origin is the sunken kiln.
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.MapGen;

public static class Layouts {
    public static readonly string[] Names = { "双脊", "环礁", "三角洲", "长堤", "群岛", "回澜", "峡湾", "旧港" };
    public static readonly string[] Texts = {
        "两道山脊从南北两侧环抱滩涂。脊上道路终年可行，却要多走一段；退潮后中央滩涂最近，也最难防守。",
        "陆地围成一圈，中间是潟湖。涨潮时只能沿环形高地行军，退潮后湖底露出，可以横穿到任何一家的坡前。",
        "一条主河在滩上分成数股。沙洲之间彼此相望，却被河槽隔开，水位越低，能够涉渡的地方越多。",
        "两岸之间只有两道窄堤相连，其余尽是开阔沙滩。高潮时争夺堤口，退潮后战线会在整片滩上铺开。",
        "几座岛屿由石桥串联，桥下是深水。退潮时沙脊浮出水面，每座岛都会多出一条意想不到的来路。",
        "正面是环绕沉窑的山口，终年可以通行。两翼的潮沟只在低潮时见底，沿沟而上，可以直抵分矿背后。",
        "长岭与海湾交错，陆路迂回曲折。退潮后湾底可以徒步横穿，路程缩短近一半，守军也因此无险可凭。",
        "旧日的码头早已废弃，石堤与船坞仍旧横平竖直。船坞排干之后，两侧栈堤之间的空地便成了战场。",
    };
    public static bool Supports(Template t, int players) => players == 2 || (players == 3 && (t == Template.Atoll || t == Template.Archipelago || t == Template.Delta)) || (players == 4 && (t == Template.Atoll || t == Template.Archipelago || t == Template.OldHarbor || t == Template.Causeway));

    public static void Setup(Sketch s, Template t) {
        s.Sym = s.N == 3 ? Sym.Turn3 : s.N == 4 ? Sym.Mirror4 : t is Template.Causeway or Template.OldHarbor ? Sym.MirrorX : Sym.Turn2;
        (s.HX, s.HY) = s.N == 4 ? (88, 72) : s.N == 3 ? (84, 72) : t switch { Template.Causeway => (84, 60), Template.Fjord => (84, 64), Template.OldHarbor => (82, 60), Template.Archipelago => (82, 62), _ => (80, 64) };
        if (s.N == 3) s.Offset = new Vector2(0, -3);
        s.Square = t == Template.OldHarbor; s.Warp = s.Square ? .12f : 1f;
        s.Ambient = t switch { Template.Archipelago => -1.5f, Template.Delta => .85f, _ => 1.0f }; s.AmbientVar = t == Template.Archipelago ? .4f : .5f;
    }
    public static void Draw(Sketch s, Template t) {
        if (s.N == 3) { Three(s, t); return; } if (s.N == 4) { Four(s, t); return; }
        switch (t) {
            case Template.TwinRidge: TwinRidge(s); break; case Template.Atoll: Atoll(s); break; case Template.Delta: Delta(s); break; case Template.Causeway: Causeway(s); break;
            case Template.Archipelago: Archipelago(s); break; case Template.Backwash: Backwash(s); break; case Template.Fjord: Fjord(s); break; default: OldHarbor(s); break;
        }
    }

    static void TwinRidge(Sketch s) {
        s.Main(-57, -38, 19, 17, 215); s.Natural(-58, 0, 15, 14, 180); s.MainRamp(-55, -25, -55, -13);
        s.Ramp(-46, 4, -33, 6, 5, 4.7f);
        s.Road(5, -56, 8, -51, 30, -31, 44, 0, 45, 27, 38, 39, 22, 50, 3, 57, 0);
        s.Ramp(-6, 44, -8, 29, 4, 4.4f); s.Ramp(34, 28, 24, 20, 4, 4.4f);
        s.Third(-30, 26, 11, 9.5f, 150); s.Ramp(-32, 42, -31, 31, 4, 4.4f, 2.6f);
        s.Shore(-12, -27, 75); s.Light(16, 17); s.Wreck(-20, -6, 20); s.Kiln();
        s.Deep(-1.5f, 3.2f, -6, 4, -14, 13, -13, 22); s.Deep(-1.2f, 2.5f, -30, -16, -24, -12);
        s.Rock(1.3f, -27, -3, -24, 5, -25, 10); s.Mud(-6, -14, 6, 4);
    }
    static void Atoll(Sketch s) {
        s.Main(-59, -30, 18, 17, 205); s.Natural(-52, 12, 14, 14, 165); s.MainRamp(-56, -17, -54, -5);
        s.Ramp(-42, 14, -29, 11, 5, 4.7f);
        s.Road(5.5f, -48, 20, -38, 36, -18, 46, 6, 46, 30, 38, 38, 22, 36, 4, 42, -10, 52, -12);
        s.Ramp(-14, 44, -12, 31, 4.5f, 4.4f); s.Hill(4.4f, 8, 47, 9, 8); s.Light(11, 50, false);
        s.Third(-24, -44, 13, 10, 270); s.Ramp(-32, -34, -29, -40, 4, 4.4f, 2.6f);
        s.DeepArea(-1.7f, -18, -8, 9, 8); s.DeepArea(-1.4f, 8, 21, 8, 5); s.Bar(.7f, 5, -30, 11, -18, 9, -6, 6); s.Bar(-.3f, 4, -8, -22, -4, -8);
        s.Shore(-26, -14, 20); s.Wreck(-2, 29, 0); s.Glaze(-16, 30); s.Kiln(9, 15); s.Rock(1.2f, -20, 20, -14, 22);
    }
    static void Delta(Sketch s) {
        s.Main(-58, -40, 18, 17, 215); s.Natural(-27, -47, 14, 11, 275); s.MainRamp(-43, -42, -32, -44);
        s.Ramp(-18, -40, -9, -27, 4.5f, 4.7f);
        s.Road(4.5f, -20, -47, -4, -46); s.Bridge(4, -4, -46, 17, -44); s.Road(5, 17, -44, 34, -36, 41, -20, 40, 6, 33, 28, 28, 45);
        s.Third(-58, -4, 13, 11, 180); s.Ramp(-41, -2, -50, -3, 4, 4.4f, 2.6f);
        s.Ramp(-39, 14, -28, 14, 4, 4.4f); s.Hill(4.4f, -27, 36, 8, 6);
        s.Deep(-2, 4, 6, -62, 8, -46, 6, -28, 2, -14, 0, 0); s.Deep(-1.3f, 2.6f, -2, 4, -12, 8, -20, 20, -15, 34); s.Deep(-1.1f, 2.4f, 4, -20, -8, -12, -20, -10, -31, -4); s.Deep(-1.4f, 3, -13, 34, -12, 46, -22, 62);
        s.Bar(-.35f, 3.5f, -14, -16, -12, -6); s.Shore(-22, 2, 200, 3); s.Shore(-3, 26, 290, 3); s.Wreck(-20, -20, 0); s.Light(-6, 40); s.Kiln(9, 15); s.Mud(-27, 24, 5, 4);
        s.Low(2.5f, -56, 30, 12, 13); s.Glaze(-56, 32);
    }
    static void Causeway(Sketch s) {
        s.Main(-63, -35, 17, 16, 200); s.Natural(-62, 3, 14, 14, 180); s.MainRamp(-61, -23, -61, -11);
        s.Ramp(-51, 5, -38, 6, 6, 4.7f);
        s.Road(4.5f, -54, -4, -44, -17, -34, -28, -20, -33); s.Bridge(3.6f, -20, -33, 0, -35); s.Road(4.5f, -56, 12, -46, 25, -34, 34, -20, 38); s.Bridge(3.6f, -20, 38, 0, 38);
        s.Hill(4.4f, 0, -36, 9, 7); s.Hill(4.4f, 0, 39, 9, 7); s.Ramp(0, -32, 0, -20, 4, 4.4f); s.Ramp(0, 35, 0, 24, 4, 4.4f); s.Light(0, -39, false); s.Light(0, 42, false);
        s.Third(-60, 41, 14, 10, 160); s.Ramp(-46, 28, -54, 34, 4, 4.4f, 2.6f); s.Third(-26, -48, 11, 6.5f, 270, 2.5f, "outer", 3, 1); s.Ramp(-26, -32, -26, -42, 4, 4.4f, 2.5f);
        s.Shore(-23, -12, 90); s.Wreck(-16, 21, 0); s.Deep(-1.3f, 3, -14, -20, -10, -11); s.Deep(-1.5f, 3.4f, -30, 24, -24, 15, -29, 9); s.Mud(-14, 9, 6, 5); s.Rock(1.3f, -35, -8, -30, -2); s.Kiln();
    }
    static void Archipelago(Sketch s) {
        s.BarArea(.8f, -59, -18, 27, 42); s.Main(-60, -37, 17, 16, 215); s.Natural(-59, 1, 14, 13, 180); s.MainRamp(-58, -25, -58, -13);
        s.Ramp(-48, 5, -36, 8, 5, 4.7f);
        s.Hill(4.4f, -29, -20, 9, 8); s.Hill(4.4f, 0, -36, 10, 8); s.Road(4.5f, -52, -4, -38, -15, -29, -20); s.Bridge(3.6f, -24, -23, -7, -33); s.Bridge(3.6f, 7, -33, 23, -26); s.Hill(4.4f, 30, -23, 9, 8); s.Road(4.5f, 32, -22, 45, -14, 55, -4);
        s.BarArea(.8f, -29, -20, 15, 13); s.BarArea(.8f, 0, -36, 16, 14); s.BarArea(.9f, -38, 40, 19, 14); s.Ramp(-26, -16, -18, -8, 4, 4.4f); s.Ramp(-2, -32, -6, -21, 4, 4.4f);
        s.Third(-44, 42, 12, 10, 130, 2.6f); s.Ramp(-32, 27, -38, 36, 4, 4.4f, 2.6f);
        s.Bar(.6f, 6, -40, 8, -28, 10, -14, 7, -6, 3); s.Bar(.5f, 5, -16, -8, -10, -4, -4, -4); s.Bar(-.3f, 4, -30, 10, -30, 16); s.Bar(.5f, 5, -6, -21, -4, -10);
        s.Bar(.45f, 4.5f, 6, 24, 18, 14); s.Shore(-21, 13, 320); s.Wreck(-12, 16, 0); s.Wreck(-24, -4, 0, 200); s.Light(4, -42, false); s.Third(16, -53, 9, 6, 270, 2.5f, "island", 0, 2); s.Kiln(9, 16);
    }
    static void Backwash(Sketch s) {
        s.Main(-57, -39, 19, 16, 225); s.Natural(-59, -1, 14, 13, 180); s.MainRamp(-55, -27, -56, -14);
        s.Road(5, -50, 0, -34, 1, -21, 0); var r = new float[26]; for (int i = 0; i < 13; i++) { var d = Geo.Dir(Geo.Pi / 2 + i * Geo.Pi / 12); r[2 * i] = d.X * 23; r[2 * i + 1] = d.Y * 21; } s.Road(4.6f, r);
        s.Ramp(-15, -15, -7, -8, 3.6f, 4.4f, .2f); s.Ramp(-16, 15, -8, 8, 3.6f, 4.4f, .2f); s.Ramp(-20, 13, -30, 22, 4, 4.4f); s.Ramp(-12, -20, -18, -31, 4, 4.4f);
        s.Ramp(-52, 9, -44, 21, 4.6f, 4.7f); s.Ramp(-48, -7, -36, -13, 2.7f, 4.7f);
        s.Third(-57, 39, 13, 11, 160); s.Shore(-14, 40, 330); s.Deep(-1.2f, 2.6f, -36, -58, -33, -40, -31, -22); s.Deep(-1.3f, 3, -36, 36, -28, 44, -30, 60); s.Wreck(-27, 32, 0); s.Wreck(-14, -40, 90);
        s.Light(-30, -13); s.Rock(1.3f, -22, -36, -21, -28); s.Mud(-40, 32, 5, 5); s.Low(2.5f, 5, -53, 10, 6); s.Glaze(6, -54); s.Kiln(8, 14);
    }
    static void Fjord(Sketch s) {
        s.Main(-62, -38, 17, 16, 215); s.Natural(-63, 0, 13, 13, 180); s.MainRamp(-61, -26, -61, -13);
        s.Ridge(4.5f, 6, -25, -58, -24, -34, -27, -12, -25, 8, -27, 24, -28, 36);
        s.Ramp(-52, 2, -43, 2, 4.5f, 4.7f); s.Ramp(-28, 1, -38, 2, 4.5f, 4.5f); s.Ramp(-24, 1, -13, 0, 4.5f, 4.5f);
        s.Road(5, -60, 8, -50, 26, -28, 36, 0, 38, 25, 33);
        s.Third(-60, 42, 12, 10, 160); s.Ramp(-48, 28, -55, 35, 4, 4.4f, 2.6f); s.Ramp(-8, 38, -9, 26, 4, 4.4f); s.Ramp(-27, -26, -38, -27, 3.8f, 4.5f);
        s.Third(-4, 52, 13, 6, 90, 2.5f, "outer", 3, 1); s.Ramp(-2, 40, -2, 47, 4, 4.4f, 2.5f);
        s.Deep(-1.8f, 3.2f, -39, -60, -40, -44, -37, -34); s.Deep(-1.6f, 3, -44, 13, -38, 21, -38, 26); s.Deep(-1.5f, 3.4f, -14, -24, -12, -14, -4, -12); s.Shore(-14, 17, 60); s.Wreck(-38, -13, 90); s.Wreck(-12, -21, 0, 300); s.Light(-26, 20, false); s.Kiln(9, 14); s.Mud(-39, 12, 4, 4);
    }
    static void OldHarbor(Sketch s) {
        s.Main(-61, -36, 17, 16, 205); s.Natural(-61, -4, 15, 16, 180); s.MainRamp(-60, -24, -60, -12, 3.5f);
        s.Ramp(-48, -1, -37, -1, 5, 4.7f);
        s.Road(4, -48, -12, -36, -12, -36, -36, -16, -36); s.Bridge(3.5f, -16, -36, 0, -36); s.Road(4, -50, 9, -38, 9, -38, 34, -16, 34); s.Bridge(3.5f, -16, 34, 0, 34);
        s.Third(-61, 34, 15, 15, 165); s.Ramp(-60, 9, -60, 22, 4, 4.7f, 2.6f); s.Ramp(-22, -35, -22, -22, 4, 4.4f); s.Ramp(-24, 33, -24, 20, 4, 4.4f);
        s.DeepArea(-1.1f, -7, -23, 7, 6); s.DeepArea(-1.3f, -11, 23, 7, 5); s.DeepArea(-1.2f, -27, 7, 5, 6); s.Low(2.5f, -19, -8, 5, 5); s.Glaze(-19, -8); s.Low(2.4f, -4.5f, 49, 14, 5); s.Ramp(-1, 36, -1, 44, 3.5f, 4.4f, 2.4f); s.Glaze(-9, 50);
        s.Shore(-28, -20, 90); s.Wreck(-9, 13, 0); s.Wreck(-30, 27, 0); s.Hill(4.4f, 0, -40, 8, 8); s.Light(0, -43, false); s.Rock(1.2f, -13, 14, -13, 7); s.Rock(1.5f, -25, -52, -8, -52); s.Kiln(9, 13);
    }

    // Three players: canonical home sits at the bottom, its natural to the right; neighbours are a third of a turn away.
    static void Three(Sketch s, Template t) {
        s.Main(0, 55, 18, 14, 90); s.Natural(36, 44, 13, 12, 48); s.MainRamp(14, 53, 26, 49);
        s.Ramp(30, 36, 23, 26, 4.8f, 4.7f);
        Vector2 P(float r, float deg) => Geo.Dir((float)(deg * Geo.Pi / 180)) * r; float[] Arc(float r, float a, float b, int n, float wave) { var q = new float[2 * n]; for (int i = 0; i < n; i++) { var p = P(r + wave * Geo.Sin(i * 6.28318f / (n - 1)), a + (b - a) * i / (n - 1)); q[2 * i] = p.X; q[2 * i + 1] = p.Y; } return q; }
        // the ring road passes on the lagoon side of every main
        var r0 = Arc(37, 66, 114, 5, 1.2f); s.Road(4.8f, 34, 41, r0[0], r0[1], r0[2], r0[3], r0[4], r0[5], r0[6], r0[7], r0[8], r0[9], -28, 36, -38, 20, -47, 14, -54, 9);
        s.Ramp(0, 36, 0, 24, 4.2f, 4.4f);
        s.Third(58, 11, 9, 11, 10); s.Ramp(48, 34, 54, 21, 3.8f, 4.7f, 2.6f);
        if (t == Template.Archipelago) { s.BarArea(.8f, 18, 42, 34, 22); s.BarArea(.8f, 52, 18, 16, 18); s.Bar(.55f, 5.5f, 22, 26, 12, 14, 5, 6); s.Bar(.5f, 5, 0, 24, 0, 10); s.Bar(-.3f, 4, 22, 24, 34, 6); s.Bar(.6f, 5, 44, 8, 34, 8, 22, 12); s.Shore(31, 9, 200, 3); s.Wreck(9, 22, 0); s.Light(-20, 34, false); s.Glaze(44, 6); }
        else if (t == Template.Atoll) { s.Deep(-1.6f, 4, 10, 25, 14, 15, 24, 6); s.Bar(.7f, 5, 22, 25, 14, 16, 8, 10); s.Shore(36, 7, 200, 3); s.Wreck(8, 21, 0); s.Light(-20, 34, false); s.Glaze(24, 14); s.Rock(1.2f, 38, 20, 32, 22); }
        else { s.Deep(-1.6f, 3.2f, 0, 0, 14, 1, 26, -1, 40, -3, 60, -4, 84, -5); s.Deep(-1.2f, 2.4f, 26, -1, 28, 12, 36, 20); s.Shore(27, 9, 180, 3); s.Shore(6, 26, 300, 2); s.Wreck(-14, 17, 0); s.Light(-20, 34, false); s.Bar(-.3f, 4, 20, 6, 20, -8); s.Glaze(42, 9); }
        s.Kiln(9, 14);
    }
    // Four players: each holds a corner. Naturals sit back to back behind a wall, so neighbours must come round the front.
    static void Four(Sketch s, Template t) {
        s.Main(-66, -50, 16, 15, 215); s.Natural(-31, -53, 13, 11.5f, 270); s.MainRamp(-53, -51, -41, -53);
        s.Wall(3, 0, -70, 0, -32); s.Ramp(-29, -45, -26, -32, 4.6f, 4.7f);
        s.Road(4.4f, -38, -47, -44, -32, -47, -14, -46, 0); s.Road(4.4f, -22, -48, -14, -34, -8, -24, 0, -22);
        s.Ramp(-45, -6, -33, -7, 4, 4.4f); s.Third(-70, -14, 11, 11, 180); s.Ramp(-49, -14, -60, -14, 4, 4.4f, 2.6f);
        s.Kiln(9, 15); s.Light(-46, 0, false);
        if (t == Template.Atoll) { s.Deep(-1.7f, 4, -31, 0, -26, -10, -14, -16); s.Bar(.7f, 5, -26, -30, -20, -18, -10, -8); s.Bar(.6f, 5, -32, 0, -10, 0); s.Shore(-31, -17, 330, 3); s.Wreck(-17, -6, 0); s.Glaze(-10, -30); s.Rock(1.2f, -37, -26, -34, -20); }
        else if (t == Template.Archipelago) { s.BarArea(.8f, -56, -48, 38, 22); s.BarArea(.8f, -60, -14, 26, 20); s.BarArea(.7f, -4, -22, 12, 10); s.Bar(.6f, 5.5f, -26, -32, -22, -20, -12, -10); s.Bar(.5f, 5, -34, -6, -24, -3, -12, 0); s.Shore(-29, -13, 330, 3); s.Wreck(-20, -26, 0); s.Glaze(-12, -28); s.Bar(.5f, 5, -6, -18, -3, -9); s.Ramp(-6, -23, -8, -13, 3.6f, 4.4f); }
        else if (t == Template.Causeway) { s.Shore(-31, -17, 330, 3); s.Wreck(-14, -14, 0); s.Glaze(-26, 0); s.Mud(-22, -8, 5, 4); s.Rock(1.3f, -36, -28, -34, -22); s.Ramp(-6, -23, -8, -12, 3.6f, 4.4f); }
        else { s.DeepArea(-1.2f, -15, -15, 5, 4); s.DeepArea(-1.2f, -30, 0, 4, 3); s.Shore(-32, -18, 330, 3); s.Wreck(-19, -5, 0); s.Glaze(-9, -31); s.Rock(1.3f, -22, -22, -22, -18); s.Ramp(-6, -22, -6, -12, 3.6f, 4.4f); }
    }
}
