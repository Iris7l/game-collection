#!/usr/bin/python3
"""
HD -> PS1 Retro Texture & Sprite Cutout Pipeline for SILENT 60: BLACK TIDE
- Slices generated HD atlases into individual diffuse UV textures & 2.5D sprites
- Clean magenta (#FF00FF) chroma-key removal + edge despilling (zero pink fringe!)
- Authentic PS1 downsampling (128x128 / 256x256) + 15-bit (32-step) color quantization
"""
import os
import glob
import numpy as np
from PIL import Image

BRAIN_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/c6760c38-9481-4a46-8f6b-5a46e939a6a1"
OUT_DIR = "/home/antigravity/silent60-black-tide/public/assets"
os.makedirs(OUT_DIR, exist_ok=True)


def find_latest(prefix: str) -> str:
    matches = sorted(glob.glob(os.path.join(BRAIN_DIR, f"{prefix}_*.*")))
    if not matches:
        raise FileNotFoundError(f"No generated image found matching {prefix}_*")
    return matches[-1]


def ps1_quantize(arr: np.ndarray, levels: int = 32) -> np.ndarray:
    """Apply subtle 15-bit PS1 RGB quantization while preserving alpha."""
    out = arr.copy()
    rgb = out[..., :3].astype(np.float32) / 255.0
    rgb = np.round(rgb * (levels - 1)) / (levels - 1)
    out[..., :3] = np.clip(rgb * 255.0, 0, 255).astype(np.uint8)
    return out


def remove_magenta_bg(img: Image.Image) -> Image.Image:
    """
    Chroma-key pure magenta (#FF00FF) with gentle feathering and green-channel
    despill so edges have zero pink halo against dark PS1 fog.
    """
    rgba = np.array(img.convert("RGBA"), dtype=np.float32)
    r, g, b = rgba[..., 0], rgba[..., 1], rgba[..., 2]

    # Magenta score: high R, high B, low G
    magenta_excess = np.minimum(r, b) - g
    # Distance to pure (255, 0, 255)
    dist = np.sqrt((255.0 - r) ** 2 + g ** 2 + (255.0 - b) ** 2)

    alpha = np.ones_like(r) * 255.0
    # Hard transparent where clearly magenta
    hard_bg = (dist < 115.0) | ((magenta_excess > 72.0) & (r > 135.0) & (b > 135.0))
    alpha[hard_bg] = 0.0

    # Soft transition band for anti-aliased JPEG edges
    soft_band = (~hard_bg) & ((dist < 168.0) | ((magenta_excess > 34.0) & (r > 110.0) & (b > 110.0)))
    if np.any(soft_band):
        t = np.clip((magenta_excess[soft_band] - 30.0) / 52.0, 0.0, 1.0)
        alpha[soft_band] = (1.0 - t) * 255.0

    # Despill residual magenta tint on semi-transparent & border pixels
    spill_mask = (alpha > 0) & (magenta_excess > 16.0)
    if np.any(spill_mask):
        # Pull R & B down toward G to neutralize magenta fringe
        avg_clamp = np.minimum(r[spill_mask], b[spill_mask])
        excess = avg_clamp - g[spill_mask]
        rgba[spill_mask, 0] = np.clip(r[spill_mask] - excess * 0.78, 0, 255)
        rgba[spill_mask, 2] = np.clip(b[spill_mask] - excess * 0.78, 0, 255)

    # Crisp 1-bit-ish alpha cutoff typical of PS1 transparency (no ugly blurry pink halo)
    alpha[alpha < 145.0] = 0.0
    alpha[alpha >= 145.0] = 255.0
    rgba[..., 3] = alpha

    return Image.fromarray(rgba.astype(np.uint8), "RGBA")


def crop_to_content(img: Image.Image, pad: int = 4) -> Image.Image:
    bbox = img.getbbox()
    if not bbox:
        return img
    x0, y0, x1, y1 = bbox
    x0 = max(0, x0 - pad)
    y0 = max(0, y0 - pad)
    x1 = min(img.width, x1 + pad)
    y1 = min(img.height, y1 + pad)
    return img.crop((x0, y0, x1, y1))


def save_ps1_sprite(img: Image.Image, out_name: str, max_dim: int = 256, trim: bool = True):
    cleaned = remove_magenta_bg(img)
    if trim:
        cleaned = crop_to_content(cleaned, pad=4)
    w, h = cleaned.size
    scale = min(max_dim / max(w, 1), max_dim / max(h, 1))
    nw = max(24, int(round(w * scale)))
    nh = max(24, int(round(h * scale)))
    small = cleaned.resize((nw, nh), Image.Resampling.LANCZOS)
    arr = np.array(small)
    arr[..., 3] = np.where(arr[..., 3] > 140, 255, 0).astype(np.uint8)
    arr = ps1_quantize(arr, 48)
    out = Image.fromarray(arr, "RGBA")
    out.save(os.path.join(OUT_DIR, out_name), optimize=True)
    print(f"  [sprite] {out_name}: {nw}x{nh}")


def save_ps1_texture(img: Image.Image, out_name: str, size: int = 256):
    small = img.convert("RGB").resize((size, size), Image.Resampling.LANCZOS)
    arr = ps1_quantize(np.array(small), 48)
    Image.fromarray(arr, "RGB").save(os.path.join(OUT_DIR, out_name), optimize=True)
    print(f"  [tex]    {out_name}: {size}x{size}")


def slice_grid(img: Image.Image, rows: int, cols: int, inset: float = 0.015):
    w, h = img.size
    cw, ch = w / cols, h / rows
    tiles = []
    for r in range(rows):
        for c in range(cols):
            x0 = int((c + inset) * cw)
            y0 = int((r + inset) * ch)
            x1 = int((c + 1 - inset) * cw)
            y1 = int((r + 1 - inset) * ch)
            tiles.append(img.crop((x0, y0, x1, y1)))
    return tiles


def main():
    print("Processing crisp HD -> PS1 retro textures & sprites...")

    # 1. Environment 2x2 texture atlas (crisp 256x256 retro diffuse!)
    env = Image.open(find_latest("ps1_env_atlas"))
    ew, eh = env.size
    hw, hh = ew // 2, eh // 2
    save_ps1_texture(env.crop((8, 8, hw - 8, hh - 8)), "tex_cabin_wall.png", 256)
    save_ps1_texture(env.crop((hw + 8, 8, ew - 8, hh - 8)), "tex_wet_wood.png", 256)
    save_ps1_texture(env.crop((8, hh + 8, hw - 8, eh - 8)), "tex_wood_crate.png", 256)
    br = env.crop((hw + 6, hh + 6, ew - 6, eh - 6))
    brw, brh = br.size
    save_ps1_texture(br.crop((0, 0, brw // 2 - 4, brh)), "tex_rust_hull.png", 256)
    save_ps1_texture(br.crop((brw // 2 + 4, 0, brw, brh)), "tex_barrel_staves.png", 256)

    # 2. Three PS1 low-poly healthy characters (crisp 360px height!)
    save_ps1_sprite(Image.open(find_latest("ps1_crew_linlan")), "crew_linlan.png", max_dim=360)
    save_ps1_sprite(Image.open(find_latest("ps1_crew_greg_healthy")), "crew_greg.png", max_dim=360)
    save_ps1_sprite(Image.open(find_latest("ps1_crew_isaac")), "crew_isaac.png", max_dim=360)

    # 3. Pocket watch, ship cat, left & right first-person hands
    hw_img = Image.open(find_latest("ps1_fp_hands_watch"))
    t_watch, t_cat, t_lhand, t_rhand = slice_grid(hw_img, 2, 2, inset=0.01)
    save_ps1_sprite(t_watch, "hud_watch.png", max_dim=220)
    save_ps1_sprite(t_cat, "crew_cat.png", max_dim=240)
    save_ps1_sprite(t_lhand, "hud_hand_left.png", max_dim=300, trim=True)
    save_ps1_sprite(t_rhand, "hud_hand_right.png", max_dim=300, trim=True)

    # 4. Items sheet 1 (3x3) — crisp 192px icons!
    it1 = Image.open(find_latest("ps1_items_sheet_1"))
    names1 = [
        "item_canned_food.png",
        "item_fresh_water.png",
        "item_medkit.png",
        "item_flashlight.png",
        "item_anchor.png",
        "item_harpoon_gun.png",
        "item_compass.png",
        "item_flare_gun.png",
        "item_radio.png"
    ]
    for tile, name in zip(slice_grid(it1, 3, 3, inset=0.015), names1):
        save_ps1_sprite(tile, name, max_dim=192)

    # 5. Items sheet 2 (2x2)
    it2 = Image.open(find_latest("ps1_items_sheet_2"))
    t_net_umb, t_scuba, t_bottle, t_sonar = slice_grid(it2, 2, 2, inset=0.015)
    save_ps1_sprite(t_net_umb, "item_net_tarp.png", max_dim=192)
    save_ps1_sprite(t_scuba, "item_scuba.png", max_dim=192)
    save_ps1_sprite(t_bottle, "item_bottle.png", max_dim=192)
    save_ps1_sprite(t_sonar, "item_sonar_core.png", max_dim=192)

    # 6. Horror Monsters (2x2) — crisp 360px!
    hm = Image.open(find_latest("ps1_horror_monsters"))
    t_angler, t_moon, t_shadow, t_kraken = slice_grid(hm, 2, 2, inset=0.01)
    save_ps1_sprite(t_angler, "monster_angler.png", max_dim=360)
    save_ps1_sprite(t_moon, "monster_moon.png", max_dim=320)
    save_ps1_sprite(t_shadow, "monster_shadow.png", max_dim=360)
    save_ps1_sprite(t_kraken, "monster_kraken.png", max_dim=360)

    # 7. Extra Props / Entities (2x2)
    ex = Image.open(find_latest("ps1_extra_props"))
    t_box_tape, t_trader, t_hand, t_skel = slice_grid(ex, 2, 2, inset=0.01)
    save_ps1_sprite(t_box_tape, "item_blackbox_tape.png", max_dim=192)
    save_ps1_sprite(t_trader, "monster_trader.png", max_dim=340)
    save_ps1_sprite(t_hand, "monster_hand.png", max_dim=340)
    save_ps1_sprite(t_skel, "monster_skeleton.png", max_dim=340)

    print("All crisp PS1 assets processed successfully into:", OUT_DIR)


if __name__ == "__main__":
    main()
