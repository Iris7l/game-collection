// 存档读档用的双向序列化：同一个方法既写也读，字段不会漏在一边。
using System;
using System.IO;
using System.Numerics;
using System.Runtime.InteropServices;
namespace Rts.AI;

public sealed class Ser {
    readonly BinaryWriter w; readonly BinaryReader r; public bool Writing => w != null;
    public Ser(BinaryWriter w) { this.w = w; } public Ser(BinaryReader r) { this.r = r; }
    public void S(ref int x) { if (w != null) w.Write(x); else x = r.ReadInt32(); }
    public void S(ref ulong x) { if (w != null) w.Write(x); else x = r.ReadUInt64(); }
    public void S(ref float x) { if (w != null) w.Write(x); else x = r.ReadSingle(); }
    public void S(ref bool x) { if (w != null) w.Write(x); else x = r.ReadBoolean(); }
    public void S(ref byte x) { if (w != null) w.Write(x); else x = r.ReadByte(); }
    public void S(ref Vector2 x) { S(ref x.X); S(ref x.Y); }
    /// 数组长度固定，只写内容。
    public void A<T>(T[] a) where T : struct => A(a, a.Length);
    public void A<T>(T[] a, int n) where T : struct {
        var b = MemoryMarshal.AsBytes(a.AsSpan(0, n));
        if (w != null) w.Write(b); else { int got = 0; while (got < b.Length) { int k = r.Read(b[got..]); if (k <= 0) throw new EndOfStreamException(); got += k; } }
    }
}
