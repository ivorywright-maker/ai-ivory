// Detroit Racer: downtown Detroit built from OpenStreetMap footprints (city.json, shared with Tactical Gladiators),
// the street grid the race runs on (map.json), storefronts with the 79 fictional shop signs and logos, lamps and lights.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const river=x=>94+.22*x;                     // the Detroit River shoreline (water is +z)
export const SUN=new T.Vector3(Math.cos(145*Math.PI/180)*.669,.743,Math.sin(145*Math.PI/180)*.669).normalize();
export const WORLD={x0:-1040,x1:1040,z0:-1040,z1:125};

let seed=11;const R=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=(seed-1)/2147483646;return b===undefined?r*a:a+r*(b-a)};
const pick=a=>a[R(a.length)|0];

/* ---------- 2D helpers shared with the game (collision, surfaces) ---------- */
export const segDist=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;let t=l?((px-ax)*dx+(pz-az)*dz)/l:0;t=t<0?0:t>1?1:t;const x=ax+dx*t-px,z=az+dz*t-pz;return Math.sqrt(x*x+z*z)};
export function makeRoads(M){
  const segs=[];for(const s of M.streets)for(let i=0;i+1<s.pts.length;i++)segs.push({ax:s.pts[i][0],az:s.pts[i][1],bx:s.pts[i+1][0],bz:s.pts[i+1][1],hw:s.hw,s});
  const rg=M.ring;
  // distance to the nearest road edge (negative = on the road)
  const road=(x,z,skip)=>{let best=1e9,who=null;for(const g of segs){if(g.s===skip)continue;const d=segDist(x,z,g.ax,g.az,g.bx,g.bz)-g.hw;if(d<best){best=d;who=g.s}}
    const d=Math.abs(Math.hypot(x-rg.c[0],z-rg.c[1])-rg.r)-rg.hw;if(d<best&&skip!==rg){best=d;who=rg}return[best,who]};
  return{segs,road,ring:rg};
}

/* ---------- facades (same recipe as Tactical Gladiators) ---------- */
let PIC={};
const canvasTex=(n,draw,srgb)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
const facade=(o)=>{const N=1024,c=N/8,cells=[];for(let i=0;i<64;i++)cells.push([R(),R(),R()]);
 const grain=(g,a)=>{for(let i=0;i<9000;i++){g.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},${R(a)})`;g.fillRect(R(N),R(N),R(1,4),R(1,4))}for(let i=0;i<60;i++){g.fillStyle=`rgba(0,0,0,${R(a)})`;g.fillRect(R(N),0,R(1,7),N)}};
 const win=(f)=>{for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=i*c,y=j*c,k=cells[j*8+i];f(x+c*(1-o.w)/2,y+c*(1-o.h)/2,c*o.w,c*o.h,k)}};
 const map=canvasTex(N,g=>{if(o.img&&PIC['f_'+o.img]){g.save();g.translate(0,N);g.scale(1,-1);g.drawImage(PIC['f_'+o.img].image,0,0,N,N);g.restore();if(o.tint){g.globalCompositeOperation='multiply';g.fillStyle=o.tint;g.fillRect(0,0,N,N)}if(o.over){g.globalCompositeOperation='overlay';g.fillStyle=o.over;g.fillRect(0,0,N,N)}g.globalCompositeOperation='source-over';return}g.fillStyle=o.wall||'#777';g.fillRect(0,0,N,N);grain(g,.05);
  if(o.spandrel)for(let j=0;j<8;j++){g.fillStyle=o.spandrel;g.fillRect(0,j*c+c*(1+o.h)/2,N,c*(1-o.h))}
  win((x,y,w,h,k)=>{g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x-3,y-3,w+6,h+6);g.fillStyle=o.glass||'#445';g.fillRect(x,y,w,h);if(k[0]<(o.blind??.45)){g.fillStyle=`rgba(${210-60*k[2]|0},${204-60*k[2]|0},${190-60*k[2]|0},${.3+.35*k[2]})`;g.fillRect(x,y,w,h*(.2+.7*k[1]))}
   g.fillStyle=o.frame||'rgba(20,20,22,.8)';for(let m=1;m<(o.m||2);m++)g.fillRect(x+w*m/(o.m||2)-1.5,y,3,h)})},true);
 const orm=canvasTex(N,g=>{g.fillStyle=`rgb(255,${o.rough??215},0)`;g.fillRect(0,0,N,N);win((x,y,w,h,k)=>{g.fillStyle=o.open?'rgb(255,240,0)':`rgb(255,${18+k[1]*34|0},${o.img?140:k[0]<(o.blind??.45)?110:215})`;g.fillRect(x,y,w,h)})});
 const nor=canvasTex(512,(g,n)=>{const k=n/N;g.fillStyle='rgb(128,128,255)';g.fillRect(0,0,n,n);win((x,y,a,b)=>{x*=k;y*=k;a*=k;b*=k;const e=3;g.fillStyle='rgb(40,128,190)';g.fillRect(x+a-e,y,e,b);g.fillStyle='rgb(216,128,190)';g.fillRect(x,y,e,b);g.fillStyle='rgb(128,40,190)';g.fillRect(x,y,a,e);g.fillStyle='rgb(128,216,190)';g.fillRect(x,y+b-e,a,e)})});
 const lit=canvasTex(512,(g,n)=>{const k=n/N;g.fillStyle='#000';g.fillRect(0,0,n,n);if(o.open){win((x,y,a,b)=>{g.fillStyle='#6b6250';g.fillRect(x*k,y*k,a*k,b*k*.35)})}else win((x,y,a,b)=>{if(R()>(o.lit??.34))return;const v=R(.35,1);g.fillStyle=pick([`rgba(255,206,138,${v})`,`rgba(255,226,180,${v})`,`rgba(214,230,255,${v*.8})`]);g.fillRect(x*k,y*k,a*k,b*k);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x*k,(y+b*R(.55,.8))*k,a*k,b*k*.4)})},true);
 return new T.MeshStandardMaterial({map,roughnessMap:orm,metalnessMap:orm,normalMap:nor,emissiveMap:lit,emissive:0xffffff,emissiveIntensity:0,roughness:1,metalness:1})};
const STYLES=[
 {wall:'#3a4147',glass:'#4a5a66',w:.93,h:.74,m:3,spandrel:'#2a3238',blind:.16,rough:70},      // Renaissance Center curtain wall
 {img:'modern',tint:'#f3f1ee',w:.8,h:.63},
 {img:'brick',w:.46,h:.66,m:1},
 {img:'deco',w:.62,h:.6},
 {img:'glass',w:.97,h:.72,m:3},
 {wall:'#8d877e',glass:'#15161a',w:1,h:.5,open:1,blind:0,m:1},                                // parking decks
 {img:'deco',tint:'#e6cdc2',w:.62,h:.6},
 {img:'brick',over:'rgba(222,140,84,.55)',w:.46,h:.66,m:1},
 {wall:'#2b2a2a',glass:'#2f3a42',w:.94,h:.86,m:3,blind:.12,rough:90,lit:.8},
 {img:'modern',tint:'#4b4a4c',w:.8,h:.63,rough:120},
 {img:'glass',over:'rgba(206,226,238,.5)',w:.97,h:.72,m:3,rough:70}];

// store types -> interior picture cell (4 x 4 atlas, row-major from the top-left)
const CELLS=['coffee','pharmacy','pizza','diner','bank','apparel','barber','books','bar','market','tech','florist','jewelry','bakery','records','gym'];
const TYPE2CELL={coffee:'coffee',pharmacy:'pharmacy',pizza:'pizza',diner:'diner',food:'diner',bank:'bank',office:'bank',apparel:'apparel',barber:'barber',tattoo:'barber',books:'books',gallery:'books',bar:'bar',grocery:'market',party:'market',hardware:'market',pet:'market',bike:'gym',tech:'tech',laundry:'pharmacy',florist:'florist',jewelry:'jewelry',optical:'jewelry',bakery:'bakery',records:'records',gym:'gym'};

export async function buildWorld(scene,A,opt){
  const hi=opt.hi,aniso=opt.aniso||4;PIC=A.tex;seed=11;
  const M=A.map,roads=makeRoads(M),bins=new Map(),add=(g,m)=>{if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g.index?g.toNonIndexed():g)};
  const solids=[],posts=[],lights=[],night=[],ticks=[];
  const rep=(n,r,srgb)=>{const t=A.tex[n];if(!t)return null;const c=t.clone();c.wrapS=c.wrapT=T.RepeatWrapping;c.repeat.set(1/r,1/r);c.anisotropy=aniso;if(srgb)c.colorSpace=T.SRGBColorSpace;c.needsUpdate=true;return c};
  const scan=(n,r,o={})=>new T.MeshStandardMaterial({map:rep(n+'_c',r,1),normalMap:rep(n+'_n',r),roughnessMap:rep(n+'_r',r),roughness:1,metalness:0,...o});

  /* ----- ground: one big plane, asphalt / pavement / grass mixed by a painted layout texture ----- */
  const GX0=-330,GX1=360,GZ0=-760,GZ1=130,GW=2048,GH=Math.round(GW*(GZ1-GZ0)/(GX1-GX0));
  const cv=document.createElement('canvas');cv.width=GW;cv.height=GH;const g=cv.getContext('2d'),sx=GW/(GX1-GX0),sz=GH/(GZ1-GZ0),P=(x,z)=>[(x-GX0)*sx,(z-GZ0)*sz];
  g.fillStyle='#000';g.fillRect(0,0,GW,GH);
  g.lineCap='round';g.lineJoin='round';
  for(const s of M.streets){g.strokeStyle='#ff0000';g.lineWidth=s.hw*2*sx;g.beginPath();s.pts.forEach((p,i)=>{const q=P(p[0],p[1]);i?g.lineTo(...q):g.moveTo(...q)});g.stroke()}
  {const rg=M.ring,c=P(rg.c[0],rg.c[1]);g.strokeStyle='#ff0000';g.lineWidth=rg.hw*2*sx;g.beginPath();g.arc(c[0],c[1],rg.r*sx,0,Math.PI*2);g.stroke();
   g.fillStyle='#00ff00';g.beginPath();g.arc(c[0],c[1],(rg.r-rg.hw-3)*sx,0,Math.PI*2);g.fill()}
  // Hart Plaza lawns and the riverfront grass
  g.fillStyle='#00ff00';for(const[x,z,w,d]of[[-120,-120,60,34],[70,-120,60,34],[-260,-120,80,30],[160,-125,80,30]]){const a=P(x,z);g.fillRect(a[0],a[1],w*sx,d*sz)}
  const layout=new T.CanvasTexture(cv);layout.anisotropy=aniso;
  const AS=rep('asphalt_02_c',7,1),ASN=rep('asphalt_02_n',7),PV=rep('concrete_pavers_c',3.2,1),PVN=rep('concrete_pavers_n',3.2),GRS=rep('leafy_grass_c',5,1);
  const groundM=new T.MeshStandardMaterial({map:AS,normalMap:ASN,roughness:.92,metalness:0});
  groundM.onBeforeCompile=sh=>{sh.uniforms.lay={value:layout};sh.uniforms.pav={value:PV};sh.uniforms.grs={value:GRS};sh.uniforms.pavN={value:PVN};sh.uniforms.wet={value:0};groundM.userData.sh=sh;
    sh.uniforms.lb={value:new T.Vector4(GX0,GZ0,GX1-GX0,GZ1-GZ0)};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D lay,pav,grs,pavN;uniform vec4 lb;uniform float wet;float gRoad;float gGrass;')
     .replace('#include <map_fragment>',`vec2 luv=(vW.xz-lb.xy)/lb.zw;vec4 L=texture2D(lay,vec2(luv.x,1.-luv.y));float inb=step(0.,luv.x)*step(luv.x,1.)*step(0.,luv.y)*step(luv.y,1.);
      gRoad=smoothstep(.35,.65,L.r)*inb;gGrass=smoothstep(.35,.65,L.g)*inb;vec2 wu=vW.xz;
      vec4 ca=texture2D(map,wu/7.);vec4 cp=texture2D(pav,wu/3.2)*vec4(.92,.9,.87,1.);vec4 cg=texture2D(grs,wu/5.);
      vec4 sampledDiffuseColor=mix(mix(cp,ca,gRoad),cg,gGrass);float far=smoothstep(350.,900.,length(vW.xz-vec2(0.,-300.)));sampledDiffuseColor.rgb=mix(sampledDiffuseColor.rgb,vec3(.34,.33,.31),far*.6);diffuseColor*=sampledDiffuseColor;`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.95,.9,gRoad),1.,gGrass);roughnessFactor=mix(roughnessFactor,.18,wet*(1.-gGrass)*.85);')
     .replace('#include <normal_fragment_maps>',`vec3 mapN=mix(texture2D(pavN,vW.xz/3.2).xyz,texture2D(normalMap,vW.xz/7.).xyz,gRoad)*2.-1.;mapN.xy*=mix(.6,.0,gGrass);normal=normalize(tbn*mapN);`)};
  groundM.customProgramCacheKey=()=>'dr-ground';
  {const gg=new T.PlaneGeometry(WORLD.x1-WORLD.x0+600,2200,1,1).rotateX(-Math.PI/2).translate(0,0,-470);const m=new T.Mesh(gg,groundM);m.receiveShadow=true;scene.add(m)}

  /* ----- the river ----- */
  const wn=rep('water',26);const waterM=new T.MeshStandardMaterial({color:0x24434c,roughness:.12,metalness:.3,normalMap:wn,normalScale:new T.Vector2(.7,.7)});
  {const s=new T.Shape([new T.Vector2(-1600,river(-1600)+.6),new T.Vector2(1600,river(1600)+.6),new T.Vector2(1600,1400),new T.Vector2(-1600,1400)]);const w=new T.Mesh(new T.ShapeGeometry(s).rotateX(Math.PI/2).translate(0,.06,0),waterM);scene.add(w);ticks.push(t=>{if(wn){wn.offset.x=t*.004;wn.offset.y=t*.0025}})}
  // river wall and railing
  {const rail=new T.MeshStandardMaterial({color:0x2c2f33,roughness:.5,metalness:.7}),wall=new T.MeshStandardMaterial({color:0x8e8a82,roughness:.9});
   for(let x=-1000;x<1000;x+=8){const z=river(x),z2=river(x+8),l=Math.hypot(8,z2-z),a=-Math.atan2(z2-z,8);const b=new T.BoxGeometry(l,.5,.6).rotateY(a).translate(x+4,.25,(z+z2)/2);add(b,wall);add(new T.BoxGeometry(l,.06,.06).rotateY(a).translate(x+4,1.05,(z+z2)/2-.1),rail);add(new T.CylinderGeometry(.04,.04,1,5).translate(x,.5,z-.1),rail)}}
  // Windsor across the water
  {const wm=new T.MeshStandardMaterial({color:0x6f7478,roughness:.9,emissive:0xffd9a0,emissiveIntensity:0}),gs=[];
   for(let x=-1400;x<1400;x+=R(14,40)){const h=x>-200&&x<500?R(12,70):R(6,24),w=R(14,36),d=R(14,30),z=river(x)+R(560,640);gs.push(new T.BoxGeometry(w,h,d).translate(x,h/2,z))}
   const sh=new T.Shape([new T.Vector2(-1800,river(-1800)+520),new T.Vector2(1800,river(1800)+520),new T.Vector2(1800,1700),new T.Vector2(-1800,1700)]);gs.push(new T.ShapeGeometry(sh).rotateX(Math.PI/2).translate(0,.3,0));
   const m=new T.Mesh(mergeGeometries(gs.map(g=>g.index?g.toNonIndexed():g).map(g=>{const y=g.clone();for(const k of Object.keys(y.attributes))if(!['position','normal'].includes(k))y.deleteAttribute(k);return y})),wm);scene.add(m);night.push(v=>wm.emissiveIntensity=v?.05:0)}

  /* ----- buildings: every footprint within a kilometre, true height ----- */
  const FM=STYLES.map(facade),roof=scan('concrete_floor_worn_001',5,{color:new T.Color(.62,.6,.57)});
  FM.forEach(m=>night.push(v=>m.emissiveIntensity=v?1.15*(m===FM[5]?.5:1):0));
  const cap={p:[],n:[],u:[]},bd=STYLES.map(()=>({p:[],n:[],u:[]})),TW=26,TH=29.6,skip=new Set(M.remove),fronts=[];
  A.city.b.forEach((b,bi)=>{if(skip.has(bi))return;const[s,h0,h1,r,rf]=b;const q=bd[s],v=[];for(let i=0;i<r.length;i+=2)v.push(new T.Vector2(r[i],r[i+1]));if(T.ShapeUtils.isClockWise(v))v.reverse();
    if(h0<2)solids.push(v.map(p=>[p.x,p.y]));
    let per=0;const total=v.reduce((a,p,i)=>a+p.distanceTo(v[(i+1)%v.length]),0),k=Math.max(1,Math.round(total/(TW/4)))*(TW/4)/total;
    const py=rf&&rf[0]===1,sk=rf&&rf[0]===2;let ht=()=>h1;if(py)ht=()=>h1-rf[1];if(sk){const d=rf[2]*Math.PI/180,c=Math.cos(d),e=Math.sin(d),t=v.map(p=>p.x*c+p.y*e),lo=Math.min(...t),hiT=Math.max(...t);ht=p=>h1-rf[1]*(p.x*c+p.y*e-lo)/(hiT-lo||1)}
    for(let i=0;i<v.length;i++){const a=v[i],b2=v[(i+1)%v.length],l=a.distanceTo(b2),nx=(b2.y-a.y)/l,nz=-(b2.x-a.x)/l,u0=per*k/TW,u1=(per+l)*k/TW;per+=l;const y0=h0/TH,ha=ht(a),hb=ht(b2);
      // storefronts on street-facing walls at ground level
      let sf=false;if(h0<1&&h1>7&&l>7){const mx=(a.x+b2.x)/2,mz=(a.y+b2.y)/2,[d]=roads.road(mx+nx*3,mz+nz*3);if(d<16&&Math.abs(mz+300)<460&&mx>-320&&mx<340){fronts.push({a,b:b2,nx,nz,l});sf=true}}
      const base=sf?4.8:h0;
      for(const[p,y,u,w]of[[a,base,u0,base/TH],[b2,hb,u1,hb/TH],[b2,base,u1,base/TH],[a,base,u0,base/TH],[a,ha,u0,ha/TH],[b2,hb,u1,hb/TH]]){q.p.push(p.x,y,p.y);q.n.push(nx,0,nz);q.u.push(u,w)}}
    if(py){let cx_=0,cy_=0;v.forEach(p=>{cx_+=p.x/v.length;cy_+=p.y/v.length});const y=ht();for(let i=0;i<v.length;i++){const a=v[i],b2=v[(i+1)%v.length],e=new T.Vector3(b2.x-a.x,0,b2.y-a.y).cross(new T.Vector3(cx_-a.x,rf[1],cy_-a.y)).normalize();if(e.y<0)e.negate();for(const[x,Y,z]of[[a.x,y,a.y],[cx_,h1,cy_],[b2.x,y,b2.y]]){cap.p.push(x,Y,z);cap.n.push(e.x,e.y,e.z);cap.u.push(x,z)}}return}
    const gsh=new T.ShapeGeometry(new T.Shape(v)).rotateX(Math.PI/2).translate(0,h1,0);const ix=gsh.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+2];ix[i+2]=t}if(sk){const Pp=gsh.attributes.position;for(let i=0;i<Pp.count;i++)Pp.setY(i,ht({x:Pp.getX(i),y:Pp.getZ(i)}))}gsh.computeVertexNormals();add(gsh,roof);
    if(h0>2){const u=new T.ShapeGeometry(new T.Shape(v)).rotateX(Math.PI/2).translate(0,h0,0);add(u,roof)}});
  bd.forEach((q,i)=>{if(!q.p.length)return;const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(q.p,3));gg.setAttribute('normal',new T.Float32BufferAttribute(q.n,3));gg.setAttribute('uv',new T.Float32BufferAttribute(q.u,2));add(gg,FM[i])});
  if(cap.p.length){const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(cap.p,3));gg.setAttribute('normal',new T.Float32BufferAttribute(cap.n,3));gg.setAttribute('uv',new T.Float32BufferAttribute(cap.u,2));roof.side=T.DoubleSide;add(gg,roof)}

  /* ----- storefronts: shop window, lit interior, name sign and round logo ----- */
  {const S=A.stores,it=A.tex.interiors,sg=A.tex.signs,lg=A.tex.logos;[it,sg,lg].forEach(t=>{if(t){t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;t.needsUpdate=true}});
   const intM=new T.MeshStandardMaterial({map:it,emissiveMap:it,emissive:0xffe2b8,emissiveIntensity:.18,roughness:.25,metalness:0});
   const signM=new T.MeshStandardMaterial({map:sg,emissiveMap:sg,emissive:0xffffff,emissiveIntensity:.08,roughness:.45});
   const logoM=new T.MeshStandardMaterial({map:lg,emissiveMap:lg,emissive:0xffffff,emissiveIntensity:.05,alphaTest:.5,transparent:false,roughness:.4,side:T.DoubleSide});
   const frameMs=[0x141414,0x1f3327,0x3a1512,0x5a3e1c].map(c=>new T.MeshStandardMaterial({color:c,roughness:.45,metalness:.6}));
   const glassM=new T.MeshStandardMaterial({color:0x0a0d10,roughness:.04,metalness:.9,transparent:true,opacity:.28,envMapIntensity:1.4,depthWrite:false});
   night.push(v=>{intM.emissiveIntensity=v?1.25:.18;signM.emissiveIntensity=v?1.6:.08;logoM.emissiveIntensity=v?.9:.05});
   const quad=(b,a,y0,y1,off,uv,m)=>{const ax=a.x,az=a.y,bx=b.x,bz=b.y; // walls run right-to-left seen from the street, so swap to keep text readable and faces outward
    const gq=new T.BufferGeometry(),nx=off[0],nz=off[1],o=off[2];
     gq.setAttribute('position',new T.Float32BufferAttribute([ax+nx*o,y0,az+nz*o,bx+nx*o,y0,bz+nz*o,bx+nx*o,y1,bz+nz*o,ax+nx*o,y0,az+nz*o,bx+nx*o,y1,bz+nz*o,ax+nx*o,y1,az+nz*o],3));
     gq.setAttribute('normal',new T.Float32BufferAttribute(Array(6).fill([nx,0,nz]).flat(),3));const[u0,v0,u1,v1]=uv;gq.setAttribute('uv',new T.Float32BufferAttribute([u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1],2));add(gq,m)};
   const lerp2=(a,b,t)=>new T.Vector2(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
   for(const f of fronts){const n=Math.max(1,Math.round(f.l/9));for(let i=0;i<n;i++){const a=lerp2(f.a,f.b,i/n),b=lerp2(f.a,f.b,(i+1)/n),st=S[R(S.length)|0],ci=CELLS.indexOf(TYPE2CELL[st.t]||'market'),col=ci%4,row=ci/4|0,fm=frameMs[R(4)|0];
     const w=a.distanceTo(b),ia=lerp2(a,b,.35/w),ib=lerp2(a,b,1-.35/w);
     // interior picture set back into the wall, glass in front, frame and fascia
     quad(ia,ib,.5,3.3,[f.nx,f.nz,-.6],[col/4+.004,1-(row+1)/4+.004,(col+1)/4-.004,1-row/4-.004],intM);
     quad(ia,ib,.5,3.3,[f.nx,f.nz,.02],[0,0,1,1],glassM);
     quad(a,b,0,.5,[f.nx,f.nz,.03],[0,0,1,1],fm);quad(a,b,3.3,4.8,[f.nx,f.nz,.03],[0,0,1,1],fm);quad(a,ia,.5,3.3,[f.nx,f.nz,.05],[0,0,1,1],fm);quad(ib,b,.5,3.3,[f.nx,f.nz,.05],[0,0,1,1],fm);
     // reveals so the window has depth
     for(const p of[ia,ib]){const gq=new T.BoxGeometry(.05,2.8,.62);gq.rotateY(Math.atan2(f.nx,f.nz)).translate(p.x-f.nx*.29,1.9,p.y-f.nz*.29);add(gq,fm)}
     for(const y of[.5,3.3]){const gq=new T.BoxGeometry(Math.max(.1,w-.7),.05,.62);gq.rotateY(-Math.atan2(b.y-a.y,b.x-a.x)).translate((a.x+b.x)/2-f.nx*.29,y,(a.y+b.y)/2-f.nz*.29);add(gq,fm)}
     // name sign across the fascia (2 columns x 40 rows atlas)
     const sm=Math.min(w-.8,7.5),sa=lerp2(a,b,(w-sm)/2/w),sb=lerp2(a,b,1-(w-sm)/2/w),u=st.s;quad(sa,sb,3.55,4.45,[f.nx,f.nz,.09],[u[0],1-u[3],u[2],1-u[1]],signM);
     // round logo on the glass
     const L=st.l;if(L&&w>4){const c=lerp2(ia,ib,.2),r=.55,lx=c.x,lz=c.y,ux=(a.x-b.x)/w,uz=(a.y-b.y)/w;const gq=new T.BufferGeometry(),o=.05;
       const pts=[[-r,1.35],[r,1.35],[r,1.35+2*r],[-r,1.35],[r,1.35+2*r],[-r,1.35+2*r]];gq.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(([s,y])=>[lx+ux*s+f.nx*o,y,lz+uz*s+f.nz*o]),3));gq.setAttribute('normal',new T.Float32BufferAttribute(Array(6).fill([f.nx,0,f.nz]).flat(),3));
       const uv=[[L[0],1-L[3]],[L[2],1-L[3]],[L[2],1-L[1]],[L[0],1-L[3]],[L[2],1-L[1]],[L[0],1-L[1]]];gq.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));add(gq,logoM)}}}}

  /* ----- curbs, lane paint, crosswalks ----- */
  const curbM=new T.MeshStandardMaterial({color:0xb4b0a8,roughness:.85}),paintW=new T.MeshStandardMaterial({color:0xe8e6e0,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2}),paintY=new T.MeshStandardMaterial({color:0xe0b43a,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2});
  const strip=(ax,az,bx,bz,w,y,m,h=0)=>{const l=Math.hypot(bx-ax,bz-az);if(l<.05)return;const gq=h?new T.BoxGeometry(l,h,w):new T.PlaneGeometry(l,w).rotateX(-Math.PI/2);gq.rotateY(-Math.atan2(bz-az,bx-ax)).translate((ax+bx)/2,y+h/2,(az+bz)/2);add(gq,m)};
  const inRing=(x,z,pad=0)=>Math.hypot(x-M.ring.c[0],z-M.ring.c[1])<M.ring.r+M.ring.hw+pad;
  const inOther=(x,z,s,pad=0)=>{if(inRing(x,z,pad))return true;const[d]=roads.road(x,z,s);return d<pad};
  for(const s of M.streets)for(let i=0;i+1<s.pts.length;i++){const[ax,az]=s.pts[i],[bx,bz]=s.pts[i+1],L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,nx=-uz,nz=ux;
    const step=2;for(let t=0;t<L;t+=step){const t2=Math.min(L,t+step),x=ax+ux*t,z=az+uz*t,x2=ax+ux*t2,z2=az+uz*t2,mx=(x+x2)/2,mz=(z+z2)/2;
      for(const sd of[-1,1]){const ox=nx*sd*(s.hw+.12),oz=nz*sd*(s.hw+.12);if(!inOther(mx+ox,mz+oz,s,.3))strip(x+ox,z+oz,x2+ox,z2+oz,.24,0,curbM,.15)}
      if(inOther(mx,mz,s,1.5))continue;
      const dash=(t%9)<4.5;
      if(s.lanes>=2){strip(x+nx*.18,z+nz*.18,x2+nx*.18,z2+nz*.18,.12,.012,paintY);strip(x-nx*.18,z-nz*.18,x2-nx*.18,z2-nz*.18,.12,.012,paintY)}else if(dash)strip(x,z,x2,z2,.12,.012,paintY);
      if(s.lanes>=2&&dash)for(let k=1;k<s.lanes;k++)for(const sd of[-1,1]){const o=sd*k*s.hw/s.lanes;strip(x+nx*o,z+nz*o,x2+nx*o,z2+nz*o,.12,.012,paintW)}}}
  // crosswalks where streets meet
  {const cross=[];for(const a of M.streets)for(const b of M.streets){if(a===b)continue;for(let i=0;i+1<a.pts.length;i++)for(let j=0;j+1<b.pts.length;j++){const[x1,z1]=a.pts[i],[x2,z2]=a.pts[i+1],[x3,z3]=b.pts[j],[x4,z4]=b.pts[j+1],d=(x1-x2)*(z3-z4)-(z1-z2)*(x3-x4);if(Math.abs(d)<1e-6)continue;const t=((x1-x3)*(z3-z4)-(z1-z3)*(x3-x4))/d,u=-((x1-x2)*(z1-z3)-(z1-z2)*(x1-x3))/d;if(t<-.01||t>1.01||u<-.01||u>1.01)continue;
    const x=x1+t*(x2-x1),z=z1+t*(z2-z1),L=Math.hypot(x2-x1,z2-z1),ux=(x2-x1)/L,uz=(z2-z1)/L,nx=-uz,nz=ux;cross.push([x,z]);
    for(const sd of[-1,1]){const o=b.hw+2.2,cx=x+ux*o*sd,cz=z+uz*o*sd;if(t*L+o*sd<0||t*L+o*sd>L)continue;for(let k=-a.hw+.6;k<a.hw-.4;k+=1.1)strip(cx+nx*k-ux*1.6,cz+nz*k-uz*1.6,cx+nx*k+ux*1.6,cz+nz*k+uz*1.6,.55,.013,paintW);}}}
   // traffic lights on two corners of every crossing
   const poleM=new T.MeshStandardMaterial({color:0x2d3033,roughness:.5,metalness:.6}),boxM=new T.MeshStandardMaterial({color:0x1d1f1e,roughness:.6}),lamp=[0xff3b2f,0xffb020,0x2fe27a].map(c=>new T.MeshStandardMaterial({color:0x111111,emissive:c,emissiveIntensity:0}));
   const seen=new Set();for(const[x,z]of cross){const key=Math.round(x)+','+Math.round(z);if(seen.has(key))continue;seen.add(key);const[,w]=roads.road(x,z);let ha=0,hb=0;for(const s of M.streets){const dd=segDist(x,z,s.pts[0][0],s.pts[0][1],s.pts[s.pts.length-1][0],s.pts[s.pts.length-1][1]);if(dd<2){const vert=Math.abs(s.pts[0][0]-s.pts[s.pts.length-1][0])<Math.abs(s.pts[0][1]-s.pts[s.pts.length-1][1]);if(vert)ha=Math.max(ha,s.hw);else hb=Math.max(hb,s.hw)}}
     for(const[sx2,sz2]of[[1,1],[-1,-1]]){const px=x+sx2*(ha+1.2),pz=z+sz2*(hb+1.2);if(!isFinite(px))continue;const[dd]=roads.road(px,pz);if(dd<.3)continue;posts.push([px,pz,.22]);add(new T.CylinderGeometry(.11,.13,5.2,8).translate(px,2.6,pz),poleM);
       const arm=new T.BoxGeometry(.12,.12,hb*0+4).translate(px,5.1,pz-sz2*2);add(arm,poleM);const hx=px,hz=pz-sz2*3.6;add(new T.BoxGeometry(.4,1.1,.35).translate(hx,4.55,hz),boxM);
       lamp.forEach((m,k)=>add(new T.CircleGeometry(.12,10).translate(0,0,0).rotateY(sz2>0?0:Math.PI).translate(hx,4.9-k*.34,hz+.18*(sz2>0?1:-1)),m))}}
   let lt=0;ticks.push(t=>{const c=Math.floor(t/2.5)%6;lamp[0].emissiveIntensity=c>=3?3:0;lamp[1].emissiveIntensity=c===2?3:0;lamp[2].emissiveIntensity=c<2?3:0})}

  /* ----- Campus Martius: the park in the middle of the roundabout ----- */
  {const rg=M.ring,[cx,cz]=rg.c,gran=new T.MeshStandardMaterial({color:0x9a9790,roughness:.6}),wat=new T.MeshStandardMaterial({color:0x2c5866,roughness:.05,metalness:.4,emissive:0x08303a,emissiveIntensity:.2});
   const ri=rg.r-rg.hw;for(let k=0;k<64;k++){const a=k/64*Math.PI*2,a2=(k+1)/64*Math.PI*2;strip(cx+Math.cos(a)*(ri-.12),cz+Math.sin(a)*(ri-.12),cx+Math.cos(a2)*(ri-.12),cz+Math.sin(a2)*(ri-.12),.24,0,curbM,.15);strip(cx+Math.cos(a)*(rg.r+rg.hw+.12),cz+Math.sin(a)*(rg.r+rg.hw+.12),cx+Math.cos(a2)*(rg.r+rg.hw+.12),cz+Math.sin(a2)*(rg.r+rg.hw+.12),.24,0,curbM,.15)}
   const bas=new T.CylinderGeometry(7,7.4,.7,48,1,true).translate(cx,.35,cz);add(bas,gran);add(new T.TorusGeometry(7.2,.35,8,48).rotateX(Math.PI/2).translate(cx,.7,cz),gran);add(new T.CircleGeometry(7,48).rotateX(-Math.PI/2).translate(cx,.5,cz),wat);
   add(new T.CylinderGeometry(.6,1.1,3.2,16).translate(cx,1.6,cz),gran);add(new T.CylinderGeometry(2.4,2.4,.35,32).translate(cx,2.2,cz),gran);add(new T.CylinderGeometry(.35,.5,2,12).translate(cx,3.9,cz),gran);
   posts.push([cx,cz,7.6]);
   // water jets
   const jet=new T.MeshStandardMaterial({color:0xdcefff,transparent:true,opacity:.55,roughness:.1,emissive:0x5c7f99,emissiveIntensity:.15,depthWrite:false});const jets=new T.Group();for(let k=0;k<12;k++){const a=k/12*Math.PI*2,m=new T.Mesh(new T.CylinderGeometry(.05,.14,2.2,6).translate(0,1.1,0),jet);m.position.set(cx+Math.cos(a)*4.6,.5,cz+Math.sin(a)*4.6);m.rotation.set(Math.sin(a)*.35,0,-Math.cos(a)*.35);jets.add(m)}scene.add(jets);ticks.push(t=>jets.children.forEach((m,k)=>m.scale.y=.85+.25*Math.sin(t*3+k)))}

  /* ----- start / finish gantry and course markers are made by the game (they depend on the course) ----- */

  /* ----- street lamps (instanced) ----- */
  const lampSpots=[];for(const s of M.streets)for(let i=0;i+1<s.pts.length;i++){const[ax,az]=s.pts[i],[bx,bz]=s.pts[i+1],L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L;for(let t=14;t<L-8;t+=32)for(const sd of[-1,1]){const x=ax+ux*t-uz*sd*(s.hw+1.3),z=az+uz*t+ux*sd*(s.hw+1.3);if(inOther(x,z,null,1.2))continue;let blocked=false;for(const P2 of solids){if(inPoly(x,z,P2)){blocked=true;break}}if(!blocked)lampSpots.push([x,z,Math.atan2(ux*sd,uz*sd)])}}
  if(A.glb.street_lamp_01){const src=A.glb.street_lamp_01;src.updateMatrixWorld(true);const parts=[];src.traverse(o=>{if(o.isMesh)parts.push(o)});
    const bb=new T.Box3().setFromObject(src),sc=7/(bb.max.y-bb.min.y);
    for(const o of parts){const im=new T.InstancedMesh(o.geometry,o.material,lampSpots.length),mm=new T.Matrix4(),q=new T.Quaternion();lampSpots.forEach(([x,z,a],i)=>{q.setFromEuler(new T.Euler(0,a,0));mm.compose(new T.Vector3(x,0,z),q,new T.Vector3(sc,sc,sc)).multiply(o.matrixWorld);im.setMatrixAt(i,mm)});im.castShadow=true;scene.add(im);
      const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(mt=>{if(mt.emissive&&(mt.emissiveMap||mt.name?.toLowerCase().includes('light')||mt.name?.toLowerCase().includes('glass')))night.push(v=>{mt.emissive.set(0xffd9a0);mt.emissiveIntensity=v?4:0})})}}
  lampSpots.forEach(([x,z])=>posts.push([x,z,.2]));
  // pools of light under each lamp at night (cheap: one additive decal each)
  {const c=document.createElement('canvas');c.width=c.height=128;const g2=c.getContext('2d'),gr=g2.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,214,150,.55)');gr.addColorStop(.5,'rgba(255,200,130,.18)');gr.addColorStop(1,'rgba(255,200,130,0)');g2.fillStyle=gr;g2.fillRect(0,0,128,128);
   const pm=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-4});const geo=new T.PlaneGeometry(13,13).rotateX(-Math.PI/2);
   const im=new T.InstancedMesh(geo,pm,lampSpots.length),mm=new T.Matrix4();lampSpots.forEach(([x,z,a],i)=>{mm.makeTranslation(x+Math.sin(a)*2.2,.03,z+Math.cos(a)*2.2);im.setMatrixAt(i,mm)});scene.add(im);night.push(v=>pm.opacity=v?1:0)}

  /* ----- street trees along Woodward and Jefferson ----- */
  if(A.glb.tree){const src=A.glb.tree;src.updateMatrixWorld(true);const parts=[];src.traverse(o=>{if(o.isMesh)parts.push(o)});const bb=new T.Box3().setFromObject(src),sc=8/(bb.max.y-bb.min.y);const spots=[];
    for(const s of M.streets){if(!/Woodward|Jefferson|Washington/.test(s.name))continue;const[ax,az]=s.pts[0],[bx,bz]=s.pts[s.pts.length-1],L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L;for(let t=30;t<L-10;t+=32)for(const sd of[-1,1]){const x=ax+ux*t-uz*sd*(s.hw+3.2),z=az+uz*t+ux*sd*(s.hw+3.2);if(inOther(x,z,null,2.5))continue;let blocked=false;for(const P2 of solids)if(inPoly(x,z,P2)||polyDist(x,z,P2)<2.5){blocked=true;break}if(!blocked)spots.push([x,z,R(6.28),R(.8,1.15)])}}
    for(const o of parts){const im=new T.InstancedMesh(o.geometry,o.material,spots.length),mm=new T.Matrix4(),q=new T.Quaternion();spots.forEach(([x,z,a,s2],i)=>{q.setFromEuler(new T.Euler(0,a,0));mm.compose(new T.Vector3(x,0,z),q,new T.Vector3(sc*s2,sc*s2,sc*s2)).multiply(o.matrixWorld);im.setMatrixAt(i,mm)});im.castShadow=true;scene.add(im)}spots.forEach(([x,z])=>posts.push([x,z,.35]))}

  /* merge everything per material */
  for(const[m,list]of bins){const gg=mergeGeometries(list.map(x=>{const y=x.clone();for(const k of Object.keys(y.attributes))if(!['position','normal','uv'].includes(k))y.deleteAttribute(k);if(!y.attributes.uv)y.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(y.attributes.position.count*2),2));return y}),false);if(!gg)continue;const mesh=new T.Mesh(gg,m);mesh.castShadow=m!==paintW&&m!==paintY&&m!==groundM&&!m.transparent;mesh.receiveShadow=true;scene.add(mesh)}

  // a spatial grid over the wall edges so collision checks stay cheap
  const grid=new Map(),CELL=24,key=(i,j)=>i*4096+j;
  solids.forEach(P2=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of P2){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}P2.bb=[x0,z0,x1,z1];for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++){const k=key(i,j);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(P2)}});
  const pgrid=new Map();posts.forEach(p=>{const k=key(Math.floor(p[0]/CELL),Math.floor(p[1]/CELL));if(!pgrid.has(k))pgrid.set(k,[]);pgrid.get(k).push(p)});
  const near=(x,z)=>{const out=new Set(),ps=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=key(Math.floor(x/CELL)+i,Math.floor(z/CELL)+j);grid.get(k)?.forEach(p=>out.add(p));pgrid.get(k)?.forEach(p=>ps.push(p))}return[out,ps]};
  const surface=(x,z)=>{if(Math.hypot(x-M.ring.c[0],z-M.ring.c[1])<M.ring.r-M.ring.hw-3)return'grass';const[d]=roads.road(x,z);if(d<0)return'road';for(const[gx,gz,w,dd]of[[-120,-120,60,34],[70,-120,60,34],[-260,-120,80,30],[160,-125,80,30]])if(x>gx&&x<gx+w&&z>gz&&z<gz+dd)return'grass';return'pave'};
  const setNight=v=>night.forEach(f=>f(v)),setWet=v=>{if(groundM.userData.sh)groundM.userData.sh.uniforms.wet.value=v};
  return{roads,solids,posts,near,surface,setNight,setWet,tick:t=>ticks.forEach(f=>f(t)),lampSpots};
}
export const inPoly=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
export const polyDist=(x,z,P)=>{let b=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){b=Math.min(b,segDist(x,z,P[j][0],P[j][1],P[i][0],P[i][1]))}return b};
