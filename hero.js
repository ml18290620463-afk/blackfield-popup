import {asset} from './asset-loader.js';
import {gunzipSync} from 'fflate';
import * as THREE from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
// The supplied GLB is the sole source of character geometry and artwork.
export async function makeGirl(H){
 // Transport compression only: unpack the exact original GLB bytes, retaining all artwork/geometry.
 const packed=await asset('./assets/hero/hero.glb.gz','arrayBuffer');
 const bytes=gunzipSync(new Uint8Array(packed));
 const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'./assets/hero/');
 const root=new THREE.Group(),body=new THREE.Group(),model=gltf.scene;root.add(body);body.add(model);
 let box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3());
 const scale=3.6/size.y;model.scale.multiplyScalar(scale);model.updateMatrixWorld(true);
 box.setFromObject(model);const center=box.getCenter(new THREE.Vector3());model.position.sub(new THREE.Vector3(center.x,box.min.y,center.z));model.updateMatrixWorld(true);
 const uniforms={uGait:{value:0},uPhase:{value:0},uTime:{value:0},uSpeed:{value:0},uTurn:{value:0},uMoveDir:{value:new THREE.Vector3(0,0,1)}};
 const declaration=`uniform float uTime,uSpeed,uTurn,uGait,uPhase; uniform vec3 uMoveDir; attribute vec3 heroRest;
 vec3 heroWind(vec3 p){
 float radial=length(p.xz);
 float cape=smoothstep(.43,.82,radial)*smoothstep(.48,.8,p.y)*(1.-smoothstep(1.9,2.25,p.y));
 float ribbon=smoothstep(.82,1.1,abs(p.x))*smoothstep(1.3,1.6,p.y)*(1.-smoothstep(2.65,2.95,p.y));
 float wave=sin(uTime*1.7-p.y*4.5+p.x*1.8);
 vec3 d=-uMoveDir*(cape*(.016*wave+.15*uSpeed)+ribbon*(.035*wave+.20*uSpeed));
 d.y=cape*(.012*sin(uTime*1.3+p.x*3.)+.065*uSpeed)+ribbon*.025*wave;
 d.x+=(cape+ribbon)*clamp(uTurn,-2.,2.)*.035+ ribbon*.035*sin(uTime*2.-p.y*5.);
 // Smoothly attach each alternating foot to the hidden upper leg. Source UVs stay untouched.
 float leg=(1.-smoothstep(.44,.95,p.y))*(1.-smoothstep(.48,.66,abs(p.x)));
 float phase=uPhase+(p.x<0.?3.14159265:0.);
 d.z+=cos(phase)*.25*uGait*leg;
 d.y+=pow(max(0.,sin(phase)),1.5)*.16*uGait*leg;
 return d;
 }`;
 // Soft character-only fill keeps the supplied face and ivory cloth readable.
 const portraitFill=new THREE.DirectionalLight('#FFF2DF',1.65);portraitFill.layers.set(1);H.scene.add(portraitFill,portraitFill.target);
 let meshes=0,vertices=0;
 model.traverse(mesh=>{if(!mesh.isMesh)return;meshes++;mesh.layers.enable(1);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;
 const pos=mesh.geometry.attributes.position,rest=new Float32Array(pos.count*3),v=new THREE.Vector3();
 for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);rest.set(v.toArray(),i*3);}vertices+=pos.count;
 mesh.geometry.setAttribute('heroRest',new THREE.BufferAttribute(rest,3));
 // Convert a displacement in calibrated character units to this mesh's local units.
 const inv=new THREE.Matrix3().setFromMatrix4(mesh.matrixWorld).invert();
 const inject=mat=>{mat.onBeforeCompile=shader=>{Object.assign(shader.uniforms,uniforms,{heroInverse:{value:inv}});shader.vertexShader=declaration+'\nuniform mat3 heroInverse;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed += heroInverse * heroWind(heroRest);');};mat.customProgramCacheKey=()=> 'supplied-hero-gait-v2';};
 for(const mat of (Array.isArray(mesh.material)?mesh.material:[mesh.material])){if(mat.map){mat.map.anisotropy=Math.min(8,H.renderer.capabilities.getMaxAnisotropy());mat.map.needsUpdate=true;}mat.aoMapIntensity=.22;mat.roughness=.94;mat.roughnessMap=null;mat.metalness=0;mat.metalnessMap=null;mat.envMapIntensity=.08;if('clearcoat'in mat)mat.clearcoat=0;inject(mat);}
 mesh.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});inject(mesh.customDepthMaterial);
 mesh.customDistanceMaterial=new THREE.MeshDistanceMaterial();inject(mesh.customDistanceMaterial);
 });
 const mixer=gltf.animations.length?new THREE.AnimationMixer(model):null;
 const actions=gltf.animations.map(c=>({action:mixer.clipAction(c).play(),idle:/idle|stand/i.test(c.name)}));
 let speed=0,omega=0,lastTime=-1,lastPos=null,lastYaw=0,turnAt=-100,turnBase=0;
 function stride(walked,gait){uniforms.uPhase.value=walked*Math.PI/.65;uniforms.uGait.value=gait;}
 function turn(t){turnAt=t;turnBase=body.rotation.y;}
 function update(t,dt,h){if(!h)return;portraitFill.position.copy(H.camera.position).sub(h.group.position).setY(0).normalize().multiplyScalar(7).add(h.group.position);portraitFill.position.y=h.group.position.y+2.5;portraitFill.target.position.copy(h.group.position).add(new THREE.Vector3(0,1.8,0));dt=Math.max(.001,Math.min(.05,dt));if(lastTime<0||t<lastTime){lastPos=h.group.position.clone();lastYaw=h.group.rotation.y;speed=omega=0;if(t<lastTime){turnAt=-100;body.rotation.y=0;}}
 const raw=h.group.position.distanceTo(lastPos)/dt;speed+=(raw-speed)*(1-Math.exp(-dt*8));lastPos.copy(h.group.position);
 if(t-turnAt<1.1){const u=THREE.MathUtils.clamp((t-turnAt)/1.1,0,1);body.rotation.y=turnBase+Math.PI*u*u*(3-2*u);}
 else if(turnAt>-100){body.rotation.y=turnBase+Math.PI;turnAt=-100;}
 // The harness controls movement heading; remove the inspection offset when walking resumes.
 if(raw>.08){turnAt=-100;body.rotation.y=THREE.MathUtils.lerp(body.rotation.y,Math.round(body.rotation.y/(Math.PI*2))*Math.PI*2,1-Math.exp(-dt*12));}
 const yaw=h.group.rotation.y+body.rotation.y,d=Math.atan2(Math.sin(yaw-lastYaw),Math.cos(yaw-lastYaw));omega+=(d/dt-omega)*(1-Math.exp(-dt*7));lastYaw=yaw;
 uniforms.uTime.value=t;uniforms.uSpeed.value=Math.min(speed/3,1);uniforms.uTurn.value=omega;
 if(mixer){actions.forEach(({action,idle})=>action.setEffectiveWeight(idle?1-uniforms.uSpeed.value:uniforms.uSpeed.value));mixer.update(dt);}
 // Keep the lowest sole on the ground; subtle bob is upward only.
 body.position.y=Math.abs(Math.sin(uniforms.uPhase.value))*.009*uniforms.uGait.value;
 lastTime=t;
 }
 return {root,stride,turn,update,state:()=>({source:'assets/hero/hero.glb',height:3.6,ground:0,meshes,vertices,animations:gltf.animations.length,speed,angularVelocity:omega,facing:body.rotation.y,gait:uniforms.uGait.value,phase:uniforms.uPhase.value,collisionCoverage:'cardClips does not test imported triangle meshes'})};
}
