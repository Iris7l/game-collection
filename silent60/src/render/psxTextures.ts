import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { resolveAssetUrl } from '../assets/bundledAssets';

// ============================================================================
// PS1 Retro Texture, Sprite & GLB Model Asset Manager
// Loads HD->PS1 quantized diffuse textures & chroma-keyed sprites from
// bundledAssets (instant zero-latency data URIs) with NearestFilter.
// ============================================================================

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

function finalizeCanvasTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const textureLoader = new THREE.TextureLoader();
const gltfLoader = new GLTFLoader();
const spriteTexCache = new Map<string, THREE.Texture>();
const glbTemplateCache = new Map<string, Promise<THREE.Group>>();

export function loadPsxTexture(url: string, repeatX = 1, repeatY = 1): THREE.Texture {
  const tex = textureLoader.load(resolveAssetUrl(url));
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = repeatX > 1 || repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatX > 1 || repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function getSpriteTexture(url: string): THREE.Texture {
  const existing = spriteTexCache.get(url);
  if (existing) return existing;
  const tex = textureLoader.load(resolveAssetUrl(url));
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  spriteTexCache.set(url, tex);
  return tex;
}

function dataUriToArrayBuffer(uri: string): ArrayBuffer {
  const comma = uri.indexOf(',');
  const b64 = comma >= 0 ? uri.slice(comma + 1) : uri;
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Loads and caches a sculpted low-poly .glb model directly from bundled binary
 * data URI (zero HTTP calls!) and applies the provided PS1 material.
 */
export async function loadPsxGlb(url: string, material: THREE.Material): Promise<THREE.Group> {
  let promise = glbTemplateCache.get(url);
  if (!promise) {
    const resolved = resolveAssetUrl(url);
    promise = new Promise<THREE.Group>((resolve, reject) => {
      if (resolved.startsWith('data:')) {
        const buffer = dataUriToArrayBuffer(resolved);
        gltfLoader.parse(
          buffer,
          '',
          (gltf) => resolve(gltf.scene),
          (err) => reject(err)
        );
      } else {
        gltfLoader.load(
          resolved,
          (gltf) => resolve(gltf.scene),
          undefined,
          (err) => reject(err)
        );
      }
    });
    glbTemplateCache.set(url, promise);
  }
  const template = await promise;
  const clone = template.clone(true);
  clone.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.material = material;
    }
  });
  return clone;
}

export interface PsxTexturePack {
  cabinWall: THREE.Texture;
  wetWood: THREE.Texture;
  crate: THREE.Texture;
  rustHull: THREE.Texture;
  barrelStaves: THREE.Texture;
  darkOcean: THREE.CanvasTexture;
  hazardStripe: THREE.CanvasTexture;
  ceiling: THREE.CanvasTexture;
  bloodMoon: THREE.CanvasTexture;
  abyssEye: THREE.CanvasTexture;
}

let cachedPack: PsxTexturePack | null = null;

export function getPsxTextures(): PsxTexturePack {
  if (cachedPack) return cachedPack;

  // Real HD -> PS1 quantized UV diffuse textures generated from artwork
  const cabinWall = loadPsxTexture('./assets/tex_cabin_wall.png', 2, 1);
  const wetWood = loadPsxTexture('./assets/tex_wet_wood.png', 2, 2);
  const crate = loadPsxTexture('./assets/tex_wood_crate.png', 1, 1);
  const rustHull = loadPsxTexture('./assets/tex_rust_hull.png', 2, 1);
  const barrelStaves = loadPsxTexture('./assets/tex_barrel_staves.png', 2, 1);

  // Dark churning abyssal ocean (128x128 repeating water)
  const [c4, x4] = makeCanvas(128, 128);
  x4.fillStyle = '#091820';
  x4.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 8) {
      const wave = Math.sin(x * 0.14 + y * 0.22) * 0.5 + 0.5;
      if (wave > 0.62) {
        x4.fillStyle = '#193b48';
        x4.fillRect(x, y, 7, 2);
      } else if (wave < 0.28) {
        x4.fillStyle = '#040b10';
        x4.fillRect(x, y, 6, 3);
      }
    }
  }
  x4.fillStyle = '#36606e';
  for (let i = 0; i < 48; i++) {
    x4.fillRect(Math.floor(Math.random() * 124), Math.floor(Math.random() * 124), 4, 1);
  }
  const darkOcean = finalizeCanvasTexture(c4, 16, 16);

  // Industrial hazard stripes (for exit bay threshold)
  const [c6, x6] = makeCanvas(64, 64);
  x6.fillStyle = '#b58e2a';
  x6.fillRect(0, 0, 64, 64);
  x6.fillStyle = '#1b1c1a';
  for (let i = -64; i < 128; i += 16) {
    x6.beginPath();
    x6.moveTo(i, 0);
    x6.lineTo(i + 8, 0);
    x6.lineTo(i - 24, 64);
    x6.lineTo(i - 32, 64);
    x6.closePath();
    x6.fill();
  }
  const hazardStripe = finalizeCanvasTexture(c6, 2, 1);

  // Dark cabin timber ceiling beams
  const [c8, x8] = makeCanvas(64, 64);
  x8.fillStyle = '#1e1b18';
  x8.fillRect(0, 0, 64, 64);
  x8.fillStyle = '#2d2620';
  x8.fillRect(0, 10, 64, 8);
  x8.fillRect(0, 42, 64, 8);
  const ceiling = finalizeCanvasTexture(c8, 3, 3);

  // Blood Moon disc
  const [c10, x10] = makeCanvas(64, 64);
  x10.clearRect(0, 0, 64, 64);
  x10.fillStyle = '#9e1c1c';
  x10.beginPath();
  x10.arc(32, 32, 26, 0, Math.PI * 2);
  x10.fill();
  x10.fillStyle = '#5c0e0e';
  x10.beginPath();
  x10.arc(24, 26, 7, 0, Math.PI * 2);
  x10.arc(40, 38, 9, 0, Math.PI * 2);
  x10.fill();
  const bloodMoon = finalizeCanvasTexture(c10, 1, 1);

  // Abyssal Giant Eye
  const [c11, x11] = makeCanvas(64, 64);
  x11.clearRect(0, 0, 64, 64);
  x11.fillStyle = '#b9e0a6';
  x11.beginPath();
  x11.ellipse(32, 32, 25, 14, 0, 0, Math.PI * 2);
  x11.fill();
  x11.fillStyle = '#1c402d';
  x11.beginPath();
  x11.arc(32, 32, 11, 0, Math.PI * 2);
  x11.fill();
  x11.fillStyle = '#050806';
  x11.fillRect(30, 20, 4, 24);
  const abyssEye = finalizeCanvasTexture(c11, 1, 1);

  cachedPack = {
    cabinWall,
    wetWood,
    crate,
    rustHull,
    barrelStaves,
    darkOcean,
    hazardStripe,
    ceiling,
    bloodMoon,
    abyssEye
  };
  return cachedPack;
}
