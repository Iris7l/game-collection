// Gives the generated characters a skeleton: joints are placed by hand, weights come from distance to each bone.
import { THREE } from './gfx.js';
const V = THREE.Vector3;
// coordinates are in "largest side = 2" space; x>0 is the character's left. [name, parent, head, tail]
const ankle = (l) => l[1].map((v, i) => v + (l[2][i] - v) * .8);
const human = (o) => { const L = [['hips', null, o.hip, o.chest0], ['chest', 'hips', o.chest0, o.neck], ['head', 'chest', o.neck, o.top]];
  for (const s of ['L', 'R']) { const a = o['arm' + s], l = o['leg' + s]; L.push(['arm' + s, 'chest', a[0], a[1]], ['fore' + s, 'arm' + s, a[1], a[2]], ['leg' + s, 'hips', l[0], l[1]], ['shin' + s, 'leg' + s, l[1], ankle(l)], ['foot' + s, 'shin' + s, ankle(l), [l[2][0], .02, l[2][2] + .16]]); } return L; };
export const RIGS = {
  astro: human({ hip: [.28, .72, -.05], chest0: [.28, .92, -.05], neck: [.28, 1.27, -.02], top: [.28, 1.9, 0], armR: [[-.02, 1.14, -.05], [-.26, .95, .05], [-.95, 1.12, .6]], armL: [[.62, 1.14, -.05], [.8, .82, -.05], [.9, .52, -.02]], legR: [[.09, .7, -.08], [.02, .38, -.06], [-.05, .02, -.04]], legL: [[.47, .7, -.08], [.5, .38, -.08], [.57, .02, -.06]] }),
  strong: human({ hip: [0, .5, -.18], chest0: [0, .72, -.18], neck: [0, 1.32, -.1], top: [0, 1.8, -.05], armR: [[-.48, 1.12, -.2], [-.68, .84, -.1], [-.78, .88, .45]], armL: [[.48, 1.12, -.2], [.68, .84, -.1], [.78, .88, .45]], legR: [[-.2, .46, -.15], [-.22, .26, -.12], [-.25, .0, -.1]], legL: [[.2, .46, -.15], [.22, .26, -.12], [.25, .0, -.1]] }),
  gorilla: human({ hip: [0, .36, -.12], chest0: [0, .55, -.12], neck: [0, 1.0, .0], top: [0, 1.25, .08], armR: [[-.38, .95, -.12], [-.6, .64, -.02], [-.95, .7, .3]], armL: [[.38, .95, -.12], [.6, .64, -.02], [.95, .7, .3]], legR: [[-.18, .4, -.1], [-.25, .22, -.05], [-.27, .0, -.05]], legL: [[.18, .4, -.1], [.25, .22, -.05], [.27, .0, -.05]] }),
  hippo: [['hips', null, [0, 0, -.1], [0, .4, -.1]], ['chest', 'hips', [0, .5, -.4], [0, 1.1, -.35]], ['head', 'chest', [0, 1.15, -.1], [0, 1.6, .45]]],
  parrot: [['hips', null, [0, 0, 0], [0, .22, 0]], ['chest', 'hips', [0, .3, 0], [0, 1.0, .05]], ['head', 'chest', [0, 1.05, .1], [0, 1.55, .25]], ['armR', 'chest', [-.22, .95, 0], [-.95, 1.0, .05]], ['armL', 'chest', [.22, .95, 0], [.95, 1.0, .05]]],
  usher: human({ hip: [0, .62, -.44], chest0: [0, .8, -.46], neck: [0, 1.42, -.45], top: [0, 1.98, -.45], armR: [[-.41, 1.27, -.44], [-.52, 1.02, -.34], [-.62, .9, .6]], armL: [[.41, 1.27, -.46], [.59, 1.0, -.46], [.7, .47, -.36]], legR: [[-.2, .6, -.45], [-.23, .39, -.44], [-.27, .02, -.38]], legL: [[.22, .6, -.45], [.25, .39, -.44], [.29, .02, -.38]] }),
  walrus: human({ hip: [0, .4, -.08], chest0: [0, .7, -.08], neck: [0, 1.22, -.05], top: [0, 1.95, -.03], armR: [[-.42, 1.0, .08], [-.62, .9, .25], [-.74, 1.75, .36]], armL: [[.47, 1.1, -.05], [.72, .9, 0], [.92, .72, .12]], legR: [[-.28, .35, -.06], [-.3, .18, -.05], [-.33, .0, -.02]], legL: [[.28, .35, -.06], [.3, .18, -.05], [.33, .0, -.02]] }),
  manager: human({ hip: [0, .82, -.02], chest0: [0, .98, -.02], neck: [0, 1.27, -.02], top: [0, 1.72, -.03], armR: [[-.24, 1.15, -.04], [-.6, 1.13, -.01], [-.97, 1.1, .14]], armL: [[.24, 1.15, -.04], [.6, 1.13, -.01], [.97, 1.1, .14]], legR: [[-.1, .78, -.02], [-.11, .4, 0], [-.13, .0, -.03]], legL: [[.1, .78, -.02], [.11, .4, 0], [.13, .0, -.03]] }),
  duck: [['hips', null, [0, 0, -.05], [0, .4, -.1]], ['chest', 'hips', [0, .45, .1], [0, .55, -.8]], ['head', 'chest', [0, .82, .42], [0, 1.35, .44]]],
  flamingo: [['hips', null, [0, 0, -.14], [0, .85, -.14]], ['chest', 'hips', [0, 1.0, .1], [0, 1.2, -.75]], ['head', 'chest', [0, 1.27, .17], [0, 1.8, .25]]],
  teeth: [['hips', null, [0, .62, -.35], [0, .62, .4]], ['head', 'hips', [0, 1.02, -.7], [0, 1.25, .4]], ['legR', 'hips', [-.3, .42, -.08], [-.3, .05, .05]], ['legL', 'hips', [.38, .42, -.08], [.38, .05, .05]]],
  popdrone: [['hips', null, [0, .2, 0], [0, 1.3, 0]]],
};
export { human };
const seg = (p, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(ab.multiplyScalar(t).add(a)); };

// turns a static mesh (feet at y=0, facing +z) into skinned geometry + bone description, scaled to `height`
export function bindRig(geo, name, height) {
  geo.computeBoundingBox(); const s = geo.boundingBox.getSize(new V()), k = 2 / Math.max(s.x, s.y, s.z), K = height / s.y;
  const B = (RIGS[name] || [['hips', null, [0, 0, 0], [0, s.y * k, 0]]]).map(([n, p, a, b]) => ({ n, p, a: new V(...a), b: new V(...b) }));
  const P = geo.attributes.position, N = P.count, si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), v = new V(); const hip = B.find(b => b.n === 'hips'), mid = hip.a.x;
  const soft = { chest: .8, head: .9, hips: .95 };
  for (let i = 0; i < N; i++) {
    v.fromBufferAttribute(P, i).multiplyScalar(k); const w = [];
    B.forEach((b, j) => { let d = seg(v, b.a, b.b) * (soft[b.n] || 1.05); const c = b.n.slice(-1), side = v.x - mid;
      if ((c === 'L' && side < 0) || (c === 'R' && side > 0)) d += Math.abs(side) * 3 + .05;
      if (/^(leg|shin|foot)/.test(b.n)) d += Math.max(0, v.y - b.a.y) * 2.2;
      if (b.n === 'head') d += Math.max(0, b.a.y - .02 - v.y) * 3.5; if (b.n.startsWith('arm') && RIGS[name]?.length > 6) { const inx = Math.abs(b.a.x - mid) - Math.abs(side); d += Math.max(0, inx - .04) * 2; }
      if (b.n === 'hips' && B.length === 3) d = v.y < .44 ? 0.01 : d + 1; // pedestals stay rigid
      w.push([j, 1 / (Math.pow(d + .015, 5))]); });
    w.sort((a, b) => b[1] - a[1]); let t = 0; for (let q = 0; q < 4; q++) t += w[q]?.[1] || 0; for (let q = 0; q < 4; q++) { si[i * 4 + q] = w[q]?.[0] || 0; sw[i * 4 + q] = (w[q]?.[1] || 0) / t; }
  }
  const g = geo.clone(); g.scale(K, K, K); if (B.some(b => b.n === 'footL')) { const x = hip.a.x, z = hip.a.z; g.translate(-x * K / k, 0, -z * K / k); for (const b of B) for (const q of [b.a, b.b]) { q.x -= x; q.z -= z; } } /* turn around the body, not the box that includes the gun */ g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.userData.keep = 1; g.computeBoundingSphere(); g.boundingSphere.radius *= 1.6;
  return { geo: g, bones: B.map(b => ({ n: b.n, p: b.p, a: b.a.multiplyScalar(K / k), b: b.b.multiplyScalar(K / k) })), height };
}
export function makeSkinned(R, mat) {
  const by = {}, list = R.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; by[b.n] = o; const pa = R.bones.find(q => q.n === b.p); o.position.copy(b.a); if (pa) { o.position.sub(pa.a); by[b.p].add(o); } o.userData.rest = o.position.clone(); return o; });
  const m = new THREE.SkinnedMesh(R.geo, mat); m.add(list[0]); m.bind(new THREE.Skeleton(list)); m.castShadow = true; m.receiveShadow = false; return { mesh: m, b: by };
}
