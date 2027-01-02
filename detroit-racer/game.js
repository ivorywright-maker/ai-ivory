// Detroit Racer, browser edition. three.js, no build step.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {buildWorld,inPoly,segDist,river} from './world.js';

const $=id=>document.getElementById(id),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const Q=new URLSearchParams(location.search),SHOT=Q.get('shot'),MPH=2.23694;
const NS='https://abacus.jasoncameron.dev/hit/ai-ivory-games/',LIVE=/\.github\.io$/.test(location.hostname),hit=k=>{if(LIVE)fetch(NS+k,{keepalive:true}).catch(()=>{})};
const isTouch=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window;
const AP='../city-vs-city/a/',V='?v=20270102a';

/* ---------- saved settings and records ---------- */
let store={mode:'race',course:'loop',laps:3,skill:1,car:0,tod:'sunset',hi:isTouch?0:1,best:{},wins:0,ghost:{}};
try{Object.assign(store,JSON.parse(localStorage.getItem('dr-v1')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('dr-v1',JSON.stringify(store))}catch(e){}};
if(Q.get('mode'))store.mode=Q.get('mode');if(Q.get('course'))store.course=Q.get('course');if(Q.get('t'))store.tod=Q.get('t');if(Q.get('car'))store.car=+Q.get('car');if(Q.get('hi'))store.hi=+Q.get('hi');

/* ---------- the garage: fictional cars built on the shared models ---------- */
const CARS=[
 {m:'coupe',name:'Rennick Mantis GT',cls:'Sport coupe',tier:'A',pi:812,top:72,acc:10.5,brake:22,grip:7.5,steer:.62,drift:1,wb:2.7,mass:1.1,tone:1.15,bars:[8,9,8,6]},
 {m:'lowrider',name:'Belle Isle Lowboy',cls:'Lowrider cruiser',tier:'C',pi:560,top:60,acc:8,brake:17,grip:5.2,steer:.58,drift:1.45,wb:3,mass:1.35,tone:.72,bars:[5,6,5,10]},
 {m:'taxi',name:'Motor City Cab',cls:'Street sedan',tier:'B',pi:640,top:63,acc:8.8,brake:20,grip:6.8,steer:.6,drift:1.15,wb:2.8,mass:1.3,tone:.9,bars:[6,6,7,7]},
 {m:'limo',name:'Ashcombe Regent Stretch',cls:'Stretch limousine',tier:'B',pi:655,top:66,acc:8.4,brake:16,grip:5.6,steer:.5,drift:1.25,wb:5.2,mass:2.1,tone:.8,bars:[7,5,4,8]},
 {m:'truck',name:'Kessler Bastion',cls:'Off-road truck',tier:'B',pi:610,top:57,acc:9,brake:18,grip:6.4,steer:.56,drift:1.1,wb:3.4,mass:2.4,tone:.62,bars:[4,7,6,5]}];
const RIVALS=['Jett Calloway','Nia Brooks','Marco Reyes','Dre Whitfield'];
const MODES={race:'Three rivals, one start line. First across after the last lap wins.',trial:'Just you and the clock. Your best lap comes back as a ghost car to chase.',free:'All of downtown, no timer. Slide the corners to build a drift score.'};

/* ---------- renderer and scene ---------- */
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});
const HI=!!store.hi,pr=Math.min(devicePixelRatio,HI?2:1.25);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.78;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.1,3200);scene.fog=new T.FogExp2(0xa9b7c2,.00055);
const sun=new T.DirectionalLight(0xfff0dc,5.2);sun.castShadow=true;sun.shadow.mapSize.setScalar(HI?4096:2048);Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:10,far:400});sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;
const hemi=new T.HemisphereLight();scene.add(sun,sun.target,hemi);
const size=()=>{const w=innerWidth,h=innerHeight;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);cam.aspect=w/h;cam.userData.base=w>h?62:78;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
$('view').addEventListener('webglcontextlost',e=>{e.preventDefault();store.hi=0;save();$('gotxt').textContent='Reload';$('go').disabled=false;$('go').onclick=()=>location.reload()});

/* ---------- menu wiring (before loading, so it is usable at once) ---------- */
const seg=(id,key,num)=>{const el=$(id);const set=v=>{store[key]=num?+v:v;save();el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==String(store[key])));refresh()};el.querySelectorAll('button').forEach(b=>b.onclick=()=>set(b.dataset.v));return set};
const fmt=t=>{if(!isFinite(t))return'--';const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2)};
{const el=$('cars');CARS.forEach((c,i)=>{const b=document.createElement('button');b.className='car';b.dataset.v=i;b.innerHTML=`<i>${String(i+1).padStart(2,'0')}</i><b>${c.name}</b><small>${c.cls}</small>`;el.appendChild(b)});
 ['b0','b1','b2','b3'].forEach(id=>$(id).innerHTML='<i></i>'.repeat(10));
 const st=$('streaks');for(let i=0;i<14;i++){const s=document.createElement('i');s.style.cssText=`top:${Math.random()*100}%;width:${20+Math.random()*30}vw;animation-duration:${1.4+Math.random()*2.4}s;animation-delay:${-Math.random()*3}s;opacity:${.2+Math.random()*.5}`;st.appendChild(s)}}
let W=null,MAP=null,onCar=()=>{},onTod=()=>{};
function refresh(){const c=CARS[store.car];$('kname').textContent=c.name;$('kcls').textContent=c.cls;$('ktier').textContent=c.tier;$('kpi').textContent=c.pi;$('ktier').parentElement.style.setProperty('--tc',{A:'#e2452f',B:'#ffb11f',C:'#52d1f0'}[c.tier]);
 c.bars.forEach((v,k)=>[...$('b'+k).children].forEach((e,j)=>{e.className=j<v?(j>=8?'on hot':'on'):''}));
 $('mblurb').textContent=MODES[store.mode];$('opts').hidden=store.mode==='free';$('rivbox').hidden=store.mode!=='race';
 if(MAP){const cr=MAP.courses[store.course];$('clen').textContent=(cr.len/1609.34).toFixed(2)+' mi';$('cblurb').textContent=cr.blurb||''}
 const b=store.best[store.course];$('cbest').textContent=b?fmt(b):'--';$('cwins').textContent=store.wins;if(W)$('gotxt').textContent={race:'Race',trial:'Start trial',free:'Drive'}[store.mode];onCar();onTod()}
seg('mode','mode');seg('course','course');seg('laps','laps',1);seg('skill','skill',1);seg('cars','car',1);seg('tod','tod');
seg('gfx','hi',1);$('gfx').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(+b.dataset.v!==+HI){$('gotxt').textContent='Reload to apply';$('go').disabled=false;$('go').onclick=()=>location.reload()}}));
for(const[id,k]of[['mode','mode'],['course','course'],['laps','laps'],['skill','skill'],['cars','car'],['tod','tod'],['gfx','hi']])$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==String(store[k])));
refresh();
if(isTouch&&/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone)$('tip').hidden=false;

/* ---------- loading ---------- */
const A={tex:{},glb:{}},gl=new GLTFLoader();gl.register(p=>{p.textureLoader=new T.TextureLoader(p.options.manager);return{name:'plain_images'}});
const need=[[AP+'city.json','json','city'],['map.json','json','map'],['a/stores.json','json','stores'],
 ...['f_brick.jpg','f_glass.jpg','f_deco.jpg','f_modern.jpg','water.jpg','asphalt_02_c.jpg','asphalt_02_n.jpg','concrete_pavers_c.jpg','concrete_pavers_n.jpg','leafy_grass_c.jpg','concrete_floor_worn_001_c.jpg','concrete_floor_worn_001_n.jpg','concrete_floor_worn_001_r.jpg'].map(f=>[AP+f,'img']),
 ['a/signs.webp','img'],['a/logos.webp','img'],['a/interiors.jpg','img'],
 ...[...new Set(CARS.map(c=>c.m)),'street_lamp_01','tree'].map(n=>[AP+n+'.glb','glb'])];
let done=0;
const shrink=(t,max)=>{const im=t?.source?.data;if(!im||!im.width||Math.max(im.width,im.height)<=max)return;const k=max/Math.max(im.width,im.height),c=document.createElement('canvas');c.width=im.width*k|0;c.height=im.height*k|0;c.getContext('2d').drawImage(im,0,0,c.width,c.height);t.source.data=c;t.needsUpdate=true};
const get=async([f,k,key])=>{const r=await fetch(f+V);if(!r.ok)throw Error(f+' '+r.status);const n=f.split('/').pop().replace(/\.\w+$/,'');
 if(k==='json')A[key]=await r.json();
 else if(k==='glb'){A.glb[n]=(await gl.parseAsync(await r.arrayBuffer(),'')).scene}
 else if(k==='hdr'){const d=new RGBELoader().parse(await r.arrayBuffer()),t=new T.DataTexture(d.data,d.width,d.height,T.RGBAFormat,d.type);t.minFilter=t.magFilter=T.LinearFilter;t.flipY=true;t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;A.tex[n+'_h']=t}
 else{const im=await createImageBitmap(await r.blob(),{imageOrientation:'flipY',premultiplyAlpha:'none'}),t=new T.Texture(im);t.flipY=false;if(!HI)shrink(t,/^(sky|signs|logos|interiors)/.test(n)?2048:1024);t.needsUpdate=true;A.tex[n]=t}
 done++;$('bari').style.width=Math.min(100,done/need.length*100)+'%';$('gotxt').textContent=`Loading ${Math.min(99,Math.round(done/need.length*100))}%`};

/* ---------- time of day ---------- */
const TIMES={day:{sun:0xfff0dc,si:5.2,el:48,hemi:[0xbfd2ea,0x8f8171,.75],fog:[0xa9b7c2,.00055],sky:1.75,exp:.78,night:0,wet:0},
 sunset:{sun:0xff9552,si:4.6,el:13,hemi:[0xc4b2cc,0x937462,1.05],fog:[0xb8938a,.0011],sky:1.3,exp:1.02,night:1,wet:.15},
 night:{sun:0x9dbbe8,si:1.0,el:38,hemi:[0x7f9cc9,0x4a4540,1.0],fog:[0x141d2b,.0019],sky:.12,exp:1.42,night:1,wet:1}};
const pm=new T.PMREMGenerator(renderer),dome=new T.Mesh(new T.SphereGeometry(2400,64,32,0,Math.PI*2,0,Math.PI*1088/2048),new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false}));dome.renderOrder=-10;scene.add(dome);
const LL=Array.from({length:HI?6:3},()=>{const l=new T.PointLight(0xffc27a,0,34,1.6);scene.add(l);return l});let llT=0;
let TM=TIMES.day,SUNDIR=new T.Vector3(0,1,0),envRT=null;
const setTime=async n=>{if(!A.tex['sky_'+n+'_h'])await Promise.all([get([AP+'sky_'+n+'.jpg','img']),get([AP+'sky_'+n+'.hdr','hdr'])]);if(store.tod!==n&&W)return;const t=TM=TIMES[n],a=145*Math.PI/180,e=t.el*Math.PI/180;SUNDIR.set(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));
 envRT?.dispose();envRT=pm.fromEquirectangular(A.tex['sky_'+n+'_h']);scene.environment=envRT.texture;const q=A.tex['sky_'+n];q.colorSpace=T.SRGBColorSpace;dome.material.map=q;dome.material.color.setScalar(t.sky);dome.material.needsUpdate=true;
 sun.color.set(t.sun);sun.intensity=t.si;hemi.color.set(t.hemi[0]);hemi.groundColor.set(t.hemi[1]);hemi.intensity=t.hemi[2];scene.fog.color.set(t.fog[0]);scene.fog.density=t.fog[1];renderer.toneMappingExposure=t.exp;
 W?.setNight(n==='night'?1:n==='sunset'?.6:0);W?.setWet(t.wet);for(const c of cars)c.lights(n!=='day')};
onTod=()=>{if(W)setTime(store.tod).catch(()=>{})};

/* ---------- cars ---------- */
const cars=[],carProto={};
function prepModel(name){const src=A.glb[name];if(carProto[name])return carProto[name];const g=new T.Group(),inner=src.clone(true);inner.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const ms=[].concat(o.material);ms.forEach(m=>{if(m.map)m.map.anisotropy=8})}});
 const bb=new T.Box3().setFromObject(inner),c=bb.getCenter(new T.Vector3());inner.position.set(-c.x,-bb.min.y,-c.z);g.add(inner);const sz=bb.getSize(new T.Vector3());return carProto[name]={g,len:sz.z,wid:sz.x,h:sz.y}}
function makeCar(spec,isPlayer,name){const P=prepModel(spec.m),mesh=P.g.clone(true);scene.add(mesh);
 const n=Math.max(2,Math.ceil(P.len/2.3)),r=P.wid*.5,circ=[];for(let i=0;i<n;i++)circ.push(lerp(-P.len/2+r*.9,P.len/2-r*.9,n===1?.5:i/(n-1)));
 // head and tail lights
 const hl=new T.MeshBasicMaterial({color:0xfff4dc,transparent:true,opacity:0}),tl=new T.MeshBasicMaterial({color:0xff2a1a,transparent:true,opacity:.0});
 for(const s of[-1,1]){const t=new T.Mesh(new T.PlaneGeometry(.24,.07),tl);t.position.set(s*P.wid*.34,P.h*.5,P.len/2+.02);mesh.add(t)}
 let spot=null;if(isPlayer){spot=new T.SpotLight(0xfff0d8,0,90,.5,.5,1.2);spot.position.set(0,P.h*.5,-P.len/2+.3);spot.target.position.set(0,0,-30);mesh.add(spot,spot.target)}
 const car={spec,mesh,P,circ,r,isPlayer,name,x:0,z:0,yaw:0,vx:0,vz:0,yr:0,steer:0,thr:0,brk:0,hb:0,drift:0,slip:0,idx:0,lap:0,prog:0,slip:0,spd:0,vF:0,vR:0,surf:'road',fin:null,best:Infinity,lapT:0,laps:[],stuck:0,off:0,rpm:.2,gear:1,
  lights(on){hl.opacity=on?1:0;if(spot)spot.intensity=on?60:0},brakeL(b){tl.opacity=b?.85:0}};
 cars.push(car);return car}

/* ---------- course helpers ---------- */
let C=null;// current course: pts, cum, len, vmax
function setCourse(key){const cr=MAP.courses[key],p=cr.pts,n=p.length,cum=[0];for(let i=1;i<=n;i++){const a=p[i-1],b=p[i%n];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
 const vmax=new Float32Array(n);for(let i=0;i<n;i++){const a=p[(i-4+n)%n],b=p[i],c=p[(i+4)%n],h1=Math.atan2(b[1]-a[1],b[0]-a[0]),h2=Math.atan2(c[1]-b[1],c[0]-b[0]),d=Math.abs(wrapA(h2-h1))/16;vmax[i]=Math.min(80,Math.sqrt(10/Math.max(1e-4,d)))}
 for(let k=0;k<3;k++)for(let i=n-1;i>=0;i--){const j=(i+1)%n;vmax[i]=Math.min(vmax[i],Math.sqrt(vmax[j]*vmax[j]+2*10*(cum[i+1]-cum[i])))}
 C={key,pts:p,n,cum,len:cum[n],vmax,name:cr.name}}
const nearest=(x,z,from,win)=>{let best=1e9,bi=from||0;const n=C.n;const lo=win?from-win:0,hi=win?from+win:n;for(let k=lo;k<hi;k++){const i=(k%n+n)%n,p=C.pts[i],d=(p[0]-x)**2+(p[1]-z)**2;if(d<best){best=d;bi=i}}return bi};

/* ---------- start gantry, finish stripe, minimap base ---------- */
let gantry=null,minBase=null;
function buildGantry(){if(gantry){scene.remove(gantry)}gantry=new T.Group();const p0=C.pts[0],p1=C.pts[1],dir=Math.atan2(p1[0]-p0[0],p1[1]-p0[1]);
 const [,who]=W.roads.road(p0[0],p0[1]),hw=(who&&who.hw)||8;
 const cv=document.createElement('canvas');cv.width=1024;cv.height=128;const g=cv.getContext('2d');for(let i=0;i<32;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#111':'#eee';g.fillRect(i*32,j*32,32,32)}
 g.fillStyle='#0b0e12';g.fillRect(170,14,684,100);g.fillStyle='#ffb11f';g.font='italic 800 78px "Barlow Condensed",Arial Narrow,sans-serif';g.textAlign='center';g.fillText('DETROIT RACER',512,92);
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const banM=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:TM.night?.8:.1,roughness:.6,side:T.DoubleSide}),postM=new T.MeshStandardMaterial({color:0x1c1f22,metalness:.7,roughness:.4});
 const span=hw*2+2,ban=new T.Mesh(new T.PlaneGeometry(span,span/8),banM);ban.position.y=6.6;gantry.add(ban);
 for(const s of[-1,1]){const m=new T.Mesh(new T.BoxGeometry(.5,7.6,.5),postM);m.position.set(s*(span/2+.3),3.8,0);m.castShadow=true;gantry.add(m)}
 const ck=document.createElement('canvas');ck.width=256;ck.height=32;const k=ck.getContext('2d');for(let i=0;i<16;i++)for(let j=0;j<2;j++){k.fillStyle=(i+j)%2?'#161616':'#e9e9e9';k.fillRect(i*16,j*16,16,16)}const ckt=new T.CanvasTexture(ck);ckt.colorSpace=T.SRGBColorSpace;
 const line=new T.Mesh(new T.PlaneGeometry(hw*2,1.4).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:ckt,roughness:.8,polygonOffset:true,polygonOffsetFactor:-3}));line.position.y=.02;gantry.add(line);
 gantry.position.set(p0[0],0,p0[1]);gantry.rotation.y=dir+Math.PI/2;scene.add(gantry);banM.userData.n=1;W.banner=banM;
 // minimap base: streets grey, course amber
 const S=2,X0=-340,Z0=-770,mw=(380-X0)*S,mh=(140-Z0)*S;minBase=document.createElement('canvas');minBase.width=mw;minBase.height=mh;const m=minBase.getContext('2d');m.lineCap=m.lineJoin='round';
 m.strokeStyle='#5b636c';for(const s of MAP.streets){m.lineWidth=s.hw*2*S;m.beginPath();s.pts.forEach((p,i)=>{const x=(p[0]-X0)*S,y=(p[1]-Z0)*S;i?m.lineTo(x,y):m.moveTo(x,y)});m.stroke()}
 m.lineWidth=MAP.ring.hw*2*S;m.beginPath();m.arc((MAP.ring.c[0]-X0)*S,(MAP.ring.c[1]-Z0)*S,MAP.ring.r*S,0,7);m.stroke();
 m.fillStyle='#22313b';m.beginPath();m.moveTo(0,(river(X0)-Z0)*S);m.lineTo(mw,(river(380)-Z0)*S);m.lineTo(mw,mh);m.lineTo(0,mh);m.fill();
 if(store.mode!=='free'){m.strokeStyle='#ffb11f';m.lineWidth=5;m.beginPath();C.pts.forEach((p,i)=>{const x=(p[0]-X0)*S,y=(p[1]-Z0)*S;i?m.lineTo(x,y):m.moveTo(x,y)});m.closePath();m.stroke()}
 minBase.o={X0,Z0,S}}

/* ---------- input ---------- */
const keys={};addEventListener('keydown',e=>{if(e.repeat&&!/Arrow|Key[WASD]| /.test(e.code))return;keys[e.code]=true;if(state==='race'){if(e.code==='KeyC')camMode=(camMode+1)%3;if(e.code==='KeyR')resetCar(me);if(e.code==='Escape'||e.code==='KeyP')pause(true);if(/Arrow|Space/.test(e.code))e.preventDefault()}else if(state==='paused'&&(e.code==='Escape'||e.code==='KeyP'))pause(false);else if(state==='menu'&&e.code==='Enter'&&!$('go').disabled)$('go').click()});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(state==='race')pause(true)});
const touch={l:0,r:0,g:0,b:0,h:0};
if(isTouch){document.body.classList.add('touch');for(const[id,k]of[['tl_','l'],['tr_','r'],['tg','g'],['tb','b'],['th','h']]){const el=$(id);const on=e=>{e.preventDefault();touch[k]=1;el.classList.add('down')},off=e=>{e.preventDefault();touch[k]=0;el.classList.remove('down')};el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('pointerleave',off)}
 $('tc').onclick=()=>camMode=(camMode+1)%3;$('tp').onclick=()=>pause(true)}
let padPrev={};
function readInput(){let st=0,th=0,br=0,hb=0;if(keys.KeyA||keys.ArrowLeft)st-=1;if(keys.KeyD||keys.ArrowRight)st+=1;if(keys.KeyW||keys.ArrowUp)th=1;if(keys.KeyS||keys.ArrowDown)br=1;if(keys.Space)hb=1;
 st+=touch.r-touch.l;if(touch.g)th=1;if(touch.b)br=1;if(touch.h)hb=1;
 const gp=navigator.getGamepads?.()[0];if(gp){const ax=gp.axes[0]||0;if(Math.abs(ax)>.12)st+=ax;th=Math.max(th,gp.buttons[7]?.value||0,gp.buttons[0]?.pressed?1:0);br=Math.max(br,gp.buttons[6]?.value||0);if(gp.buttons[1]?.pressed||gp.buttons[5]?.pressed)hb=1;
  const p=i=>gp.buttons[i]?.pressed&&!padPrev[i];if(state==='race'){if(p(3))camMode=(camMode+1)%3;if(p(9))pause(true);if(p(2))resetCar(me)}else if(state==='paused'&&p(9))pause(false);padPrev={};gp.buttons.forEach((b,i)=>padPrev[i]=b.pressed)}
 return{st:clamp(st,-1,1),th,br,hb}}

/* ---------- physics ---------- */
const GRASS=20/MPH;
function drive(c,inp,dt){const S=c.spec,sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),fx=-sn,fz=-cs,rx=cs,rz=-sn;let vF=c.vx*fx+c.vz*fz,vR=c.vx*rx+c.vz*rz;const spd=Math.hypot(vF,vR);
 c.steer+=clamp(inp.st-c.steer,-dt*(Math.abs(inp.st)>Math.abs(c.steer)?3.2:5.5),dt*(Math.abs(inp.st)>Math.abs(c.steer)?3.2:5.5));
 const surf=W.surface(c.x,c.z),grass=surf==='grass';c.surf=surf;
 let a=0;const top=S.top*(c.boost||1);
 if(inp.th>0){if(vF<-.5)a+=S.brake*inp.th;else a+=inp.th*S.acc*Math.max(0,1-Math.pow(clamp(vF/top,0,1),1.7))*(c.drift>.3?.85:1)}
 if(inp.br>0){if(vF>.8)a-=S.brake*inp.br;else if(vF>-13)a-=S.acc*.6*inp.br}
 a-=.0009*vF*Math.abs(vF)*60/top+Math.sign(vF)*(grass?1.2:.35);
 if(grass&&Math.abs(vF)>GRASS)a-=Math.sign(vF)*Math.min(24,(Math.abs(vF)-GRASS)*3+4)+(inp.th>0?Math.sign(vF)*S.acc*.5:0);
 if(inp.hb)a-=Math.sign(vF)*3;
 vF+=a*dt;if(!inp.th&&!inp.br&&Math.abs(vF)<.25)vF=0;
 // drift state: handbrake kicks it off, throttle and slide keep it going
 const slip=Math.atan2(Math.abs(vR),Math.abs(vF)+.5);c.slip=slip;
 if(inp.hb&&spd>8)c.drift=Math.min(1,c.drift+dt*4);else if(slip>.16&&inp.th&&spd>9)c.drift=Math.max(c.drift-dt*.5,Math.min(1,c.drift));else c.drift=Math.max(0,c.drift-dt*(inp.th?1.2:2.4));
 let grip=S.grip*(grass?.55:1)*lerp(1,.42/S.drift,c.drift);if(inp.hb)grip*=.5;
 const k=Math.exp(-grip*dt),lost=vR*(1-k);vR*=k;if(vF>0)vF+=Math.abs(lost)*.32*S.drift*(c.drift>.2?1:.4);
 // yaw
 const st=c.steer*S.steer/(1+Math.abs(vF)*.018),target=-vF*Math.tan(st)/S.wb*(1+c.drift*.55*S.drift);
 c.yr+=(target-c.yr)*Math.min(1,dt*(6+c.drift*2));if(inp.hb&&spd>6)c.yr-=c.steer*dt*2.4*S.drift;
 // keep slides catchable: counter-steer settles it
 if(c.drift>0&&Math.sign(c.steer)===Math.sign(vR)&&Math.abs(c.steer)>.2)c.yr*=1-dt*1.5;
 // the rear wants to follow the direction of travel: stops spins, leaves room for a held slide
 const beta=Math.atan2(vR,Math.abs(vF)+1);c.yr-=beta*dt*(6-2.5*c.drift+(Math.abs(beta)>.7?6:0))*clamp(spd/10,0,1);
 const yMax=Math.min(1.3+c.drift*.8,(11+c.drift*11*S.drift)/Math.max(spd,1));c.yr=clamp(c.yr,-yMax,yMax);
 c.yaw+=c.yr*dt;c.vx=fx*vF+rx*vR;c.vz=fz*vF+rz*vR;c.x+=c.vx*dt;c.z+=c.vz*dt;c.vF=vF;c.vR=vR;c.spd=spd;
 c.thr=inp.th;c.brk=inp.br>0&&vF>1;c.hb=inp.hb}

function collide(c,dt){const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),fx=-sn,fz=-cs;let hitN=0,hx=0,hz=0;
 for(const o of c.circ){let px=c.x+fx*o,pz=c.z+fz*o;const[polys,posts]=W.near(px,pz);
  for(const P of polys){const b=P.bb;if(px<b[0]-c.r||px>b[2]+c.r||pz<b[1]-c.r||pz>b[3]+c.r)continue;let best=1e9,bx=0,bz=0;for(let i=0,j=P.length-1;i<P.length;j=i++){const ax=P[j][0],az=P[j][1],ex=P[i][0]-ax,ez=P[i][1]-az,l=ex*ex+ez*ez;let t=l?((px-ax)*ex+(pz-az)*ez)/l:0;t=clamp(t,0,1);const qx=ax+ex*t,qz=az+ez*t,d=(qx-px)**2+(qz-pz)**2;if(d<best){best=d;bx=qx;bz=qz}}
   const inside=inPoly(px,pz,P),d=Math.sqrt(best);if(!inside&&d>=c.r)continue;let nx=(px-bx)/(d||1),nz=(pz-bz)/(d||1);if(inside){nx=-nx;nz=-nz}const push=inside?d+c.r:c.r-d;c.x+=nx*push;c.z+=nz*push;px+=nx*push;pz+=nz*push;hitN++;hx+=nx;hz+=nz}
  for(const p of posts){const dx=px-p[0],dz=pz-p[1],d=Math.hypot(dx,dz),m=c.r*.7+p[2];if(d<m&&d>1e-3){const nx=dx/d,nz=dz/d;c.x+=nx*(m-d);c.z+=nz*(m-d);hitN++;hx+=nx;hz+=nz}}
  const rz=river(px)-1.2;if(pz>rz){c.z-=pz-rz;hitN++;hz-=1}}
 if(hitN){const l=Math.hypot(hx,hz)||1,nx=hx/l,nz=hz/l,vn=c.vx*nx+c.vz*nz;if(vn<0){c.vx-=vn*nx*1.35;c.vz-=vn*nz*1.35;const loss=.82;c.vx*=loss;c.vz*=loss;if(-vn>4){c.bump=Math.min(1,-vn/25);if(c.isPlayer)thud(-vn)}c.yr*=.5}}}

function carsCollide(){for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];if(a.ghost||b.ghost)continue;if(Math.abs(a.x-b.x)>12||Math.abs(a.z-b.z)>12)continue;
 for(const oa of a.circ)for(const ob of b.circ){const ax=a.x-Math.sin(a.yaw)*oa,az=a.z-Math.cos(a.yaw)*oa,bx=b.x-Math.sin(b.yaw)*ob,bz=b.z-Math.cos(b.yaw)*ob,dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz),m=a.r+b.r;if(d<m&&d>1e-3){const nx=dx/d,nz=dz/d,ov=m-d,wa=b.spec.mass/(a.spec.mass+b.spec.mass),wb=1-wa;a.x-=nx*ov*wa;a.z-=nz*ov*wa;b.x+=nx*ov*wb;b.z+=nz*ov*wb;
  const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(rv<0){const imp=-rv*1.3;a.vx-=nx*imp*wa;a.vz-=nz*imp*wa;b.vx+=nx*imp*wb;b.vz+=nz*imp*wb;if((a.isPlayer||b.isPlayer)&&imp>3)thud(imp)}}}}}

/* ---------- AI driver ---------- */
function aiInput(c,dt){const n=C.n,look=Math.round((7+Math.abs(c.vF||0)*.55)/2),tp=C.pts[(c.idx+look)%n],tq=C.pts[(c.idx+look+2)%n],dx=tq[0]-tp[0],dz=tq[1]-tp[1],dl=Math.hypot(dx,dz)||1;
 const tx=tp[0]+(-dz/dl)*c.lane,tz=tp[1]+(dx/dl)*c.lane,want=Math.atan2(-(tx-c.x),-(tz-c.z)),err=wrapA(want-c.yaw);
 let vt=Infinity;for(let k=0;k<30;k+=2)vt=Math.min(vt,C.vmax[(c.idx+k)%n]);vt*=c.skillK*(c.rub||1);vt=Math.min(vt,c.spec.top*.98);
 const v=c.vF||0,st=clamp(-err*2.6-(c.yr||0)*.12,-1,1);
 return{st,th:v<vt-1?1:v<vt?.4:0,br:v>vt+2.5?clamp((v-vt)/8,.2,1):0,hb:0}}

/* ---------- race state ---------- */
let state='menu',me=null,camMode=0,clock=0,countT=0,raceT=0,ghost=null,ghostRec=[],ghostPlay=null,driftScore=0,driftBank=0,driftCombo=0,total=0;
function resetCar(c){const i=store.mode==='free'?null:nearest(c.x,c.z,c.idx,60);if(i===null){// free roam: nearest street point
  let best=1e9,bx=c.x,bz=c.z,dir=c.yaw;for(const g of W.roads.segs){const ex=g.bx-g.ax,ez=g.bz-g.az,l=ex*ex+ez*ez,t=clamp(((c.x-g.ax)*ex+(c.z-g.az)*ez)/l,0,1),qx=g.ax+ex*t,qz=g.az+ez*t,d=(qx-c.x)**2+(qz-c.z)**2;if(d<best){best=d;bx=qx;bz=qz;dir=Math.atan2(-ex,-ez);if(Math.cos(dir-c.yaw)<0)dir+=Math.PI}}c.x=bx;c.z=bz;c.yaw=dir}
 else{const p=C.pts[i],q=C.pts[(i+2)%C.n];c.x=p[0];c.z=p[1];c.yaw=Math.atan2(-(q[0]-p[0]),-(q[1]-p[1]))}c.vx=c.vz=c.yr=0;c.drift=0;c.stuck=0}
function place(c,back,side){const n=C.n,i=(n-Math.round(back/2))%n,p=C.pts[i],q=C.pts[(i+2)%n],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);c.x=p[0]+(-dz/l)*side;c.z=p[1]+(dx/l)*side;c.yaw=Math.atan2(-dx,-dz);c.vx=c.vz=c.yr=0;c.idx=i;c.lap=0;c.prog=-back;c.fin=null;c.best=Infinity;c.lapT=0;c.laps=[];c.drift=0;c.cp=0}
function clearCars(){for(const c of cars)scene.remove(c.mesh);cars.length=0}
function setupGrid(){clearCars();setCourse(store.mode==='free'?'loop':store.course);
 me=makeCar(CARS[store.car],true,'You');me.lane=0;me.skillK=.93;const others=CARS.filter((_,i)=>i!==store.car);
 if(store.mode==='race'){const sk=[.8,.9,.99][store.skill];const grid=[[9,-3.2],[9,3.2],[17,-3.2],[17,3.2]];const slots=[0,1,2].map(i=>grid[i]);
  others.slice(0,3).forEach((s,i)=>{const a=makeCar(s,false,RIVALS[i]);a.skillK=sk*(1-.025*i);a.lane=[-1.6,1.6,0][i];place(a,slots[i][0],slots[i][1])});place(me,grid[3][0],grid[3][1])}
 else place(me,6,0);
 if(store.mode==='trial'){const g=store.ghost[store.course];ghostPlay=g&&g.length>10?g:null;if(ghostPlay){ghost=makeCar(CARS[ghostPlay.car??0]||CARS[0],false,'Ghost');ghost.ghost=true;ghost.mesh.traverse(o=>{if(o.isMesh){o.material=[].concat(o.material).map(m=>{const q=m.clone();q.transparent=true;q.opacity=.35;q.depthWrite=false;return q});if(o.material.length===1)o.material=o.material[0];o.castShadow=false}})}else ghost=null}else ghost=null;
 for(const c of cars)c.lights(store.tod!=='day');buildGantry()}

function startRace(){setupGrid();state='count';countT=3.6;raceT=0;total=0;driftScore=0;driftBank=0;ghostRec=[];$('menu').hidden=true;$('hud').hidden=false;$('end').hidden=true;$('pause').hidden=true;$('touch').hidden=!isTouch;
 $('lights').hidden=store.mode==='free';$('lights').className='';$('board').hidden=store.mode!=='race';if(store.mode==='free'){state='race';countT=0}
 audioOn();hit('dr-plays');hit('dr-'+store.mode);heartbeat();document.activeElement?.blur?.();camSnap=true}
const heartbeat=()=>hit('dr-live-'+Math.floor(Date.now()/120000));setInterval(()=>{if(state==='race'||state==='count')heartbeat()},120000);
function pause(on){if(on&&state==='race'){state='paused';$('pause').hidden=false;$('pkeys').textContent=isTouch?'':'Esc to resume';engineGain(0)}else if(!on&&state==='paused'){state='race';$('pause').hidden=true;last=performance.now()}}
$('resume').onclick=()=>pause(false);$('restart').onclick=()=>{$('pause').hidden=true;startRace()};
const toGarage=()=>{state='menu';$('pause').hidden=$('end').hidden=$('hud').hidden=$('touch').hidden=true;$('menu').hidden=false;engineGain(0);setupGrid();refresh()};
$('garage').onclick=toGarage;$('egarage').onclick=toGarage;$('again').onclick=startRace;

function finish(){state='done';engineGain(0);const order=[...cars].filter(c=>!c.ghost).sort((a,b)=>{const fa=a.fin??(1e6-a.prog),fb=b.fin??(1e6-b.prog);return fa-fb});
 const pos=order.indexOf(me)+1,tab=$('etab');let h='<tr><th>Pos</th><th>Driver</th><th>Car</th><th>Time</th><th>Best lap</th></tr>';
 order.forEach((c,i)=>{const t=c.fin??(raceT+(C.len*store.laps-c.prog)/Math.max(20,c.spd||20));h+=`<tr class="${c===me?'me':''}"><td>${i+1}</td><td>${c.name}</td><td>${c.spec.name}</td><td>${c.fin?fmt(t):fmt(t)+'*'}</td><td>${fmt(c.best)}</td></tr>`});tab.innerHTML=store.mode==='race'?h:'';
 const newBest=me.best<(store.best[store.course]||Infinity);if(newBest){store.best[store.course]=me.best}
 if(store.mode==='race'){$('etitle').innerHTML=pos===1?'YOU <span>WIN</span>':`FINISHED <span>P${pos}</span>`;if(pos===1){store.wins++;hit('dr-wins')}$('esub').textContent=`${C.name} · ${store.laps} lap${store.laps>1?'s':''} · ${fmt(me.fin)}${newBest?' · new best lap '+fmt(me.best):''}`}
 else{$('etitle').innerHTML='TIME <span>TRIAL</span>';$('esub').textContent=`${C.name} · best lap ${fmt(me.best)}${newBest?' · new record, your ghost is saved':''} · total ${fmt(me.fin)}`;tab.innerHTML='<tr><th>Lap</th><th></th><th></th><th>Time</th><th></th></tr>'+me.laps.map((t,i)=>`<tr class="${t===me.best?'me':''}"><td>${i+1}</td><td></td><td></td><td>${fmt(t)}</td><td></td></tr>`).join('')}
 save();setTimeout(()=>{$('end').hidden=false;$('hud').hidden=true;$('touch').hidden=true},1200)}

/* ---------- progress, laps, positions ---------- */
function progress(c){const prev=c.idx;c.idx=nearest(c.x,c.z,c.idx,24);const n=C.n;let d=c.idx-prev;if(d<-n/2){// crossed the line forwards
  if(c.cp>=3){c.lap++;onLap(c)}c.cp=0}else if(d>n/2){c.lap--}
 const q=Math.floor(c.idx/(n/4));if(q===c.cp+1||(c.cp===3&&q===3))c.cp=Math.max(c.cp,q);
 c.prog=c.lap*C.len+C.cum[c.idx];
 // wrong way
 if(c.isPlayer){const p=C.pts[c.idx],q2=C.pts[(c.idx+2)%n],dir=Math.atan2(-(q2[0]-p[0]),-(q2[1]-p[1]));c.wrong=Math.cos(wrapA(dir-c.yaw))<-.3&&c.spd>4}}
function onLap(c){const t=raceT-c.lapT;c.lapT=raceT;if(c.lap>=1&&c.lap<=store.laps+0){c.laps.push(t);if(t<c.best)c.best=t}
 if(c.isPlayer){if(store.mode==='trial'){const rec=ghostRec;ghostRec=[];const prevBest=store.ghost[store.course];if(rec.length>10&&(!prevBest||t<prevBest.t)){rec.t=t;rec.car=store.car;store.ghost[store.course]=Object.assign(rec,{t,car:store.car});try{localStorage.setItem('dr-v1',JSON.stringify(store))}catch(e){}ghostPlay=store.ghost[store.course];if(!ghost){setupGhostOnly()}}ghostT=0}
  if(c.lap<store.laps)flash(c.lap===store.laps-1?'FINAL LAP':`LAP ${c.lap+1}`,fmt(t));beep(1320,.12)}
 if(c.lap>=store.laps&&c.fin==null){c.fin=raceT;if(c.isPlayer)finish()}}
let ghostT=0;function setupGhostOnly(){ghost=makeCar(CARS[store.car],false,'Ghost');ghost.ghost=true;ghost.mesh.traverse(o=>{if(o.isMesh){o.material=[].concat(o.material).map(m=>{const q=m.clone();q.transparent=true;q.opacity=.35;q.depthWrite=false;return q});if(o.material.length===1)o.material=o.material[0];o.castShadow=false}})}

/* ---------- audio: synthesized engine, tyres, wind, beeps ---------- */
let AC=null,eng=null;
function audioOn(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 const out=AC.createDynamicsCompressor();out.connect(AC.destination);const master=AC.createGain();master.gain.value=.55;master.connect(out);
 const o1=AC.createOscillator(),o2=AC.createOscillator(),o3=AC.createOscillator();o1.type='sawtooth';o2.type='square';o3.type='sawtooth';
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.Q.value=4;const g=AC.createGain();g.gain.value=0;
 const g2=AC.createGain();g2.gain.value=.35;o1.connect(lp);o2.connect(g2);g2.connect(lp);o3.connect(lp);lp.connect(g);g.connect(master);
 const nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const mk=(f,q)=>{const s=AC.createBufferSource();s.buffer=nb;s.loop=true;const b=AC.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const gg=AC.createGain();gg.gain.value=0;s.connect(b);b.connect(gg);gg.connect(master);s.start();return{gg,b}};
 const sq=mk(1900,6),wind=mk(500,.6),rumble=mk(120,1);[o1,o2,o3].forEach(o=>o.start());eng={o1,o2,o3,lp,g,sq,wind,rumble,master}}
function engineGain(v){if(eng)eng.g.gain.setTargetAtTime(v,AC.currentTime,.05);if(eng&&!v){eng.sq.gg.gain.setTargetAtTime(0,AC.currentTime,.05);eng.wind.gg.gain.setTargetAtTime(0,AC.currentTime,.05);eng.rumble.gg.gain.setTargetAtTime(0,AC.currentTime,.05)}}
function audioTick(c){if(!eng)return;const t=AC.currentTime,S=c.spec,v=Math.abs(c.vF||0),ratio=[0,9,15,21,27,34,42][c.gear]||42,top=S.top;
 // six gears, rpm from speed within the gear
 const edges=[0,.17,.32,.48,.64,.82,1.1].map(e=>e*top);let g=1;while(g<6&&v>edges[g])g++;c.gear=g;const lo=edges[g-1],hi=edges[g],rpmT=clamp(.25+.75*(v-lo)/(hi-lo),.2,1)*(c.thr?1:.85)+(c.drift>.3&&c.thr?.12:0);c.rpm+=(rpmT-c.rpm)*.2;
 const f=(38+c.rpm*150)*S.tone;eng.o1.frequency.setTargetAtTime(f,t,.03);eng.o2.frequency.setTargetAtTime(f*.5,t,.03);eng.o3.frequency.setTargetAtTime(f*1.01+1.5,t,.03);eng.lp.frequency.setTargetAtTime(500+c.rpm*(c.thr?2400:1200),t,.05);
 eng.g.gain.setTargetAtTime(state==='race'||state==='count'?.16+.12*c.thr:0,t,.05);
 const sq=clamp((c.slip-.1)*2.5,0,1)*clamp(c.spd/12,0,1)*(c.surf==='grass'?0:1)+(c.brk&&c.spd>12?.35:0);eng.sq.gg.gain.setTargetAtTime(sq*.22,t,.04);eng.sq.b.frequency.setTargetAtTime(1500+c.slip*900,t,.05);
 eng.wind.gg.gain.setTargetAtTime(clamp(c.spd/60,0,1)**2*.2,t,.1);eng.rumble.gg.gain.setTargetAtTime(c.surf==='grass'?clamp(c.spd/10,0,1)*.5:0,t,.05)}
function beep(f,d){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=f;g.gain.value=.12;g.gain.setTargetAtTime(0,AC.currentTime+d,.02);o.connect(g);g.connect(eng?eng.master:AC.destination);o.start();o.stop(AC.currentTime+d+.2)}
let lastThud=0;function thud(v){if(!AC||performance.now()-lastThud<180)return;lastThud=performance.now();const s=AC.createBufferSource(),b=AC.createBuffer(1,AC.sampleRate*.4,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(AC.sampleRate*.06));s.buffer=b;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=380;const g=AC.createGain();g.gain.value=clamp(v/15,.15,1);s.connect(f);f.connect(g);g.connect(eng?eng.master:AC.destination);s.start();if(navigator.vibrate&&isTouch)navigator.vibrate(Math.min(80,v*4))}

/* ---------- HUD ---------- */
let msgT=0;const flash=(a,b)=>{$('msg').innerHTML=a+(b?`<small>${b}</small>`:'');msgT=2};
const spdC=$('spd').getContext('2d'),miniC=$('mini').getContext('2d');
function drawSpeedo(c){const g=spdC,W2=420,cx=210,cy=220,R=170;g.clearRect(0,0,W2,W2);const mph=Math.abs(c.vF||0)*MPH,max=180,a0=Math.PI*.75,a1=Math.PI*2.25,ang=v=>a0+(a1-a0)*clamp(v/max,0,1);
 g.lineCap='butt';g.lineWidth=22;g.strokeStyle='rgba(11,14,18,.72)';g.beginPath();g.arc(cx,cy,R,a0,a1);g.stroke();
 g.strokeStyle='#ffb11f';g.beginPath();g.arc(cx,cy,R,a0,ang(mph));g.stroke();g.strokeStyle='#e2452f';g.beginPath();g.arc(cx,cy,R,ang(150),a1);g.globalAlpha=.6;g.stroke();g.globalAlpha=1;
 g.fillStyle='#fff';g.font='600 22px Barlow';g.textAlign='center';for(let v=0;v<=max;v+=30){const a=ang(v);g.fillText(v,cx+Math.cos(a)*(R-42),cy+Math.sin(a)*(R-42)+8)}
 g.font='italic 800 96px "Barlow Condensed"';g.fillText(Math.round(mph),cx,cy+26);g.font='700 24px "Barlow Condensed"';g.fillStyle='#cfd3d7';g.fillText('MPH',cx,cy+58);
 g.fillStyle='#ffb11f';g.font='italic 800 44px "Barlow Condensed"';g.fillText((c.vF||0)<-.5?'R':c.gear,cx,cy+118);
 if(c.surf==='grass'){g.fillStyle='#5fd68a';g.font='700 22px "Barlow Condensed"';g.fillText('GRASS · 20 MPH',cx,cy-52)}}
function drawMini(){const g=miniC,s=400,o=minBase.o;g.clearRect(0,0,s,s);g.save();g.beginPath();g.arc(s/2,s/2,s/2,0,7);g.clip();g.fillStyle='#11161c';g.fillRect(0,0,s,s);
 const zoom=.42;g.translate(s/2,s/2);g.rotate(me.yaw);g.scale(zoom,zoom);g.translate(-(me.x-o.X0)*o.S,-(me.z-o.Z0)*o.S);g.drawImage(minBase,0,0);
 for(const c of cars){if(c===me)continue;g.fillStyle=c.ghost?'rgba(255,255,255,.5)':'#e2452f';g.beginPath();g.arc((c.x-o.X0)*o.S,(c.z-o.Z0)*o.S,9,0,7);g.fill()}
 if(store.mode!=='free'){const p=C.pts[0];g.fillStyle='#fff';g.fillRect((p[0]-o.X0)*o.S-10,(p[1]-o.Z0)*o.S-10,20,20)}
 g.restore();g.fillStyle='#ffb11f';g.beginPath();g.moveTo(s/2,s/2-16);g.lineTo(s/2+11,s/2+12);g.lineTo(s/2,s/2+6);g.lineTo(s/2-11,s/2+12);g.closePath();g.fill()}
let hudT=0;
function hud(dt){hudT+=dt;drawSpeedo(me);if(hudT>.05){hudT=0;drawMini();
 if(store.mode==='free'){$('pos').innerHTML=`${(driftBank|0).toLocaleString()} <small>drift pts</small>`;$('lap').textContent='Free roam';$('times').innerHTML=`Best combo <b>${(store.bestDrift||0).toLocaleString()}</b>`}
 else{const order=[...cars].filter(c=>!c.ghost).sort((a,b)=>(a.fin??1e9)-(b.fin??1e9)||b.prog-a.prog),pos=order.indexOf(me)+1;
  $('pos').innerHTML=store.mode==='race'?`${pos}<small>/${order.length}</small>`:`${fmt(raceT-me.lapT)}`;$('lap').textContent=`LAP ${clamp(me.lap+1,1,store.laps)}/${store.laps}`;
  $('times').innerHTML=`Race <b>${fmt(raceT)}</b><br>Best lap ${fmt(me.best)}${store.best[store.course]?`<br>Record ${fmt(store.best[store.course])}`:''}`;
  if(store.mode==='race')$('board').innerHTML=order.map((c,i)=>`<div class="${c===me?'me':''}">${i+1}. ${c.name}</div>`).join('')}
 $('wrong').hidden=!me.wrong}
 if(msgT<=0&&$('msg').innerHTML)$('msg').innerHTML='';
 const dEl=$('drift');if(driftScore>0){dEl.style.opacity=1;dEl.innerHTML=`${Math.round(driftScore).toLocaleString()}<small>DRIFT x${(1+driftCombo).toFixed(1)}</small>`}else dEl.style.opacity=0}

/* ---------- camera ---------- */
let camSnap=true,orbit=0;const cpos=new T.Vector3(),clook=new T.Vector3();
function camera(dt){if(state==='menu'){orbit+=dt;const c=me,r=c.P.len*.75+3.4,a=.35+.5*(.5+.5*Math.sin(orbit*.16)),fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw),rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw);cam.position.set(c.x+(fx*Math.cos(a)+rx*Math.sin(a))*r,1.35,c.z+(fz*Math.cos(a)+rz*Math.sin(a))*r);cam.lookAt(c.x-rx*.9,.75,c.z-rz*.9);cam.fov=cam.userData.base*.8;cam.updateProjectionMatrix();return}
 const c=me,fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw),v=Math.abs(c.vF||0);
 // chase camera trails the direction of travel a little, so slides read from outside
 const vl=Math.hypot(c.vx,c.vz),tx=vl>4?lerp(fx,c.vx/vl,.35):fx,tz=vl>4?lerp(fz,c.vz/vl,.35):fz;
 let want,look;if(camMode===0){const d=c.P.len*.9+3.6+v*.03;want=new T.Vector3(c.x-tx*d,1.9+c.P.h*.55,c.z-tz*d);look=new T.Vector3(c.x+fx*4,1.1,c.z+fz*4)}
 else if(camMode===1){const d=c.P.len*1.4+7+v*.04;want=new T.Vector3(c.x-tx*d,3.6+c.P.h*.7,c.z-tz*d);look=new T.Vector3(c.x+fx*5,1,c.z+fz*5)}
 else{want=new T.Vector3(c.x+fx*(-c.P.len*.05),c.P.h*.92+.15,c.z+fz*(-c.P.len*.05));look=new T.Vector3(c.x+fx*30,c.P.h*.75,c.z+fz*30)}
 const k=camSnap||camMode===2?1:1-Math.exp(-dt*12);cpos.lerp(want,k);clook.lerp(look,camSnap||camMode===2?1:1-Math.exp(-dt*12));camSnap=false;
 cam.position.copy(cpos);if(c.bump>0){cam.position.y+=(Math.random()-.5)*c.bump*.3;c.bump=Math.max(0,c.bump-dt*3)}cam.lookAt(clook);
 cam.fov=lerp(cam.fov,cam.userData.base+clamp(v/60,0,1)*14,1-Math.exp(-dt*3));cam.updateProjectionMatrix()}

/* ---------- main loop ---------- */
let last=performance.now(),acc=0,tSim=0,frames=0;const STEP=1/120;
function step(dt){if(msgT>0)msgT-=dt;if(state==='count'){countT-=dt;const lit=Math.floor((3.6-countT)/.6);[...$('lights').children].forEach((e,i)=>e.className=i<lit?'on':'');const prevLit=Math.floor((3.6-countT-dt)/.6);if(lit!==prevLit&&lit<=5&&lit>0)beep(660,.15);
  if(countT<=0){state='race';$('lights').className='go';beep(1320,.5);flash('GO');setTimeout(()=>$('lights').hidden=true,900)}}
 const racing=state==='race'||state==='done';if(racing)raceT+=dt;
 for(const c of cars){if(c.ghost)continue;let inp;if(state==='count'||state==='menu'){c.vx=c.vz=c.yr=0;if(c===me&&state==='count'){const i=readInput();c.rpm=lerp(c.rpm,i.th?1:.2,.05)}continue}
  else if(c===me&&state!=='done'&&!SHOT_AUTO)inp=window.FORCE||readInput();else if(c===me&&state==='done')inp={st:0,th:0,br:.6,hb:0};else inp=aiInput(c,dt);
  drive(c,inp,dt);collide(c,dt);
  if(store.mode!=='free'&&state!=='menu')progress(c);
  // stuck AI go back on the racing line
  if(!c.isPlayer&&racing){if(c.spd<1.5)c.stuck+=dt;else c.stuck=0;if(c.stuck>2.5){resetCar(c);c.resets=(c.resets||0)+1}
   const gap=c.prog-me.prog;c.rub=store.mode==='race'?1+clamp(-gap/500,-.06,.07):1}}
 carsCollide();
 if(racing&&store.mode==='trial'){ghostT+=dt;if(me.lap>=0){const last_=ghostRec[ghostRec.length-1];if(!last_||ghostT-last_[3]>=.1)ghostRec.push([+me.x.toFixed(1),+me.z.toFixed(1),+me.yaw.toFixed(3),+ghostT.toFixed(2)])}
  if(ghost&&ghostPlay){let i=0;while(i<ghostPlay.length-1&&ghostPlay[i+1][3]<ghostT)i++;const a=ghostPlay[i],b=ghostPlay[Math.min(i+1,ghostPlay.length-1)],t=b[3]>a[3]?clamp((ghostT-a[3])/(b[3]-a[3]),0,1):0;ghost.x=lerp(a[0],b[0],t);ghost.z=lerp(a[1],b[1],t);ghost.yaw=a[2]+wrapA(b[2]-a[2])*t;ghost.mesh.visible=ghostT<ghostPlay[ghostPlay.length-1][3]}}
 // drift scoring
 if(racing&&me.spd>9&&me.slip>.22&&me.surf!=='grass'){driftScore+=me.spd*me.slip*dt*12*(1+driftCombo);driftCombo=Math.min(4,driftCombo+dt*.35);me.driftHold=.6}
 else if(driftScore>0){me.driftHold=(me.driftHold||0)-dt;if(me.driftHold<=0){if(me.bump>.2){driftScore=0}else{driftBank+=driftScore;if(driftScore>(store.bestDrift||0)){store.bestDrift=Math.round(driftScore);save()}}driftScore=0;driftCombo=0}}
 if(me.bump>.3&&driftScore>0){driftScore=0;driftCombo=0}}
let ffLeft=+(Q.get('ff')||0);const SHOT_AUTO=!!SHOT&&Q.get('demo')!==null;
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000);last=now;if(!W)return;if(state==='paused'){renderer.render(scene,cam);return}
 if(ffLeft>0&&state!=='menu'){for(let k=0;k<240&&ffLeft>0;k++){step(STEP);tSim+=STEP;ffLeft-=STEP}}
 acc+=dt;let n=0;while(acc>=STEP&&n<12){step(STEP);acc-=STEP;n++;tSim+=STEP}if(n>=12)acc=0;
 for(const c of cars){c.mesh.position.set(c.x,0,c.z);c.mesh.rotation.set(0,c.yaw,0);const roll=clamp((c.vR||0)*.012,-.06,.06)+clamp(-(c.yr||0)*(c.vF||0)*.004,-.05,.05);c.mesh.rotation.z=roll;c.mesh.rotation.x=clamp((c.brk?-.025:0)+(c.thr&&(c.vF||0)<20?.015:0),-.03,.03);c.brakeL(c.brk||c.hb)}
 camera(dt);if(me){const t=me;sun.position.set(t.x+SUNDIR.x*200,SUNDIR.y*200,t.z+SUNDIR.z*200);sun.target.position.set(t.x,0,t.z);dome.position.set(cam.position.x,0,cam.position.z)}
 llT-=dt;if(llT<=0&&me&&W){llT=.4;const sorted=W.lampSpots.map(p=>[(p[0]-me.x)**2+(p[1]-me.z)**2,p]).sort((a,b)=>a[0]-b[0]);LL.forEach((l,i)=>{const p=sorted[i]?.[1];if(!p)return;l.position.set(p[0]+Math.sin(p[2])*1.8,6.4,p[1]+Math.cos(p[2])*1.8);l.intensity=TM.night?(store.tod==='night'?70:30):0})}
 W.tick(tSim);if(me&&state!=='menu'){hud(dt);audioTick(me)}
 renderer.render(scene,cam);frames++;
 if(SHOT&&frames===Number(Q.get('frames')||90))document.title='done'}

/* ---------- boot ---------- */
(async()=>{try{const q=[...need];await Promise.all(Array.from({length:6},async()=>{while(q.length)await get(q.shift())}));MAP=A.map;refresh();
 await Promise.all([get([AP+'sky_'+store.tod+'.jpg','img']),get([AP+'sky_'+store.tod+'.hdr','hdr'])]);
 $('gotxt').textContent='Building downtown';await new Promise(r=>setTimeout(r,20));
 W=await buildWorld(scene,A,{hi:HI,aniso:renderer.capabilities.getMaxAnisotropy()});if(SHOT)console.log("lamps",W.lampSpots.length,"posts",W.posts.length,"solids",W.solids.length,"calls?");window.W=W;window.DR={step:n=>{for(let i=0;i<n;i++)step(STEP)},get me(){return me},get state(){return state},get cars(){return cars}};
 await setTime(store.tod);setupGrid();
 onCar=()=>{if(state==='menu'&&W){setupGrid()}};
 $('go').disabled=false;refresh();$('go').onclick=()=>startRace();
 renderer.compile(scene,cam);
 if(SHOT&&SHOT!=='menu'){startRace();if(SHOT==='race'&&SHOT_AUTO){}}
 }catch(e){console.error(e);$('gotxt').textContent='Could not load';if(SHOT)document.title='ERR '+e.message}})();
requestAnimationFrame(frame);
addEventListener('error',e=>{if(SHOT)document.title='ERR '+e.message});
