// ISpatial: uniform grid rebuilt by counting sort. No allocation after construction.
// Result order is fixed: grid row, grid column, then agent index. It never depends on insertion history.
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Steering;

public sealed class SpatialHash : ISpatial {
    readonly float cell, inv; readonly int gw, gh; readonly int[] start, items, cellOf; readonly float[] px, py, pr;
    float maxR; int n;
    public SpatialHash(float worldW, float worldH, int capacity, float cellSize = 2f) {
        cell = cellSize; inv = 1f / cellSize; gw = Math.Max(1, (int)MathF.Ceiling(worldW * inv)); gh = Math.Max(1, (int)MathF.Ceiling(worldH * inv));
        start = new int[gw * gh + 1]; items = new int[capacity]; cellOf = new int[capacity]; px = new float[capacity]; py = new float[capacity]; pr = new float[capacity];
    }
    int Cx(float x) => Math.Clamp((int)MathF.Floor(x * inv), 0, gw - 1);
    int Cy(float y) => Math.Clamp((int)MathF.Floor(y * inv), 0, gh - 1);

    public void Rebuild(Agents a) {
        Array.Clear(start); maxR = 0; n = 0; int count = a.Count;
        for (int i = 0; i < count; i++) {
            if (!a.Alive[i]) { cellOf[i] = -1; continue; }
            int c = Cy(a.Pos[i].Y) * gw + Cx(a.Pos[i].X); cellOf[i] = c; start[c + 1]++; n++; if (a.Radius[i] > maxR) maxR = a.Radius[i];
        }
        for (int c = 1; c < start.Length; c++) start[c] += start[c - 1];
        // backwards fill keeps indices ascending inside a cell; start[] is restored by the shift trick
        for (int i = count - 1; i >= 0; i--) {
            int c = cellOf[i]; if (c < 0) continue;
            int k = --start[c + 1]; items[k] = i; px[k] = a.Pos[i].X; py[k] = a.Pos[i].Y; pr[k] = a.Radius[i];
        }
        // after the fill start[c+1] holds the first item of cell c; shift down
        for (int c = 0; c < start.Length - 1; c++) start[c] = start[c + 1];
        start[^1] = n;
    }

    /// Agents whose edge lies within r of p (distance to centre minus radius <= r). Stops when result is full.
    public int Query(Vector2 p, float r, Span<int> result) {
        float R = r + maxR; int x0 = Cx(p.X - R), x1 = Cx(p.X + R), y0 = Cy(p.Y - R), y1 = Cy(p.Y + R), c = 0;
        for (int y = y0; y <= y1; y++) {
            int k = start[y * gw + x0], e = start[y * gw + x1 + 1];   // cells of a row are contiguous
            for (; k < e; k++) {
                float dx = px[k] - p.X, dy = py[k] - p.Y, m = r + pr[k];
                if (m < 0 || dx * dx + dy * dy > m * m) continue;
                if (c == result.Length) return c;
                result[c++] = items[k];
            }
        }
        return c;
    }

    /// Up to k nearest agents by edge distance, nearest first, ties by index. For targeting and similar.
    public int Nearest(Vector2 p, float r, Span<int> result, Span<float> edge) {
        float R = r + maxR; int x0 = Cx(p.X - R), x1 = Cx(p.X + R), y0 = Cy(p.Y - R), y1 = Cy(p.Y + R), c = 0;
        for (int y = y0; y <= y1; y++) for (int k = start[y * gw + x0], e = start[y * gw + x1 + 1]; k < e; k++) {
            float dx = px[k] - p.X, dy = py[k] - p.Y, d = MathF.Sqrt(dx * dx + dy * dy) - pr[k]; if (d > r) continue;
            int at = c; while (at > 0 && (edge[at - 1] > d || (edge[at - 1] == d && result[at - 1] > items[k]))) at--;
            if (at >= result.Length) continue;
            if (c < result.Length) c++;
            for (int q = c - 1; q > at; q--) { edge[q] = edge[q - 1]; result[q] = result[q - 1]; }
            edge[at] = d; result[at] = items[k];
        }
        return c;
    }
}
