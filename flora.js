// The flower field as GPU instances: every card of every species is one draw call, and only the flowers close to the
// lens carry their cut-paper side walls. Geometry and artwork come from the packed package files (no fetch, no GLB).
import * as THREE from 'three';
import { paperMaterial } from './lib/paperkit-3d.js';
import { FlapSpring } from './lib/paper-motion.js';

const NL = String.fromCharCode(10);

export const floraReveal = { value: 0 }, floraIntro = { value: 1 }, floraTime = { value: 0 };

const CARD_H = 4.3, THICK = CARD_H * 0.004, MASK = 4;
const uvRect = (r, aw, ah) => [r[0] / aw, 1 - (r[1] + r[3]) / ah, r[2] / aw, r[3] / ah];

export function createFlora(H, { atlasImage, pool, quality }) {
  const data = window.__BF_ASSETS && window.__BF_ASSETS.flora;
  if (!data) throw new Error('花海数据缺失');
  const species = data.s, aw = data.aw, ah = data.ah;

  // ---- the pool: fixed-size recycled cells, or a handful of fixed cards for ?test -------------------------------
  const plants = [];
  const add = (index, cell) => {
    const rec = species[index];
    plants.push({ species: index, width: CARD_H * rec.w / rec.h, cell, fixed: !cell, x: 0, z: 0, yaw: 0, baseScale: 1, scale: 1,
      rx: 0, rz: 0, rise: 0, phase: 0, clear: false, lastNear: -Infinity, awake: false, wakeAt: 0, worldKey: '', near: false,
      visible: false, life: new FlapSpring({ size: 0.32 }), m: new Float32Array(16) });
  };
  if (pool.fixed) pool.fixed.forEach((f) => { add(f.species, null); const p = plants[plants.length - 1]; p.x = f.x; p.z = f.z; p.yaw = f.yaw || 0; p.baseScale = p.scale = f.scale || 1; p.worldKey = 'fixed'; p.visible = true; p.rise = 1; p.life.reset(1); });
  else for (let iz = -pool.radius; iz <= pool.radius; iz++) for (let ix = -pool.radius; ix <= pool.radius; ix++) add(((ix * 7 + iz * 13) % 24 + 24) % 24, { ix, iz });

  // ---- artwork: one alpha atlas for all 24 species, both faces -----------------------------------------------
  const atlas = new THREE.Texture(atlasImage);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = Math.min(4, H.renderer.capabilities.getMaxAnisotropy());
  atlas.needsUpdate = true;
  const rectA = new Float32Array(species.length * 4), rectB = new Float32Array(species.length * 4);
  species.forEach((rec, i) => { rectA.set(uvRect(rec.r[0], aw, ah), i * 4); rectB.set(uvRect(rec.r[1], aw, ah), i * 4); });

  const cap = plants.length;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const aUvA = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4);
  const aUvB = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4);
  aUvA.setUsage(THREE.DynamicDrawUsage); aUvB.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aUvA', aUvA); geo.setAttribute('aUvB', aUvB);

  const MAP_FRAG = [
    '#ifdef USE_MAP',
    ' vec4 ink = texture2D( map, vFloraUvA );',
    ' vec4 art = texture2D( map, vFloraUvB );',
    ' diffuseColor *= mix( ink, art, mix( uFloraReveal, smoothstep( -3.0, 4.0, vFloraWorld.x + 0.6 * sin( vFloraWorld.z * 0.18 + uFloraTime * 0.35 ) ), uFloraIntro ) );',
    '#endif',
  ].join(NL);
  const RECESSION = [
    ' float desktopDepth = uDesktopDepth;',
    ' float recession = smoothstep( 30.0, 53.0, length( cameraPosition - vFloraWorld ) ) * desktopDepth;',
    ' float luminance = dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) );',
    ' outgoingLight = mix( outgoingLight, vec3( luminance ), recession * 0.16 );',
    ' outgoingLight = mix( outgoingLight, vec3( 0.58, 0.55, 0.49 ), recession * 0.22 );',
  ].join(NL);

  // The paper grain stays almost flat here (the supplied artwork carries its own fibre): 0.04 is what the original cards used.
  const material = paperMaterial({ map: atlas, normalMap: H.paper.normalMap, normalScale: 0.04, alphaTest: 0.035, side: THREE.DoubleSide });
  material.alphaToCoverage = true;
  const base = material.onBeforeCompile;
  material.onBeforeCompile = (shader) => {
    base(shader);
    shader.uniforms.uFloraReveal = floraReveal;
    shader.uniforms.uFloraIntro = floraIntro;
    shader.uniforms.uFloraTime = floraTime;
    shader.uniforms.uDesktopDepth = { get value() { return innerWidth >= innerHeight ? 1 : 0; } };
    shader.vertexShader = 'attribute vec4 aUvA; attribute vec4 aUvB; varying vec2 vFloraUvA; varying vec2 vFloraUvB; varying vec3 vFloraWorld;' + NL + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>' + NL + ' vFloraUvA = uv * aUvA.zw + aUvA.xy; vFloraUvB = uv * aUvB.zw + aUvB.xy;');
    shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>' + NL + ' #ifdef USE_INSTANCING' + NL + '  vFloraWorld = ( modelMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz;' + NL + ' #else' + NL + '  vFloraWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;' + NL + ' #endif');
    shader.fragmentShader = 'varying vec2 vFloraUvA; varying vec2 vFloraUvB; varying vec3 vFloraWorld; uniform float uDesktopDepth; uniform float uFloraIntro, uFloraTime; uniform float uFloraReveal;' + NL + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', MAP_FRAG);
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', RECESSION + NL + ' #include <opaque_fragment>');
  };
  material.customProgramCacheKey = () => 'flora-instanced-v1';

  const depthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: atlas, alphaTest: 0.035 });
  depthMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader = 'attribute vec4 aUvA;' + NL + shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>' + NL + ' vMapUv = uv * aUvA.zw + aUvA.xy;');
  };
  depthMaterial.customProgramCacheKey = () => 'flora-instanced-depth-v1';

  const cards = new THREE.InstancedMesh(geo, material, cap);
  cards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cards.castShadow = true; cards.receiveShadow = false; cards.customDepthMaterial = depthMaterial;
  cards.frustumCulled = false; cards.count = 0;
  H.scene.add(cards);

  // ---- cut-paper side walls: only the flowers near the lens, one instanced mesh per species --------------------
  const edgeMaterial = new THREE.MeshLambertMaterial({ color: '#B9A78D', side: THREE.DoubleSide });
  const edgeCap = Math.max(1, Math.min(cap, (quality.edges || 1) * 2));
  const edgeCounts = new Int32Array(species.length), edgePrev = new Int32Array(species.length);
  const edgeMeshes = species.map((rec) => {
    const width = CARD_H * rec.w / rec.h, positions = [];
    const pt = (p, z) => [(p[0] / rec.w - 0.5) * width, (1 - p[1] / rec.h) * CARD_H, z];
    for (const contour of rec.c) {
      const n = contour.length;
      for (let i = 0; i < n; i++) {
        const p = contour[i], q = contour[(i + 1) % n];
        const a = pt(p, -THICK / 2), b = pt(q, -THICK / 2), c = pt(q, THICK / 2), d = pt(p, THICK / 2);
        positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.computeVertexNormals();
    const m = new THREE.InstancedMesh(g, edgeMaterial, edgeCap);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; m.count = 0;
    H.scene.add(m);
    return m;
  });

  // ---- picking: the ray is tested against every standing card, then against the artwork's own alpha ------------
  const mc = document.createElement('canvas');
  mc.width = Math.round(aw / MASK); mc.height = Math.round(ah / MASK);
  const mctx = mc.getContext('2d');
  mctx.drawImage(atlasImage, 0, 0, mc.width, mc.height);
  const mask = mctx.getImageData(0, 0, mc.width, mc.height).data;
  const alphaAt = (s, u, v) => {
    const r = species[s].r[0];
    const x = Math.min(mc.width - 1, Math.max(0, Math.round((r[0] + u * r[2]) / MASK)));
    const y = Math.min(mc.height - 1, Math.max(0, Math.round((r[1] + (1 - v) * r[3]) / MASK)));
    return mask[(y * mc.width + x) * 4 + 3];
  };
  const _o = new THREE.Vector3(), _u = new THREE.Vector3(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _h = new THREE.Vector3();
  function pick(ray) {
    let best = null, bestT = Infinity;
    for (const p of plants) {
      if (!p.visible || p.rise < 0.6) continue;
      const m = p.m;
      _o.set(m[12], m[13], m[14]); _u.set(m[0], m[1], m[2]); _v.set(m[4], m[5], m[6]); _n.crossVectors(_u, _v);
      const denom = ray.direction.dot(_n);
      if (Math.abs(denom) < 1e-6) continue;
      const t = _h.subVectors(_o, ray.origin).dot(_n) / denom;
      if (!(t > 0) || t >= bestT) continue;
      _h.copy(ray.direction).multiplyScalar(t).add(ray.origin).sub(_o);
      const u = _h.dot(_u) / _u.lengthSq() + 0.5, v = _h.dot(_v) / _v.lengthSq();
      if (u < 0 || u > 1 || v < 0 || v > 1 || alphaAt(p.species, u, v) < 40) continue;
      best = p; bestT = t;
    }
    return best;
  }

  // ---- per-frame upload: only the standing cards, nearest ones also into the side-wall meshes -------------------
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  function sync() {
    const arr = cards.instanceMatrix.array, ua = aUvA.array, ub = aUvB.array;
    const edgeOn = quality.edges > 0;
    edgeCounts.fill(0);
    let n = 0;
    for (let i = 0; i < plants.length; i++) {
      const p = plants[i];
      if (!p.visible) continue;
      _e.set(p.rx, p.yaw, p.rz, 'YXZ'); _q.setFromEuler(_e);
      _p.set(p.x, 0.025, p.z);
      _s.set(p.scale * p.width, p.scale * CARD_H, p.scale);
      _m.compose(_p, _q, _s);
      _m.toArray(p.m);
      _m.toArray(arr, n * 16);
      const s4 = p.species * 4, n4 = n * 4;
      ua[n4] = rectA[s4]; ua[n4 + 1] = rectA[s4 + 1]; ua[n4 + 2] = rectA[s4 + 2]; ua[n4 + 3] = rectA[s4 + 3];
      ub[n4] = rectB[s4]; ub[n4 + 1] = rectB[s4 + 1]; ub[n4 + 2] = rectB[s4 + 2]; ub[n4 + 3] = rectB[s4 + 3];
      if (edgeOn && p.near && edgeCounts[p.species] < edgeCap) {
        // The wall geometry is already in card units (height CARD_H), so it takes the plant's uniform scale only.
        _s.set(p.scale, p.scale, p.scale); _m.compose(_p, _q, _s);
        _m.toArray(edgeMeshes[p.species].instanceMatrix.array, edgeCounts[p.species] * 16);
        edgeCounts[p.species]++;
      }
      n++;
    }
    cards.count = n;
    cards.instanceMatrix.needsUpdate = true; aUvA.needsUpdate = true; aUvB.needsUpdate = true;
    for (let s = 0; s < edgeMeshes.length; s++) {
      const c = edgeCounts[s];
      edgeMeshes[s].count = c;
      if (c !== edgePrev[s] || c > 0) edgeMeshes[s].instanceMatrix.needsUpdate = true;
      edgePrev[s] = c;
    }
    return n;
  }

  return { plants, cards, edgeMeshes, atlas, sync, pick, speciesCount: species.length };
}