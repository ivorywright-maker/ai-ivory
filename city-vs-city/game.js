// City vs City: match rules, controls, bots, weapons and rendering.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {build,solids,B,SUN,BOWL,ground} from './world.js';
import {Person,rig,grip,arm,cleanClip} from './people.js';
/* ---------- tuning ---------- */
const WIN=25,ROUND=300,WALK=4.3,RUN=6.6,JUMP=5.6,GRAV=17;
const GUNS=[{name:'Rifle',mag:30,gap:.082,reload:2.1,dmg:34,head:110,kick:.0085,spread:.9,auto:true,snd:1},{name:'2011 pistol',mag:20,gap:.14,reload:1.5,dmg:28,head:90,kick:.013,spread:1.2,auto:false,snd:.7}];
const LEVELS=[{spread:.07,react:.85,dmg:7,speed:3.4},{spread:.045,react:.5,dmg:11,speed:3.9},{spread:.028,react:.3,dmg:15,speed:4.3}];
const NAMES=[['You','Mike','Belle','Woodward'],['Loop','Halsted','Wacker','Pilsen']],FILES=[[null,'d0','d1','d0'],['c0','c1','c2','c3']];
const SAY={start:["One city goes home tonight.","Detroit, this is your house. Chicago, come and take it."],first:["First down goes to %s."],streak:["%s is heating up. Three straight."],spree:["Somebody stop %s. That's five."],lead:["%s takes the lead."],close:["%s needs five more."],time:["Thirty seconds."],head:["Clean headshot."]};
const TEAM=['Detroit','Chicago'];
const $=i=>document.getElementById(i),rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>v<a?a:v>b?b:v,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const isTouch=matchMedia('(pointer:coarse)').matches;
let store={};try{store=JSON.parse(localStorage.getItem('cvc2')||'{}')}catch(e){}const save=()=>{try{localStorage.setItem('cvc2',JSON.stringify(store))}catch(e){}};
store.diff??=isTouch?0:1;store.sens??=1;store.snd??=true;store.hi??=isTouch?0:1;const HI=!!store.hi;
const help=isTouch?'Left thumb moves, right thumb looks. Hold Fire and drag to aim while shooting. Turn the phone sideways.':'WASD to move, mouse to look, click to fire, right-click to aim, Shift to sprint, Space to jump, C to crouch, R to reload, 1 and 2 or the wheel to switch weapons, Esc to pause.';$('keys').textContent=$('keys2').textContent=help;
const seg=()=>{$('diff').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===store.diff));$('gfx').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.g===+HI))};seg();
$('diff').onclick=e=>{const d=e.target.dataset?.d;if(d!==undefined){store.diff=+d;save();seg()}};$('gfx').onclick=e=>{const g=e.target.dataset?.g;if(g!==undefined&&+g!==+HI){store.hi=+g;save();location.reload()}};
const fail=(t,m)=>{$('pt').textContent=t;$('blurb').textContent=m};

/* ---------- renderer ---------- */
let renderer;try{renderer=new T.WebGLRenderer({canvas:$('view'),antialias:!HI,powerPreference:'high-performance'})}catch(e){fail('No 3D','This browser has 3D graphics turned off, so the game cannot start here. Try Chrome or Safari.');throw e}
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.78;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.autoClear=false;renderer.info.autoReset=false;
let pr=Math.min(devicePixelRatio||1,HI?1.5:1.25);renderer.setPixelRatio(pr);
const scene=new T.Scene(),vscene=new T.Scene(),cam=new T.PerspectiveCamera(74,1,.05,3000),vcam=new T.PerspectiveCamera(52,1,.01,10);cam.rotation.order='YXZ';scene.fog=new T.FogExp2(0xa9b7c2,.00055);
const sun=new T.DirectionalLight(0xfff0dc,5.2);sun.position.copy(SUN).multiplyScalar(130);sun.castShadow=true;sun.shadow.mapSize.setScalar(HI?4096:2048);Object.assign(sun.shadow.camera,{left:-66,right:66,top:58,bottom:-58,near:20,far:240});sun.shadow.bias=-.0003;sun.shadow.normalBias=.045;scene.add(sun,sun.target,new T.HemisphereLight(0xbfd2ea,0x8f8171,.75));vscene.add(new T.HemisphereLight(0xbfd2ea,0x8f8171,.9));
const vsun=new T.DirectionalLight(0xfff0dc,4.2);vsun.position.copy(SUN);vscene.add(vsun);
let baseFov=74,composer;const size=()=>{const w=innerWidth,h=innerHeight;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);cam.aspect=vcam.aspect=w/h;baseFov=w>h?70:clamp(2*Math.atan(Math.tan(.5)/cam.aspect)*57.3,75,90);cam.fov=baseFov;vcam.fov=w>h?50:66;cam.updateProjectionMatrix();vcam.updateProjectionMatrix();if(composer){composer.setPixelRatio(pr);composer.setSize(w,h)}};addEventListener('resize',size);

/* ---------- loading ---------- */
const A={tex:{},glb:{}};
const need=[['sky.jpg','img'],['sky.hdr','hdr'],['city.json','json'],['water.jpg','img'],...['granite_tile_03','granite_tile_04','concrete_wall_008','concrete_floor_worn_001','asphalt_02'].flatMap(n=>['c','n','r'].map(k=>[`${n}_${k}.jpg`,'img'])),...['d0','d1','c0','c1','c2','c3','rifle','pistol','idle','walk','run','tree','concrete_road_barrier','concrete_road_barrier_02','covered_car','wooden_military_crate','modular_street_seating','street_lamp_01','metal_trash_can','utility_box_01'].map(n=>[n+'.glb','glb'])];
let done=0;const gl=new GLTFLoader();gl.register(p=>{p.textureLoader=new T.TextureLoader(p.options.manager);return{name:'plain_images'}}); // images decode as <img>, which strict pages allow
const get=async([f,k])=>{const r=await fetch('a/'+f);if(!r.ok)throw Error(f+' '+r.status);const n=f.replace(/\.\w+$/,'');
 if(k==='json')A.city=await r.json();else if(k==='glb'){const b=await r.arrayBuffer();A.glb[n]=await gl.parseAsync(b.slice(0),'');if(n==='d0'||n==='d1')A['raw_'+n]=b}
 else if(k==='hdr'){const b=await r.arrayBuffer(),d=new RGBELoader().parse(b),t=new T.DataTexture(d.data,d.width,d.height,T.RGBAFormat,d.type);t.minFilter=t.magFilter=T.LinearFilter;t.flipY=true;t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;A.hdr=t}
 else{const im=await createImageBitmap(await r.blob(),{imageOrientation:'flipY'}),t=new T.Texture(im);t.flipY=false;t.needsUpdate=true;A.tex[n]=t}
 done++;$('pt').textContent=`Loading ${Math.round(done/need.length*100)}%`;$('pb').style.width=done/need.length*100+'%'};
const start=async()=>{const Q=[...need];await Promise.all(Array.from({length:6},async()=>{while(Q.length)await get(Q.shift())}));$('pt').textContent='Building Detroit';await new Promise(r=>setTimeout(r,30));
const pm=new T.PMREMGenerator(renderer);scene.environment=vscene.environment=pm.fromEquirectangular(A.hdr).texture;
{A.tex['sky'].colorSpace=T.SRGBColorSpace;const g=new T.SphereGeometry(2400,64,32,0,Math.PI*2,0,Math.PI*1088/2048),m=new T.Mesh(g,new T.MeshBasicMaterial({map:A.tex['sky'],side:T.BackSide,fog:false,depthWrite:false,color:new T.Color(1.75,1.75,1.75)}));m.rotation.y=0;m.renderOrder=-10;scene.add(m);A.sky=m}
const W=await build(scene,A,HI,renderer);
/* ---------- physics and rays ---------- */
const hits=(x,y,z,r,h)=>{for(const s of solids)if(x+r>s.x0&&x-r<s.x1&&z+r>s.z0&&z-r<s.z1&&y+h>s.y0&&y<s.y1)return s;return null};
const move=(e,dt)=>{const r=.38,h=e.h||1.75,p=e.pos;
 for(const k of['x','z']){const o=p[k];p[k]=clamp(o+e.vel[k]*dt,B[k+0]+r,B[k+1]-r);const s=hits(p.x,p.y+.01,p.z,r,h);if(s){const up=s.y1-p.y;if(up<=.45&&e.ground&&!hits(p.x,s.y1+.01,p.z,r,h)){p.y=s.y1}else{p[k]=o;e.vel[k]=0;e.stuck=true}}}
 e.vel.y-=GRAV*dt;const oy=p.y,gy=ground(p.x,p.z);p.y+=e.vel.y*dt;e.ground=false;const s=hits(p.x,p.y,p.z,r,h);
 if(s){if(e.vel.y<=0){p.y=oy>=s.y1-.5?s.y1:oy;e.ground=true}else p.y=oy;e.vel.y=0}if(p.y<=gy||e.wasG&&p.y-gy<.45&&e.vel.y<=0&&!e.ground){p.y=gy;e.vel.y=0;e.ground=true}e.wasG=e.ground&&p.y<=gy+.01};
const ray=(o,d,max)=>{let best=max;{let t=o.y>0?(d.y<0?-o.y/d.y:1e9):0;while(t<best){const y=o.y+d.y*t;if(y>.001)break;if(y<=ground(o.x+d.x*t,o.z+d.z*t)+.001){best=t;break}t+=.12}}
 for(const s of solids){let a=0,b=best;for(const k of['x','y','z']){const i=1/d[k];let t0=(s[k+0]-o[k])*i,t1=(s[k+1]-o[k])*i;if(t0!==t0||t1!==t1){if(o[k]<s[k+0]||o[k]>s[k+1]){a=1;b=0}continue}if(t0>t1){const q=t0;t0=t1;t1=q}if(t0>a)a=t0;if(t1<b)b=t1;if(a>b)break}if(a<=b&&a<best)best=a}return best};
const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3();
const eye=(e,o=new T.Vector3())=>o.set(e.pos.x,e.pos.y+(e.eye||1.58),e.pos.z);
const see=(a,b)=>{eye(a,v1);for(const y of[1.55,1.0]){v2.set(b.pos.x,b.pos.y+y,b.pos.z).sub(v1);const l=v2.length();v2.divideScalar(l);if(ray(v1,v2,l)>=l-.05)return true}return false};
const rayMan=(o,d,e)=>{const hx=e.pos.x-o.x,hy=e.pos.y+(e.h<1.5?1.15:1.62)-o.y,hz=e.pos.z-o.z,t=hx*d.x+hy*d.y+hz*d.z;let out=null;
 if(t>0){const q=hx*hx+hy*hy+hz*hz-t*t;if(q<.075)out={t:t-.2,head:true}}
 const a=d.x*d.x+d.z*d.z;if(a>1e-6){const tt=(hx*d.x+hz*d.z)/a,dx=hx-d.x*tt,dz=hz-d.z*tt,y=o.y+d.y*tt-e.pos.y;if(tt>0&&dx*dx+dz*dz<.15&&y>0&&y<1.48&&!out)out={t:tt-.25,head:false}}return out};

/* ---------- bot pathfinding on a one metre grid ---------- */
const GW=110,GH=92,ox=-55,oz=-43,grid=new Uint8Array(GW*GH),cell=(x,z)=>clamp(Math.floor(x-ox),0,GW-1)+GW*clamp(Math.floor(z-oz),0,GH-1),cx=i=>i%GW+ox+.5,cz=i=>(i/GW|0)+oz+.5;
for(let i=0;i<grid.length;i++){const x=cx(i),z=cz(i);if(x<B.x0+.6||x>B.x1-.6||z<B.z0+.6||z>B.z1-.6)grid[i]=1;else for(const s of solids)if(s.y0<1.6&&s.y1>.1&&x>s.x0-.5&&x<s.x1+.5&&z>s.z0-.5&&z<s.z1+.5){grid[i]=1;break}}
const free=[];
const gs=new Float32Array(GW*GH),from=new Int32Array(GW*GH);
const near=i=>{if(!grid[i])return i;for(let r=1;r<7;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const x=i%GW+a,z=(i/GW|0)+b;if(x>=0&&z>=0&&x<GW&&z<GH&&!grid[x+z*GW])return x+z*GW}return i};
const path=(ax,az,bx,bz)=>{const s=near(cell(ax,az)),e=near(cell(bx,bz)),ex=e%GW,ez=e/GW|0;gs.fill(1e9);gs[s]=0;from[s]=-1;const H=[[0,s]];
 const push=n=>{let i=H.push(n)-1;while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[i][0]<=H[c][0])break;[H[c],H[i]]=[H[i],H[c]];i=c}}return r};
 while(H.length){const[,c]=pop();if(c===e){const o=[];for(let i=c;i!==-1;i=from[i])o.push(i);o.reverse();return o}const x=c%GW,z=c/GW|0;
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const nx=x+a,nz=z+b,n=nx+nz*GW;if(nx<0||nz<0||nx>=GW||nz>=GH||grid[n]||a&&b&&(grid[x+a+z*GW]||grid[x+nz*GW]))continue;const g=gs[c]+(a&&b?1.414:1);if(g<gs[n]){gs[n]=g;from[n]=c;push([g+Math.hypot(nx-ex,nz-ez),n])}}}
 return null};
for(const start=near(cell(-50,14)),q=[start],seen=new Set(q);q.length;){const c=q.pop();free.push(c);for(const n of[c-1,c+1,c-GW,c+GW])if(!grid[n]&&!seen.has(n)){seen.add(n);q.push(n)}}
const reach=new Set(free);

/* ---------- sound: all synthesized ---------- */
let ac,out,noise;const audio=()=>{if(ac){ac.resume?.();return}try{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=store.snd?.5:0;const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd(-1,1);
 const w=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();w.buffer=noise;w.loop=true;f.type='lowpass';f.frequency.value=320;g.gain.value=.07;w.connect(f);f.connect(g);g.connect(out);w.start()}catch(e){ac=null}};
const hiss=(vol,len,f0,f1,type='lowpass',pan=0)=>{if(!ac||!store.snd)return;const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f);f.connect(g);let n=g;if(pan&&ac.createStereoPanner){n=ac.createStereoPanner();n.pan.value=pan;g.connect(n)}n.connect(out);s.start(t,rnd(1.2),len+.05)};
const tone=(f0,f1,len,vol,type='sine',at=0)=>{if(!ac||!store.snd)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.02)};

/* ---------- weapons ---------- */
{const wearN=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#c4c4c4';g.fillRect(0,0,512,512);for(let i=0;i<26000;i++){const k=rnd(150,255)|0;g.fillStyle=`rgba(${k},${k},${k},.35)`;g.fillRect(rnd(512),rnd(512),rnd(1,2.5),rnd(1,2.5))}for(let i=0;i<170;i++){g.strokeStyle=`rgba(${rnd()<.5?'90,90,90':'245,245,245'},${rnd(.35)})`;g.lineWidth=rnd(.4,1.4);const x=rnd(512),y=rnd(512),a=rnd(6.3),l=rnd(8,70);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
 for(const n of['rifle','pistol'])A.glb[n].scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,metal=m.metalness>.5;m.roughnessMap=wearN;m.roughness*=1.22;m.bumpMap=wearN;m.bumpScale=metal?.22:.5;m.envMapIntensity=.95})}
const lens=new T.MeshPhysicalMaterial({color:0x223040,roughness:.03,metalness:0,transparent:true,opacity:.1,side:T.DoubleSide,depthWrite:false});
const pane=(w,h,y,z)=>{const l=new T.Mesh(h?new T.PlaneGeometry(w,h):new T.CircleGeometry(w,32),lens);l.position.set(0,y,z);return l};
const makeGun=k=>{const g=new T.Group(),s=(k?A.glb.pistol:A.glb.rifle).scene.clone();g.add(s);
 if(k){g.add(pane(.0208,.024,.0365,.043));g.userData={grips:{R:V(0,-.064,.045),L:V(-.02,-.078,.03)},muzzle:V(0,.004,-.14),eject:V(.02,.012,-.01),slide:s.getObjectByName('slide')}}
 else{g.add(pane(.0134,0,.07,-.02),pane(.0134,0,.07,-.066));g.userData={grips:{R:V(0,-.09,.052),L:V(0,-.055,-.237)},muzzle:V(0,0,-.525),eject:V(.03,.0,-.035)}}
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}});return g};

/* ---------- players ---------- */
const keep=new Set();A.glb.d0.scene.traverse(o=>keep.add(o.name));const clips={};for(const k of['idle','walk','run']){const c=A.glb[k].animations.slice().sort((a,b)=>b.tracks.length-a.tracks.length)[0];clips[k]=cleanClip(c,keep)}
const fixMan=(g,tan)=>{g.scene.traverse(o=>{if(!o.isMesh)return;const n=o.material.name;if(tan&&!/head|knife|pistol/.test(n))o.material.color.set(0xd9b98a);if(/shotgun|machinegun/.test(n))o.visible=false;if(/opacity/.test(n)){o.material.transparent=true;o.material.opacity=.35;o.material.color.set(0x20262b);o.material.roughness=.08;o.material.depthWrite=false}});return g};
const ents=[];for(let t=0;t<2;t++)for(let i=0;i<4;i++){const e={name:NAMES[t][i],team:t,i,pos:V(),vel:V(),yaw:0,pitch:0,hp:100,dead:0,kills:0,deaths:0,streak:0,h:1.75,safe:0,shown:-9,path:null,pi:0,think:0,ready:0};
 if(t||i){const f=FILES[t][i],src=t===0&&i===3?await gl.parseAsync(A.raw_d0.slice(0),''):A.glb[f];e.body=new Person(fixMan(src,t),clips,scene);e.gun=makeGun(0);scene.add(e.gun);
  if(!t){const c=document.createElement('canvas');c.width=256;c.height=64;const q=c.getContext('2d');q.font='600 30px "Barlow Condensed",Arial,sans-serif';q.textAlign='center';q.fillStyle='#bfe0ff';q.shadowColor='#000';q.shadowBlur=6;q.fillText(e.name,128,30);q.beginPath();q.moveTo(120,42);q.lineTo(136,42);q.lineTo(128,52);q.fill();const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true,fog:false,toneMapped:false}));s.scale.set(.034*4,.034,1);s.material.sizeAttenuation=false;scene.add(s);e.tag=s}}ents.push(e)}
const me=ents[0];me.gun=null;
const SP=[[[-50,14],[-50,3],[-49,-14],[-48,29],[-45,-35],[-44,38]],[[50,14],[50,-2],[50,-14],[45,29],[47,-36],[42,42]]];
let score=[0,0],mode='menu',gi=0;const ammo=[30,20];let reload=0;
const spawn=(e,first)=>{const foes=ents.filter(o=>o.team!==e.team&&!o.dead),s=first?SP[e.team][e.i]:SP[e.team].map(p=>[p,Math.min(60,...foes.map(o=>Math.hypot(o.pos.x-p[0],o.pos.z-p[1])))+rnd(8)]).sort((a,b)=>b[1]-a[1])[0][0];let c=near(cell(...s));if(!reach.has(c))c=pick(free);e.pos.set(cx(c),0,cz(c));e.pos.y=ground(e.pos.x,e.pos.z);e.vel.set(0,0,0);e.hp=100;e.dead=0;e.streak=0;e.safe=1.5;e.yaw=e.team?Math.PI/2:-Math.PI/2;e.pitch=0;e.path=null;e.foe=null;e.last=null;e.burst=0;e.cool=0;e.think=rnd(.3);if(e.body){e.body.legs=e.yaw;e.body.fall=0}else{ammo[0]=30;ammo[1]=20;reload=0;me.pitch=.03}};

/* first-person arms: the real character mesh with everything but the arms removed */
const vroot=new T.Group();vscene.add(vroot);const vg=await gl.parseAsync(A.raw_d1.slice(0),'');vroot.add(vg.scene);vg.scene.rotation.y=Math.PI;
vg.scene.traverse(o=>{if(!o.isSkinnedMesh)return;o.frustumCulled=false;if(!/body/.test(o.material.name)){o.visible=false;return}o.material.envMapIntensity=1;const names=o.skeleton.bones.map(b=>/(Forearm|Hand|Finger|UpperArm)/.test(b.name)),g=o.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ok=[];for(let i=0;i<si.count;i++){let w=0;for(let k=0;k<4;k++)if(names[si.getComponent(i,k)])w+=sw.getComponent(i,k);ok.push(w>.5)}const ix=[...g.index.array],n=[];for(let i=0;i<ix.length;i+=3)if(ok[ix[i]]&&ok[ix[i+1]]&&ok[ix[i+2]])n.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(n)});
const vr=rig(vg.scene);grip(vr,'R',true);grip(vr,'L');const vguns=[makeGun(0),makeGun(1)];vguns.forEach(g=>vroot.add(g));
const dotM=new T.Sprite(new T.SpriteMaterial({color:0xff3020,transparent:true,depthTest:false,toneMapped:false,map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,'#fff');r.addColorStop(.22,'#ffd0c8');r.addColorStop(.42,'#ff2a18');r.addColorStop(.6,'rgba(255,30,20,.35)');r.addColorStop(1,'rgba(255,30,20,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})()}));dotM.scale.setScalar(.0125);vroot.add(dotM);

/* ---------- effects ---------- */
const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(let i=0;i<34;i++){const x=64+rnd(-26,26),y=64+rnd(-26,26),r=rnd(12,34),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}return new T.CanvasTexture(c)})();
const PUFF=Array.from({length:HI?70:34},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false,opacity:0}));s.visible=false;scene.add(s);return{s,l:0,v:V()}});let pn=0;
const puff=(p,n,c,size,life,sp,dir)=>{for(let i=0;i<n;i++){const q=PUFF[pn=(pn+1)%PUFF.length];q.l=q.L=life*rnd(.7,1.3);q.z=size*rnd(.7,1.3);q.s.position.copy(p);q.s.material.color.set(c);q.s.material.rotation=rnd(6);q.v.set(rnd(-1,1),rnd(-.2,1),rnd(-1,1)).multiplyScalar(sp);if(dir)q.v.addScaledVector(dir,-sp*1.6);q.s.visible=true}};
const HN=90,hole=new T.InstancedMesh(new T.PlaneGeometry(.075,.075),new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-4,map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');let r=g.createRadialGradient(32,32,8,32,32,31);r.addColorStop(0,'rgba(190,184,175,.95)');r.addColorStop(.6,'rgba(170,164,155,.55)');r.addColorStop(1,'rgba(150,145,140,0)');g.fillStyle=r;g.fillRect(0,0,64,64);r=g.createRadialGradient(32,32,0,32,32,11);r.addColorStop(0,'#0a0908');r.addColorStop(.75,'#1c1916');r.addColorStop(1,'rgba(40,36,32,0)');g.fillStyle=r;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()}),HN);hole.frustumCulled=false;const dum=new T.Object3D();dum.scale.setScalar(0);dum.updateMatrix();for(let i=0;i<HN;i++)hole.setMatrixAt(i,dum.matrix);scene.add(hole);let hn=0;
const normalAt=(p)=>{let best=.03,n=V(0,1,0);for(const s of solids){if(p.x<s.x0-.03||p.x>s.x1+.03||p.y<s.y0-.03||p.y>s.y1+.03||p.z<s.z0-.03||p.z>s.z1+.03)continue;for(const[q,m]of[[Math.abs(p.x-s.x0),V(-1,0,0)],[Math.abs(p.x-s.x1),V(1,0,0)],[Math.abs(p.z-s.z0),V(0,0,-1)],[Math.abs(p.z-s.z1),V(0,0,1)],[Math.abs(p.y-s.y1),V(0,1,0)]])if(q<best){best=q;n=m}}return n};
const impact=(p,d)=>{const n=normalAt(p);dum.position.copy(p).addScaledVector(n,.006);dum.scale.setScalar(rnd(.8,1.3));dum.lookAt(v3.copy(p).add(n));dum.rotateZ(rnd(6));dum.updateMatrix();hole.setMatrixAt(hn=(hn+1)%HN,dum.matrix);hole.instanceMatrix.needsUpdate=true;puff(p,3,0xcfc6ba,.28,.75,.8,d)};
const TR=Array.from({length:16},()=>{const m=new T.Mesh(new T.CylinderGeometry(.006,.006,1,5).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0xffdca0,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.visible=false;scene.add(m);return{m,l:0}});let tn=0;
const tracer=(a,b)=>{const L=a.distanceTo(b);if(L<6)return;const t=TR[tn=(tn+1)%TR.length];t.l=.055;const k=rnd(.25,.6);t.m.visible=true;t.m.position.copy(a).lerp(b,k);t.m.lookAt(b);t.m.scale.set(1,1,Math.min(6,L*.3))};
const flashT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);let r=g.createRadialGradient(0,0,0,0,0,90);r.addColorStop(0,'rgba(255,250,225,1)');r.addColorStop(.25,'rgba(255,196,96,.75)');r.addColorStop(1,'rgba(255,90,10,0)');g.fillStyle=r;g.beginPath();g.arc(0,0,100,0,7);g.fill();for(let i=0;i<5;i++){g.rotate(1.257);const l=g.createLinearGradient(0,0,120,0);l.addColorStop(0,'rgba(255,240,200,.9)');l.addColorStop(1,'rgba(255,120,20,0)');g.fillStyle=l;g.beginPath();g.moveTo(0,-13);g.quadraticCurveTo(70,-7,122,0);g.quadraticCurveTo(70,7,0,13);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
const mkFlash=s=>{const m=new T.Sprite(new T.SpriteMaterial({map:flashT,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);m.visible=false;return m};const vflash=mkFlash(.17);vroot.add(vflash);const BF=Array.from({length:5},()=>{const m=mkFlash(.42);scene.add(m);return{m,l:0}});let bf=0;
const flash=new T.PointLight(0xffb866,0,12);scene.add(flash);const vfl=new T.PointLight(0xffb866,0,2);vroot.add(vfl);
const CN=24,brass=new T.InstancedMesh(new T.CylinderGeometry(.0028,.0028,.022,8),new T.MeshStandardMaterial({color:0xc79a4a,metalness:1,roughness:.3}),CN),CS=Array.from({length:CN},()=>({l:0,p:V(),v:V(),r:0}));brass.frustumCulled=false;scene.add(brass);let cn=0;

/* ---------- match ---------- */
let clock=ROUND,cool=0,rec=0,kick=0,ads=0,shake=0,bob=0,hurtT=0,lastHit=-9,first=true,lead=-1,said={},now=0,count=0,win=-1,lastN=0,since=9,held=false,swayX=0,swayY=0,swap=0,rcl=0;
const K={},inp={x:0,y:0,fire:false,aim:false,jump:false,run:false};let hostT=0;
const drawScreen=()=>{const g=W.scr.getContext('2d');g.fillStyle='#0b0e12';g.fillRect(0,0,1024,432);g.textAlign='center';g.font='700 270px "Barlow Condensed",Arial,sans-serif';g.fillStyle='#7cbcf2';g.fillText(score[0],256,380);g.fillStyle='#f27a6c';g.fillText(score[1],768,380);g.font='600 82px "Barlow Condensed",Arial,sans-serif';g.fillStyle='#e8ebee';g.fillText('DETROIT',256,110);g.fillText('CHICAGO',768,110);W.st.needsUpdate=true};
const say=(k,n)=>{$('line').textContent=pick(SAY[k]).replace('%s',n||'');$('host').style.opacity=1;hostT=3.4};
const feed=(a,b,h)=>{const d=document.createElement('div'),s=e=>{const q=document.createElement('span');q.className=e.team?'c':'d';q.textContent=e.name;return q};d.append(s(a),h?'  headshot  ':'  shot  ',s(b));$('feed').append(d);while($('feed').children.length>4)$('feed').firstChild.remove();setTimeout(()=>d.remove(),4500)};
const hurt=(e,d,by,head)=>{if(e.dead||e.safe>0||mode!=='play')return;e.hp-=d;
 if(e===me){hurtT=1;lastHit=now;shake=Math.min(1,shake+.45);tone(130,50,.16,.5);const a=Math.atan2(-(by.pos.x-me.pos.x),-(by.pos.z-me.pos.z))-me.yaw;$('dir').style.transform=`rotate(${-a}rad)`;$('dir').style.opacity=1}else if(!e.foe){e.foe=by;e.react=.3}
 if(e.hp>0)return;e.hp=0;e.dead=3.4;e.deaths++;by.kills++;by.streak++;score[by.team]++;drawScreen();feed(by,e,head);if(e===me){$('big').textContent='You are down';const s=document.createElement('small');s.textContent='Hit by '+by.name;$('big').append(s)}
 const n=by===me?'Detroit':by.name,l=score[0]===score[1]?-1:score[0]>score[1]?0:1;if(score[by.team]>=WIN)return finish(by.team);
 if(first){first=false;lead=l;say('first',n)}else if(score[by.team]===WIN-5&&!said['c'+by.team]){said['c'+by.team]=1;say('close',TEAM[by.team])}else if(by.streak===5)say('spree',n);else if(by.streak===3)say('streak',n);else if(l>=0&&l!==lead){lead=l;say('lead',TEAM[l])}else if(by===me&&head)say('head')};
const shoot=(e,o,d,mu,dmg,hd)=>{let t=ray(o,d,260),who=null,head=false;for(const q of ents){if(q===e||q.dead||q.team===e.team)continue;const h=rayMan(o,d,q);if(h&&h.t<t){t=h.t;who=q;head=h.head}}const end=d.clone().multiplyScalar(t).add(o);tracer(mu,end);e.shown=now;if(who){puff(end,2,0x6d6660,.2,.35,.5);hurt(who,head?hd:dmg,e,head)}else if(t<259)impact(end,d);return who?{who,head}:null};
const gunSnd=(v,pan,far)=>{hiss(v,.05,9000,2500,'highpass',pan);hiss(v*1.5,.16+far*.12,4200/(1+far*2),240,'lowpass',pan);hiss(v*.5,.55+far*.5,900,140,'lowpass',pan);if(far<.4)tone(150,42,.1,v*1.1)};
const myShot=()=>{const G=GUNS[gi];ammo[gi]--;cool=G.gap;since=0;const mv=Math.hypot(me.vel.x,me.vel.z)/RUN,sp=(.006+rec*.016+mv*.02+(me.ground?0:.035))*G.spread*(1-.86*ads),o=cam.getWorldPosition(V()),d=V(rnd(-1,1)*sp,rnd(-1,1)*sp,-1).normalize().applyQuaternion(cam.quaternion);
 const rt=V(1,0,0).applyQuaternion(cam.quaternion),mu=o.clone().addScaledVector(d,.8).addScaledVector(rt,.12*(1-ads)).add(V(0,-.1,0)),r=shoot(me,o,d,mu,G.dmg,G.head);rec=Math.min(1,rec+.13);kick=1;rcl=1;me.pitch=clamp(me.pitch+G.kick*(1-.3*ads),-1.5,1.5);me.yaw+=rnd(-.004,.004);vflash.material.rotation=rnd(6);flash.position.copy(mu);flash.intensity=26;vfl.intensity=1.1;
 const c=CS[cn=(cn+1)%CN];c.l=1.6;c.p.copy(o).addScaledVector(d,.42).addScaledVector(rt,.1).add(V(0,-.12,0));c.v.copy(rt).multiplyScalar(rnd(1.6,2.4)).add(V(0,rnd(1.2,1.9),0)).add(me.vel);gunSnd(.75*G.snd,0,0);
 if(r){const h=$('hit');h.style.opacity=1;h.style.color=r.who.dead?'#ff5a4a':'#fff';h.style.transform=`scale(${r.who.dead?1.4:1})`;tone(r.head?1700:1200,900,.04,.16,'triangle')}if(!ammo[gi])startReload()};
const startReload=()=>{if(reload||swap>0||ammo[gi]===GUNS[gi].mag||me.dead)return;reload=GUNS[gi].reload;hiss(.3,.05,3400,1500,'highpass');setTimeout(()=>mode==='play'&&reload&&hiss(.35,.06,2600,1200,'highpass'),GUNS[gi].reload*560)};
const pickGun=i=>{if(i===gi||me.dead||mode!=='play')return;gi=i;reload=0;swap=.45;hiss(.15,.08,1800,700,'highpass')};
/* ---------- bots ---------- */
const bot=(e,dt)=>{const L=LEVELS[store.diff],ally=e.team===0,spd=ally?3.8:L.speed;
 e.ready+=((e.foe||now-e.shown<1.2?1:0)-e.ready)*Math.min(1,dt*7);e.think-=dt;
 if(e.think<=0){e.think=rnd(.12,.22);let b=null,bd=1e9;for(const o of ents)if(o.team!==e.team&&!o.dead){const d=e.pos.distanceTo(o.pos);if(d<bd&&d<62){const dx=o.pos.x-e.pos.x,dz=o.pos.z-e.pos.z,face=(-Math.sin(e.yaw)*dx-Math.cos(e.yaw)*dz)/d;if((face>.1||d<7||o===e.foe||now-o.shown<.6)&&see(e,o)){b=o;bd=d}}}
  if(b!==e.foe){e.foe=b;if(b)e.react=(ally?.5:L.react)*rnd(.7,1.4)}if(b)e.last=b.pos.clone();
  if(!e.path||e.pi>=e.path.length||e.stuck&&rnd()<.35){let gx,gz;if(e.foe){const a=rnd(6.28),r=rnd(3,8);gx=e.pos.x+Math.cos(a)*r;gz=e.pos.z+Math.sin(a)*r}else if(e.last){gx=e.last.x;gz=e.last.z;e.last=null}else{const foes=ents.filter(o=>o.team!==e.team&&!o.dead),t=foes.length&&rnd()<.72?pick(foes).pos:null;if(t){gx=t.x+rnd(-9,9);gz=t.z+rnd(-9,9)}else{const c=pick(free);gx=cx(c);gz=cz(c)}}
   let g=near(cell(gx,gz));if(!reach.has(g))g=pick(free);e.path=path(e.pos.x,e.pos.z,cx(g),cz(g));e.pi=1;e.stuck=false}}
 let wx=0,wz=0;if(e.path&&e.pi<e.path.length){const c=e.path[e.pi],dx=cx(c)-e.pos.x,dz=cz(c)-e.pos.z,l=Math.hypot(dx,dz);if(l<.45)e.pi++;else{wx=dx/l;wz=dz/l}}
 for(const o of ents)if(o!==e&&!o.dead&&o.team===e.team){const dx=e.pos.x-o.pos.x,dz=e.pos.z-o.pos.z,l=Math.hypot(dx,dz);if(l<1.1&&l>.01){wx+=dx/l*.6;wz+=dz/l*.6}}
 const s=spd*(e.foe?.5:1);e.vel.x+=(wx*s-e.vel.x)*Math.min(1,dt*9);e.vel.z+=(wz*s-e.vel.z)*Math.min(1,dt*9);e.stuck=false;move(e,dt);
 let ty=e.yaw,tp=0;if(e.foe&&!e.foe.dead){const f=e.foe,dx=f.pos.x-e.pos.x,dz=f.pos.z-e.pos.z;ty=Math.atan2(-dx,-dz);tp=Math.atan2(f.pos.y+1.15-e.pos.y-1.5,Math.hypot(dx,dz))}else if(Math.hypot(e.vel.x,e.vel.z)>.5)ty=Math.atan2(-e.vel.x,-e.vel.z);
 let dy=ty-e.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));e.yaw+=dy*Math.min(1,dt*(e.foe?11:6));e.pitch+=(tp-e.pitch)*Math.min(1,dt*10);
 if(e.foe&&!e.foe.dead){e.react-=dt;e.cool-=dt;if(e.react<=0&&e.ready>.8&&e.cool<=0&&Math.abs(dy)<.25){if(e.burst<=0)e.burst=3+rnd(5)|0;e.burst--;e.cool=e.burst>0?.13:rnd(.45,1.05);
   const f=e.foe,o=eye(e),sp=(ally?.05:L.spread)*(1+Math.hypot(f.vel.x,f.vel.z)*.07),d=V(f.pos.x,f.pos.y+1.15,f.pos.z).sub(o).normalize();d.x+=rnd(-1,1)*sp;d.y+=rnd(-1,1)*sp;d.z+=rnd(-1,1)*sp;d.normalize();
   const mu=e.gun.localToWorld(e.gun.userData.muzzle.clone());shoot(e,o,d,mu,f===me?L.dmg:15,f===me?L.dmg*1.8:32);const b=BF[bf=(bf+1)%5];b.l=.04;b.m.visible=true;b.m.position.copy(mu);b.m.material.rotation=rnd(6);
   const dist=mu.distanceTo(cam.position),rx=mu.clone().applyMatrix4(cam.matrixWorldInverse);gunSnd(.5/(1+dist*.05),clamp(rx.x/14,-.9,.9),Math.min(1,dist/60))}}
};

/* ---------- you ---------- */
const player=dt=>{const G=GUNS[gi],kx=(K.KeyD?1:0)-(K.KeyA?1:0),kz=(K.KeyS?1:0)-(K.KeyW?1:0);let x=kx||inp.x,z=kz||inp.y;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
 me.yaw+=((K.ArrowLeft?1:0)-(K.ArrowRight?1:0))*2*dt;me.pitch=clamp(me.pitch+((K.ArrowUp?1:0)-(K.ArrowDown?1:0))*1.5*dt,-1.5,1.5);
 const cr=K.KeyC||K.ControlLeft,wasH=me.h;me.h=cr?1.2:1.75;if(!cr&&wasH<1.5&&hits(me.pos.x,me.pos.y+.02,me.pos.z,.38,1.75))me.h=1.2;const low=me.h<1.5,fire=inp.fire||K.KeyF,run=(K.ShiftLeft||K.ShiftRight||inp.run)&&z<-.3&&!fire&&!inp.aim&&!low&&!reload;
 const s=(run?RUN:WALK)*(low?.5:1)*(1-.4*ads),c=Math.cos(me.yaw),q=Math.sin(me.yaw),tx=(x*c+z*q)*s,tz=(-x*q+z*c)*s,a=Math.min(1,dt*(me.ground?10:2.5));me.vel.x+=(tx-me.vel.x)*a;me.vel.z+=(tz-me.vel.z)*a;if((K.Space||inp.jump)&&me.ground){me.vel.y=JUMP;me.ground=false;me.wasG=false;hiss(.08,.1,900,400)}inp.jump=false;
 const air=!me.ground,vy=me.vel.y;move(me,dt);if(air&&me.ground&&vy<-4){shake=Math.min(1,shake+.15);hiss(.2,.1,500,200)}
 me.eye=(me.eye||1.66)+((low?1.05:1.66)-(me.eye||1.66))*Math.min(1,dt*10);const sm=me.smy===undefined?me.pos.y:me.smy;me.smy=sm+(me.pos.y-sm)*Math.min(1,dt*(me.ground?16:60));
 ads+=((inp.aim&&!reload&&!run&&swap<=0?1:0)-ads)*Math.min(1,dt*11);cool-=dt;since+=dt;swap=Math.max(0,swap-dt);rec=Math.max(0,rec-dt*(fire&&!reload?.5:2.6));kick=Math.max(0,kick-dt*11);rcl=Math.max(0,rcl-dt*22);
 if(reload){reload-=dt;if(reload<=0){reload=0;ammo[gi]=G.mag;hiss(.35,.05,3200,1800,'highpass')}}if(fire&&cool<=0&&!reload&&swap<=0&&(G.auto||!held||isTouch&&cool<-.08)){if(ammo[gi]>0){cam.updateMatrixWorld(true);myShot()}else startReload();held=true}if(!fire)held=false;
 if(now-lastHit>5&&me.hp<100)me.hp=Math.min(100,me.hp+16*dt);
 if(isTouch){let best=null,ba=.09;for(const e of ents)if(e.team&&!e.dead){const dx=e.pos.x-me.pos.x,dz=e.pos.z-me.pos.z,D=Math.hypot(dx,dz);if(D>50)continue;let y=Math.atan2(-dx,-dz)-me.yaw;y=Math.atan2(Math.sin(y),Math.cos(y));const p=Math.atan2(e.pos.y+1.2-me.pos.y-me.eye,D)-me.pitch,H=Math.hypot(y,p);if(H<ba&&see(me,e)){ba=H;best=[y,p]}}if(best){const k=dt*(fire?5:2);me.yaw+=best[0]*k;me.pitch+=best[1]*k}}
 const mv=Math.hypot(me.vel.x,me.vel.z);if(me.ground){const b=bob;bob+=mv*dt*1.5;if(mv>1.5&&(b/Math.PI|0)!==(bob/Math.PI|0)){hiss(.13,.07,1100,300);hiss(.05,.05,4200,1800,'highpass')}}me.running=run;
 cam.fov+=((baseFov*(1-.22*ads)+(run?4:0))-cam.fov)*Math.min(1,dt*10);cam.updateProjectionMatrix();
 const g=5+(rec*14+mv*1.6+(me.ground?0:12)),I=$('cross').children,op=ads>.4||run||reload?0:.85;[[-g-7,-.75,7,1.5],[g,-.75,7,1.5],[-.75,-g-7,1.5,7],[-.75,g,1.5,7]].forEach((r,n)=>I[n].style.cssText=`left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px;opacity:${op}`)};
const viewmodel=dt=>{const w=Math.min(1,Math.hypot(me.vel.x,me.vel.z)/RUN)*(1-.88*ads),run=me.running?1:0;viewmodel.r=(viewmodel.r||0)+(run-(viewmodel.r||0))*Math.min(1,dt*9);const R=viewmodel.r,G=GUNS[gi],rl=reload?1-reload/G.reload:0,rs=reload?Math.sin(Math.min(1,rl*1.15)*Math.PI):0,sw=swap>0?swap/.45:0,by=Math.abs(Math.sin(bob)),bx=Math.cos(bob),t=now;
 swayX*=Math.exp(-dt*9);swayY*=Math.exp(-dt*9);vguns.forEach((g,i)=>g.visible=i===gi);const g=vguns[gi],hip=gi?V(.082,-.105,-.4):V(.092,-.128,-.35),aim=gi?V(0,-.0375,-.4):V(0,-.07,-.19);
 g.position.copy(hip).lerp(aim,ads);g.position.x+=bx*.011*w+swayX*.5*(1-ads*.7)-R*.07;g.position.y+=-by*.013*w+Math.sin(t*1.7)*.0016*(1-ads*.6)+swayY*.4*(1-ads*.7)-rs*.05-R*.05-sw*.3+rcl*.002;g.position.z+=kick*.034*(1-.35*ads)+R*.05;
 g.rotation.set(kick*.022*(1-.6*ads)+rs*.28+swayY*.8-R*.12-sw*.9+Math.sin(t*1.7)*.002,swayX*1.1+R*.75+rs*.22+bx*.008*w,rs*-.42+swayX*1.6+R*.22+.03*(1-ads),'YXZ');if(g.userData.slide)g.userData.slide.position.z=ammo[1]||reload&&rl>.85?rcl*.042:.042;
 vg.scene.position.set(.0,-1.64+(gi?.02:0),gi?.04:.02);vg.scene.rotation.y=Math.PI-(gi?.1:.5);vroot.updateMatrixWorld(true);const f=V(0,0,-1).applyQuaternion(g.getWorldQuaternion(new T.Quaternion())),q=g.getWorldQuaternion(new T.Quaternion()),u=V(0,1,0).applyQuaternion(q),r=V(1,0,0).applyQuaternion(q),P=g.userData.grips,vu=V(0,1,0).applyQuaternion(vroot.quaternion),vrgt=V(1,0,0).applyQuaternion(vroot.quaternion);
 /* the left hand leaves to change the magazine, then comes back */
 const L=P.L.clone();if(reload){const k=rl<.3?rl/.3:rl<.45?1:rl<.62?1-(rl-.45)/.17:0,m=gi?V(0,-.16,.055):V(0,-.17,-.1);L.lerp(rl<.62||rl>.7?m:m,Math.min(1,rl*7)*(rl>.78?Math.max(0,1-(rl-.78)/.16):1));L.y-=k*.26*(rl<.62?1:0);L.z+=k*.08}
 arm(vr,'R',g.localToWorld(P.R.clone()),f.clone().addScaledVector(u,-.2).normalize(),u.clone().addScaledVector(f,.2),vrgt.clone().multiplyScalar(.75).addScaledVector(vu,-1),.088);
 arm(vr,'L',g.localToWorld(L),gi?f.clone().addScaledVector(r,.5).addScaledVector(u,-.15).normalize():f.clone().addScaledVector(r,.28).addScaledVector(u,.1).normalize(),u.clone(),vrgt.clone().multiplyScalar(-.7).addScaledVector(vu,-1),.088);
 vflash.position.copy(g.userData.muzzle).applyEuler(g.rotation).add(g.position);vflash.visible=since<.035;vflash.scale.setScalar(gi?.12:.16);vfl.position.copy(vflash.position);dotM.visible=!reload&&R<.3&&ads>.55;dotM.position.set(0,0,-.5)};
const look=(dx,dy,k)=>{if(mode!=='play'||me.dead)return;const s=k*store.sens*(1-.4*ads);me.yaw-=dx*s;me.pitch=clamp(me.pitch-dy*s,-1.5,1.5);swayX=clamp(swayX-dx*.00022,-.035,.035);swayY=clamp(swayY+dy*.00022,-.03,.03)};

/* ---------- radar, HUD, screens ---------- */
const rc=$('radar').getContext('2d'),radar=()=>{const g=rc,w=240,h=208,X=x=>w/2+x*w/112,Z=z=>h/2+(z-3)*w/112;g.clearRect(0,0,w,h);g.fillStyle='#0c101480';g.fillRect(0,0,w,h);g.strokeStyle='#ffffff30';g.beginPath();g.ellipse(X(BOWL.x),Z(BOWL.z),BOWL.a*w/112,BOWL.b*w/112,0,0,7);g.stroke();g.fillStyle='#ffffff38';for(const s of solids)if(s.y1>1&&s.y0<1&&s.x1-s.x0>.4)g.fillRect(X(s.x0),Z(s.z0),(s.x1-s.x0)*w/112,(s.z1-s.z0)*w/112);
 for(const e of ents){if(e.dead||e.team&&now-e.shown>1.6)continue;g.fillStyle=e===me?'#fff':e.team?'#ee6a5c':'#6fb1ea';g.save();g.translate(X(e.pos.x),Z(e.pos.z));g.rotate(-e.yaw);g.beginPath();const r=e===me?10:7;g.moveTo(0,-r);g.lineTo(r*.7,r*.8);g.lineTo(-r*.7,r*.8);g.fill();g.restore()}};
const hud=()=>{$('sd').textContent=score[0];$('sc').textContent=score[1];const s=Math.max(0,Math.ceil(clock));$('clock').textContent=(s/60|0)+':'+String(s%60).padStart(2,'0');$('hpn').textContent=Math.ceil(me.hp);$('hpb').style.width=me.hp+'%';$('am').textContent=reload?'··':ammo[gi];$('wn').textContent=reload?'Reloading':GUNS[gi].name;radar()};
const show=()=>{$('start').hidden=mode!=='menu';$('pause').hidden=mode!=='pause';$('end').hidden=mode!=='end';const p=mode==='play'||mode==='count'||mode==='over';$('hud').hidden=!p;$('touch').hidden=!(p&&isTouch);$('pbtn').hidden=!(p&&isTouch);document.body.classList.toggle('t',isTouch);document.body.style.cursor=p?'none':''};
let wasLocked=false,before='play';const lock=()=>{if(isTouch||document.pointerLockElement)return;try{const r=$('view').requestPointerLock?.();r?.catch?.(()=>{})}catch(e){}};
const clearIn=()=>{for(const k in K)K[k]=false;Object.assign(inp,{x:0,y:0,fire:false,aim:false,jump:false,run:false})};
const begin=()=>{audio();score=[0,0];clock=ROUND;first=true;lead=-1;said={};win=-1;gi=0;ents.forEach(e=>{e.kills=e.deaths=0;spawn(e,true);e.shown=-9});me.smy=me.pos.y;ads=rec=kick=0;clearIn();$('feed').replaceChildren();drawScreen();count=3.4;lastN=0;mode='count';before='count';show();say('start');lock();document.activeElement?.blur?.()};
const pause=()=>{if(mode!=='play'&&mode!=='count')return;before=mode;mode='pause';clearIn();show();document.exitPointerLock?.();$('resume').focus()};const resume=()=>{audio();mode=before;show();lock();document.activeElement?.blur?.()};
const finish=t=>{win=t;mode='over';hostT=0;$('big').textContent=t<0?'Draw':TEAM[t]+' wins';count=3.5};
const results=()=>{mode='end';$('big').textContent='';document.exitPointerLock?.();$('et').textContent=win===0?'Detroit holds home ground':win===1?'Chicago takes the plaza':'Draw';$('ep').textContent=`Final: Detroit ${score[0]}, Chicago ${score[1]}.`;const t=$('tab');t.innerHTML='<tr><th>Player</th><th>Kills</th><th>Deaths</th></tr>';[...ents].sort((a,b)=>b.kills-a.kills||a.deaths-b.deaths).forEach(e=>{const r=t.insertRow();r.className=(e===me?'me ':'')+(e.team?'c':'d');[e.name,e.kills,e.deaths].forEach(v=>r.insertCell().textContent=v)});show();$('again').focus()};
/* ---------- input ---------- */
$('play').onclick=$('again').onclick=begin;$('resume').onclick=resume;$('pbtn').onclick=pause;$('quit').onclick=$('home').onclick=()=>{mode='menu';show()};
$('sens').value=store.sens;$('sens').oninput=e=>{store.sens=+e.target.value;save()};
const snd=()=>{$('snd').textContent=store.snd?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',store.snd);if(out)out.gain.value=store.snd?.5:0};$('snd').onclick=()=>{store.snd=!store.snd;save();snd()};snd();
const live=()=>mode==='play'||mode==='count'||mode==='over';
addEventListener('keydown',e=>{if(!live())return;if(e.code==='Escape'||e.code==='KeyP'){pause();return}if(e.metaKey)return;K[e.code]=true;if(e.code==='KeyR')startReload();if(e.code==='Digit1')pickGun(0);if(e.code==='Digit2')pickGun(1);if(/^(Space|Arrow|Tab|Key|Control|Digit)/.test(e.code))e.preventDefault()});
addEventListener('keyup',e=>{K[e.code]=false});addEventListener('blur',()=>{clearIn();if(!isTouch)pause()});document.addEventListener('visibilitychange',()=>document.hidden&&pause());
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerlockchange',()=>{const l=!!document.pointerLockElement;if(!l&&wasLocked&&live()&&mode!=='over')pause();wasLocked=l});
if(!isTouch){addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>4)pickGun(1-gi)},{passive:true});addEventListener('mousemove',e=>{if(live())look(clamp(e.movementX||0,-250,250),clamp(e.movementY||0,-250,250),.0021)});
 $('view').addEventListener('mousedown',e=>{if(!live())return;lock();if(e.button===0)inp.fire=true;if(e.button===2)inp.aim=true});addEventListener('mouseup',e=>{if(e.button===0)inp.fire=false;if(e.button===2)inp.aim=false})}
{const z=$('touch'),S=$('stick'),N=S.firstElementChild,ps=new Map();let sx=0,sy=0;
 const home=()=>{S.style.cssText='';N.style.transform='';inp.x=inp.y=0;inp.run=false};
 z.addEventListener('pointerdown',e=>{e.preventDefault();try{z.setPointerCapture(e.pointerId)}catch(_){}const id=e.target.id;let k='look';
  if(id==='fire'){inp.fire=true;k='fire'}else if(id==='jump')inp.jump=true;else if(id==='rel')startReload();else if(id==='swap')pickGun(1-gi);else if(id==='aim'){inp.aim=!inp.aim;$('aim').style.background=inp.aim?'#ffffff70':''}
  else if(e.clientX<innerWidth*.45&&![...ps.values()].some(p=>p.k==='move')){k='move';sx=e.clientX;sy=e.clientY;S.style.cssText=`left:${sx-58}px;top:${sy-58}px;bottom:auto`}
  ps.set(e.pointerId,{k,x:e.clientX,y:e.clientY})});
 z.addEventListener('pointermove',e=>{const p=ps.get(e.pointerId);if(!p)return;if(p.k==='move'){let x=(e.clientX-sx)/52,y=(e.clientY-sy)/52;const l=Math.hypot(x,y);inp.run=l>1.25&&y<-.8;if(l>1){x/=l;y/=l}inp.x=x;inp.y=y;N.style.transform=`translate(${x*46}px,${y*46}px)`}else look(e.clientX-p.x,e.clientY-p.y,.0062);p.x=e.clientX;p.y=e.clientY});
 const up=e=>{const p=ps.get(e.pointerId);if(!p)return;ps.delete(e.pointerId);if(p.k==='move')home();if(p.k==='fire')inp.fire=false};z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up)}


/* ---------- picture ---------- */
if(HI){const rt=new T.WebGLRenderTarget(innerWidth,innerHeight,{type:T.HalfFloatType,samples:4});composer=new EffectComposer(renderer,rt);composer.addPass(new RenderPass(scene,cam));const ao=new GTAOPass(scene,cam,innerWidth,innerHeight);ao.updateGtaoMaterial({radius:.6,distanceExponent:1.4,thickness:1.2,scale:1.15,samples:12});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:4,rings:2,samples:12});const ov=ao.overrideVisibility;ao.overrideVisibility=function(){ov.call(this);scene.traverse(o=>{if(o.isSprite||o.material?.transparent)o.visible=false})};composer.addPass(ao);A.ao=ao;const vp=new RenderPass(vscene,vcam);vp.clear=false;vp.clearDepth=true;composer.addPass(vp);A.vp=vp;composer.addPass(new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.16,.5,1));composer.addPass(new OutputPass());
 /* lens grade: cooler shadows, a touch less colour, fine grain */
 A.grade=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse;uniform float t;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}void main(){vec2 d=u-.5;float r=dot(d,d);vec3 c=vec3(texture2D(tDiffuse,u+d*r*.004).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-d*r*.004).b);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.84);c=mix(c*vec3(.94,1.,1.05),c*vec3(1.03,1.,.96),smoothstep(.1,.75,l));c=mix(c,c*c*(3.-2.*c),.38);c+=(h(u*vec2(1920.,1080.))-.5)*.022;c*=1.-r*.42;gl_FragColor=vec4(c,1.);}'});composer.addPass(A.grade)}
size();const pmenu=[V(-46,1.75,33),V(20,14,-34)];
const draw=()=>{renderer.info.reset();const fp=mode!=='menu'&&mode!=='end'&&!me.dead;vscene.visible=vroot.visible=fp;if(composer){A.vp.enabled=fp;A.grade.uniforms.t.value=now%10;composer.render()}else{renderer.clear();renderer.render(scene,cam);if(fp){renderer.clearDepth();renderer.render(vscene,vcam)}}};
let prev=performance.now(),slow=16,n=0;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const step=dt=>{now+=dt;if(mode==='count'){count-=dt;const c=Math.ceil(count-.4);if(c!==lastN){lastN=c;$('big').textContent=c>0?c:'Go'}if(count<=0){mode='play';$('big').textContent=''}}
 if(mode==='play'){clock-=dt;if(clock<30&&!said.t){said.t=1;say('time')}for(const e of ents){if(e.dead){e.dead-=dt;if(e.dead<=0){e.dead=0;spawn(e);if(e===me){me.smy=me.pos.y;$('big').textContent=''}}}else{e.safe-=dt;if(e!==me)bot(e,dt)}}if(!me.dead)player(dt);if(mode==='play'&&clock<=0)finish(score[0]>score[1]?0:score[1]>score[0]?1:-1)}
 if(mode==='over'){count-=dt;if(count<=0)results()}};
const present=dt=>{
 for(const e of ents)if(e.body){const live=mode==='play';if(!live&&mode==='count')e.ready=1;e.sy=e.sy===undefined||e.safe>1.4?e.pos.y:e.sy+(e.pos.y-e.sy)*Math.min(1,dt*12);e.body.update(dt,{x:e.pos.x,y:e.sy,z:e.pos.z,vx:live&&!e.dead?e.vel.x:0,vz:live&&!e.dead?e.vel.z:0,yaw:e.yaw,pitch:e.pitch,ready:e.ready,dead:!!e.dead,gun:e.gun});if(e.tag){e.tag.visible=!e.dead&&(mode==='play'||mode==='count');e.tag.position.set(e.pos.x,e.pos.y+2.02,e.pos.z)}}
 W.WM.normalMap.offset.set(now*.006,now*.004);for(const q of PUFF)if(q.l>0){q.l-=dt;const k=1-q.l/q.L;q.s.position.addScaledVector(q.v,dt);q.v.multiplyScalar(1-dt*3);q.s.scale.setScalar(q.z*(.4+k*1.6));q.s.material.opacity=(1-k)*.65;if(q.l<=0)q.s.visible=false}
 for(const r of TR)if(r.l>0){r.l-=dt;if(r.l<=0)r.m.visible=false}for(const r of BF)if(r.l>0){r.l-=dt;if(r.l<=0)r.m.visible=false}
 CS.forEach((c,i)=>{if(c.l>0){c.l-=dt;c.v.y-=9.8*dt;c.p.addScaledVector(c.v,dt);const y=ground(c.p.x,c.p.z)+.004;if(c.p.y<y){c.p.y=y;c.v.multiplyScalar(.35);c.v.y=Math.abs(c.v.y)*.6}else c.r+=dt*22;dum.position.copy(c.p);dum.rotation.set(c.r,c.r*.7,1.2);dum.scale.setScalar(1)}else dum.scale.setScalar(0);dum.updateMatrix();brass.setMatrixAt(i,dum.matrix)});brass.instanceMatrix.needsUpdate=true;
 flash.intensity*=Math.exp(-dt*38);vfl.intensity*=Math.exp(-dt*38);shake=Math.max(0,shake-dt*3);hurtT=Math.max(0,hurtT-dt*1.3);hostT-=dt;if(hostT<0)$('host').style.opacity=0;$('hurt').style.opacity=Math.max(hurtT*.75,me.hp<35&&!me.dead?.6:0);if(now-lastHit>.9)$('dir').style.opacity=0;$('hit').style.opacity=Math.max(0,$('hit').style.opacity-dt*5);
 if(mode==='menu'||mode==='end'){const a=calm?0:Math.sin(performance.now()*.00007);cam.position.set(-37+a*3,2.3,36);cam.lookAt(60,16+a,-14);cam.fov=baseFov*.86;cam.updateProjectionMatrix()}
 else{const j=calm?0:shake*.014,D=me.dead?Math.min(1,(3.4-me.dead)*2.2):0;cam.position.set(me.pos.x,(me.smy??me.pos.y)+(me.eye||1.66)*(1-D*.82)-Math.abs(Math.sin(bob))*.022*(1-ads)*(Math.hypot(me.vel.x,me.vel.z)>.5?1:0),me.pos.z);cam.rotation.set(me.pitch+rnd(-j,j),me.yaw+rnd(-j,j),D*1.1+rnd(-j,j));cam.updateMatrixWorld();vcam.position.copy(cam.position);vcam.quaternion.copy(cam.quaternion);vroot.position.copy(cam.position);vroot.quaternion.copy(cam.quaternion);vroot.updateMatrixWorld(true);if(!me.dead)viewmodel(dt);if(n++%2===0)hud()}A.sky.position.set(cam.position.x,-40,cam.position.z)};
const frame=t=>{requestAnimationFrame(frame);const raw=t-prev,dt=Math.min(.05,raw/1000);prev=t;if(mode==='pause')return;step(dt);present(dt);draw();if(raw<250){slow=slow*.97+raw*.03;if(slow>25&&n>90){if(pr>.8){pr=Math.max(.8,pr-.2);size()}else if(A.ao?.enabled)A.ao.enabled=false;slow=16}}};
ents.forEach(e=>spawn(e,true));me.smy=me.pos.y;await document.fonts?.ready;drawScreen();show();$('play').disabled=false;$('pb').hidden=true;$('pt').textContent='Play';window.CVC={vcam,vr,vguns,ents,me,solids,step,present,draw,K,inp,cam,renderer,see,free,pickGun,startReload,get mode(){return mode},set mode(m){mode=m;show()},get score(){return score},get clock(){return clock},set ads(v){ads=v}};if(!window.CVC_HOLD)requestAnimationFrame(frame)};
start().catch(e=>{console.error(e);fail('Did not load','Part of the game did not load. Check your connection and reload the page. ('+e.message+')')});
