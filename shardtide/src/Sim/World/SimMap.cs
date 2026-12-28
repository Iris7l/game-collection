// 内核需要的地图：高度、不可通行地形、中立物与出生点。地图模块（56 号）的 MapData 逐字段拷贝过来即可，见 60.md。
using System;
using System.Collections.Generic;
using System.Numerics;
namespace Rts.Sim;

public enum NodeKind : byte { UplandPit, FlatPit, Glaze, Wreck, Lighthouse, SunkenKiln }
public struct NodeSpec { public NodeKind Kind; public int X, Y, W, H; public float Amount; }   // Amount 为 0 时取 rules.json 的缺省储量

public sealed class SimMap {
    public string Name = ""; public readonly int W, H; public readonly float[] Height; public readonly byte[] Terrain; public readonly bool[] Solid;
    public readonly List<NodeSpec> Nodes = new(); public readonly List<Vector2> Starts = new();   // 出生点 = 主窑占地中心
    public SimMap(int w, int h) { W = w; H = h; Height = new float[w * h]; Terrain = new byte[w * h]; Solid = new bool[w * h]; }
    public ulong Hash() {
        ulong h = 1469598103934665603UL; void Add(int v) { h ^= (uint)v; h *= 1099511628211UL; }
        Add(W); Add(H); for (int i = 0; i < Height.Length; i++) { Add((int)MathF.Floor(Height[i] * 100 + .5f)); Add(Solid[i] ? 1 : 0); }
        foreach (var n in Nodes) { Add((int)n.Kind); Add(n.X); Add(n.Y); Add(n.W); Add((int)n.Amount); } foreach (var s in Starts) { Add((int)(s.X * 2)); Add((int)(s.Y * 2)); }
        return h;
    }
    /// 测试与样例用的平地。
    public static SimMap Flat(int w, int h, float height = 3.2f) { var m = new SimMap(w, h) { Name = "flat" }; Array.Fill(m.Height, height); return m; }
    /// 自带的双人地图：左右台地，三处坡口，中间是带深槽的滩涂，沉窑居中。镜像对称。
    public static SimMap Duel(int w = 112, int h = 72) {
        var m = new SimMap(w, h) { Name = "duel" };
        for (int y = 0; y < h; y++) for (int x = 0; x < w / 2; x++) {
            float z = x < 32 ? 3.2f : x < 35 ? 3.2f : 0; bool solid = false;
            if (x >= 32) {
                bool ramp = Math.Abs(y - h / 2) <= 4 || Math.Abs(y - 10) <= 3 || Math.Abs(y - (h - 11)) <= 3;
                if (x < 38) { z = 3.2f - (x - 31) * .24f; if (!ramp) { solid = x < 34; z = x < 34 ? 3.2f : 2.4f; } }
                else { float t = (x - 38) / (w / 2f - 38); z = 1.6f - 1.5f * t; if (x > w / 2 - 6) z = -.1f - .09f * (x - (w / 2 - 6)); }
            }
            z = MathF.Floor(z * 100 + .5f) / 100; int a = y * w + x, b = (h - 1 - y) * w + (w - 1 - x); m.Height[a] = m.Height[b] = z; m.Solid[a] = m.Solid[b] = solid || x == 0 || y == 0 || y == h - 1;
        }
        void Pair(NodeKind k, int x, int y, int nw, int nh, float amount = 0) { m.Nodes.Add(new NodeSpec { Kind = k, X = x, Y = y, W = nw, H = nh, Amount = amount }); m.Nodes.Add(new NodeSpec { Kind = k, X = w - x - nw, Y = h - y - nh, W = nw, H = nh, Amount = amount }); }
        for (int i = 0; i < 6; i++) Pair(NodeKind.UplandPit, 6 + (i % 2) * 2, h / 2 - 8 + i * 3, 2, 2);
        for (int i = 0; i < 4; i++) Pair(NodeKind.FlatPit, 41 + (i % 2) * 3, h / 2 - 9 + i * 5, 2, 2);
        Pair(NodeKind.Glaze, 20, h / 2 + 13, 2, 2); Pair(NodeKind.Glaze, 20, h / 2 - 15, 2, 2); Pair(NodeKind.Wreck, 48, 14, 3, 2, 400); Pair(NodeKind.Lighthouse, 28, 12, 2, 2);
        m.Nodes.Add(new NodeSpec { Kind = NodeKind.SunkenKiln, X = w / 2 - 2, Y = h / 2 - 2, W = 4, H = 4 });
        m.Starts.Add(new Vector2(15.5f, h / 2 + .5f)); m.Starts.Add(new Vector2(w - 15.5f, h / 2 - .5f)); return m;
    }
}
