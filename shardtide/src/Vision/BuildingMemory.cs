// "Last seen" buildings: every player keeps the picture a structure had when it was last in sight.
// A destroyed building stays on the map of whoever did not see it fall, until that player looks at the place again.
using System;
using System.IO;
namespace Rts.Vision;

public struct BuildingView {
    public int Id;                 // the simulation's own id
    public ushort Type, Flags;     // data-driven type; free bits (burning, deployed, working, ...)
    public byte Owner, Hp, Progress; // Hp and construction progress scaled to 0..255
    public short X, Y, W, H;       // footprint in cells
    public int SeenTick;           // tick of this picture
}
public enum MemoryChange : byte { Discovered, BackInSight, OutOfSight, GhostCleared }
public readonly record struct MemoryEvent(byte Player, MemoryChange Change, int Handle, int Id);

public sealed class BuildingMemory {
    readonly VisionSystem vision; readonly int players; int cap, high; BuildingView[] live; bool[] used, dead; byte[] forced; BuildingView[] pic; byte[] known; // known: 0 no, 1 remembered, 2 in sight
    MemoryEvent[] events; int evN;
    public BuildingMemory(VisionSystem v, int capacity = 512) { vision = v; players = v.Players; Alloc(capacity); }
    void Alloc(int n) {
        Array.Resize(ref live, n); Array.Resize(ref used, n); Array.Resize(ref dead, n); Array.Resize(ref forced, n); Array.Resize(ref events, n * players * 2);
        Array.Resize(ref pic, n * players); Array.Resize(ref known, n * players); cap = n;   // indexed [handle * players + player], so growing keeps the layout
    }
    /// Registers a real structure. knownToMask: players who know it from the start (neutral pits, wrecks, the central kiln).
    public int Add(in BuildingView b, int knownToMask = 0) {
        int h = 0; while (h < high && used[h]) h++; if (h == cap) Alloc(cap * 2); high = Math.Max(high, h + 1); used[h] = true; dead[h] = false; forced[h] = 0; live[h] = b;
        for (int p = 0; p < players; p++) { bool k = (knownToMask >> p & 1) != 0; known[h * players + p] = k ? (byte)1 : (byte)0; if (k) { pic[h * players + p] = b; pic[h * players + p].SeenTick = vision.CurrentTick; } } return h;
    }
    /// Current truth. Players receive it only while they can see the building.
    public ref readonly BuildingView Truth(int handle) => ref live[handle];
    public void Set(int handle, byte hp, byte progress, ushort flags) { ref var b = ref live[handle]; b.Hp = hp; b.Progress = progress; b.Flags = flags; }
    public void SetType(int handle, ushort type) => live[handle].Type = type;
    /// Capture. The former owner learns of it at once.
    public void SetOwner(int handle, byte owner) { forced[handle] |= (byte)vision.Recipients(live[handle].Owner); live[handle].Owner = owner; }
    /// The structure is gone. Its owner knows at once, everybody else when they look.
    public void Remove(int handle) { if (used[handle]) dead[handle] = true; }
    /// Call once per simulation tick, after VisionSystem.Tick.
    public void Tick() {
        evN = 0; int now = vision.CurrentTick;
        for (int h = 0; h < high; h++) {
            if (!used[h]) continue; ref var b = ref live[h]; int own = vision.Recipients(b.Owner) | forced[h]; forced[h] = 0; bool anyone = false;
            for (int p = 0; p < players; p++) {
                int k = h * players + p; byte was = known[k]; if (dead[h] && was == 0) continue;
                if ((own >> p & 1) != 0 || vision.AnyVisible(p, b.X, b.Y, b.W, b.H)) {
                    if (dead[h]) { known[k] = 0; Emit(p, MemoryChange.GhostCleared, h); continue; }
                    pic[k] = b; pic[k].SeenTick = now; known[k] = 2; if (was != 2) Emit(p, was == 0 ? MemoryChange.Discovered : MemoryChange.BackInSight, h);
                } else if (was == 2) { known[k] = 1; Emit(p, MemoryChange.OutOfSight, h); }
                anyone |= known[k] != 0;
            }
            if (dead[h] && !anyone) { used[h] = false; while (high > 0 && !used[high - 1]) high--; }
        }
    }
    void Emit(int p, MemoryChange c, int h) => events[evN++] = new MemoryEvent((byte)p, c, h, live[h].Id);
    /// What changed during the last Tick, in a fixed order; drives fades and icons.
    public ReadOnlySpan<MemoryEvent> Events => new(events, 0, evN);
    /// The picture this player has. inSight = it is the current truth; otherwise draw it faded.
    public bool TryGet(int player, int handle, out BuildingView view, out bool inSight) { int k = handle * players + player; if ((uint)handle >= (uint)high || known[k] == 0) { view = default; inSight = false; return false; } view = pic[k]; inSight = known[k] == 2; return true; }
    /// Handles known to the player in ascending order. Returns how many there are (may exceed the span).
    public int Collect(int player, Span<int> handles) { int n = 0; for (int h = 0; h < high; h++) if (used[h] && known[h * players + player] != 0) { if (n < handles.Length) handles[n] = h; n++; } return n; }
    /// Handle of the known building covering a cell, or -1. For clicks and attack orders on remembered buildings; buildings in sight win over ghosts.
    public int At(int player, int x, int y) { int ghost = -1; for (int h = 0; h < high; h++) { int k = h * players + player; if (!used[h] || known[k] == 0) continue; ref var b = ref pic[k]; if (x < b.X || y < b.Y || x >= b.X + b.W || y >= b.Y + b.H) continue; if (known[k] == 2) return h; ghost = h; } return ghost; }
    public int HighWater => high;
    public void Save(BinaryWriter w) { w.Write(high); for (int h = 0; h < high; h++) { w.Write(used[h]); w.Write(dead[h]); w.Write(forced[h]); W(w, live[h]); for (int p = 0; p < players; p++) { w.Write(known[h * players + p]); W(w, pic[h * players + p]); } } }
    public static BuildingMemory Load(BinaryReader r, VisionSystem v, int capacity = 512) { int n = r.ReadInt32(); var m = new BuildingMemory(v, Math.Max(capacity, n)) { high = n }; for (int h = 0; h < n; h++) { m.used[h] = r.ReadBoolean(); m.dead[h] = r.ReadBoolean(); m.forced[h] = r.ReadByte(); m.live[h] = Rd(r); for (int p = 0; p < m.players; p++) { m.known[h * m.players + p] = r.ReadByte(); m.pic[h * m.players + p] = Rd(r); } } return m; }
    static void W(BinaryWriter w, in BuildingView b) { w.Write(b.Id); w.Write(b.Type); w.Write(b.Flags); w.Write(b.Owner); w.Write(b.Hp); w.Write(b.Progress); w.Write(b.X); w.Write(b.Y); w.Write(b.W); w.Write(b.H); w.Write(b.SeenTick); }
    static BuildingView Rd(BinaryReader r) => new() { Id = r.ReadInt32(), Type = r.ReadUInt16(), Flags = r.ReadUInt16(), Owner = r.ReadByte(), Hp = r.ReadByte(), Progress = r.ReadByte(), X = r.ReadInt16(), Y = r.ReadInt16(), W = r.ReadInt16(), H = r.ReadInt16(), SeenTick = r.ReadInt32() };
}
