// Precomputed geometry for line of sight on a square grid. All integer arithmetic, so identical on every platform.
//
// Definition of "o blocks the line from the viewer (0,0) to target c", with o and c integer cell offsets:
//   * o lies between the two end points:      0 < dot(o,c) < |c|^2
//   * the segment between the cell centres passes closer than sqrt(1/2) to the centre of o:  2*cross(o,c)^2 < |c|^2
//   * additionally, on exact diagonals, a pair of cells touching at a corner on the line blocks when BOTH are opaque
//     (this keeps diagonal cliffs and walls light-tight without fattening them).
// The test is unchanged when viewer and target swap places, therefore visibility between equal heights is symmetric.
using System;
using System.Numerics;
using System.Threading;
namespace Rts.Vision;

internal sealed class VisionTables {
    public const int MaxRadius = 24;                  // cells; sight above this is rejected by the system
    public const int N = 2 * MaxRadius + 1;           // rows (and columns) of a viewer window
    public const int Mid = 31;                        // bit of the viewer's own column inside a 64-bit row
    public readonly ulong[] Shadow = new ulong[N * N * N];   // [o.row, o.col, targetRow] -> cells hidden behind an opaque o
    public readonly byte[] First = new byte[N * N], Last = new byte[N * N]; // non-empty target rows of each shadow (First > Last: none)
    public readonly ulong[] Disc = new ulong[(4 * MaxRadius + 1) * N];      // [radius in quarter cells, row]
    static VisionTables shared;
    public static VisionTables Shared => Volatile.Read(ref shared) ?? Publish();
    static VisionTables Publish() { var t = new VisionTables(); Volatile.Write(ref shared, t); return t; }

    /// A cell belongs to a disc of radius r when d^2 <= r^2 + r, i.e. its centre is closer than about r + 1/2.
    public static bool InDisc(int dx, int dy, int quarterRadius) => 16 * (dx * dx + dy * dy) <= quarterRadius * quarterRadius + 4 * quarterRadius;
    public static bool Blocks(int ox, int oy, int cx, int cy) {
        int len = cx * cx + cy * cy, dot = ox * cx + oy * cy; if (dot <= 0 || dot >= len) return false;
        int cross = ox * cy - oy * cx; return 2 * cross * cross < len;
    }
    VisionTables() {
        const int R = MaxRadius;
        for (int q = 0; q <= 4 * R; q++) for (int y = -R; y <= R; y++) { ulong row = 0; for (int x = -R; x <= R; x++) if (InDisc(x, y, q)) row |= 1UL << (x + Mid); Disc[q * N + y + R] = row; }
        Array.Fill(First, (byte)255);
        for (int cy = -R; cy <= R; cy++) for (int cx = -R; cx <= R; cx++) {
            if (!InDisc(cx, cy, 4 * R) || (cx | cy) == 0) continue;
            bool xMajor = Math.Abs(cx) >= Math.Abs(cy); int major = xMajor ? cx : cy, minor = xMajor ? cy : cx, n = Math.Abs(major), s = Math.Sign(major);
            for (int k = 0; k <= n; k++) {
                int m0 = (int)Math.Floor((double)minor * k / n);          // candidates: the two or three cells next to the line in this column
                for (int m = m0 - 1; m <= m0 + 2; m++) {
                    int ox = xMajor ? k * s : m, oy = xMajor ? m : k * s; if (ox < -R || ox > R || oy < -R || oy > R || !Blocks(ox, oy, cx, cy)) continue;
                    int o = (oy + R) * N + ox + R; Shadow[o * N + cy + R] |= 1UL << (cx + Mid);
                    First[o] = (byte)Math.Min(First[o], cy + R); Last[o] = (byte)Math.Max(Last[o], cy + R);
                }
            }
        }
    }
}
