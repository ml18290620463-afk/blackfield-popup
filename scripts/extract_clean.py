from pathlib import Path
import cv2,numpy as np,json
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'assets/flora';FR=ROOT/'frames'
SRC=Path('/Users/leeyto/Desktop/blackfield-refs/clean-sheets')
if not SRC.is_dir():SRC=SRC.parent
records=[];checks=[]
for sheet in range(1,7):
 src=next(SRC.glob(f'flora-clean-{sheet}.*'));rgb=np.array(Image.open(src).convert('RGB'));v=rgb.astype(np.float32);deficit=255-v.min(2);chroma=v.max(2)-v.min(2)
 n,labels,stats,centroids=cv2.connectedComponentsWithStats((deficit>10).astype('uint8'),8)
 main=sorted(sorted(range(1,n),key=lambda k:stats[k,4],reverse=True)[:4],key=lambda k:centroids[k,0])
 # Distance to connected silhouettes, not quarter-width crops: neighbouring bounding boxes may overlap.
 masks=[(labels==k).astype('uint8') for k in main]
 for k in range(1,n):
  if k in main or stats[k,4]<150:continue
  target=int(np.argmin([abs(centroids[k,0]-centroids[j,0]) for j in main]));masks[target][labels==k]=1
 distances=np.stack([cv2.distanceTransform(1-m,cv2.DIST_L2,5) for m in masks]);owner=distances.argmin(0);near=distances.min(0)
 # White regions include enclosed genuine holes. Non-white faint washes remain continuous.
 alpha=np.clip((deficit-3)/25,0,1)**.65
 alpha[(near>3)|(deficit<=3)]=0
 if sheet==4:alpha[(chroma<3)&(deficit<13)&(near>0)]=0
 for j in range(4):
  a=alpha*(owner==j);a[distances[j]>3]=0
  interior=cv2.erode(masks[j],np.ones((5,5),np.uint8))
  _,nearest=cv2.distanceTransformWithLabels(1-interior,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
  sy,sx=np.where(interior);reference=deficit[sy,sx][np.clip(nearest-1,0,len(sy)-1)]
  edge=(a>0)&(interior==0)
  a[edge]=np.minimum(a[edge],np.clip((deficit[edge]-3)/np.maximum(reference[edge]-3,1),0,1))
  # Pale lotus: enclosed white washes inside the upper flower silhouettes are paper,
  # whereas the open background and lower stem loops remain transparent.
  if sheet==3 and j==2:
   closed=cv2.morphologyEx(masks[j],cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
   contours,_=cv2.findContours(closed,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
   filled=np.zeros_like(closed);cv2.drawContours(filled,contours,-1,1,-1)
   protected=(filled>0)&(np.indices(a.shape)[0]<535)&(a<.3)
   a[protected]=.3
  ys,xs=np.where(a>.02);x0=max(0,xs.min()-6);x1=min(rgb.shape[1],xs.max()+7);y0=max(0,ys.min()-6);y1=min(rgb.shape[0],ys.max()+7)
  fg=np.clip((v-(1-a[:,:,None])*255)/np.maximum(a[:,:,None],1/255),0,255);rgba=np.dstack((fg,np.rint(a*255))).astype('uint8')[y0:y1,x0:x1];idx=(sheet-1)*4+j+1
  Image.fromarray(rgba).save(OUT/f'color_{idx:02}.png')
  gray=cv2.cvtColor(rgba[:,:,:3],cv2.COLOR_RGB2GRAY);tone=cv2.createCLAHE(2,(8,8)).apply(gray)/255;vein=np.clip(np.hypot(cv2.Sobel(gray,cv2.CV_32F,1,0),cv2.Sobel(gray,cv2.CV_32F,0,1))/400,0,1)
  ink=np.clip(.5*tone+.5*vein,0,1);black=rgba.copy();black[:,:,:3]=np.array([28,31,36])+ink[:,:,None]*[70,75,82];Image.fromarray(black).save(OUT/f'black_{idx:02}.png')
  contours,_=cv2.findContours((rgba[:,:,3]>50).astype('uint8'),cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE);contours=[cv2.approxPolyDP(c,.5,True)[:,0,:].tolist() for c in contours if cv2.contourArea(c)>2]
  records.append(dict(id=idx,width=rgba.shape[1],height=rgba.shape[0],source=src.name,crop=[int(x0),int(y0),int(x1),int(y1)],contours=contours))
  checks.append(dict(id=idx,alpha_identical=bool(np.array_equal(black[:,:,3],rgba[:,:,3])),foreground_pixels=int((rgba[:,:,3]>0).sum()),translucent_pixels=int(((rgba[:,:,3]>0)&(rgba[:,:,3]<255)).sum())))
for kind,name in [('color','cutouts_check.png'),('black','black_cutouts_check.png')]:
 canvas=Image.new('RGB',(2400,1760));d=ImageDraw.Draw(canvas)
 for i in range(24):
  x=i%6*400;y=i//6*440
  for half,bg in enumerate(['#30343a','#e7ded0']):
   d.rectangle((x+half*200,y,x+(half+1)*200,y+440),fill=bg);im=Image.open(OUT/f'{kind}_{i+1:02}.png');im.thumbnail((188,404),Image.Resampling.LANCZOS);canvas.paste(im,(x+half*200+(200-im.width)//2,y+430-im.height),im)
  d.text((x+8,y+7),f'{i+1:02}',fill='white')
 canvas.save(FR/name)
(OUT/'manifest.json').write_text(json.dumps(records));(FR/'cutouts_validation.json').write_text(json.dumps(dict(source=str(SRC),method='connected silhouette ownership; continuous white-distance alpha; inverse white matte',assets=checks,visual_review='pending'),indent=2))
print('Extracted 24 pairs; alpha identical:',all(c['alpha_identical'] for c in checks))
