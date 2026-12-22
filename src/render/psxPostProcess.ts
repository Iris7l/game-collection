import * as THREE from 'three';

// ============================================================================
// Authentic PS1 Rendering Pipeline
// 1. Low-res offscreen RenderTarget (400x240) with NearestFilter upscaling
// 2. Vertex Snapping (PS1 GTE fixed-point geometry jitter) shader injection
// 3. 15-bit Color Quantization + 4x4 Bayer Ordered Dithering
// 4. CRT scanlines, film grain, dynamic Sanity chromatic aberration & vignette
// ============================================================================

/**
 * Patches any Three.js MeshLambertMaterial / MeshBasicMaterial so its vertices
 * snap to a coarse PS1 screen-space grid, creating authentic PlayStation 1 wobble.
 */
export function applyPsxVertexSnap<T extends THREE.Material>(
  material: T,
  snapResolution = 320.0
): T {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPsxSnap = { value: snapResolution };
    shader.vertexShader =
      `uniform float uPsxSnap;\n` +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vec4 psxPos = gl_Position;
         if (psxPos.w > 0.0001) {
           vec2 snapped = floor((psxPos.xy / psxPos.w) * uPsxSnap + 0.5) / uPsxSnap;
           gl_Position.xy = snapped * psxPos.w;
         }`
      );
  };
  material.customProgramCacheKey = () => `psx_snap_${snapResolution}`;
  return material;
}

const POST_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const POST_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uSanity;     // 0.0 (mad) .. 1.0 (sane)
  uniform float uNight;      // 0.0 (day) .. 1.0 (night)
  uniform float uBloodTint;  // 0.0 .. 1.0 (blood moon / emergency alert)
  varying vec2 vUv;

  // Classic 4x4 Bayer ordered dithering matrix normalized to [-0.5, 0.5]
  float bayer4x4(vec2 pos) {
    int x = int(mod(pos.x, 4.0));
    int y = int(mod(pos.y, 4.0));
    int index = y * 4 + x;
    float m = 0.0;
    if (index == 0) m = 0.0;
    else if (index == 1) m = 8.0;
    else if (index == 2) m = 2.0;
    else if (index == 3) m = 10.0;
    else if (index == 4) m = 12.0;
    else if (index == 5) m = 4.0;
    else if (index == 6) m = 14.0;
    else if (index == 7) m = 6.0;
    else if (index == 8) m = 3.0;
    else if (index == 9) m = 11.0;
    else if (index == 10) m = 1.0;
    else if (index == 11) m = 9.0;
    else if (index == 12) m = 15.0;
    else if (index == 13) m = 7.0;
    else if (index == 14) m = 13.0;
    else m = 5.0;
    return (m / 16.0) - 0.5;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    float madness = clamp(1.0 - uSanity, 0.0, 1.0);
    vec2 uv = vUv;

    // Subtle wave distortion only when sanity drops low
    if (madness > 0.42) {
      float strength = (madness - 0.42) * 0.006;
      uv.x += sin(uv.y * 18.0 + uTime * 3.1) * strength;
      uv.y += cos(uv.x * 14.0 + uTime * 2.4) * strength * 0.6;
    }

    // Crisp retro pixel grid (960x540 — sharp & readable with authentic PS1 feel!)
    vec2 pxCoord = floor(uv * uResolution);
    vec2 snappedUv = (pxCoord + 0.5) / uResolution;

    // Subtle chromatic aberration only at low sanity (keep sane view razor-sharp!)
    float chroma = (0.00035 + madness * madness * 0.0055);
    float r = texture2D(tDiffuse, snappedUv + vec2(chroma, 0.0)).r;
    float g = texture2D(tDiffuse, snappedUv).g;
    float b = texture2D(tDiffuse, snappedUv - vec2(chroma, 0.0)).b;
    vec3 col = vec3(r, g, b);

    // Three.js WebGLRenderTarget outputs linear RGB; convert to sRGB before quantization
    col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));

    // Gentle retro film grain
    float grain = (hash(pxCoord + floor(uTime * 24.0)) - 0.5) * (0.018 + madness * 0.045);
    col += grain;

    // Crisp 4x4 Bayer dithering + 48-step retro color quantization (clear faces & items!)
    float dither = bayer4x4(pxCoord) / 48.0;
    col = floor((col + dither) * 48.0 + 0.5) / 48.0;

    // Very light CRT scanline texture
    float scanline = 0.975 + 0.025 * sin(vUv.y * uResolution.y * 3.14159 * 2.0);
    col *= scanline;

    // Blood / emergency tint
    if (uBloodTint > 0.01) {
      col = mix(col, vec3(col.r * 1.32 + 0.05, col.g * 0.68, col.b * 0.68), uBloodTint * 0.45);
    }

    // Balanced vignette (bright, readable center frame!)
    vec2 centered = vUv - 0.5;
    float dist = length(centered);
    float vigRadius = mix(0.98, 0.74, max(uNight * 0.4, madness * 0.75));
    float vig = smoothstep(vigRadius, 0.34, dist);
    col *= mix(0.62, 1.0, vig);

    // Maddened crimson peripheral pulse
    if (madness > 0.52) {
      float pulse = 0.5 + 0.5 * sin(uTime * 4.5);
      float edge = smoothstep(0.36, 0.76, dist) * (madness - 0.52) * 0.95 * pulse;
      col += vec3(0.22, 0.02, 0.05) * edge;
    }

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

export class PsxPostPipeline {
  public readonly renderer: THREE.WebGLRenderer;
  private readonly target: THREE.WebGLRenderTarget;
  private readonly postScene: THREE.Scene;
  private readonly postCam: THREE.OrthographicCamera;
  private readonly postMat: THREE.ShaderMaterial;
  public readonly internalWidth = 960;
  public readonly internalHeight = 540;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(1);
    this.renderer.toneMapping = THREE.NoToneMapping;

    this.target = new THREE.WebGLRenderTarget(this.internalWidth, this.internalHeight, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat
    });

    this.postScene = new THREE.Scene();
    this.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.postMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: this.target.texture },
        uResolution: { value: new THREE.Vector2(this.internalWidth, this.internalHeight) },
        uTime: { value: 0 },
        uSanity: { value: 1.0 },
        uNight: { value: 0.0 },
        uBloodTint: { value: 0.0 }
      },
      vertexShader: POST_VERTEX_SHADER,
      fragmentShader: POST_FRAGMENT_SHADER,
      depthWrite: false,
      depthTest: false
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMat);
    this.postScene.add(quad);

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  public resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
  }

  public setUniforms(params: {
    time: number;
    sanity: number; // 0..100
    isNight: boolean;
    bloodTint: number; // 0..1
  }): void {
    this.postMat.uniforms.uTime.value = params.time;
    this.postMat.uniforms.uSanity.value = Math.max(0, Math.min(1, params.sanity / 100));
    this.postMat.uniforms.uNight.value = params.isNight ? 1.0 : 0.0;
    this.postMat.uniforms.uBloodTint.value = params.bloodTint;
  }

  public render(scene: THREE.Scene, camera: THREE.Camera): void {
    this.renderer.setRenderTarget(this.target);
    this.renderer.render(scene, camera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCam);
  }
}
