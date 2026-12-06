from pathlib import Path
import zipfile,json
r=Path(__file__).resolve().parents[1];files=[]
for p in r.rglob('*'):
 if not p.is_file():continue
 rel=p.relative_to(r);parts=rel.parts
 if str(rel) in ['index.html','style.css','app.js','boot.js']:files.append(p)
 
 elif str(rel)=='assets/ui/cover.webp':files.append(p)
 elif str(rel)=='assets/hero/hero.glb.gz':files.append(p)
 elif parts[:2]==('assets','flora') and (p.suffix=='.webp' or p.name=='manifest.json.gz'):files.append(p)
zpath=r/'releases/blackfield-5mb-preview.zip'
zpath.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(zpath,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for p in files:z.write(p,p.relative_to(r))
print(zpath,zpath.stat().st_size,len(files))
