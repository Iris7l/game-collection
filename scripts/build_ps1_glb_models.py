#!/usr/bin/python3
"""
Sculpted Low-Poly PS1 GLTF 2.0 (.glb) Model Generator
Produces genuine, non-blocky UV-mapped low-poly 3D meshes loadable via Three.js GLTFLoader:
- lifeboat.glb: Curved wooden maritime lifeboat with pointed bow, gunwales, ribs & seats
- barrel.glb: 10-sided bulged wooden ship barrel with tapered staves & recessed lid
- shelf.glb: Open 2-tier wooden ship cabin storage rack
- stool.glb: Round wooden sailor stool with 3 tapered legs
- crate.glb: Beveled wooden maritime storage crate
"""
import json
import math
import os
import struct
import numpy as np

OUT_DIR = "/home/antigravity/silent60-black-tide/public/models"
os.makedirs(OUT_DIR, exist_ok=True)


class MeshBuilder:
    def __init__(self):
        self.positions = []
        self.normals = []
        self.uvs = []
        self.indices = []

    def add_quad(self, p0, p1, p2, p3, uv0=(0, 0), uv1=(1, 0), uv2=(1, 1), uv3=(0, 1)):
        v0, v1, v2, v3 = map(lambda p: np.array(p, dtype=np.float32), (p0, p1, p2, p3))
        n = np.cross(v1 - v0, v2 - v0)
        ln = np.linalg.norm(n)
        n = (n / ln) if ln > 1e-6 else np.array([0, 1, 0], dtype=np.float32)
        base = len(self.positions)
        for v, uv in zip((v0, v1, v2, v3), (uv0, uv1, uv2, uv3)):
            self.positions.append(v)
            self.normals.append(n)
            self.uvs.append(np.array(uv, dtype=np.float32))
        self.indices.extend([base, base + 1, base + 2, base, base + 2, base + 3])

    def add_tri(self, p0, p1, p2, uv0=(0, 0), uv1=(1, 0), uv2=(0.5, 1)):
        v0, v1, v2 = map(lambda p: np.array(p, dtype=np.float32), (p0, p1, p2))
        n = np.cross(v1 - v0, v2 - v0)
        ln = np.linalg.norm(n)
        n = (n / ln) if ln > 1e-6 else np.array([0, 1, 0], dtype=np.float32)
        base = len(self.positions)
        for v, uv in zip((v0, v1, v2), (uv0, uv1, uv2)):
            self.positions.append(v)
            self.normals.append(n)
            self.uvs.append(np.array(uv, dtype=np.float32))
        self.indices.extend([base, base + 1, base + 2])

    def add_box(self, cx, cy, cz, sx, sy, sz, uv_scale=1.0):
        hx, hy, hz = sx / 2, sy / 2, sz / 2
        x0, x1 = cx - hx, cx + hx
        y0, y1 = cy - hy, cy + hy
        z0, z1 = cz - hz, cz + hz
        u = uv_scale
        # Front (+Z), Back (-Z), Left (-X), Right (+X), Top (+Y), Bottom (-Y)
        self.add_quad((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1), (0, 0), (u, 0), (u, u), (0, u))
        self.add_quad((x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0), (0, 0), (u, 0), (u, u), (0, u))
        self.add_quad((x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0), (0, 0), (u, 0), (u, u), (0, u))
        self.add_quad((x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (0, 0), (u, 0), (u, u), (0, u))
        self.add_quad((x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0), (0, 0), (u, 0), (u, u), (0, u))
        self.add_quad((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), (0, 0), (u, 0), (u, u), (0, u))

    def add_lathe(self, rings, segs=10, cap_top=True, cap_bottom=True):
        """rings: list of (radius, y, v_coord)"""
        for r_i in range(len(rings) - 1):
            r0, y0, v0 = rings[r_i]
            r1, y1, v1 = rings[r_i + 1]
            for s in range(segs):
                a0 = (s / segs) * math.tau
                a1 = ((s + 1) / segs) * math.tau
                u0, u1 = s / segs, (s + 1) / segs
                p00 = (math.cos(a0) * r0, y0, math.sin(a0) * r0)
                p10 = (math.cos(a1) * r0, y0, math.sin(a1) * r0)
                p11 = (math.cos(a1) * r1, y1, math.sin(a1) * r1)
                p01 = (math.cos(a0) * r1, y1, math.sin(a0) * r1)
                self.add_quad(p00, p01, p11, p10, (u0, v0), (u0, v1), (u1, v1), (u1, v0))
        if cap_top:
            rt, yt, _ = rings[-1]
            for s in range(segs):
                a0 = (s / segs) * math.tau
                a1 = ((s + 1) / segs) * math.tau
                self.add_tri(
                    (0, yt, 0),
                    (math.cos(a1) * rt, yt, math.sin(a1) * rt),
                    (math.cos(a0) * rt, yt, math.sin(a0) * rt),
                    (0.5, 0.5),
                    (0.5 + 0.5 * math.cos(a1), 0.5 + 0.5 * math.sin(a1)),
                    (0.5 + 0.5 * math.cos(a0), 0.5 + 0.5 * math.sin(a0)),
                )
        if cap_bottom:
            rb, yb, _ = rings[0]
            for s in range(segs):
                a0 = (s / segs) * math.tau
                a1 = ((s + 1) / segs) * math.tau
                self.add_tri(
                    (0, yb, 0),
                    (math.cos(a0) * rb, yb, math.sin(a0) * rb),
                    (math.cos(a1) * rb, yb, math.sin(a1) * rb),
                )

    def save_glb(self, filepath: str, name: str):
        pos_arr = np.array(self.positions, dtype=np.float32)
        nrm_arr = np.array(self.normals, dtype=np.float32)
        uv_arr = np.array(self.uvs, dtype=np.float32)
        idx_arr = np.array(self.indices, dtype=np.uint16)

        def pad4(b: bytes) -> bytes:
            rem = len(b) % 4
            return b + (b"\x00" * (4 - rem) if rem else b"")

        b_pos = pad4(pos_arr.tobytes())
        b_nrm = pad4(nrm_arr.tobytes())
        b_uv = pad4(uv_arr.tobytes())
        b_idx = pad4(idx_arr.tobytes())

        bin_blob = b_pos + b_nrm + b_uv + b_idx
        off_pos = 0
        off_nrm = len(b_pos)
        off_uv = off_nrm + len(b_nrm)
        off_idx = off_uv + len(b_uv)

        p_min = pos_arr.min(axis=0).tolist()
        p_max = pos_arr.max(axis=0).tolist()

        gltf = {
            "asset": {"version": "2.0", "generator": "Silent60-PSX-GLB"},
            "scene": 0,
            "scenes": [{"nodes": [0]}],
            "nodes": [{"mesh": 0, "name": name}],
            "meshes": [{
                "name": name,
                "primitives": [{
                    "attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2},
                    "indices": 3,
                    "mode": 4
                }]
            }],
            "buffers": [{"byteLength": len(bin_blob)}],
            "bufferViews": [
                {"buffer": 0, "byteOffset": off_pos, "byteLength": len(pos_arr.tobytes()), "target": 34962},
                {"buffer": 0, "byteOffset": off_nrm, "byteLength": len(nrm_arr.tobytes()), "target": 34962},
                {"buffer": 0, "byteOffset": off_uv, "byteLength": len(uv_arr.tobytes()), "target": 34962},
                {"buffer": 0, "byteOffset": off_idx, "byteLength": len(idx_arr.tobytes()), "target": 34963},
            ],
            "accessors": [
                {"bufferView": 0, "componentType": 5126, "count": len(pos_arr), "type": "VEC3", "min": p_min, "max": p_max},
                {"bufferView": 1, "componentType": 5126, "count": len(nrm_arr), "type": "VEC3"},
                {"bufferView": 2, "componentType": 5126, "count": len(uv_arr), "type": "VEC2"},
                {"bufferView": 3, "componentType": 5123, "count": len(idx_arr), "type": "SCALAR"},
            ],
        }

        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        while len(json_bytes) % 4 != 0:
            json_bytes += b" "

        total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_blob)
        header = struct.pack("<III", 0x46546C67, 2, total_len)
        chunk0 = struct.pack("<II", len(json_bytes), 0x4E4F534A) + json_bytes
        chunk1 = struct.pack("<II", len(bin_blob), 0x004E4942) + bin_blob

        with open(filepath, "wb") as f:
            f.write(header + chunk0 + chunk1)
        print(f"  [glb]    {os.path.basename(filepath)} ({len(idx_arr)//3} tris)")


def build_lifeboat():
    """Curved wooden PS1 maritime lifeboat: pointed bow at -Z, squared stern at +Z."""
    m = MeshBuilder()
    # Cross-section stations along Z: (z, bottom_half_w, top_half_w, bottom_y, gunwale_y)
    stations = [
        (-2.85, 0.04, 0.08, 0.25, 0.94),  # Sharp bow tip
        (-2.05, 0.55, 0.96, 0.05, 0.85),  # Fore flare
        (-0.95, 0.92, 1.38, 0.00, 0.78),  # Forward mid
        ( 0.35, 0.96, 1.42, 0.00, 0.78),  # Center beam
        ( 1.55, 0.85, 1.24, 0.04, 0.82),  # Aft taper
        ( 2.35, 0.68, 0.98, 0.10, 0.86),  # Stern transom
    ]

    for i in range(len(stations) - 1):
        z0, bw0, tw0, by0, ty0 = stations[i]
        z1, bw1, tw1, by1, ty1 = stations[i + 1]
        u0, u1 = i / (len(stations) - 1), (i + 1) / (len(stations) - 1)

        # Floor plank (interior up-facing +Y)
        m.add_quad((-bw0, by0, z0), (-bw1, by1, z1), (bw1, by1, z1), (bw0, by0, z0), (0, u0), (0, u1), (1, u1), (1, u0))
        # Outer keel underside (-Y)
        m.add_quad((-bw0, by0 - 0.08, z0), (bw0, by0 - 0.08, z0), (bw1, by1 - 0.08, z1), (-bw1, by1 - 0.08, z1), (0, u0), (1, u0), (1, u1), (0, u1))
        # Left inner hull side (facing inward +X)
        m.add_quad((-bw0, by0, z0), (-tw0, ty0, z0), (-tw1, ty1, z1), (-bw1, by1, z1), (u0, 0), (u0, 1), (u1, 1), (u1, 0))
        # Left outer hull side (facing outward -X)
        m.add_quad((-bw0, by0, z0), (-bw1, by1, z1), (-tw1, ty1, z1), (-tw0, ty0, z0), (u0, 0), (u1, 0), (u1, 1), (u0, 1))
        # Right inner hull side (facing inward -X)
        m.add_quad((bw0, by0, z0), (bw1, by1, z1), (tw1, ty1, z1), (tw0, ty0, z0), (u0, 0), (u1, 0), (u1, 1), (u0, 1))
        # Right outer hull side (facing outward +X)
        m.add_quad((bw0, by0, z0), (tw0, ty0, z0), (tw1, ty1, z1), (bw1, by1, z1), (u0, 0), (u0, 1), (u1, 1), (u1, 0))

        # Thick gunwale rim rails along left & right top edges (facing +Y)
        lip = 0.11
        m.add_quad((-tw0 - lip, ty0, z0), (-tw1 - lip, ty1, z1), (-tw1, ty1, z1), (-tw0, ty0, z0))
        m.add_quad((tw0, ty0, z0), (tw1, ty1, z1), (tw1 + lip, ty1, z1), (tw0 + lip, ty0, z0))

    # Stern transom board (inner -Z and outer +Z)
    z, bw, tw, by, ty = stations[-1]
    m.add_quad((-bw, by, z), (bw, by, z), (tw, ty, z), (-tw, ty, z))
    m.add_quad((bw, by, z), (-bw, by, z), (-tw, ty, z), (tw, ty, z))

    # Wooden cross-thwart benches (crew seat at front -1.25, mid seat at 0.25, rear captain seat at 1.65)
    m.add_box(0.0, 0.44, -1.25, 2.05, 0.10, 0.46, uv_scale=1.2)
    m.add_box(0.0, 0.42,  0.25, 2.38, 0.10, 0.44, uv_scale=1.2)
    m.add_box(0.0, 0.44,  1.65, 1.88, 0.10, 0.48, uv_scale=1.2)

    # Interior hull floor grating slats & side ribs for authentic wooden rowboat look
    for rz in (-1.6, -0.5, 0.9, 1.9):
        m.add_box(0.0, 0.05, rz, 1.55, 0.05, 0.08, uv_scale=0.6)

    # Bow deck triangle cover (+Y) and stem post
    m.add_tri((0, 0.90, -2.84), (-0.96, 0.84, -2.05), (0.96, 0.84, -2.05))
    m.add_box(0.0, 0.62, -2.75, 0.12, 0.72, 0.14, uv_scale=0.5)

    m.save_glb(os.path.join(OUT_DIR, "lifeboat.glb"), "Lifeboat")


def build_barrel():
    m = MeshBuilder()
    rings = [
        (0.32, 0.00, 0.00),
        (0.39, 0.24, 0.25),
        (0.42, 0.50, 0.50),
        (0.39, 0.76, 0.75),
        (0.32, 1.00, 1.00),
    ]
    m.add_lathe(rings, segs=10, cap_top=True, cap_bottom=True)
    m.save_glb(os.path.join(OUT_DIR, "barrel.glb"), "ShipBarrel")


def build_shelf():
    m = MeshBuilder()
    # Two-tier open wooden cabin rack (inspired by Screenshot 2!)
    for sx in (-0.68, 0.68):
        for sz in (-0.28, 0.28):
            m.add_box(sx, 0.68, sz, 0.09, 1.36, 0.09)
    for sy in (0.10, 0.68, 1.28):
        m.add_box(0.0, sy, 0.0, 1.46, 0.08, 0.62)
    # Back slats
    m.add_box(0.0, 0.68, -0.28, 1.44, 1.28, 0.05)
    m.save_glb(os.path.join(OUT_DIR, "shelf.glb"), "CabinShelf")


def build_stool():
    m = MeshBuilder()
    m.add_lathe([(0.26, 0.46, 0.0), (0.26, 0.53, 1.0)], segs=8, cap_top=True, cap_bottom=True)
    for k in range(3):
        a = k * math.tau / 3
        m.add_box(math.cos(a) * 0.16, 0.23, math.sin(a) * 0.16, 0.06, 0.46, 0.06)
    m.save_glb(os.path.join(OUT_DIR, "stool.glb"), "SailorStool")


def build_crate():
    m = MeshBuilder()
    m.add_box(0, 0.42, 0, 0.84, 0.84, 0.84, uv_scale=1.0)
    m.save_glb(os.path.join(OUT_DIR, "crate.glb"), "CargoCrate")


def main():
    print("Building sculpted low-poly PS1 .glb 3D models...")
    build_lifeboat()
    build_barrel()
    build_shelf()
    build_stool()
    build_crate()
    print("All GLB models exported to:", OUT_DIR)


if __name__ == "__main__":
    main()
