/* PAPER SPEC

BRIEF      《黑色田野》双面微距纸艺花海交互网页；主题为多元视角与回头看见希望；初始冷寂、克制、孤独，回头 180° 后豁然开朗、温暖而富有生命力；必须具备无边沙地、双面植物群落、可漫步 3D 纸片旅人、丝滑 180° 回头运镜与光温配乐渐变；严禁出现天空、地平线、展厅墙面、河流、草坪或塑料光泽。
SUBJECT    一望无际的浅暖细沙上插满数以百计的 19 世纪复古植物图鉴镂空双面卡纸花，中央蜿蜒小径上走着一位象牙白分片斗篷、戴绛朱红折纸斗笠与胡桃棕短靴的 3D 小女孩。
STOCK      哑光纤维艺术卡纸（双面印刷，带细腻压纹）；沙地为微颗粒暖白棉纸质感；旅人为挺括手工折纸卡纸。
PALETTE    严格区分沙地、黑面、彩面三套层级（全部为哑光纸墨色，无荧光、无纯黑纯白）：
           - 沙地主色: #E7DED0 (亮部浅暖沙) / #D5C8B5 (暗部沙纹)
           - 黑面蚀刻色（+Z 面）: #1E2126 (深炭墨底) / #323740 (蚀刻叶脉中灰) / #555B66 (细微压痕高光)
           - 彩面水彩色（-Z 面，高对比宝石色系分层套印）: 朱红 #C9422C、孔雀青 #257F8C、品红玫瑰 #B83A67、藤黄暖金 #D89B28、深翠绿 #38754A、紫罗兰 #6E4785、花蕊米白 #F4ECE1、勾边深墨 #232024
           - 旅人配色: 米白风衣 #EFE9DD、深暖褐靴帽 #4A3D35、暖赭围巾 #B95835（在黑白与彩色两侧均清晰可读）
           - 阴影色（严禁纯灰/黑）: 黑面状态偏冷灰蓝 #7A828F；彩面状态偏暖浅褐 #9C836B
LIGHT      单侧低角度柔主光（方位角 52°、仰角 46°）+ 1/3 正面柔补光，完全哑光（wrap ~0.3，高光过曝像素 < 1%）。通过 H.mixMood 随镜头水平角度连续插值光温：黑面（0°）偏微冷阴天美术馆散射光（#DCE3EC），彩面（180°）转为柔和暖日光（#FFF1DC），过渡克制自然，不使用整屏彩色滤镜或雾效。
LENS       长焦移轴微距镜头（垂直 FOV 26°–28°，默认俯角 42°–46°）；沙地铺满四边无边界；中央 38%–45% 画面清晰锐利（对焦在旅人及周围花丛），画面顶部与底部渐进虚化至 14–18px 半径（1080p）；前景底部边缘刻意放置若干超大虚化纸花以强化微距尺度和沉浸感。
FORMAT     响应式浏览器交互网页，以 16:9 (1600x900) 创作世界并兼容 1440px 桌面端与 390px 移动端竖屏（通过短边锁定焦距与安全区适配）。
GROUND     扁平延展的无边细沙海，表面用程序化细颗粒纤维与极柔和的沙波印痕构成，中间留出一条自然弯曲两次的浅沙小径供旅人步行；无水体、无硬直线边缘、无抬高地形块。
LAYOUT     中央微偏心的 S 形浅沙小径为引导线，两侧按“4–8 株不同物种组成的自然花簇 + 呼吸感沙地留白”密布 300 株双面纸花（清晰焦段内 barePct <= 55%，避免空旷与机械网格感）。直接采用 clean-sheets 的 24 种原图透明裁片轮廓（球状大丽/菊花、伞形花序、羽状蕨类、风铃草、罂粟果、荆棘细枝、宽叶灌木等），每种做 3–4 个尺寸与微倾变体，同款间距 >= 3 倍花宽。
MOTION     1) 开场折起：按由近及远错峰 0.05–0.08s，经 FlapSpring 铰链旋转立起（8%–12% 过冲，1 秒内回稳）；
           2) 旅人行走：四肢随行走距离自然摆动，转身面向行进方向，身体各纸片零穿模；旅人经过花朵附近时，触发花朵轻微的碰触回弹摆动；
           3) 视角翻转：支持自由水平拖拽 360° 环绕，以及点击「回头看」触发 2.2 秒缓动 180° 弧线运镜（glideSchedule + checkContinuity）；支持点击单朵近景花朵进入/退出「蹲下细看」低角度微距特写。
LIFE       3 种克制的环境生命元素：1) 极其缓慢轻柔的微风波纹拂过花海（振幅克制）；2) 浅景深光柱中缓慢漂浮的极少量微尘/纸屑粒子；3) 仅在转向彩面视角时，偶尔有 2–3 只极小的折纸飞蛾/蝴蝶在花丛上方低速掠过。
TYPES      花草：自定义双面加厚印刷卡纸（doubleSidedCard，正面炭黑蚀刻 printCard + 背面多层水彩套印 printCard，共享精确裁剪轮廓，外沿有 1.5–2px 深色切边与单侧受光细亮边）；旅人：20 张折叠纸片组成的 3D 纸偶；地面：多层程序化沙纹底页 + WalkField 行走引导区；UI：遵循 paper-ui.md 的极简压纹纸签按钮。
SOUND      默认静音开关（用户首次交互后淡入启用）；使用 lib/paper-sound.js 与 lib/paper-music.js。黑面时仅有极轻的沙地脚步声与稀疏微风纸张摩挲声；经过 90° 视角翻转时响起一声低暖轻柔的纸页翻动声；进入彩面后，缓慢淡入稀疏温暖的毡音钢琴和弦（纸声峰值低于音乐 16–20 dB，暖低频能量 >= 80%）。
BANNED     禁止使用 crossCard；禁止天空、地平线、展厅墙面与边框；禁止塑料反光/高光过曝；禁止纯黑无纹理的死黑剪影（黑面必须可见蚀刻叶脉层次）；禁止全周白色贴纸描边；禁止机械网格排布与克隆感；禁止乡村绿色草地和河流。
QA         必须使用固定时钟（restart / step）捕获并验收：1) ?test 双面单卡的 0°/90°/180° 三角度材质验证图；2) 完整场景的 0°（黑面全景）、90°（侧面临界）、180°（彩面回头）、midrise（折起中段）与近景花朵特写，以及 1440px 与 390px 两个视口布局检查。


*/
import * as THREE from 'three';
import * as P2 from './lib/paperkit-2d.js';
import {glideSchedule,polarCameraPos,checkContinuity} from './lib/paper-motion.js';
import {createFlora,floraReveal,floraIntro,floraTime} from './flora.js';
import {makeGirl} from './hero.js';
import {directionalLighting} from './directional-light.js';
import {createHarness} from './harness.js';
import {loadImage,loadScript} from './assets.js';
import {Q,initQuality,createGovernor} from './quality.js';

export async function startScene(){
const Q0=new URLSearchParams(location.search), TEST=Q0.has('test');
initQuality(Q0.has('tier')?Number(Q0.get('tier')):undefined);
const mobile=Q.coarse,poolX=Q.poolX,poolZ=Q.poolZ,spanX=poolX*2+1,spanZ=poolZ*2+1;
// Every package file is requested before the renderer exists, so the reads overlap with the engine build.
const floraData=loadScript('./assets/flora-data.js'),atlasImage=loadImage('./assets/flora-atlas.webp');
const heroGeom=loadScript('./assets/hero-geom.js'),heroImage=loadImage('./assets/hero-basecolor.webp');
window.__sceneBoot?.stage('renderer');
const H=createHarness({ground:'#E7DED0',stock:'#f3efe7',bounds:{x0:-110,x1:110,z0:-110,z1:110},view:{pitch:44,dist:TEST?24:65,fov:27,target:[0,1,0]},testView:{dist:24,target:[0,2,0]},heroHeight:3.6,play:true,roam:true,walkArea:null,light:{keyDir:[.55,.72,.43],keyIntensity:2.3,fillIntensity:1.15,skyIntensity:.85,leak:'#7A828F'},lens:{hazeAmount:0,focusBand:.62,ramp:.30,maxBlur:0,nearGain:.65,farGain:.55,depthWeight:.2,tint:[1,1,1],exposure:1.04,contrast:1.05,saturation:1,greenDesat:0,vignette:0,chroma:0,sharpen:0,grain:0}});
window.__sceneBoot?.stage('assets');
const heroReady=Promise.all([heroGeom,heroImage]).then(([,img])=>makeGirl(H,{lod:Q.heroLod,image:img}));
H.turnStep=20*Math.PI/180;
const lightField=directionalLighting(H.scene);
H.camera.near=.1;H.camera.updateProjectionMatrix();
H.scene.fog=null;
const rng=P2.rng(7831), pathX=z=>2.8*Math.sin(z*.18), camDir=new THREE.Vector3();
const groundSheet=H.printGround(({g,X,Z,ppu,rnd})=>{for(let i=0;i<(mobile?18000:85000);i++){let x=-110+rnd()*220,z=-110+rnd()*220;g.fillStyle=i%3?'#D5C8B52a':'#fff6e54a';g.fillRect(X(x),Z(z),.015*ppu+rnd()*.035*ppu,.025*ppu);}for(let i=0;i<150;i++){let z=-90+rnd()*180,x=-90+rnd()*180;g.strokeStyle='#D5C8B520';g.lineWidth=.025*ppu;g.beginPath();g.moveTo(X(x-3),Z(z));g.bezierCurveTo(X(x),Z(z+.4),X(x+2),Z(z-.4),X(x+6),Z(z+.1));g.stroke();}},{ppu:mobile?5:12,seed:19});
groundSheet.material.normalScale?.set(.025,.025);
const sandCanvas=groundSheet.material.map.image,sandCtx=sandCanvas.getContext('2d');sandCtx.globalCompositeOperation='source-over';sandCtx.globalAlpha=.72;sandCtx.fillStyle='#E7DED0';sandCtx.fillRect(0,0,sandCanvas.width,sandCanvas.height);sandCtx.globalAlpha=1;groundSheet.material.map.needsUpdate=true;

// Footprints are decals in world space: stamping them into the ground sheet would re-upload a 1100 px texture per step.
const PRINTS=48,PRINT_SIZE=.7;
const printCanvas=document.createElement('canvas');printCanvas.width=printCanvas.height=64;
{const c=printCanvas.getContext('2d');c.fillStyle='#9C836B28';c.beginPath();c.ellipse(32,32,.23/PRINT_SIZE*64,.13/PRINT_SIZE*64,0,0,Math.PI*2);c.fill();}
const printTexture=new THREE.CanvasTexture(printCanvas);printTexture.colorSpace=THREE.SRGBColorSpace;
const printGeometry=new THREE.PlaneGeometry(PRINT_SIZE,PRINT_SIZE);printGeometry.rotateX(-Math.PI/2);
const printMesh=new THREE.InstancedMesh(printGeometry,new THREE.MeshBasicMaterial({map:printTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),PRINTS);
printMesh.frustumCulled=false;printMesh.count=0;printMesh.renderOrder=1;H.scene.add(printMesh);
let printNext=0,printUsed=0;const printMatrix=new THREE.Matrix4(),printQuat=new THREE.Quaternion(),printEuler=new THREE.Euler(),printPos=new THREE.Vector3(),printScale=new THREE.Vector3(1,1,1);
function stampPrint(x,z,yaw,foot){const side=foot?1:-1;printEuler.set(0,yaw-Math.PI/2,0);printQuat.setFromEuler(printEuler);printPos.set(x+side*.25*Math.cos(yaw),.012,z-side*.25*Math.sin(yaw));printMatrix.compose(printPos,printQuat,printScale);printMatrix.toArray(printMesh.instanceMatrix.array,printNext*16);printNext=(printNext+1)%PRINTS;printUsed=Math.min(PRINTS,printUsed+1);printMesh.count=printUsed;printMesh.instanceMatrix.needsUpdate=true;}

const [girl,floraInput]=await Promise.all([heroReady,Promise.all([floraData,atlasImage])]);
window.__sceneBoot?.stage('assembly');
const side90=Number(Q0.get('angle'))===90;
const flora=createFlora(H,{atlasImage:floraInput[1],quality:Q,pool:TEST?{fixed:[7,10,12,13,18,23].map((k,i)=>({species:k,x:side90?0:(i-2.5)*2.6,z:side90?(i-2.5)*2.6:0,yaw:0,scale:1}))}:{rx:poolX,rz:poolZ}});
const plants=flora.plants;
if(Q0.has('hero'))plants.forEach(p=>{p.visible=false;});
let footprintPos=null,footprintDistance=0,footprintSide=0;

if(girl){const hero=H.popup(null,null,{node:girl.root,height:3.6,x:0,z:0,self:true,order:0});H.setHero(hero,{stride:girl.stride,surface:()=> 'sand'});}
let introStart=null,introProgress=0;
window.__beginExperience=()=>{introStart=clock;};
let walkTarget=null,pointer=null;
let edgeWalk=false,edgePhase=0,routeKind='circle',squareCorner=0;
const squareRoute=[[6,0],[6,6],[-6,6],[-6,-6],[6,-6]];
let angle=Number(Q0.get('angle')||0)*Math.PI/180,turning=null,clock=0,macro=null,macroBlend=0;
const glide=glideSchedule({duration:2.2,holdStart:0,holdEnd:0,easeIn:.7,easeOut:.7});
const continuity=checkContinuity(t=>({azim:Math.PI*glide(t),pos:polarCameraPos({azim:Math.PI*glide(t),dist:48,drift:0})}),{duration:2.2,maxPosStep:1.6,maxAngleStep:.06});

// Audio ships in extras.js: nothing here touches an AudioContext until the first gesture.
const audioStub={volume:.28,ctx:null,chain:null,flap(){},step(){},setMuted(){},unlock(){return null;}};
H.audio=audioStub;
let extras=null,extrasLoading=null,audible=false,lastSide=0,audioError=null;
function primeAudio(){try{const AC=window.AudioContext||window.webkitAudioContext;window.__coverAudioContext=window.__coverAudioContext||new AC();const ctx=window.__coverAudioContext;if(ctx.state!=='running'){const p=ctx.resume();if(p&&p.catch)p.catch(()=>{});}if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}}
function loadExtras(){if(!extrasLoading)extrasLoading=loadScript('./extras.js').then(()=>{extras=window.__bfExtras;if(!extras)throw new Error('extras.js 未提供音频接口');return extras;});return extrasLoading;}
function updateSoundButton(){const button=document.querySelector('#sound');button.setAttribute('aria-pressed',String(audible));button.setAttribute('aria-label',audible?'关闭声音':'开启声音');}
async function setSound(on,{soft=false}={}){
 try{const api=await loadExtras();audible=await api.setEnabled(on,{H,soft});audioError=null;}
 catch(error){audible=false;audioError=String(error&&error.message||error);}
 updateSoundButton();return audible;
}
let soundWanted=false;
document.querySelector('#sound').onclick=()=>{primeAudio();soundWanted=!audible;setSound(!audible);};
window.__enterAudio=()=>{if(audible)return;primeAudio();soundWanted=true;setSound(true,{soft:true});};
// iOS and in-app browsers can drop the gesture between the tap and the moment extras.js is ready: the next gesture retries.
function retryAudio(){if(!soundWanted||!extras)return;if(audible){extras.resume().catch(error=>{audioError=String(error);});return;}setSound(true,{soft:true});}
document.addEventListener('pointerdown',retryAudio);
document.addEventListener('touchend',retryAudio);
document.addEventListener('click',retryAudio);
document.addEventListener('keydown',retryAudio);
document.addEventListener('WeixinJSBridgeReady',retryAudio);
document.addEventListener('visibilitychange',()=>{if(extras)extras.setHidden(document.hidden);if(!document.hidden)retryAudio();});
document.querySelector('#turn').onclick=()=>{turning={start:clock,from:angle};macro=null;document.querySelector('#close').hidden=true;};
function toggleEdgeWalk(kind='circle'){
 walkTarget=null;pointer=null;
 edgeWalk=!(edgeWalk&&routeKind===kind);routeKind=kind;edgePhase=0;squareCorner=0;
 window.__papercraft?.steer(0,0);
 document.querySelector('#edge-walk').setAttribute('aria-pressed',String(edgeWalk&&kind==='circle'));
 document.querySelector('#square-walk').setAttribute('aria-pressed',String(edgeWalk&&kind==='square'));
}
 document.querySelector('#edge-walk').onclick=()=>toggleEdgeWalk('circle');
 document.querySelector('#square-walk').onclick=()=>toggleEdgeWalk('square');
 function cancelTravel(){walkTarget=null;edgeWalk=false;window.__papercraft?.steer(0,0);for(const id of ['edge-walk','square-walk'])document.getElementById(id).setAttribute('aria-pressed','false');}
 window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){cancelTravel();pointer=null;}});
 document.querySelector('#hero-turn').onclick=()=>{cancelTravel();girl?.turn(clock);};
window.addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat)girl?.turn(clock);});
document.querySelector('#close').onclick=()=>{macro=null;document.querySelector('#close').hidden=true;};
const dustGeo=new THREE.BufferGeometry(),dustArray=new Float32Array(42);for(let i=0;i<42;i++)dustArray[i]=(rng()-.5)*18;dustGeo.setAttribute('position',new THREE.BufferAttribute(dustArray,3));const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:'#F4ECE1',size:.035,transparent:true,opacity:.3}));H.scene.add(dust);
// Three origami moths, built from plain triangles so they share the side-wall material's shader.
const wingMaterial=new THREE.MeshLambertMaterial({color:'#D89B28',side:THREE.DoubleSide});
function wingGeometry(side){const t=.009,p=[[0,0],[side*.23,.11],[side*.18,.28]],pos=[],nor=[];const tri=(a,b,c,n)=>{pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);nor.push(n[0],n[1],n[2],n[0],n[1],n[2],n[0],n[1],n[2]);};
 tri([p[0][0],p[0][1],t],[p[1][0],p[1][1],t],[p[2][0],p[2][1],t],[0,0,1]);tri([p[0][0],p[0][1],-t],[p[2][0],p[2][1],-t],[p[1][0],p[1][1],-t],[0,0,-1]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return g;}
const wingGeometries=[wingGeometry(-1),wingGeometry(1)];
const moths=[];if(!TEST)for(let i=0;i<3;i++){const m=new THREE.Group();for(let s=0;s<2;s++){const wing=new THREE.Mesh(wingGeometries[s],wingMaterial);wing.rotation.y=(s?1:-1)*.6;m.add(wing);}H.scene.add(m);moths.push(m);}

H.setCameraController((time,dt,{camera,target,fitShadow,lights,post})=>{
 if(time<clock){footprintPos=null;footprintDistance=0;}clock=time;girl?.update(time,dt,H.hero);
 if(H.hero){const p=H.hero.group.position;if(footprintPos){footprintDistance+=p.distanceTo(footprintPos);if(footprintDistance>.65){stampPrint(p.x,p.z,H.hero.group.rotation.y,footprintSide++%2);footprintDistance=0;}}footprintPos=p.clone();}
 if(turning){angle=turning.from+Math.PI*glide(time-turning.start);if(time-turning.start>=2.2)turning=null;}
 macroBlend+=(Number(!!macro)-macroBlend)*(1-Math.exp(-dt*4));
 const hp=H.hero?.group.position||new THREE.Vector3();const mt=macro?new THREE.Vector3(macro.x,2.7,macro.z):new THREE.Vector3(hp.x,Q0.has('hero')?1.8:1.5,hp.z);
 if(Q0.has('hero'))target.copy(mt);else target.lerp(mt,1-Math.exp(-dt*5));if(TEST&&!macro)target.set(0,1.8,0);
 const dist=Q0.has('hero')?10:TEST?38*(1-macroBlend)+16*macroBlend:48*(1-macroBlend)+12*macroBlend;
 camera.position.fromArray(polarCameraPos({target:target.toArray(),azim:angle,pitchDeg:Q0.has('hero')?7:32-11*macroBlend,dist,drift:0}));camera.lookAt(target);fitShadow(lights,target);
 const entryEnabled=!TEST&&!Q0.has('hero');
 introProgress=introStart===null?0:THREE.MathUtils.clamp((time-introStart)/1.4,0,1);
 const eased=introProgress*introProgress*(3-2*introProgress);
 floraIntro.value=entryEnabled?1-eased:0;floraTime.value=time;
 if(entryEnabled){
  const portrait=camera.aspect<1;
  // A true 45-degree overview, with the hero below the optical centre.
  const overviewTarget=new THREE.Vector3(hp.x,1.3,hp.z-(portrait?3.0:2.8));
  const distance=portrait?26:23*Math.max(1,1.35/camera.aspect);
  const close=overviewTarget.clone().add(new THREE.Vector3(.012*Math.sin(time*.73),distance/Math.sqrt(2),distance/Math.sqrt(2)));
  // Lower exploration angle keeps the face visible beneath the hat; a narrower lens retains field coverage.
  const followDistance=(portrait?16:18*Math.max(1,1.35/camera.aspect))*(1-macroBlend)+9*macroBlend;
  const endTarget=macro?mt.clone():new THREE.Vector3(hp.x,1.5,hp.z);
  const follow=endTarget.clone().add(new THREE.Vector3(Math.sin(angle)*followDistance,(portrait?8.5:8.5*Math.max(1,1.35/camera.aspect))*(1-macroBlend)+4.5*macroBlend,Math.cos(angle)*followDistance));
  {
   camera.position.lerpVectors(close,follow,eased);
   target.lerpVectors(overviewTarget,endTarget,eased);
   camera.fov=portrait?46:THREE.MathUtils.lerp(40,28,eased);camera.updateProjectionMatrix();camera.lookAt(target);
   post.focus.copy(hp).add(new THREE.Vector3(0,1.8,0));
  }
  if(introProgress<1){girl.root.rotation.y=0;girl.stride(time*.20,.08*(1-eased));}
  else girl.root.rotation.y=0;
 }

 camera.updateMatrixWorld();
 const mood=(1-Math.cos(angle))/2;if(edgeWalk){
  let dest;
  if(routeKind==='square'){
   const p=squareRoute[squareCorner];dest=new THREE.Vector3(p[0],0,p[1]);
   if(hp.distanceTo(dest)<.35)squareCorner=squareCorner===4?1:squareCorner+1;
  }else{
   dest=new THREE.Vector3(15*Math.cos(edgePhase),0,15*Math.sin(edgePhase));
   if(hp.distanceTo(dest)<.65)edgePhase+=.06;
  }
  window.__papercraft?.steer(dest.x-hp.x,dest.z-hp.z);
 }
 if(pointer&&!pointer.orbit&&time-pointer.start>.28){
  if(!pointer.hold){cancelTravel();pointer.hold=true;macro=null;document.querySelector('#close').hidden=true;}
  walkTarget=groundPoint(pointer.x,pointer.y);
 }
 if(walkTarget&&H.hero){
  const dx=walkTarget.x-hp.x,dz=walkTarget.z-hp.z,d=Math.hypot(dx,dz);
  if(d<.18){window.__papercraft.steer(0,0);if(!pointer?.hold)walkTarget=null;}
  else window.__papercraft.steer(dx,dz,Math.min(1,d/2.5));
 }
 destination.visible=!!walkTarget&&!pointer?.hold;
 if(destination.visible){destination.position.set(walkTarget.x,.045,walkTarget.z);destination.material.opacity=.22+.07*Math.sin(time*3);}
 const heading=(H.hero?.group.rotation.y||0)+(girl?.state().facing||0);H.mixMood(lightField.update(time,dt,heading,angle,hp),{key:'#FFF0DB',ki:2.3,fill:'#FFF4E4',fi:1.2,sky:'#F3F0E9',skyG:'#C8BBA5',si:.95,dir:[.45,.85,.6],post:{exposure:1.04,tint:[1,1,1],saturation:1.06}},floraIntro.value);
 const reveal=(1-Math.cos(heading+angle))*.5;
 floraReveal.value+=(reveal-floraReveal.value)*(1-Math.exp(-dt*1.15));lights.key.shadow.bias=-.00015;lights.key.shadow.normalBias=.025;
 const side=mood>.5?1:0;if(extras)extras.frame({mood,side,hidden:document.hidden,lastSide});lastSide=side;
 moths.forEach((m,i)=>{m.visible=mood>.65;m.position.set(5*Math.sin(time*.12+i*2),3.5+Math.sin(time*.3+i)*.4,5*Math.cos(time*.1+i*2));m.children.forEach((w,j)=>w.rotation.y=(j?1:-1)*(.5+Math.sin(time*3+i)*.2));});dust.rotation.y=time*.009;
 if(!TEST&&!Q0.has('hero')){
  // Move the sand only outside the visible patch; the footprints are decals, so the sheet's texture never changes.
  if(Math.hypot(hp.x-groundSheet.position.x,hp.z-groundSheet.position.z)>60)groundSheet.position.set(hp.x,0,hp.z);
  const cx=Math.round(hp.x/1.3),cz=Math.round(hp.z/1.7);
  const viewX=camera.position.x-hp.x,viewZ=camera.position.z-hp.z,viewLength=Math.hypot(viewX,viewZ)||1;
  const desktop=camera.aspect>=1,entry=floraIntro.value>.5,portrait=camera.aspect<1;
  camera.getWorldDirection(camDir);
  for(const p of plants){
   const ix=p.cell.ix+spanX*Math.round((cx-p.cell.ix)/spanX),iz=p.cell.iz+spanZ*Math.round((cz-p.cell.iz)/spanZ);
   const key=ix+','+iz;
   if(key!==p.worldKey){
    const r=P2.rng((Math.imul(ix,73856093)^Math.imul(iz,19349663)^7831)>>>0);
    p.x=ix*1.3+(r()-.5)*.9;p.z=iz*1.7+(r()-.5)*.9;
    p.yaw=(r()-.5)*.24;
    // Alternate low flowers and taller accents; perspective supplies distant layers.
    const cluster=.5+.5*Math.sin(ix*1.7+iz*.8);
    p.baseScale=.35+r()*.23+cluster*.16;
    p.life.reset(1);p.awake=true;p.lastNear=-Infinity;p.worldKey=key;p.phase=r()*Math.PI*2;
    p.clear=Math.abs(p.x-pathX(p.z))<.75;
   }
   const d=Math.hypot(p.x-hp.x,p.z-hp.z);
   // Camera-relative bands follow orbit and walking, rather than a fixed world axis.
   const along=((p.x-hp.x)*viewX+(p.z-hp.z)*viewZ)/viewLength;
   const across=Math.abs(((p.x-hp.x)*viewZ-(p.z-hp.z)*viewX)/viewLength);
   const farBand=THREE.MathUtils.smoothstep(-along,3,21);
   const nearBand=THREE.MathUtils.smoothstep(along,4,13);
   const depthScale=desktop?1-.32*farBand+.10*nearBand:1;
   p.scale=p.baseScale*depthScale;
   const sightlineClear=desktop&&along>0&&along<8&&across<1.45+along*.06;

   if(d<36)p.lastNear=time;
   // Reserve projected title / button space only during the entry shot.
   const projected=new THREE.Vector3(p.x,0,p.z).project(camera);
   const tip=new THREE.Vector3(p.x,2.7,p.z).project(camera);
   const titleClear=entry&&Math.abs(projected.x)<(portrait?.88:.4)&&tip.y>(portrait?.29:.23)&&projected.y<.53;
   const buttonClear=entry&&Math.abs(projected.x)<.46&&projected.y<-.57&&tip.y>-.91;
   const heroClear=entry&&Math.abs(p.x-hp.x)<1.5&&p.z>hp.z-.5&&p.z<hp.z+2.6;
   // The pool is longer than the frame, so cards outside it are not woken: tight during the fixed entry shot, wide
   // enough while walking that a card has finished rising before it can enter the frame.
   const margin=entry?1.25:1.7;
   const inFrame=(p.x-camera.position.x)*camDir.x-camera.position.y*camDir.y+(p.z-camera.position.z)*camDir.z>.5&&Math.abs(projected.x)<margin&&projected.y>-margin-.1&&tip.y<margin+.2;
   const wanted=inFrame&&!sightlineClear&&!p.clear&&!titleClear&&!buttonClear&&!heroClear&&d>1.7&&(d<36||(p.awake&&d<42&&time-p.lastNear<2.4));
   if(wanted!==p.awake){p.awake=wanted;p.wakeAt=time+(wanted?.08*(Math.abs(ix+iz)%6):0);}
   if(time>=p.wakeAt)p.life.set(p.awake?1:0);
   const rise=p.life.step(dt);p.rise=rise;
   p.visible=!(titleClear||buttonClear||heroClear)&&(rise>.002||p.awake);
   p.rx=-Math.PI/2*(1-rise)+Math.sin(time*.85+p.phase)*.055*Math.min(1,rise);
   p.rz=Math.sin(time*.7+p.phase)*.035*Math.min(1,rise);
   // Paper thickness only reads near the lens, so the side walls follow the camera, not the hero.
   p.near=Math.hypot(p.x-camera.position.x,p.z-camera.position.z)<Q.edgeRadius;
  }
 }
 flora.sync();
});
H.onRestart(()=>{cancelTravel();pointer=null;printMesh.count=0;printUsed=printNext=0;for(const p of plants)if(p.life){p.worldKey='';p.life.reset(0);p.awake=false;}});
// The governor only ever lowers quality; it never raises it back during a session.
const governor=createGovernor();
H.onFrame(dt=>{governor(dt,()=>{girl?.setLod(Q.heroLod);if(!Q.ao&&H.post&&H.post.o.ao!==0){H.post.o.ao=0;H.post.apply();}H.setQuality();});});
const canvas=document.querySelector('canvas'),ray=new THREE.Raycaster();
const groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function setRay(x,y){const r=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),H.camera);}
function groundPoint(x,y){setRay(x,y);return ray.ray.intersectPlane(groundPlane,new THREE.Vector3());}
const destination=new THREE.Mesh(new THREE.RingGeometry(.32,.36,48),new THREE.MeshBasicMaterial({color:'#9C836B',transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}));
destination.rotation.x=-Math.PI/2;destination.visible=false;H.scene.add(destination);
canvas.addEventListener('pointerdown',e=>{if(e.button!==0||pointer)return;e.preventDefault();pointer={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,originX:e.clientX,originY:e.clientY,start:clock,orbit:false,hold:false};canvas.setPointerCapture(e.pointerId);turning=null;});
canvas.addEventListener('pointermove',e=>{if(!pointer||pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.last;pointer.x=e.clientX;pointer.y=e.clientY;if(!pointer.hold&&Math.hypot(e.clientX-pointer.originX,e.clientY-pointer.originY)>8)pointer.orbit=true;if(pointer.orbit)angle-=dx*.006;pointer.last=e.clientX;});
canvas.addEventListener('pointerup',e=>{
 if(!pointer||pointer.id!==e.pointerId)return;
 if(pointer.hold){walkTarget=null;window.__papercraft.steer(0,0);}
 else if(!pointer.orbit){
  cancelTravel();setRay(e.clientX,e.clientY);
  const hit=flora.pick(ray.ray);
  if(hit){macro=hit;document.querySelector('#close').hidden=false;}
  else{macro=null;document.querySelector('#close').hidden=true;walkTarget=groundPoint(e.clientX,e.clientY);}
 }
 pointer=null;
});
function cancelPointer(){if(pointer?.hold){walkTarget=null;window.__papercraft?.steer(0,0);}pointer=null;}
canvas.addEventListener('pointercancel',cancelPointer);canvas.addEventListener('lostpointercapture',cancelPointer);
window.addEventListener('blur',()=>{cancelTravel();pointer=null;});
const pad=document.getElementById('walk-pad'),knob=pad.querySelector('.pad-knob');
let padPointer=null;
function releasePad(){if(padPointer===null)return;padPointer=null;pad.classList.remove('active');knob.style.transform='translate(0px,0px)';window.__papercraft.steer(0,0);}
function movePad(e){
 if(e.pointerId!==padPointer)return;e.preventDefault();
 const r=pad.getBoundingClientRect(),limit=r.width*.32;
 let x=(e.clientX-r.left-r.width/2)/limit,y=(e.clientY-r.top-r.height/2)/limit;
 const length=Math.hypot(x,y);if(length>1){x/=length;y/=length;}
 knob.style.transform='translate('+(x*limit)+'px,'+(y*limit)+'px)';
 const pace=Math.max(0,(Math.min(1,length)-.12)/.88);
 // Camera right and horizontal forward keep dragging aligned with the screen.
 const right=new THREE.Vector3().setFromMatrixColumn(H.camera.matrixWorld,0);right.y=0;right.normalize();
 const forward=new THREE.Vector3();H.camera.getWorldDirection(forward);forward.y=0;forward.normalize();
 window.__papercraft.steer((right.x*x-forward.x*y)*pace,(right.z*x-forward.z*y)*pace,pace);
}
pad.addEventListener('pointerdown',e=>{if(e.button!==0||padPointer!==null)return;e.preventDefault();cancelTravel();pointer=null;macro=null;document.getElementById('close').hidden=true;padPointer=e.pointerId;pad.setPointerCapture(e.pointerId);pad.classList.add('active');movePad(e);});
pad.addEventListener('pointermove',movePad);
for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,e=>{if(e.pointerId===padPointer)releasePad();});
window.addEventListener('blur',releasePad);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releasePad();});
window.__blackfield={entry:()=>({progress:introProgress,camera:H.camera.position.toArray()}),audio:()=>({enabled:audible,loaded:!!extras,state:extras?extras.state():'locked',error:audioError}),navigation:()=>({target:walkTarget?.toArray()||null,holding:!!pointer?.hold}),edgeWalk:toggleEdgeWalk,route:()=>({active:edgeWalk,kind:routeKind}),reveal:()=>floraReveal.value,heading:()=>H.hero?.group.rotation.y,lighting:()=>({...lightField.state}),species:flora.speciesCount,plants:plants.length,quality:()=>({tier:Q.tier,name:Q.name,level:Q.level,dpr:Q.dpr,shadow:Q.shadow,shadowEvery:Q.shadowEvery,edges:Q.edges,heroLod:Q.heroLod,ao:Q.ao}),exploration:()=>({position:H.hero?.group.position.toArray(),pool:plants.length,visible:plants.filter(p=>p.visible).length,rising:plants.filter(p=>p.life?.target===1&&!p.life.atRest).length,falling:plants.filter(p=>p.life?.target===0&&!p.life.atRest).length}),hero:()=>girl?.state(),turn:()=>document.querySelector('#turn').click(),rotateHero:()=>girl?.turn(clock),continuity,macro:(i=0)=>{macro=plants[i];document.querySelector('#close').hidden=false;},angle:()=>angle};

H.start();

}