import {asset} from './asset-loader.js';
import * as THREE from 'three';
import {imageCard} from './lib/paperkit-3d.js';
export const floraReveal={value:0},floraIntro={value:1},floraTime={value:0};
export async function loadFlora(paper){
 const {unzipSync,strFromU8}=await import('fflate');
 const mobile=matchMedia('(pointer: coarse)').matches;
 const packed=unzipSync(new Uint8Array(await asset(`./assets/flora/${mobile?'entry':'artwork'}.zip`,'arrayBuffer')));
 const manifest=JSON.parse(strFromU8(packed['manifest.json']));
 const decoded=await Promise.all(Array.from({length:24},(_,i)=>Promise.all(['black','color'].map(async k=>{
  const blob=new Blob([packed[`${k}_${String(i+1).padStart(2,'0')}.webp`]],{type:'image/webp'});
  const url=URL.createObjectURL(blob);
  try{return await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url;});}finally{URL.revokeObjectURL(url);}
 }))));
 const cards=await Promise.all(manifest.map(async rec=>{
  const [black,color]=decoded[rec.id-1];
  return doubleSidedImageCard(black,color,rec,paper);
 }));
 if(mobile){
  // Upgrade shared textures after first usable frame, never gate interaction on detail.
  setTimeout(async()=>{try{
   const full=unzipSync(new Uint8Array(await asset('./assets/flora/mobile.zip','arrayBuffer')));
   for(let i=0;i<cards.length;i++){
    const textures=cards[i].artTextures;
    for(let k=0;k<2;k++){
     const name=`${k?'color':'black'}_${String(i+1).padStart(2,'0')}.webp`;
     const url=URL.createObjectURL(new Blob([full[name]],{type:'image/webp'}));
     try{const img=new Image();img.src=url;await img.decode();textures[k].dispose();textures[k].image=img;textures[k].needsUpdate=true;}finally{URL.revokeObjectURL(url);}
    }
    await new Promise(resolve=>setTimeout(resolve,32));
   }
  }catch(error){console.warn('Detail upgrade deferred',error.message);}},3500);
 }
 return cards;
}
export function doubleSidedImageCard(black,color,rec,paper){
 const height=4.3,thickness=height*.004,width=height*rec.width/rec.height;
 const card=imageCard(black,{height,thickness,paper,back:color,alphaTest:.035,tooth:0,contact:0,rim:0});
 const slab=card.children[0],front=slab.children[0],back=slab.children[1];
 slab.remove(...slab.children.slice(2));
 const tex=new THREE.Texture(color);tex.colorSpace=THREE.SRGBColorSpace;tex.needsUpdate=true;back.material.map=tex;
 for(const mesh of [front,back]){mesh.receiveShadow=false;mesh.material.side=THREE.FrontSide;mesh.material.normalScale?.set(.04,.04);mesh.material.alphaToCoverage=true;mesh.material.needsUpdate=true;}
 // Both original images share exact alpha; reveal color continuously without changing geometry.
 const blackTex=front.material.map;
 card.artTextures=[blackTex,tex];
 for(const mesh of [front,back]){
  const mat=mesh.material,base=mat.onBeforeCompile;
  mat.onBeforeCompile=shader=>{
   base(shader);
   shader.uniforms.uFloraReveal=floraReveal;
   shader.uniforms.uDesktopDepth={get value(){return innerWidth>=innerHeight?1:0;}};
   shader.uniforms.uFloraIntro=floraIntro;shader.uniforms.uFloraTime=floraTime;
   shader.vertexShader='varying vec3 vFloraWorld;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFloraWorld=(modelMatrix*vec4(position,1.)).xyz;');
   shader.uniforms.uOriginalColor={value:tex};
   shader.uniforms.uOriginalBlack={value:blackTex};
   shader.fragmentShader='varying vec3 vFloraWorld; uniform float uDesktopDepth; uniform float uFloraIntro,uFloraTime; uniform float uFloraReveal; uniform sampler2D uOriginalColor; uniform sampler2D uOriginalBlack;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    // Distance lowers background ink contrast only; no blur or full-frame haze.
    float desktopDepth = uDesktopDepth;
    float recession = smoothstep(30.0, 53.0, length(cameraPosition-vFloraWorld))*desktopDepth;
    float luminance = dot(outgoingLight, vec3(.2126,.7152,.0722));
    outgoingLight = mix(outgoingLight, vec3(luminance), recession*.16);
    outgoingLight = mix(outgoingLight, vec3(.58,.55,.49), recession*.22);
    #include <opaque_fragment>
   `);
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
    vec4 ink=texture2D(uOriginalBlack,vMapUv);
    vec4 art=texture2D(uOriginalColor,vMapUv);
    diffuseColor *= mix(ink,art,mix(uFloraReveal,smoothstep(-3.,4.,vFloraWorld.x+0.6*sin(vFloraWorld.z*.18+uFloraTime*.35)),uFloraIntro));
   #endif`);
  };
  mat.customProgramCacheKey=()=> 'flora-depth-v4';
 }
 // Closed contour walls include internal cut holes, with no crossed billboards.
 const positions=[];
 const point=(p,z)=>[(p[0]/rec.width-.5)*width,(1-p[1]/rec.height)*height,z];
 for(const contour of rec.contours)for(let i=0;i<contour.length;i++){
  const p=contour[i],q=contour[(i+1)%contour.length];
  const a=point(p,-thickness/2),b=point(q,-thickness/2),c=point(q,thickness/2),d=point(p,thickness/2);
  positions.push(...a,...b,...c,...a,...c,...d);
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.computeVertexNormals();
 const edge=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:'#B9A78D',side:THREE.DoubleSide}));edge.castShadow=true;edge.receiveShadow=false;card.add(edge);
 // Matte transmission approximation brightens thin artwork without exposing the other face.
 back.material.emissiveMap=tex;back.material.emissive.set('#b7a58b');back.material.emissiveIntensity=0;
 card.name=`flora-${rec.id}`;card.userData.species=rec.id;return card;
}
