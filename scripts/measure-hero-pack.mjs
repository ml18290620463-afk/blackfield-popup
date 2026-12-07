// Measures how many bytes each hero LOD costs under the current packing and under delta-encoded packing.
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';

const root = new URL('../', import.meta.url);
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
const span = [0, 1, 2].map((k) => P.max[k] - P.min[k]);
await MeshoptSimplifier.ready; await MeshoptEncoder.ready;

const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return Buffer.from(s, 'binary').toString('base64'); };
const gz = (s) => gzipSync(Buffer.from(s, 'utf8'), { level: 9 }).length;
const delta = (arr, Type) => { const out = new Type(arr.length); let prev = 0; for (let i = 0; i < arr.length; i++) { out[i] = (arr[i] - prev) & 0xffff; prev = arr[i]; } return out; };

function pack(target, optimize) {
  const [idx, err] = MeshoptSimplifier.simplify(I.data, P.data, 3, target * 3, 0.004, ['LockBorder']);
  const remap = new Uint32Array(P.count).fill(0xffffffff); let unique = 0;
  for (let i = 0; i < idx.length; i++) { const o = idx[i]; if (remap[o] === 0xffffffff) remap[o] = unique++; }
  const order = new Uint32Array(idx.length); for (let i = 0; i < idx.length; i++) order[i] = remap[idx[i]];
  const pos = new Int16Array(unique * 3), uv = new Uint16Array(unique * 2);
  for (let o = 0; o < P.count; o++) {
    const to = remap[o]; if (to === 0xffffffff) continue;
    for (let k = 0; k < 3; k++) pos[to * 3 + k] = Math.max(-32767, Math.min(32767, Math.round(((P.data[o * 3 + k] - P.min[k]) / span[k]) * 65534 - 32767)));
    uv[to * 2] = Math.max(0, Math.min(65535, Math.round(U.data[o * 2] * 65535)));
    uv[to * 2 + 1] = Math.max(0, Math.min(65535, Math.round((1 - U.data[o * 2 + 1]) * 65535)));
  }
  if (optimize) {
    const [r2, n2] = MeshoptEncoder.reorderMesh(order, true);
    const pos2 = new Int16Array(n2 * 3), uv2 = new Uint16Array(n2 * 2);
    for (let o = 0; o < unique; o++) { const to = r2[o]; if (to === 0xffffffff) continue;
      for (let k = 0; k < 3; k++) pos2[to * 3 + k] = pos[o * 3 + k];
      uv2[to * 2] = uv[o * 2]; uv2[to * 2 + 1] = uv[o * 2 + 1]; }
    return { tris: order.length / 3, verts: n2, err, pos: pos2, uv: uv2, idx: Uint16Array.from(order) };
  }
  return { tris: order.length / 3, verts: unique, err, pos, uv, idx: Uint16Array.from(order) };
}

const rows = [];
for (const target of [30000, 48000, 60000, 9000]) {
  for (const optimize of [false, true]) {
    const m = pack(target, optimize);
    const plain = b64(new Uint8Array(m.pos.buffer)) + b64(new Uint8Array(m.uv.buffer)) + b64(new Uint8Array(m.idx.buffer));
    const dp = delta(m.pos, Int16Array), du = delta(m.uv, Uint16Array), di = delta(m.idx, Uint16Array);
    const coded = b64(new Uint8Array(dp.buffer)) + b64(new Uint8Array(du.buffer)) + b64(new Uint8Array(di.buffer));
    rows.push({ target, optimize, tris: m.tris, verts: m.verts, err: +(m.err * 100).toFixed(3),
      plainB64: plain.length, plainGz: gz(plain), deltaB64: coded.length, deltaGz: gz(coded) });
  }
}
console.table(rows);