// Pack the supplied hero GLB into a classic-script data file: no fetch, no GLTFLoader, no WebAssembly.
// Geometry is simplified with meshoptimizer, ordered for the vertex cache, then stored as delta-coded int16
// positions / uint16 UVs / uint16 indices (base64). The delta coding is what keeps the file small: both streams
// become runs of small numbers that deflate well, and the vertex-cache order makes those runs longer.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';

const root = new URL('../', import.meta.url);
const TARGETS = (process.argv[2] || '48000,9000').split(',').map(Number);   // triangle budgets, LOD0 first
const ERROR = 0.004;                                                        // relative to the mesh extent

const glb = await readFile(new URL('assets/hero/hero.glb', root));
const jsonLen = glb.readUInt32LE(12);
const gltf = JSON.parse(glb.subarray(20, 20 + jsonLen).toString('utf8'));
const bin = glb.subarray(20 + jsonLen + 8);
const prim = gltf.meshes[0].primitives[0];
const COMPS = { SCALAR: 1, VEC2: 2, VEC3: 3 };
const readAccessor = (index, Type) => {
  const a = gltf.accessors[index], v = gltf.bufferViews[a.bufferView];
  const off = (v.byteOffset || 0) + (a.byteOffset || 0), n = a.count * Type.BYTES_PER_ELEMENT * COMPS[a.type];
  return { data: new Type(bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + n)), count: a.count, min: a.min, max: a.max };
};
const P = readAccessor(prim.attributes.POSITION, Float32Array);
const U = readAccessor(prim.attributes.TEXCOORD_0, Float32Array);
const I = readAccessor(prim.indices, gltf.accessors[prim.indices].componentType === 5125 ? Uint32Array : Uint16Array);
const triCount = I.count / 3;

// The base colour artwork is the only texture the unlit hero consumes.
const tex = gltf.materials[prim.material].pbrMetallicRoughness.baseColorTexture;
const img = gltf.images[gltf.textures[tex.index].source];
const bv = gltf.bufferViews[img.bufferView];
const jpeg = bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);

await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return Buffer.from(s, 'binary').toString('base64'); };
const span = [0, 1, 2].map((k) => P.max[k] - P.min[k]);
const delta = (arr, Type) => { const out = new Type(arr.length); let prev = 0; for (let i = 0; i < arr.length; i++) { out[i] = (arr[i] - prev) & 0xffff; prev = arr[i]; } return out; };
const undelta = (arr) => { let acc = 0; for (let i = 0; i < arr.length; i++) { acc = (acc + arr[i]) & 0xffff; arr[i] = acc; } return arr; };
const area = (p, ix) => { let a = 0; for (let t = 0; t < ix.length; t += 3) {
  const i0 = ix[t] * 3, i1 = ix[t + 1] * 3, i2 = ix[t + 2] * 3;
  const ux = p[i1] - p[i0], uy = p[i1 + 1] - p[i0 + 1], uz = p[i1 + 2] - p[i0 + 2], vx = p[i2] - p[i0], vy = p[i2 + 1] - p[i0 + 1], vz = p[i2 + 2] - p[i0 + 2];
  a += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); } return a / 2; };
const sourceArea = area(P.data, I.data);

const lods = [];
for (const target of TARGETS) {
  const [idx, err] = MeshoptSimplifier.simplify(I.data, P.data, 3, target * 3, ERROR, ['LockBorder']);
  // Compact the vertices here: remap[old] = new, and the index buffer is rewritten to the new numbering.
  const remap = new Uint32Array(P.count).fill(0xffffffff), compact = new Uint32Array(idx.length);
  let unique = 0;
  for (let i = 0; i < idx.length; i++) { const o = idx[i]; if (remap[o] === 0xffffffff) remap[o] = unique++; compact[i] = remap[o]; }
  if (unique > 65535) throw new Error('LOD ' + target + ' needs ' + unique + ' vertices: more than a uint16 index buffer holds');
  const pos = new Int16Array(unique * 3), uv = new Uint16Array(unique * 2);
  for (let o = 0; o < P.count; o++) {
    const to = remap[o]; if (to === 0xffffffff) continue;
    for (let k = 0; k < 3; k++) pos[to * 3 + k] = Math.max(-32767, Math.min(32767, Math.round(((P.data[o * 3 + k] - P.min[k]) / span[k]) * 65534 - 32767)));
    uv[to * 2] = Math.max(0, Math.min(65535, Math.round(U.data[o * 2] * 65535)));
    uv[to * 2 + 1] = Math.max(0, Math.min(65535, Math.round((1 - U.data[o * 2 + 1]) * 65535)));
  }
  // Vertex-cache order: reorderMesh rewrites `compact` in place and returns remap[old] = new.
  const [fetchRemap, fetched] = MeshoptEncoder.reorderMesh(compact, true);
  const pos2 = new Int16Array(fetched * 3), uv2 = new Uint16Array(fetched * 2);
  for (let o = 0; o < unique; o++) {
    const to = fetchRemap[o]; if (to === 0xffffffff) continue;
    for (let k = 0; k < 3; k++) pos2[to * 3 + k] = pos[o * 3 + k];
    uv2[to * 2] = uv[o * 2]; uv2[to * 2 + 1] = uv[o * 2 + 1];
  }
  const index = Uint16Array.from(compact);
  const dPos = delta(pos2, Int16Array), dUv = delta(uv2, Uint16Array), dIdx = delta(index, Uint16Array);
  // Self-check on exactly what the package decodes to: the surface area has to survive the round trip.
  const round = undelta(delta(pos2, Int16Array)), checkIdx = undelta(delta(index, Uint16Array));
  const deq = new Float32Array(fetched * 3);
  for (let i = 0; i < fetched; i++) for (let k = 0; k < 3; k++) deq[i * 3 + k] = P.min[k] + ((round[i * 3 + k] + 32767) / 65534) * span[k];
  const ratio = area(deq, checkIdx) / sourceArea;
  if (!(ratio > 0.8 && ratio < 1.2)) throw new Error('LOD ' + target + ' surface ratio ' + ratio.toFixed(3) + ': the packed vertex table is scrambled');
  lods.push({ t: index.length / 3, n: fetched, p: b64(new Uint8Array(dPos.buffer)), u: b64(new Uint8Array(dUv.buffer)), i: b64(new Uint8Array(dIdx.buffer)) });
  console.log('LOD target ' + target + ': ' + index.length / 3 + ' tris, ' + fetched + ' verts, error ' + (err * 100).toFixed(3) + '%, surface ratio ' + ratio.toFixed(4));
}

const out = { v: 2, min: P.min, max: P.max, tris: triCount, lods };
const js = 'window.__BF_ASSETS=window.__BF_ASSETS||{};window.__BF_ASSETS.hero=' + JSON.stringify(out) + ';' + String.fromCharCode(10);
await mkdir(new URL('assets/packed/', root), { recursive: true });
await writeFile(new URL('assets/packed/hero-geom.js', root), js);
await writeFile(new URL('assets/packed/hero-basecolor.jpg', root), jpeg);
console.log('hero-geom.js ' + js.length + ' bytes; basecolor ' + jpeg.length + ' bytes; source ' + triCount + ' tris');