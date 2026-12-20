import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneRig} from 'three/addons/utils/SkeletonUtils.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const $ = id => document.getElementById(id);
const canvas = $('world');
const renderer = new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.18;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0xb9dcd5);
scene.fog=new THREE.FogExp2(0xb9dcd5,.012);
const camera=new THREE.PerspectiveCamera(43,1,.1,180);
const hemi=new THREE.HemisphereLight(0xffefd2,0x829fa8,2.1);
scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe0aa,2.7);
sun.position.set(-15,27,12);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-27,right:27,top:26,bottom:-26,near:1,far:90});
sun.shadow.bias=-.0003;
sun.shadow.normalBias=.035;
scene.add(sun);
const world=new THREE.Group();
scene.add(world);
let seed=314159;
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
const mats=new Map();
function mat(color,opts={}){
  const key=color+JSON.stringify(opts);
  if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color,roughness:.85,...opts}));
  return mats.get(key);
}
function mesh(geo,color,x,y,z,opts={}){
  const o=new THREE.Mesh(geo,mat(color,opts));
  o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;world.add(o);return o;
}
function box(c,x,y,z,a,b,d){return mesh(new THREE.BoxGeometry(a,b,d),c,x,y,z);}
function cone(c,x,y,z,top,bottom,h,n=8){
  return mesh(new THREE.CylinderGeometry(top,bottom,h,n),c,x,y,z);
}
function ball(c,x,y,z,a,b,d){
  const o=mesh(new THREE.IcosahedronGeometry(1,1),c,x,y,z);
  o.scale.set(a,b,d);return o;
}
function path(x1,z1,x2,z2,w,c=0xc6ac83){
  const dx=x2-x1,dz=z2-z1;
  const o=box(c,(x1+x2)/2,.092,(z1+z2)/2,w,.025,Math.hypot(dx,dz)+w*.4);
  o.rotation.y=Math.atan2(dx,dz);
}
const obstacles=[];
const places=[
  {id:'home',name:'Home',x:0,z:10,icon:'⌂'},
  {id:'farm',name:'Farm',x:-10,z:4,icon:'♧'},
  {id:'shop',name:'Shop',x:12,z:2,icon:'◇'},
  {id:'dock',name:'Dock',x:0,z:-14,icon:'≈'},
  {id:'work',name:'Workshop',x:-12,z:-5,icon:'⚒'}
];
// The island, shoreline and sea.
const sea=mesh(new THREE.PlaneGeometry(250,250),0x419caf,0,-.52,0,{roughness:.32,metalness:.1});
sea.rotation.x=-Math.PI/2;sea.castShadow=false;scene.add(sea);
const sand=cone(0xdac397,0,-.29,0,1,1.035,.42,64);
sand.scale.set(27,1,22);
const land=cone(0x82a76b,0,-.025,0,1,1,.20,64);
land.scale.set(25.3,1,20.2);
for(let i=0;i<105;i++){
  const t=rand()*Math.PI*2,r=1.10+rand()*.65;
  const o=box(0x8bcbd0,Math.cos(t)*27*r,-.50,Math.sin(t)*22*r,.35+rand()*1.7,.009,.025+rand()*.035);
  o.castShadow=false;
}
for(const p of places)path(0,5,p.x,p.z,p.id==='home'?2.4:2);
path(0,5,0,-18,2.1);
// Small edging stones make the paths legible from the camera.
for(const p of places){
  const dx=p.x,dz=p.z-5,len=Math.hypot(dx,dz);
  if(len<2)continue;
  for(let d=1.8;d<len-1;d+=.85)for(const side of [-1,1]){
    const x=dx*d/len+side*dz/len*1.04,z=5+dz*d/len-side*dx/len*1.04;
    const stone=box(0xb09d7c,x,.13,z,.19,.075,.36);
    stone.rotation.y=Math.atan2(dx,dz)+.2*side;
  }
}
function house(x,z,c,roof,sign){
  box(0x9b8064,x,.15,z,5.1,.3,4.2);
  box(c,x,1.65,z,4.7,2.9,3.8);
  box(0xf1d6a5,x,2.95,z,4.9,.16,4);
  const r=cone(roof,x,3.65,z,.25,3.65,1.45,4);
  r.rotation.y=Math.PI/4;r.scale.z=.82;
  box(roof,x+1.55,3.8,z-.7,.45,1.1,.45);
  box(0x664c39,x,.98,z+1.925,.94,1.95,.10);
  box(0xb68857,x+.32,1,z+1.99,.10,.10,.07);
  for(const s of [-1,1]){
    box(0xf0d4a0,x+s*1.52,1.72,z+1.93,1.06,1.12,.12);
    box(0x75b4b8,x+s*1.52,1.72,z+2.01,.85,.89,.06);
    box(0xe4c28e,x+s*1.52,1.72,z+2.06,.055,.92,.05);
    box(0xe4c28e,x+s*1.52,1.72,z+2.06,.87,.055,.05);
  }
  box(0xae8a64,x,.12,z+2.35,1.5,.20,.7);
  obstacles.push({x,z,rx:2.65,rz:2.2});
}
house(0,15,0xe3b98e,0x995d50);
house(14,-4,0xe9c5a0,0x9b5b4b);
house(-13,-10,0xc0ad8e,0x637b7b);
// Farm beds and their individually changing crops.
const beds=[];
for(let row=0;row<2;row++)for(let col=0;col<3;col++){
  const x=-14.4+col*1.65,z=1.3+row*2.15;
  box(0x7d563c,x,.13,z,1.42,.19,1.75);
  box(0x65462f,x,.24,z,1.22,.045,1.54);
  const crop=new THREE.Group();crop.position.set(x,.26,z);scene.add(crop);
  beds.push({x,z,crop});
}
function fence(x,z,length,alongX){
  for(let i=0;i<=length;i++){
    const px=x+(alongX?i:0),pz=z+(alongX?0:i);
    box(0x9c7450,px,.42,pz,.12,.84,.12);
  }
  const o=box(0xba9164,x+(alongX?length/2:0),.55,z+(alongX?0:length/2),alongX?length:.09,.12,alongX?.09:length);
}
fence(-16,.0,6,true);fence(-16,0,5,false);
// Boardwalk and dock.
for(let i=0;i<12;i++){
  box(i%2?0xa57d56:0xb08a62,0,-.03,-15.4-i*.44,2.7,.16,.41);
}
for(const x of [-1.25,1.25])for(const z of [-15.5,-18,-20.3])
  cone(0x76583b,x,-.1,z,.11,.14,1.2,7);
function tree(x,z,s){
  cone(0x73543a,x,.55*s,z,.13*s,.22*s,1.1*s,7);
  ball(0x547e52,x,1.65*s,z,1.05*s,1.13*s,1.05*s);
  ball(0x6d955d,x-.35*s,2.15*s,z+.12*s,.78*s,.84*s,.82*s);
  ball(0x749b62,x+.43*s,1.82*s,z-.23*s,.74*s,.8*s,.78*s);
}
for(let i=0;i<100;i++){
  const t=rand()*Math.PI*2,r=.75+rand()*.21;
  const x=Math.cos(t)*24.1*r,z=Math.sin(t)*19.2*r;
  if((Math.abs(x)<4&&z>9)||(x<-8&&z<0&&z>-14)||(x>8&&z<5&&z>-9)||Math.abs(x)<3&&z<0)continue;
  tree(x,z,.65+rand()*.65);
}
for(let i=0;i<430;i++){
  const x=(rand()-.5)*48,z=(rand()-.5)*38;
  if(x*x/590+z*z/375>.94 || places.some(p=>Math.hypot(x-p.x,z-p.z)<3.1))continue;
  if(rand()<.38){
    cone(0x638d54,x,.17,z,.015,.05,.3,4);
    ball(rand()<.5?0xf0c46c:0xe9a3a2,x,.32,z,.10,.09,.10);
  }else{
    const o=cone(0x71975d,x,.14,z,0,.065,.25,4);o.castShadow=false;
  }
}
// Benches and lamps give the paths a human scale.
for(const [x,z] of [[-3,5],[5,4],[-5,-4],[4,-10]]){
  box(0x976f48,x,.45,z,1.3,.14,.46);
  box(0x976f48,x,.78,z-.2,1.3,.42,.09);
  for(const s of [-.47,.47])box(0x504b3a,x+s,.23,z,.09,.45,.36);
}
for(const [x,z] of [[-4,2],[4,2],[-5,-7],[6,-7]]){
  cone(0x4d5650,x,.9,z,.045,.07,1.8);
  box(0xf3cb79,x,1.88,z,.29,.34,.29);
  cone(0x556052,x,2.09,z,0,.25,.19,4);
}
// Batch static meshes by material to keep the village responsive.
world.updateMatrixWorld(true);
const batches=new Map();
for(const o of [...world.children]){
  if(!o.isMesh)continue;
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  geo.applyMatrix4(o.matrixWorld);
  const key=o.material.uuid;
  if(!batches.has(key))batches.set(key,{material:o.material,geos:[]});
  batches.get(key).geos.push(geo);
}
world.clear();
for(const {material,geos} of batches.values()){
  const combined=new THREE.Mesh(mergeGeometries(geos),material);
  combined.castShadow=true;combined.receiveShadow=true;world.add(combined);
}
// A repeatable painted ground texture adds variation to the island surface.
{
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d');ctx.fillStyle='#e2e8ce';ctx.fillRect(0,0,512,512);
  for(let i=0;i<18000;i++){
    const x=rand()*512,y=rand()*512;
    ctx.fillStyle=rand()<.5?'#b8c5a5':'#f1e8c8';
    ctx.globalAlpha=.12+rand()*.28;ctx.fillRect(x,y,1+rand()*3,1+rand()*2);
  }
  ctx.globalAlpha=1;
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(7,6);
  mat(0x82a76b).map=tex;
}
const worldLabels=[];
function label(text,x,z){
  const c=document.createElement('canvas');c.width=256;c.height=64;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#20383be8';ctx.beginPath();ctx.roundRect(3,3,250,58,18);ctx.fill();
  ctx.strokeStyle='#e2c18b';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#ffe1a8';ctx.font='bold 27px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,128,33);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false}));
  sprite.position.set(x,2.65,z);sprite.scale.set(1.65,.42,1);scene.add(sprite);
  worldLabels.push(sprite);
}
for(const p of places)label(p.name,p.x,p.z);
const marker=new THREE.Mesh(new THREE.RingGeometry(.34,.43,32),new THREE.MeshBasicMaterial({color:0xffdd91,side:THREE.DoubleSide}));
marker.rotation.x=-Math.PI/2;marker.position.y=.12;marker.visible=false;scene.add(marker);

const defaults=()=>({day:1,slot:0,gold:30,seeds:6,fish:0,wood:3,planted:0,crops:Array(6).fill(0),caught:0,talked:false,affection:{Mara:0,Elena:0},crafted:false,x:0,z:8});
let state=defaults();
try{const saved=JSON.parse(localStorage.getItem('vesper-bay-v1'));if(saved&&Array.isArray(saved.crops))state={...state,...saved};}catch{}
const slots=['Morning','Afternoon','Evening','Night','Midnight'];
function save(){
  try{localStorage.setItem('vesper-bay-v1',JSON.stringify(state));}catch{}
}
function advance(){
  state.crops=state.crops.map(x=>x===2?3:x);
  state.slot++;
  if(state.slot>=5){state.slot=0;state.day++;}
  save();refresh();
}
let toastTimer;
function toast(text){
  $('toast').textContent=text;$('toast').classList.add('visible');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2600);
}
function refresh(){
  $('day').textContent='Day '+state.day;$('slot').textContent=slots[state.slot];
  $('weather').textContent=state.slot<2?'☀':state.slot===2?'◒':'☾';
  $('gold').textContent=state.gold;
  const quests=[
    [state.planted>=3,'Plant 3 crops · '+Math.min(state.planted,3)+'/3'],
    [state.caught>=1,'Catch a fish · '+Math.min(state.caught,1)+'/1'],
    [state.talked,'Meet Mara at the shop']
  ];
  $('quests').replaceChildren(...quests.map(([done,text])=>{
    const d=document.createElement('div');d.className='quest-line'+(done?' done':'');
    const icon=document.createElement('span');icon.textContent=done?'✓':'◇';
    const t=document.createElement('span');t.textContent=text;d.append(icon,t);return d;
  }));
}
function updateCrops(){
  beds.forEach((b,i)=>{
    b.crop.clear();
    const stage=state.crops[i];
    if(!stage)return;
    const green=mat(stage===1?0x84a85f:0x68a753);
    for(let k=0;k<3;k++){
      const leaf=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),green);
      leaf.position.set((k-1)*.27,stage===1?.12:.29,(k%2-.5)*.4);
      leaf.scale.set(.14,stage===1?.15:.34,.17);leaf.castShadow=true;b.crop.add(leaf);
      if(stage===3){
        const fruit=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),mat(0xe9a052));
        fruit.position.set((k-1)*.27,.39,(k%2-.5)*.4);b.crop.add(fruit);
      }
    }
  });
}
updateCrops();refresh();

const loader=new GLTFLoader();
const load=name=>loader.loadAsync('assets/'+name);
let player, npcs=[],ready=false;
const motionClips={};
function hairFor(model,color){
  const head=model.getObjectByName('Head');
  if(!head)return;
  model.updateMatrixWorld(true);
  const pos=new THREE.Vector3();head.getWorldPosition(pos);
  const group=new THREE.Group();
  group.position.copy(pos);
  const hmat=new THREE.MeshStandardMaterial({color,roughness:.8});
  function part(x,y,z,a,b,c,theta=Math.PI){
    const o=new THREE.Mesh(new THREE.SphereGeometry(1,18,14,0,Math.PI*2,0,theta),hmat);
    o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=true;group.add(o);
  }
  const vertices=[],indices=[];
  for(let j=0;j<=16;j++)for(let i=0;i<=40;i++){
    const phi=i/40*Math.PI*2;
    const limit=1.12+(1-Math.cos(phi))*.64+.07*Math.sin(phi*3+.4);
    const theta=j/16*limit;
    vertices.push(.104*Math.sin(theta)*Math.sin(phi),.105+.16*Math.cos(theta),-.012+.12*Math.sin(theta)*Math.cos(phi));
    if(j&&i){const a=j*41+i;indices.push(a,a-42,a-1,a,a-41,a-42);}
  }
  const capGeo=new THREE.BufferGeometry();
  capGeo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  capGeo.setIndex(indices);capGeo.computeVertexNormals();
  const cap=new THREE.Mesh(capGeo,hmat);cap.castShadow=true;group.add(cap);
  const strandMat=new THREE.MeshStandardMaterial({color:new THREE.Color(color).lerp(new THREE.Color(0x63707b),.25),roughness:.72});
  for(let i=0;i<24;i++){
    const base=i/24*Math.PI*2,points=[];
    for(let j=1;j<=14;j++){
      const t=j/14,phi=base+(1-t)*.38;
      const limit=1.12+(1-Math.cos(phi))*.64+.07*Math.sin(phi*3+.4);
      const th=t*limit*.98;
      points.push(new THREE.Vector3(.1055*Math.sin(th)*Math.sin(phi),.105+.1615*Math.cos(th),-.012+.1215*Math.sin(th)*Math.cos(phi)));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),16,.0017,4,false),strandMat));
  }
  part(0,.025,-.091,.095,.15,.057);
  part(-.073,-.075,-.09,.035,.20,.043);
  part(.073,-.075,-.09,.035,.20,.043);
  part(-.093,.025,-.034,.022,.13,.04);
  part(.093,.025,-.034,.022,.13,.04);
  scene.add(group);head.attach(group);
}
function wardrobeFor(model,cloth,style){
  model.updateMatrixWorld(true);
  const bone=model.getObjectByName(style==='explorer'?'Head':'pelvis');
  if(!bone)return;
  const pos=new THREE.Vector3();bone.getWorldPosition(pos);
  const group=new THREE.Group();group.position.copy(pos);
  const material=new THREE.MeshStandardMaterial({color:cloth,roughness:.85});
  if(style==='explorer'){
    const straw=new THREE.MeshStandardMaterial({color:0xc9a56d,roughness:1});
    const brim=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.025,24),straw);
    brim.position.y=.23;group.add(brim);
    const crown=new THREE.Mesh(new THREE.CylinderGeometry(.085,.105,.10,20),straw);
    crown.position.y=.28;group.add(crown);
  }else{
    const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.18,.31,.34,24,1,true),material);
    skirt.position.y=-.13;skirt.scale.z=.82;skirt.castShadow=true;group.add(skirt);
    const belt=new THREE.Mesh(new THREE.CylinderGeometry(.185,.185,.045,24,1,true),new THREE.MeshStandardMaterial({color:0x684d38}));
    belt.position.y=.035;belt.scale.z=.82;group.add(belt);
  }
  scene.add(group);bone.attach(group);
}
function actor(template,cloth,hair,x,z,style='villager'){
  const root=new THREE.Group(),model=cloneRig(template);
  root.add(model);scene.add(root);
  model.traverse(o=>{
    if(!o.isMesh||o.material.name!=='Character')return;
    const m=o.material.clone(), tint=new THREE.Color(cloth);
    m.onBeforeCompile=shader=>{
      shader.uniforms.clothTint={value:tint};
      shader.vertexShader='varying vec3 bindPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bindPos = position;');
      shader.fragmentShader='varying vec3 bindPos; uniform vec3 clothTint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        float torso = (1.0-smoothstep(1.47,1.50,bindPos.y)) * (1.0-smoothstep(0.52,0.57,abs(bindPos.x)));
        float hem = 1.0-smoothstep(0.97,1.00,bindPos.y);
        float covered = max(torso,hem);
        diffuseColor.rgb = mix(diffuseColor.rgb, clothTint * (0.78 + 0.18 * diffuseColor.r), covered);
      `);
    };
    m.customProgramCacheKey=()=> 'clothed-v1';
    o.material=m;o.castShadow=true;o.receiveShadow=true;
  });
  root.position.set(x,.10,z);
  hairFor(model,hair);
  wardrobeFor(model,cloth,style);
  const mixer=new THREE.AnimationMixer(model), actions={};
  for(const [name,clip] of Object.entries(motionClips))actions[name]=mixer.clipAction(clip);
  actions.idle?.play();
  return {root,model,mixer,actions,mode:'idle',path:[],target:null};
}
function animateActor(a,moving){
  const mode=moving?'walk':'idle';
  if(a.mode===mode)return;
  a.actions[a.mode]?.fadeOut(.18);
  a.actions[mode]?.reset().fadeIn(.18).play();a.mode=mode;
}
function setFacing(a,dx,dz,dt){
  if(Math.hypot(dx,dz)<.001)return;
  const target=Math.atan2(dx,dz),current=a.root.rotation.y;
  const diff=Math.atan2(Math.sin(target-current),Math.cos(target-current));
  a.root.rotation.y+=diff*Math.min(1,dt*13);
}
function legal(x,z){
  if(x*x/490+z*z/365>1)return false;
  return !obstacles.some(o=>Math.abs(x-o.x)<o.rx+.28&&Math.abs(z-o.z)<o.rz+.28);
}
// Grid routing keeps click-to-walk paths clear of buildings.
function route(sx,sz,tx,tz){
  const round=(x,z)=>[Math.round(x),Math.round(z)];
  const [ax,az]=round(sx,sz),[bx,bz]=round(tx,tz);
  const key=(x,z)=>x+','+z;
  const open=[{x:ax,z:az,g:0}],seen=new Map([[key(ax,az),null]]);
  let end=null;
  for(let iter=0;open.length&&iter<1800;iter++){
    open.sort((a,b)=>(a.g+Math.hypot(a.x-bx,a.z-bz))-(b.g+Math.hypot(b.x-bx,b.z-bz)));
    const n=open.shift();
    if(Math.hypot(n.x-bx,n.z-bz)<1.1&&legal(n.x,n.z)){end=n;break;}
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const x=n.x+dx,z=n.z+dz,k=key(x,z);
      if(seen.has(k)||!legal(x,z)||!legal(n.x+dx*.5,n.z+dz*.5))continue;
      const q={x,z,g:n.g+Math.hypot(dx,dz),prev:n};seen.set(k,q);open.push(q);
    }
  }
  const points=[];
  while(end&&end.prev){points.unshift([end.x,end.z]);end=end.prev;}
  if(legal(tx,tz)&&points.length===0&&Math.hypot(tx-sx,tz-sz)<1.5)points.push([tx,tz]);
  return points;
}
function go(a,x,z){
  a.path=route(a.root.position.x,a.root.position.z,x,z);
  a.target=a.path.length?[x,z]:null;
}
function walk(a,dt,speed){
  if(!a.path.length){a.target=null;return false;}
  const p=a.path[0],v=a.root.position,dx=p[0]-v.x,dz=p[1]-v.z,d=Math.hypot(dx,dz);
  if(d<.08){a.path.shift();return a.path.length>0;}
  const step=Math.min(d,speed*dt);
  v.x+=dx/d*step;v.z+=dz/d*step;setFacing(a,dx,dz,dt);
  return true;
}
async function init(){
  try{
    const [base,motion,farm]=await Promise.all([load('female.gltf'),load('motion.glb'),load('farm.glb')]);
    for(const clip of [...motion.animations,...farm.animations]){
      if(clip.name==='Idle_Loop')motionClips.idle=clip;
      if(clip.name==='Walk_Loop')motionClips.walk=clip;
      if(clip.name==='Idle_Talking_Loop')motionClips.talk=clip;
    }
    if(!motionClips.walk||!motionClips.idle)throw Error('Missing character animation');
    player=actor(base.scene,0x446a83,0x423329,state.x,state.z,'explorer');
    npcs=[
      {name:'Mara',actor:actor(base.scene,0x9b5361,0x202c37,10,3),home:[10,3]},
      {name:'Elena',actor:actor(base.scene,0x74835a,0x754830,-8,2),home:[-8,2]}
    ];
    ready=true;$('loading').style.display='none';
    toast('Walk to a location or select it on the map.');
  }catch(e){
    $('load-status').textContent='Unable to load 3D assets. Refresh the page to try again.';
    console.error(e);
  }
}
init();

const panel=$('panel'),body=$('panel-body');
function showPanel(kicker,title,text){
  panel.classList.toggle('conversation',kicker==='CONVERSATION');
  body.replaceChildren();
  const k=document.createElement('div');k.className='eyebrow';k.textContent=kicker;
  const h=document.createElement('h2');h.textContent=title;
  const p=document.createElement('p');p.textContent=text;
  body.append(k,h,p);
  if(!panel.open)panel.showModal();
}
function option(text,fn,disabled=false){
  const b=document.createElement('button');b.className='panel-option';b.textContent=text;
  b.disabled=disabled;b.addEventListener('click',fn);body.append(b);return b;
}
$('panel-close').onclick=()=>panel.close();
panel.addEventListener('close',()=>keys.clear());
function farmPanel(){
  showPanel('FARM','Your growing beds','Plant seeds, water the sprouts, then return after a time slot to harvest.');
  state.crops.forEach((stage,i)=>{
    const text=['Plant seed','Water sprout','Growing','Harvest'][stage];
    option('Bed '+(i+1)+' · '+text,()=>{
      if(stage===0){
        if(!state.seeds){toast('Buy more seeds at the shop.');return;}
        state.seeds--;state.crops[i]=1;state.planted++;advance();toast('Seed planted.');
      }else if(stage===1){
        advance();state.crops[i]=2;save();toast('Crop watered.');
      }else if(stage===3){
        state.crops[i]=0;state.gold+=12;advance();toast('Harvest sold for 12 gold.');
      }
      updateCrops();refresh();farmPanel();
    },stage===2 || (stage===0&&!state.seeds));
  });
}
function shopPanel(){
  showPanel('SUPPLIES','Harbor shop','Stock up for your days in the bay.');
  const mara=npcs.find(n=>n.name==='Mara');
  if(mara&&Math.hypot(mara.actor.root.position.x-player.root.position.x,mara.actor.root.position.z-player.root.position.z)<5)
    option('Talk to Mara',()=>talkPanel(mara));
  option('Buy 3 seeds · 9 gold',()=>{state.gold-=9;state.seeds+=3;save();refresh();shopPanel();toast('Seeds added to your bag.');},state.gold<9);
  option('Sell fish · 8 gold each ('+state.fish+')',()=>{state.gold+=state.fish*8;state.fish=0;save();refresh();shopPanel();},!state.fish);
}
function workPanel(){
  showPanel('WORKSHOP','Workbench','Use the timber in your bag to craft useful tools.');
  option(state.crafted?'Fishing rod crafted ✓':'Craft a fishing rod · 3 timber',()=>{
    state.wood-=3;state.crafted=true;advance();workPanel();toast('Fishing rod crafted.');
  },state.crafted||state.wood<3);
}
function talkPanel(n){
  activeTalk=n;
  n.actor.path=[];n.actor.target=null;
  const name=n.name, level=state.affection[name]||0;
  const lines=name==='Mara'
    ? ['“The bay is quiet today. Have you had a chance to see the water?”','“I was hoping you’d stop by again.”','“I’ve saved a place for us down by the harbor.”','“I’m glad we found each other in this little village.”']
    : ['“The soil is good this season. I can show you a few things.”','“How are your crops coming along?”','“You’ve become a familiar face around here.”','“We make a good team on the farm.”'];
  showPanel('CONVERSATION',name,lines[Math.min(level,3)]);
  const used=state.lastTalk?.[name]===state.day+'-'+state.slot;
  function respond(shared){
    state.lastTalk??={};state.lastTalk[name]=state.day+'-'+state.slot;
    state.affection[name]=level+1;if(name==='Mara')state.talked=true;
    advance();
    showPanel('CONVERSATION',name,shared
      ? 'She listens closely to your story, then shares one of her own.'
      : state.affection[name]>=3
        ? '“I’m glad you keep coming back. Let’s take a walk by the harbor sometime.”'
        : '“Thank you for asking. It’s nice to have someone to talk to.”');
    const meter=document.createElement('div');meter.className='meter';
    const fill=document.createElement('i');fill.style.width=Math.min(100,state.affection[name]*25)+'%';meter.append(fill);body.append(meter);
    option('Continue',()=>panel.close());toast('Relationship increased.');
  }
  option(used?'You have spoken this time slot':'Ask about her day',()=>respond(false),used);
  option('Share a story',()=>respond(true),used);
  const meter=document.createElement('div');meter.className='meter';
  const fill=document.createElement('i');fill.style.width=Math.min(100,level*25)+'%';meter.append(fill);body.append(meter);
}
let fishing=null;
let activeTalk=null;
function fishPanel(){
  showPanel('FISHING','At the dock','Stop the marker inside the green area to catch a fish.');
  const track=document.createElement('div');track.className='fish-track';
  const zone=document.createElement('div');zone.className='fish-zone';
  const marker=document.createElement('div');marker.className='fish-marker';track.append(zone,marker);body.append(track);
  fishing={start:performance.now(),marker,position:0};
  option('Reel in',()=>{
    if(!fishing)return;
    const success=fishing.position>=.38&&fishing.position<=.62;
    fishing=null;
    if(success){state.fish++;state.caught++;}
    advance();
    showPanel('FISHING',success?'Fish caught':'It got away',success?'The fish is in your bag.':'Try again when you are ready.');
    option('Continue',()=>panel.close());
  });
}
panel.addEventListener('close',()=>{fishing=null;activeTalk=null;lightSlot=-1;if(player)player.root.visible=true;});
function homePanel(){
  showPanel('HOME','Your cottage','Rest until the next morning or return to the village.');
  option('Sleep until morning',()=>{state.day++;state.slot=0;state.crops=state.crops.map(x=>x===2?3:x);save();refresh();updateCrops();panel.close();toast('A new day begins.');});
}
function bagPanel(){
  showPanel('INVENTORY','Your bag','Items carried on your travels.');
  for(const [name,value] of [['Gold',state.gold],['Seeds',state.seeds],['Fish',state.fish],['Timber',state.wood],['Fishing rod',state.crafted?'Crafted':'Not crafted']]){
    const row=document.createElement('div');row.className='quest-line';row.textContent=name+' · '+value;body.append(row);
  }
}
function menuPanel(){
  showPanel('GAME MENU','Vesper Bay','Progress is saved in this browser automatically.');
  option('Save now',()=>{save();toast('Game saved.');panel.close();});
  option('Controls',()=>{
    showPanel('GUIDE','How to play','Use WASD or arrow keys to walk. Click the ground or choose a destination on the map. Press E near a person or location to interact. Use the mouse wheel to zoom.');
    option('Back',menuPanel);
  });
  option('Start a new game',()=>{
    showPanel('NEW GAME','Reset progress?','This will replace your saved village progress on this browser.');
    option('Reset and start over',()=>{state=defaults();player.root.position.set(state.x,.1,state.z);player.path=[];player.target=null;marker.visible=false;updateCrops();refresh();save();panel.close();toast('New game started.');});
    option('Cancel',menuPanel);
  });
}
$('bag-btn').onclick=bagPanel;$('menu-btn').onclick=menuPanel;
function nearby(){
  if(!ready)return null;
  const {x,z}=player.root.position;
  const candidates=[
    ...npcs.map(n=>({name:'Talk to '+n.name,x:n.actor.root.position.x,z:n.actor.root.position.z,run:()=>talkPanel(n)})),
    ...places.map(p=>({name:{home:'Enter cottage',farm:'Tend crops',shop:'Visit shop',dock:'Go fishing',work:'Use workbench'}[p.id],x:p.x,z:p.z,
      run:{home:homePanel,farm:farmPanel,shop:shopPanel,dock:fishPanel,work:workPanel}[p.id]}))
  ];
  return candidates.map(c=>({...c,d:Math.hypot(c.x-x,c.z-z)})).sort((a,b)=>a.d-b.d).find(c=>c.d<2.8)||null;
}
function interact(){
  if(panel.open)return;
  const n=nearby();
  if(n){player.path=[];player.target=null;marker.visible=false;n.run();}
  else toast('Move closer to a person or location.');
}
$('interact').onclick=interact;
const keys=new Set();
window.addEventListener('keydown',e=>{
  if(panel.open)return;
  const k=e.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','e'].includes(k)){
    e.preventDefault();keys.add(k);
    if(k==='e'&&!e.repeat)interact();
  }
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
const dirKeys={up:'w',down:'s',left:'a',right:'d'};
document.querySelectorAll('[data-dir]').forEach(b=>{
  const k=dirKeys[b.dataset.dir];
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys.delete(k));
});
function destination(x,z){
  if(!ready||panel.open||!legal(x,z))return;
  go(player,x,z);
  if(player.target){marker.position.set(x,.12,z);marker.visible=true;}
}
for(const p of places){
  const b=document.createElement('button');b.textContent=p.icon+' '+p.name;
  b.onclick=()=>destination(p.x,p.z);$('locations').append(b);
}
const map=$('map'),mc=map.getContext('2d');
function mapXY(x,z){return [110+x*3.65,76+z*3.15];}
function drawMap(){
  mc.clearRect(0,0,220,152);mc.fillStyle='#377f91';mc.fillRect(0,0,220,152);
  mc.fillStyle='#cfb587';mc.beginPath();mc.ellipse(110,76,99,69,0,0,Math.PI*2);mc.fill();
  mc.fillStyle='#789e66';mc.beginPath();mc.ellipse(110,76,94,64,0,0,Math.PI*2);mc.fill();
  for(const p of places){
    const [x,y]=mapXY(p.x,p.z);mc.fillStyle='#ead4a6';mc.fillRect(x-3,y-3,6,6);
  }
  for(const n of npcs){
    const [x,y]=mapXY(n.actor.root.position.x,n.actor.root.position.z);
    mc.fillStyle='#f0a3ab';mc.beginPath();mc.arc(x,y,3,0,Math.PI*2);mc.fill();
  }
  if(player){
    const [x,y]=mapXY(player.root.position.x,player.root.position.z);
    mc.fillStyle='#fff5cf';mc.strokeStyle='#1d3940';mc.lineWidth=2;
    mc.beginPath();mc.arc(x,y,4.5,0,Math.PI*2);mc.fill();mc.stroke();
  }
}
map.addEventListener('click',e=>{
  const r=map.getBoundingClientRect(),u=(e.clientX-r.left)*220/r.width,v=(e.clientY-r.top)*152/r.height;
  const person=npcs.map(n=>({n,d:Math.hypot(mapXY(n.actor.root.position.x,n.actor.root.position.z)[0]-u,mapXY(n.actor.root.position.x,n.actor.root.position.z)[1]-v)})).sort((a,b)=>a.d-b.d)[0];
  if(person&&person.d<8){destination(person.n.actor.root.position.x,person.n.actor.root.position.z);return;}
  const closest=places.map(p=>({p,d:Math.hypot(mapXY(p.x,p.z)[0]-u,mapXY(p.x,p.z)[1]-v)})).sort((a,b)=>a.d-b.d)[0];
  if(closest.d<14)destination(closest.p.x,closest.p.z);
  else destination((u-110)/3.65,(v-76)/3.15);
});
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
canvas.addEventListener('pointerdown',e=>{
  const r=canvas.getBoundingClientRect();
  pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
  ray.setFromCamera(pointer,camera);
  if(ray.ray.intersectPlane(plane,hit))destination(hit.x,hit.z);
});
let zoom=.76;
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=THREE.MathUtils.clamp(zoom+e.deltaY*.001,.56,1.7);},{passive:false});
function resize(){
  const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
window.addEventListener('resize',resize);resize();
const clock=new THREE.Clock(),cameraFocus=new THREE.Vector3(),desired=new THREE.Vector3();
let mapTimer=0,saveTimer=0,lightSlot=-1;
const lightColors=[0xffe0aa,0xffe8c5,0xffba83,0x9baee8,0x7794d6];
const skyColors=[0xb9dcd5,0xc3dfda,0xe3aa91,0x536d91,0x324664];
function frame(){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,clock.getDelta()),now=performance.now();
  if(lightSlot!==state.slot){
    lightSlot=state.slot;sun.color.setHex(lightColors[lightSlot]);scene.background.setHex(skyColors[lightSlot]);scene.fog.color.setHex(skyColors[lightSlot]);
    sun.intensity=lightSlot<3?2.7:1.1;hemi.intensity=lightSlot<3?2.1:1.5;
    if(ready){
      for(const n of npcs){
        if(n===activeTalk)continue;
        const dest=lightSlot<2?n.home:lightSlot===2?(n.name==='Mara'?[1,-11]:[-9,3]):(n.name==='Mara'?[5,9]:[-7,-4]);
        go(n.actor,...dest);
      }
    }
  }
  if(ready){
    let moving=false;
    if(!panel.open){
      const up=keys.has('w')||keys.has('arrowup'),down=keys.has('s')||keys.has('arrowdown');
      const left=keys.has('a')||keys.has('arrowleft'),right=keys.has('d')||keys.has('arrowright');
      const horizontal=Number(right)-Number(left),vertical=Number(down)-Number(up);
      if(horizontal||vertical){
        player.path=[];player.target=null;marker.visible=false;
        // Move relative to the camera's horizontal direction.
        const forward=new THREE.Vector2(-8,-13).normalize(),side=new THREE.Vector2(-forward.y,forward.x);
        const dx=side.x*horizontal-forward.x*vertical,dz=side.y*horizontal-forward.y*vertical;
        const len=Math.hypot(dx,dz),v=player.root.position,step=4.2*dt;
        const nx=v.x+dx/len*step,nz=v.z+dz/len*step;
        if(legal(nx,v.z))v.x=nx;
        if(legal(v.x,nz))v.z=nz;
        setFacing(player,dx,dz,dt);moving=true;
      }else moving=walk(player,dt,4.2);
    }
    animateActor(player,moving);player.mixer.update(dt);
    if(!player.target)marker.visible=false;
    for(const n of npcs){
      const walking=walk(n.actor,dt,1.8);
      if(n!==activeTalk)animateActor(n.actor,walking);
      else if(n.actor.mode!=='talk'){
        n.actor.actions[n.actor.mode]?.fadeOut(.18);
        n.actor.actions.talk?.reset().fadeIn(.18).play();n.actor.mode='talk';
      }
      n.actor.mixer.update(dt);
    }
    const p=player.root.position;
    if(activeTalk){
      const a=activeTalk.actor, pos=a.root.position;
      player.root.visible=false;
      const dir=new THREE.Vector3(.75,0,1.45);
      setFacing(a,dir.x,dir.z,dt);
      cameraFocus.lerp(new THREE.Vector3(pos.x,1.43,pos.z),Math.min(1,dt*6));
      desired.set(pos.x+dir.x,1.55,pos.z+dir.z);
      camera.position.lerp(desired,Math.min(1,dt*5));camera.lookAt(cameraFocus);
    }else{
      player.root.visible=true;
      cameraFocus.lerp(new THREE.Vector3(p.x,.85,p.z-1),Math.min(1,dt*4));
      desired.copy(cameraFocus).add(new THREE.Vector3(8,9,13).multiplyScalar(zoom));
      camera.position.lerp(desired,Math.min(1,dt*5));camera.lookAt(cameraFocus);
    }
    for(const l of worldLabels)l.visible=!activeTalk&&Math.hypot(l.position.x-p.x,l.position.z-p.z)>3.8;
    const n=nearby();$('interact').disabled=!n;$('interact').querySelector('span').textContent=n?n.name:'Explore the village';
    mapTimer+=dt;saveTimer+=dt;
    if(mapTimer>.15){drawMap();mapTimer=0;}
    if(saveTimer>3){state.x=p.x;state.z=p.z;save();saveTimer=0;}
  }
  if(fishing){
    fishing.position=(1-Math.cos((now-fishing.start)/450))/2;
    fishing.marker.style.left=(fishing.position*100)+'%';
  }
  renderer.render(scene,camera);
}
camera.position.set(8,11,21);camera.lookAt(0,.85,7);
frame();
