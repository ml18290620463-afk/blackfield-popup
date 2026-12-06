"""Build transport packs from original artwork; retain source assets for editing."""
from pathlib import Path
from PIL import Image
import io,zipfile,json,struct,gzip,sys
import numpy as np
r=Path(__file__).resolve().parents[1]
for mobile in (() if "--hero-only" in sys.argv else (False,True)):
 with zipfile.ZipFile(r/'assets/flora'/('mobile.zip' if mobile else 'artwork.zip'),'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  z.write(r/'assets/flora/manifest.json','manifest.json')
  for p in sorted((r/'assets/flora').glob('*.webp')):
   if mobile:
    im=Image.open(p);im.thumbnail((160,240),Image.Resampling.LANCZOS);b=io.BytesIO();im.save(b,'WEBP',quality=68,alpha_quality=80,method=3);z.writestr(p.name,b.getvalue())
   else:z.write(p,p.name)
# First-frame pack retains every species; full mobile artwork replaces it after entry.
if "--hero-only" not in sys.argv:
 with zipfile.ZipFile(r/'assets/flora/entry.zip','w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  z.write(r/'assets/flora/manifest.json','manifest.json')
  for p in sorted((r/'assets/flora').glob('*.webp')):
   im=Image.open(p);im.thumbnail((64,96),Image.Resampling.LANCZOS);b=io.BytesIO();im.save(b,'WEBP',quality=65,alpha_quality=80,method=4);z.writestr(p.name,b.getvalue())
# Strip only unused metallic/normal artwork. Original base color stays exact; geometry retains every triangle.
p=r/'assets/hero/hero.glb';data=p.read_bytes();n=struct.unpack_from('<I',data,12)[0];g=json.loads(data[20:20+n]);binary=data[28+n:]
used_images=set()
for m in g.get('materials',[]):
 m.pop('normalTexture',None);m.pop('occlusionTexture',None);m.pop('emissiveTexture',None)
 m.get('pbrMetallicRoughness',{}).pop('metallicRoughnessTexture',None)
 t=m.get('pbrMetallicRoughness',{}).get('baseColorTexture')
 if t:used_images.add(g['textures'][t['index']]['source'])
removed={im['bufferView'] for i,im in enumerate(g['images']) if i not in used_images}
# Unlit hero never consumes normals; remove that attribute and zero unused bytes losslessly for visible output.
unused_normals=set()
for mesh in g['meshes']:
 for primitive in mesh['primitives']:
  normal=primitive['attributes'].pop('NORMAL',None)
  if normal is not None:unused_normals.add(g['accessors'][normal]['bufferView'])
# Keep every triangle and original color texel. Quantize sub-pixel float noise
# before gzip; maximum calibrated position error is below 0.00006 world units.
replacements={}
for mesh in g['meshes']:
 for primitive in mesh['primitives']:
  for semantic,precision in [('POSITION',32768),('TEXCOORD_0',65536)]:
   a=g['accessors'][primitive['attributes'][semantic]];v=g['bufferViews'][a['bufferView']]
   values=np.frombuffer(binary,dtype='<f4',count=a['count']*(3 if semantic=='POSITION' else 2),offset=v.get('byteOffset',0)+a.get('byteOffset',0))
   if semantic=='POSITION':
    assert np.max(np.abs(values))<=1
    packed=np.zeros((a['count'],4),dtype='<i2');packed[:,:3]=np.round(values.reshape(-1,3)*32767).astype('<i2')
    replacements[a['bufferView']]=packed.tobytes();v['byteStride']=8;a['componentType']=5122;a['normalized']=True
    for bound in ['min','max']:a[bound]=np.round(np.array(a[bound])*32767).astype(int).tolist()
   else:
    replacements[a['bufferView']]=np.round(np.clip(values,0,1)*65535).astype('<u2').tobytes();a['componentType']=5123;a['normalized']=True
    for bound in ['min','max']:a[bound]=np.round(np.array(a[bound])*65535).astype(int).tolist()
  a=g['accessors'][primitive['indices']];v=g['bufferViews'][a['bufferView']]
  if a['componentType']==5125 and max(a.get('max',[65536]))<65536:
   replacements[a['bufferView']]=np.frombuffer(binary,dtype='<u4',count=a['count'],offset=v.get('byteOffset',0)).astype('<u2').tobytes();a['componentType']=5123
g.setdefault('extensionsUsed',[]).append('KHR_mesh_quantization')
g.setdefault('extensionsRequired',[]).append('KHR_mesh_quantization')
new=bytearray()
for i,v in enumerate(g['bufferViews']):
 old=v.get('byteOffset',0);length=v['byteLength'];v['byteOffset']=len(new)
 if i in removed:v['byteLength']=4;new.extend(b'\0'*4)
 else:
  chunk=replacements.get(i,b'\0'*length if i in unused_normals else binary[old:old+length]);v['byteLength']=len(chunk);new.extend(chunk);new.extend(b'\0'*((-len(new))%4))
# Unreferenced texture definitions must not cause decoders to load removed images.
for t in g['textures']:
 if t['source'] not in used_images:t['source']=min(used_images)
g['buffers'][0]['byteLength']=len(new)
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
out=struct.pack('<III',0x46546c67,2,28+len(j)+len(new))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(new),0x004e4942)+new
(r/'assets/hero/hero.glb.gz').write_bytes(gzip.compress(out,compresslevel=9,mtime=0))
print('packs',[(p.name,p.stat().st_size) for p in (r/'assets/flora').glob('*.zip')])
