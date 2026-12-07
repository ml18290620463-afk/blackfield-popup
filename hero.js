// The traveller: the supplied character artwork on simplified, quantised geometry read from the packed package file.
// No GLTFLoader, no fetch, no WebAssembly. The gait is the same vertex-shader rig as before.
import * as THREE from 'three';
import { loadImage, decodeInt16, decodeUint16 } from './assets.js';

const HEIGHT = 3.6, NL = String.fromCharCode(10);
const undelta = (a) => { let acc = 0; for (let i = 0; i < a.length; i++) { acc = (acc + a[i]) & 0xffff; a[i] = acc; } return a; };

export async function makeGirl(H, { lod = 0, image = null } = {}) {
  const packed = window.__BF_ASSETS && window.__BF_ASSETS.hero;
  if (!packed) throw new Error('主角数据缺失');
  const picture = image || await loadImage('./assets/hero-basecolor.webp');
  const tex = new THREE.Texture(picture);
  tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, H.renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;

  // Dequantise and calibrate once: height 3.6, soles on the ground, centred in x / z. Local space is then the
  // character space the gait shader works in, so no per-mesh inverse matrix is needed.
  const min = packed.min, max = packed.max, span = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  const geometries = packed.lods.map((L) => {
    const q = decodeInt16(L.p), uv = decodeUint16(L.u), idx = decodeUint16(L.i);
    // v2 stores every stream delta-coded (see scripts/pack-hero.mjs): undo it in place.
    if (packed.v >= 2) { undelta(q); undelta(uv); undelta(idx); }
    const n = L.n, pos = new Float32Array(n * 3), uvs = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) pos[i * 3 + k] = min[k] + ((q[i * 3 + k] + 32767) / 65534) * span[k];
      uvs[i * 2] = uv[i * 2] / 65535; uvs[i * 2 + 1] = 1 - uv[i * 2 + 1] / 65535;
    }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    const s = HEIGHT / (y1 - y0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    for (let i = 0; i < n; i++) { pos[i * 3] = (pos[i * 3] - cx) * s; pos[i * 3 + 1] = (pos[i * 3 + 1] - y0) * s; pos[i * 3 + 2] = (pos[i * 3 + 2] - cz) * s; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  });

  const uniforms = { uGait: { value: 0 }, uPhase: { value: 0 }, uTime: { value: 0 }, uSpeed: { value: 0 }, uTurn: { value: 0 }, uMoveDir: { value: new THREE.Vector3(0, 0, 1) } };
  const declaration = [
    'uniform float uTime,uSpeed,uTurn,uGait,uPhase; uniform vec3 uMoveDir;',
    'vec3 heroWind(vec3 p){',
    ' float radial=length(p.xz);',
    ' float cape=smoothstep(.43,.82,radial)*smoothstep(.48,.8,p.y)*(1.-smoothstep(1.9,2.25,p.y));',
    ' float ribbon=smoothstep(.82,1.1,abs(p.x))*smoothstep(1.3,1.6,p.y)*(1.-smoothstep(2.65,2.95,p.y));',
    ' float wave=sin(uTime*1.7-p.y*4.5+p.x*1.8);',
    ' vec3 d=-uMoveDir*(cape*(.016*wave+.15*uSpeed)+ribbon*(.035*wave+.20*uSpeed));',
    ' d.y=cape*(.012*sin(uTime*1.3+p.x*3.)+.065*uSpeed)+ribbon*.025*wave;',
    ' d.x+=(cape+ribbon)*clamp(uTurn,-2.,2.)*.035+ ribbon*.035*sin(uTime*2.-p.y*5.);',
    ' float leg=(1.-smoothstep(.44,.95,p.y))*(1.-smoothstep(.48,.66,abs(p.x)));',
    ' float phase=uPhase+(p.x<0.?3.14159265:0.);',
    ' d.z+=cos(phase)*.25*uGait*leg;',
    ' d.y+=pow(max(0.,sin(phase)),1.5)*.16*uGait*leg;',
    ' return d;',
    '}',
  ].join(NL);
  const inject = (mat) => {
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = declaration + NL + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + NL + ' transformed += heroWind( position );');
    };
    mat.customProgramCacheKey = () => 'supplied-hero-gait-v3';
  };

  // Original artwork is unlit: world light and botanical shadows cannot darken the face.
  const material = new THREE.MeshBasicMaterial({ map: tex });
  material.name = 'supplied-hero'; material.toneMapped = false;
  inject(material);
  const depthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  inject(depthMaterial);

  const root = new THREE.Group(), body = new THREE.Group(), mesh = new THREE.Mesh(geometries[Math.min(lod, geometries.length - 1)], material);
  // The cast shadow is soft and never close to the lens, so the cheapest LOD casts it: the visible mesh keeps its detail
  // and the shadow pass renders a quarter of the triangles. The stand-in writes neither colour nor depth in the main pass.
  const shadowOnly = new THREE.Mesh(geometries[geometries.length - 1], new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  shadowOnly.castShadow = true; shadowOnly.frustumCulled = false; shadowOnly.customDepthMaterial = depthMaterial;
  root.add(body); body.add(mesh); body.add(shadowOnly);
  mesh.castShadow = false; mesh.receiveShadow = false; mesh.frustumCulled = false; mesh.customDepthMaterial = depthMaterial;

  let speed = 0, omega = 0, lastTime = -1, lastPos = null, lastYaw = 0, turnAt = -100, turnBase = 0, vertices = geometries[mesh.geometry === geometries[0] ? 0 : 1].attributes.position.count;
  function stride(walked, gait) { uniforms.uPhase.value = walked * Math.PI / .65; uniforms.uGait.value = gait; }
  function turn(t) { turnAt = t; turnBase = body.rotation.y; }
  function update(t, dt, h) {
    if (!h) return;
    dt = Math.max(.001, Math.min(.05, dt));
    if (lastTime < 0 || t < lastTime) { lastPos = h.group.position.clone(); lastYaw = h.group.rotation.y; speed = omega = 0; if (t < lastTime) { turnAt = -100; body.rotation.y = 0; } }
    const raw = h.group.position.distanceTo(lastPos) / dt; speed += (raw - speed) * (1 - Math.exp(-dt * 8)); lastPos.copy(h.group.position);
    if (t - turnAt < 1.1) { const u = THREE.MathUtils.clamp((t - turnAt) / 1.1, 0, 1); body.rotation.y = turnBase + Math.PI * u * u * (3 - 2 * u); }
    else if (turnAt > -100) { body.rotation.y = turnBase + Math.PI; turnAt = -100; }
    // The harness controls movement heading; remove the inspection offset when walking resumes.
    if (raw > .08) { turnAt = -100; body.rotation.y = THREE.MathUtils.lerp(body.rotation.y, Math.round(body.rotation.y / (Math.PI * 2)) * Math.PI * 2, 1 - Math.exp(-dt * 12)); }
    const yaw = h.group.rotation.y + body.rotation.y, d = Math.atan2(Math.sin(yaw - lastYaw), Math.cos(yaw - lastYaw));
    omega += (d / dt - omega) * (1 - Math.exp(-dt * 7)); lastYaw = yaw;
    uniforms.uTime.value = t; uniforms.uSpeed.value = Math.min(speed / 3, 1); uniforms.uTurn.value = omega;
    // Keep the lowest sole on the ground; subtle bob is upward only.
    body.position.y = Math.abs(Math.sin(uniforms.uPhase.value)) * .009 * uniforms.uGait.value;
    lastTime = t;
  }
  function setLod(i) {
    const g = geometries[Math.min(i, geometries.length - 1)];
    if (mesh.geometry === g) return;
    mesh.geometry = g; vertices = g.attributes.position.count;
  }
  return {
    root, stride, turn, update, setLod,
    state: () => ({ source: 'assets/packed/hero-geom.js', height: HEIGHT, ground: 0, lighting: 'original-artwork-unlit', receiveShadow: false, meshes: 1, vertices,
      triangles: mesh.geometry.index.count / 3, animations: 0, speed, angularVelocity: omega, facing: body.rotation.y, gait: uniforms.uGait.value, phase: uniforms.uPhase.value,
      collisionCoverage: 'cardClips does not test imported triangle meshes' }),
  };
}