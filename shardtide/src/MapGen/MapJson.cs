// One self-contained file per map. Bulk arrays are raw-deflated little-endian bytes in base64, so Python reads them with zlib.decompress(b, -15).
using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Numerics;
using System.Text;
using System.Text.Json;
using Rts.Core;
namespace Rts.MapGen;

public static class MapJson {
    static string Pack(byte[] b) { var ms = new MemoryStream(); using (var z = new DeflateStream(ms, CompressionLevel.Optimal, true)) z.Write(b); return Convert.ToBase64String(ms.ToArray()); }
    static byte[] Unpack(string s, int len) { var o = new byte[len]; using var z = new DeflateStream(new MemoryStream(Convert.FromBase64String(s)), CompressionMode.Decompress); z.ReadExactly(o); return o; }
    static double R(float f) => Math.Round(f, 3);
    static void V(Utf8JsonWriter j, string k, Vector2 p) { j.WriteStartArray(k); j.WriteNumberValue(R(p.X)); j.WriteNumberValue(R(p.Y)); j.WriteEndArray(); }
    static Vector2 V(JsonElement e) => new(e[0].GetSingle(), e[1].GetSingle());
    public static string Write(MapData m, MapReport r = null) {
        var ms = new MemoryStream(); using (var j = new Utf8JsonWriter(ms, new JsonWriterOptions { Indented = false, Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping })) {
            j.WriteStartObject(); j.WriteNumber("format", 1); j.WriteString("name", m.Name); j.WriteString("title", m.Title); j.WriteString("text", m.Text); j.WriteString("template", m.Template.ToString()); j.WriteNumber("seed", m.Seed); j.WriteNumber("players", m.Players); j.WriteBoolean("uneven", m.Asymmetric); j.WriteNumber("w", m.W); j.WriteNumber("h", m.H);
            if (r != null) { j.WriteStartObject("report"); j.WriteNumber("rampSeconds", R(r.RampLow)); j.WriteNumber("rampSecondsHigh", R(r.RampHigh)); j.WriteNumber("rampSecondsLate", R(r.RampLate)); j.WriteNumber("routes", r.Routes); j.WriteNumber("lowOnly", r.LowOnly); j.WriteNumber("permanent", r.Permanent); j.WriteNumber("unfair", R(r.Unfair)); j.WriteNumber("mainArea", r.MainArea); j.WriteEndObject(); }
            j.WriteStartArray("starts"); foreach (var s in m.Starts) { j.WriteStartObject(); V(j, "pos", s.Pos); V(j, "rampTop", s.RampTop); V(j, "rampBottom", s.RampBottom); j.WriteNumber("facing", R(s.Facing)); j.WriteStartArray("workers"); foreach (var p in s.Workers) { j.WriteNumberValue(R(p.X)); j.WriteNumberValue(R(p.Y)); } j.WriteEndArray(); j.WriteEndObject(); } j.WriteEndArray();
            j.WriteStartArray("bases"); foreach (var b in m.Bases) { j.WriteStartObject(); j.WriteString("kind", b.Kind); V(j, "pos", b.Pos); j.WriteNumber("player", b.Player); j.WriteNumber("size", b.Size); j.WriteNumber("clay", b.Clay); j.WriteNumber("glaze", b.Glaze); j.WriteNumber("height", R(b.Height)); j.WriteEndObject(); } j.WriteEndArray();
            j.WriteStartArray("objects"); foreach (var o in m.Objects) { j.WriteStartObject(); j.WriteString("type", o.Type); j.WriteNumber("x", o.X); j.WriteNumber("y", o.Y); j.WriteNumber("w", o.W); j.WriteNumber("h", o.H); j.WriteNumber("amount", o.Amount); j.WriteNumber("base", o.Base); j.WriteNumber("rot", R(o.Rot)); j.WriteEndObject(); } j.WriteEndArray();
            j.WriteStartArray("props"); foreach (var p in m.Props) { j.WriteStartArray(); j.WriteStringValue(p.Type); j.WriteNumberValue(R(p.X)); j.WriteNumberValue(R(p.Y)); j.WriteNumberValue(R(p.Rot)); j.WriteNumberValue(R(p.Scale)); j.WriteEndArray(); } j.WriteEndArray();
            j.WriteStartArray("terrainNames"); foreach (var t in Terrain.Names) j.WriteStringValue(t); j.WriteEndArray();
            j.WriteString("terrain", Pack(m.Terrain)); var f = new byte[m.Fine.Length * 2]; short prev = 0; int fw = 2 * m.W + 1; for (int i = 0; i < m.Fine.Length; i++) { if (i % fw == 0) prev = 0; short d = (short)(m.Fine[i] - prev); prev = m.Fine[i]; f[2 * i] = (byte)d; f[2 * i + 1] = (byte)(d >> 8); } j.WriteString("fineDelta", Pack(f)); j.WriteEndObject();
        }
        return Encoding.UTF8.GetString(ms.ToArray());
    }
    public static MapData Read(string text) {
        using var doc = JsonDocument.Parse(text); var e = doc.RootElement; if (e.GetProperty("format").GetInt32() != 1) throw new InvalidDataException("map format");
        var m = new MapData { Name = e.GetProperty("name").GetString(), Title = e.GetProperty("title").GetString(), Text = e.GetProperty("text").GetString(), Template = Enum.Parse<Template>(e.GetProperty("template").GetString()), Seed = e.GetProperty("seed").GetUInt64(), Players = e.GetProperty("players").GetInt32(), Asymmetric = e.GetProperty("uneven").GetBoolean(), W = e.GetProperty("w").GetInt32(), H = e.GetProperty("h").GetInt32() };
        foreach (var s in e.GetProperty("starts").EnumerateArray()) { var q = s.GetProperty("workers"); var ws = new Vector2[q.GetArrayLength() / 2]; for (int i = 0; i < ws.Length; i++) ws[i] = new(q[2 * i].GetSingle(), q[2 * i + 1].GetSingle()); m.Starts.Add(new PlayerStart { Pos = V(s.GetProperty("pos")), RampTop = V(s.GetProperty("rampTop")), RampBottom = V(s.GetProperty("rampBottom")), Facing = s.GetProperty("facing").GetSingle(), Workers = ws }); }
        foreach (var b in e.GetProperty("bases").EnumerateArray()) m.Bases.Add(new BaseSite { Kind = b.GetProperty("kind").GetString(), Pos = V(b.GetProperty("pos")), Player = b.GetProperty("player").GetInt32(), Size = b.GetProperty("size").GetInt32(), Clay = b.GetProperty("clay").GetInt32(), Glaze = b.GetProperty("glaze").GetInt32(), Height = b.GetProperty("height").GetSingle() });
        foreach (var o in e.GetProperty("objects").EnumerateArray()) m.Objects.Add(new MapObject { Type = o.GetProperty("type").GetString(), X = o.GetProperty("x").GetInt32(), Y = o.GetProperty("y").GetInt32(), W = o.GetProperty("w").GetInt32(), H = o.GetProperty("h").GetInt32(), Amount = o.GetProperty("amount").GetInt32(), Base = o.GetProperty("base").GetInt32(), Rot = o.GetProperty("rot").GetSingle() });
        foreach (var p in e.GetProperty("props").EnumerateArray()) m.Props.Add(new Prop { Type = p[0].GetString(), X = p[1].GetSingle(), Y = p[2].GetSingle(), Rot = p[3].GetSingle(), Scale = p[4].GetSingle() });
        m.Terrain = Unpack(e.GetProperty("terrain").GetString(), m.W * m.H); int fw = 2 * m.W + 1, fn = fw * (2 * m.H + 1); var f = Unpack(e.GetProperty("fineDelta").GetString(), fn * 2); m.Fine = new short[fn]; short prev = 0; for (int i = 0; i < fn; i++) { if (i % fw == 0) prev = 0; prev = (short)(prev + (short)(f[2 * i] | f[2 * i + 1] << 8)); m.Fine[i] = prev; }
        m.Height = new float[m.W * m.H]; for (int i = 0; i < m.Height.Length; i++) m.Height[i] = m.Fine[(2 * (i / m.W) + 1) * fw + 2 * (i % m.W) + 1] * .01f; return m;
    }
    /// The analysis for tools, tests and debugging overlays. The game rebuilds it at load instead of reading this.
    public static string Write(MapAnalysis a) {
        var ms = new MemoryStream(); using (var j = new Utf8JsonWriter(ms)) {
            j.WriteStartObject();
            foreach (var (k, L) in new[] { ("low", a.Low), ("high", a.High) }) {
                j.WriteStartObject(k); j.WriteNumber("level", L.Level); var b = new byte[L.RegionOf.Length]; for (int i = 0; i < b.Length; i++) b[i] = (byte)(L.RegionOf[i] + 1); j.WriteString("regionOf", Pack(b));
                j.WriteStartArray("regions"); foreach (var r in L.Regions) { j.WriteStartObject(); j.WriteNumber("size", r.Size); V(j, "centre", r.Centre); j.WriteNumber("height", R(r.Height)); j.WriteNumber("base", r.Base); j.WriteEndObject(); } j.WriteEndArray();
                j.WriteStartArray("chokes"); foreach (var c in L.Chokes) { j.WriteStartObject(); j.WriteNumber("a", c.A); j.WriteNumber("b", c.B); V(j, "pos", c.Pos); V(j, "dir", c.Dir); j.WriteNumber("width", R(c.Width)); j.WriteNumber("height", R(c.Height)); j.WriteEndObject(); } j.WriteEndArray(); j.WriteEndObject();
            }
            j.WriteStartArray("routes"); foreach (var r in a.Routes) { j.WriteStartObject(); j.WriteNumber("from", r.From); j.WriteNumber("to", r.To); j.WriteNumber("level", r.Level); j.WriteNumber("seconds", R(r.Seconds)); j.WriteNumber("width", R(r.Width)); j.WriteNumber("closesAbove", R(r.ClosesAbove)); j.WriteBoolean("lowOnly", r.LowOnly); j.WriteBoolean("permanent", r.Permanent); j.WriteStartArray("way"); foreach (var p in r.Way) { j.WriteNumberValue(R(p.X)); j.WriteNumberValue(R(p.Y)); } j.WriteEndArray(); j.WriteEndObject(); } j.WriteEndArray();
            j.WriteStartArray("shoals"); foreach (var s in a.Shoals) { j.WriteStartObject(); V(j, "pos", s.Pos); j.WriteNumber("ground", R(s.Ground)); j.WriteNumber("value", R(s.Value)); j.WriteNumber("escape", float.IsInfinity(s.Escape) ? -1 : R(s.Escape)); j.WriteStartArray("seconds"); foreach (float f in s.Seconds) j.WriteNumberValue(float.IsInfinity(f) ? -1 : R(f)); j.WriteEndArray(); j.WriteStartArray("score"); foreach (float f in s.Score) j.WriteNumberValue(R(f)); j.WriteEndArray(); j.WriteEndObject(); } j.WriteEndArray();
            j.WriteStartArray("landings"); foreach (var l in a.Landings) { j.WriteStartObject(); j.WriteNumber("player", l.Player); V(j, "pos", l.Pos); j.WriteNumber("seconds", R(l.Seconds)); j.WriteEndObject(); } j.WriteEndArray(); j.WriteEndObject();
        }
        return Encoding.UTF8.GetString(ms.ToArray());
    }
}
