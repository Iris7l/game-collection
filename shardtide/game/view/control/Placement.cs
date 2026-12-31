// 建造放置：逐格检查占地、地势、潮位、视野与已安排的地基，给出每格的状态和一句人话的理由。
using System;
using System.Collections.Generic;
using Godot;
namespace Rts.View.Control;

public enum CellState : byte { Ok, Flood, Bad }
public sealed class Placement {
    public PlacementRules Rules = new();
    public BuildInfo Info; public readonly List<Vector2I> Origins = new(); public readonly List<(Vector2I cell, CellState state)> Cells = new();
    public bool Ok; public string Reason; public bool Flooding; public Vector2I Origin;
    readonly List<TrailPoint> plans = new(); (BuildInfo, Vector2I, Vector2I, int, int, int) key;

    public Vector2I Snap(BuildInfo b, Vector2 p, int W, int H) => new(Mathf.Clamp(Mathf.RoundToInt(p.X - b.Size.X * .5f), 0, W - b.Size.X), Mathf.Clamp(Mathf.RoundToInt(p.Y - b.Size.Y * .5f), 0, H - b.Size.Y));

    /// from 与 to 不同只对墙有意义：沿四连通折线铺格。
    public void Evaluate(IControlWorld w, BuildInfo b, Vector2 from, Vector2 to, IEnumerable<Order> unsent, double now) {
        var map = w.Terrain.Map; var o = Snap(b, to, map.W, map.H); var s = b.Line ? Snap(b, from, map.W, map.H) : o;
        var k = (b, s, o, map.Version, (int)(w.Terrain.Water * 20), (int)(now * 5)); if (k.Equals(key)) return; key = k;
        Info = b; Origin = o; Origins.Clear(); Cells.Clear(); Ok = true; Reason = null; Flooding = false;
        if (b.Line) { int x = s.X, y = s.Y, dx = Math.Abs(o.X - x), dy = Math.Abs(o.Y - y), sx = Math.Sign(o.X - x), sy = Math.Sign(o.Y - y), e = dx - dy; Origins.Add(new(x, y)); while ((x != o.X || y != o.Y) && Origins.Count < 60) { if (e > 0 || y == o.Y) { x += sx; e -= 2 * dy; } else { y += sy; e += 2 * dx; } Origins.Add(new(x, y)); } }
        else Origins.Add(o);
        plans.Clear(); w.PendingBuilds(plans); foreach (var u in unsent) if (u.Kind == OrderKind.Build && u.Cells != null) foreach (var c in u.Cells) plans.Add(new TrailPoint { Kind = OrderKind.Build, BuildType = u.Type, Cell = c });
        float soon = float.PositiveInfinity; int good = 0;
        for (int i = 0; i < Origins.Count; i++) {
            float lo = 1e9f, hi = -1e9f; string bad = null; int first = Cells.Count; bool wall = b.Line;
            for (int y = 0; y < b.Size.Y; y++) for (int x = 0; x < b.Size.X; x++) {
                var c = Origins[i] + new Vector2I(x, y); var st = CellState.Ok; string why = null;
                if (!map.In(c.X, c.Y)) { st = CellState.Bad; why = "已经到地图边缘了"; }
                else {
                    int idx = map.Idx(c.X, c.Y); float h = map.Height[idx]; lo = MathF.Min(lo, h); hi = MathF.Max(hi, h); float need = b.Place == PlaceClass.Land ? Rules.LandMin : Rules.LowlandMin;
                    if (!w.Explored(c.X, c.Y)) { st = CellState.Bad; why = "这里还没探索过"; }
                    else if (map.Occupied[idx] > 0) { st = CellState.Bad; why = "这里被占用了"; }
                    else if (Planned(w, c)) { st = CellState.Bad; why = "这里已经排了别的建筑"; }
                    else if (h < w.Terrain.Water - .01f) { st = CellState.Bad; why = "这里被水淹着，退潮后才能建"; }
                    else if (h < need) { st = CellState.Bad; why = b.Place == PlaceClass.Land ? $"这里太低了，{b.Name}要建在高一点的地方" : "这里太低，涨潮会被淹"; }
                    else if (map.Cost[0][idx] == Rts.Core.GridMap.Blocked) { st = CellState.Bad; why = "这里是石头，不能建造"; }
                    else { float t = w.Terrain.SecondsToFlood(h); if (t < Rules.WarnSeconds) { soon = MathF.Min(soon, t); Flooding = true; st = CellState.Flood; } }
                }
                Cells.Add((c, st)); if (why != null) bad ??= why;
            }
            if (bad == null && !wall && hi - lo > Rules.FlatTolerance) { bad = "地面不平，不能建造"; for (int q = first; q < Cells.Count; q++) Cells[q] = (Cells[q].cell, CellState.Bad); }
            if (bad == null) foreach (ref readonly var e in w.Entities) if (e.Is(EntFlags.Unit) && e.Rel == Relation.Enemy && e.Pos.X > Origins[i].X - e.Radius && e.Pos.X < Origins[i].X + b.Size.X + e.Radius && e.Pos.Z > Origins[i].Y - e.Radius && e.Pos.Z < Origins[i].Y + b.Size.Y + e.Radius) { bad = "有敌人站在这里"; for (int q = first; q < Cells.Count; q++) Cells[q] = (Cells[q].cell, CellState.Bad); break; }
            if (bad != null) Reason ??= bad; else good++;
            if (bad != null && wall) { Origins.RemoveAt(i--); }              // 墙：跳过不能砌的格子，其余照砌
        }
        Ok = good > 0 && (b.Line || Reason == null);
        if (b.Line && good > 0 && Reason != null) Reason = "有几格不能砌墙，其他的会照常修";
        if (Reason == null && !b.Line && Ok && w.Seals(o.X, o.Y, b.Size.X, b.Size.Y)) Reason = "建在这里会把路堵住"; if (Reason == null && Flooding) Reason = b.Floats ? "涨潮后会浮在水上" : $"约 {Math.Max(5, (int)(soon / 5) * 5)} 秒后这里会被水淹到";
    }
    bool Planned(IControlWorld w, Vector2I c) { foreach (var p in plans) { var s = w.BuildOf(p.BuildType)?.Size ?? Vector2I.One; if (c.X >= p.Cell.X && c.Y >= p.Cell.Y && c.X < p.Cell.X + s.X && c.Y < p.Cell.Y + s.Y) return true; } return false; }
    public void Invalidate() => key = default;
}
