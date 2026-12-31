// The place: Hart Plaza and downtown Detroit, built from OpenStreetMap footprints and scanned materials.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const solids=[];                               // boxes you can hit, hide behind or stand on
export const B={x0:-54,x1:54,z0:-42,z1:48};           // playable area in metres
export const U={wet:{value:0}};   // 0 dry, 1 rain-soaked
export const SUN=new T.Vector3(Math.cos(145*Math.PI/180)*.669,.743,Math.sin(145*Math.PI/180)*.669).normalize();
export const BOWL={x:-27,z:-17,a:16,b:13,step:.1,rise:.4,n:5}, FOUNT={x:-3,z:12,r:8}, PYR={x:32,z:27};
export const river=x=>94+.22*x;
export const ground=(x,z)=>{const u=(x-BOWL.x)/BOWL.a,v=(z-BOWL.z)/BOWL.b,e=Math.sqrt(u*u+v*v);return e>=1?0:-BOWL.rise*Math.min(BOWL.n,Math.ceil((1-e)/BOWL.step))};
let seed=7;const R=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=(seed-1)/2147483646;return b===undefined?r*a:a+r*(b-a)};
const pick=a=>a[R(a.length)|0];
const wall=(x,y,z,w,h,d)=>solids.push({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2});

const canvasTex=(n,draw,srgb)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
/* one facade = 8 bays by 8 floors; glass is smooth and metallic so it mirrors the real sky */
const facade=(o)=>{const N=1024,c=N/8,cells=[];for(let i=0;i<64;i++)cells.push([R(),R(),R()]);
 const grain=(g,a)=>{for(let i=0;i<9000;i++){g.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},${R(a)})`;g.fillRect(R(N),R(N),R(1,4),R(1,4))}for(let i=0;i<60;i++){g.fillStyle=`rgba(0,0,0,${R(a)})`;g.fillRect(R(N),0,R(1,7),N)}};
 const win=(f)=>{for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=i*c,y=j*c,k=cells[j*8+i];f(x+c*(1-o.w)/2,y+c*(1-o.h)/2,c*o.w,c*o.h,k)}};
 const map=canvasTex(N,g=>{g.fillStyle=o.wall;g.fillRect(0,0,N,N);grain(g,.05);
  if(o.brick){g.strokeStyle='rgba(0,0,0,.13)';g.lineWidth=1;for(let y=0;y<N;y+=5){g.beginPath();g.moveTo(0,y);g.lineTo(N,y);g.stroke()}}
  if(o.spandrel)for(let j=0;j<8;j++){g.fillStyle=o.spandrel;g.fillRect(0,j*c+c*(1+o.h)/2,N,c*(1-o.h))}
  win((x,y,w,h,k)=>{g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x-3,y-3,w+6,h+6);g.fillStyle=o.glass;g.fillRect(x,y,w,h);if(k[0]<(o.blind??.45)){g.fillStyle=`rgba(${210-60*k[2]|0},${204-60*k[2]|0},${190-60*k[2]|0},${.3+.35*k[2]})`;g.fillRect(x,y,w,h*(.2+.7*k[1]))}
   g.fillStyle=o.frame||'rgba(20,20,22,.8)';for(let m=1;m<(o.m||2);m++)g.fillRect(x+w*m/(o.m||2)-1.5,y,3,h);if(o.sill){g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x-4,y+h+2,w+8,4);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y,w,5)}});
  if(o.ribs){for(let i=0;i<8*o.ribs;i++){const x=(i+.5)*c/o.ribs;g.fillStyle=o.wall;g.fillRect(x-c*.09/o.ribs*3,0,c*.18/o.ribs*3,N);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x+c*.09/o.ribs*3,0,4,N);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x-c*.09/o.ribs*3,0,3,N)}}},true);
 const orm=canvasTex(N,g=>{g.fillStyle=`rgb(255,${o.rough??215},0)`;g.fillRect(0,0,N,N);win((x,y,w,h,k)=>{g.fillStyle=o.open?'rgb(255,240,0)':`rgb(255,${18+k[1]*34|0},${k[0]<(o.blind??.45)?110:215})`;g.fillRect(x,y,w,h)});if(o.ribs)for(let i=0;i<8*o.ribs;i++){const x=(i+.5)*c/o.ribs;g.fillStyle='rgb(255,205,0)';g.fillRect(x-c*.09/o.ribs*3,0,c*.18/o.ribs*3,N)}});
 const nor=canvasTex(512,(g,n)=>{const k=n/N;g.fillStyle='rgb(128,128,255)';g.fillRect(0,0,n,n);win((x,y,a,b)=>{x*=k;y*=k;a*=k;b*=k;const e=3;g.fillStyle='rgb(40,128,190)';g.fillRect(x+a-e,y,e,b);g.fillStyle='rgb(216,128,190)';g.fillRect(x,y,e,b);g.fillStyle='rgb(128,40,190)';g.fillRect(x,y,a,e);g.fillStyle='rgb(128,216,190)';g.fillRect(x,y+b-e,a,e)})});
 const lit=canvasTex(512,(g,n)=>{const k=n/N;g.fillStyle='#000';g.fillRect(0,0,n,n);if(o.open){win((x,y,a,b)=>{g.fillStyle='#6b6250';g.fillRect(x*k,y*k,a*k,b*k*.35)})}else win((x,y,a,b,q)=>{if(R()>(o.lit??.34))return;const v=R(.35,1);g.fillStyle=pick([`rgba(255,206,138,${v})`,`rgba(255,226,180,${v})`,`rgba(214,230,255,${v*.8})`]);g.fillRect(x*k,y*k,a*k,b*k);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x*k,(y+b*R(.55,.8))*k,a*k,b*k*.4);for(let m=1;m<(o.m||2);m++)g.fillRect((x+a*m/(o.m||2)-2)*k,y*k,3,b*k)})},true);
 return new T.MeshStandardMaterial({map,roughnessMap:orm,metalnessMap:orm,normalMap:nor,emissiveMap:lit,emissive:0xffffff,emissiveIntensity:0,roughness:1,metalness:1,envMapIntensity:1})};
const STYLES=[
 {wall:'#3a4147',glass:'#4a5a66',w:.93,h:.74,m:3,spandrel:'#2a3238',blind:.16,rough:70},      // RenCen curtain wall
 {wall:'#b3afa5',glass:'#39424a',w:.62,h:.8,ribs:2,blind:.35},                               // white ribbed marble and precast
 {wall:'#8a5a45',glass:'#4a545c',w:.46,h:.56,brick:1,sill:1},                                // brick
 {wall:'#b7aa94',glass:'#465058',w:.48,h:.6,sill:1},                                         // limestone
 {wall:'#6f7a82',glass:'#5a6d7b',w:.9,h:.68,m:2,spandrel:'#59656e',blind:.25},                // modern glass
 {wall:'#8d877e',glass:'#15161a',w:1,h:.5,open:1,blind:0,m:1},                                // parking decks
 {wall:'#a8948a',glass:'#3d4852',w:.55,h:.66,sill:1,ribs:1,blind:.3},                        // Ally Detroit Center granite
 {wall:'#b06a42',glass:'#4a4640',w:.4,h:.62,brick:1,sill:1,ribs:1},                          // Guardian orange brick
 {wall:'#2b2a2a',glass:'#2f3a42',w:.94,h:.86,m:3,blind:.12,rough:90,lit:.8}];                   // street-level shopfronts

export async function build(scene,A,hi,renderer){
 const aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const scan=(n,rep,o={})=>{const f=(k,s)=>{const t=A.tex[`${n}_${k}`].clone();t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/rep,1/rep);t.anisotropy=aniso;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};const r=f('r');return new T.MeshStandardMaterial({map:f('c',1),normalMap:f('n'),roughnessMap:r,aoMap:null,roughness:1,metalness:0,...o})};
 const GR=scan('granite_tile_03',2.4),GD=scan('granite_tile_04',3,{color:0xb9b4ae}),CO=scan('concrete_wall_008',3,{color:0xe2ddd6}),CF=scan('concrete_floor_worn_001',4,{color:new T.Color(1.9,1.8,1.68)}),AS=scan('asphalt_02',5,{color:0xb8b8ba});
 for(const m of[GR,CF,AS,GD,CO])m.onBeforeCompile=s=>{s.uniforms.wet=U.wet;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP;uniform float wet;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}').replace('#include <map_fragment>','#include <map_fragment>\n{vec2 q=wP.xz+wP.y*.7;float a=vn(q*.11)*.5+vn(q*.43)*.3+vn(q*1.9)*.2,st=smoothstep(.62,.8,vn(q*.23+9.)*.6+vn(q*1.3)*.4);diffuseColor.rgb*=mix(.74,1.2,a)*(1.-.28*st);float pd=smoothstep(.54,.62,vn(q*.16+3.)*.62+vn(q*.7)*.38);diffuseColor.rgb*=mix(1.,mix(.62,.34,pd),wet);}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=mix(.72,1.08,vn(wP.xz*.31));{float pd=smoothstep(.54,.62,vn((wP.xz+wP.y*.7)*.16+3.)*.62+vn((wP.xz+wP.y*.7)*.7)*.38);roughnessFactor=mix(roughnessFactor,mix(.34,.045,pd),wet);}').replace('#include <normal_fragment_maps>','vec3 flatN=normal;\n#include <normal_fragment_maps>\n{float pd=smoothstep(.54,.62,vn((wP.xz+wP.y*.7)*.16+3.)*.62+vn((wP.xz+wP.y*.7)*.7)*.38);normal=normalize(mix(normal,flatN,wet*pd*.94));}')};
 const groups=new Map(),add=(geo,mat)=>{if(geo.index)geo=geo.toNonIndexed();for(const k of Object.keys(geo.attributes))if(!['position','normal','uv'].includes(k))geo.deleteAttribute(k);(groups.get(mat)||groups.set(mat,[]).get(mat)).push(geo)};
 /* boxes and cylinders get metre-scaled UVs so stone joints stay the right size */
 const worldUV=g=>{const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));if(b>=a&&b>=c)u.setXY(i,p.getX(i),p.getZ(i));else if(a>c)u.setXY(i,p.getZ(i),p.getY(i));else u.setXY(i,p.getX(i),p.getY(i))}return g};
 const box=(x,y,z,w,h,d,m)=>add(worldUV(new T.BoxGeometry(w,h,d).translate(x,y+h/2,z)),m);
 const block=(x,y,z,w,h,d,m)=>{wall(x,y,z,w,h,d);box(x,y,z,w,h,d,m)};
 const cyl=(x,y,z,r1,r2,h,m,s=48,open)=>{const g=new T.CylinderGeometry(r2,r1,h,s,1,!!open).translate(x,y+h/2,z);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*6.28*r1,u.getY(i)*h);add(g,m)};
 const floor=(shape,m,y,seg=48)=>{const g=new T.ShapeGeometry(shape,seg).rotateX(Math.PI/2).translate(0,y,0);const i=g.index.array;for(let k=0;k<i.length;k+=3){const q=i[k];i[k]=i[k+2];i[k+2]=q}g.computeVertexNormals();add(worldUV(g),m)};
 const poly=a=>new T.Shape(a.map(p=>new T.Vector2(...p)));

 /* ground */
 const plaza=poly([[-118,-78],[108,-78],[108,river(108)-.4],[-118,river(-118)-.4]]),hole=new T.Path();hole.absellipse(BOWL.x,BOWL.z,BOWL.a,BOWL.b,0,Math.PI*2,true);plaza.holes.push(hole);floor(plaza,GR,0,72);
 floor(poly([[-1400,-1500],[1500,-1500],[1500,river(1500)],[-1400,river(-1400)]].map(p=>p)),CF,-.12);
 for(let i=0;i<BOWL.n;i++){const e0=1-i*BOWL.step,e1=e0-BOWL.step,y=-BOWL.rise*(i+1),s=new T.Shape();s.absellipse(BOWL.x,BOWL.z,BOWL.a*e0,BOWL.b*e0,0,Math.PI*2);if(i<BOWL.n-1){const h=new T.Path();h.absellipse(BOWL.x,BOWL.z,BOWL.a*e1,BOWL.b*e1,0,Math.PI*2,true);s.holes.push(h)}floor(s,i<BOWL.n-1?GD:CF,y,64);
  const g=new T.CylinderGeometry(1,1,BOWL.rise,72,1,true);g.scale(-BOWL.a*e0,1,BOWL.b*e0);const n=g.attributes.normal;for(let k=0;k<n.count;k++)n.setXYZ(k,-n.getX(k),0,-n.getZ(k));{const ix=g.index.array;for(let k=0;k<ix.length;k+=3){/* mirrored scale already flips winding inward */}}const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*90,u.getY(k)*.4);add(g.translate(BOWL.x,y+BOWL.rise/2,BOWL.z),CO)}
 /* streets */
 for(const[w,p]of A.city.r){const P=[],N=[],U=[];for(let i=0;i+3<p.length;i+=2){let ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3];const l=Math.hypot(bx-ax,bz-az)||1,dx=(bx-ax)/l,dz=(bz-az)/l;if(Math.min(Math.abs(ax),Math.abs(bx))<100&&Math.max(az,bz)>-70&&Math.min(az,bz)<80)continue;ax-=dx*w*.3;az-=dz*w*.3;bx+=dx*w*.3;bz+=dz*w*.3;const nx=-dz*w/2,nz=dx*w/2;for(const[x,z]of[[ax+nx,az+nz],[bx+nx,bz+nz],[ax-nx,az-nz],[bx+nx,bz+nz],[bx-nx,bz-nz],[ax-nx,az-nz]]){P.push(x,-.04,z);N.push(0,1,0);U.push(x,z)}}
  if(P.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));/* make sure it faces up */const a=new T.Vector3(P[3]-P[0],0,P[5]-P[2]),b=new T.Vector3(P[6]-P[0],0,P[8]-P[2]);if(a.cross(b).y<0)for(let k=0;k<P.length;k+=9)for(let q=0;q<3;q++){const t=g.attributes.position.array[k+3+q];g.attributes.position.array[k+3+q]=g.attributes.position.array[k+6+q];g.attributes.position.array[k+6+q]=t}add(g,AS)}}
 const white=new T.MeshStandardMaterial({color:0xd8d6d0,roughness:.8});for(let x=-300;x<300;x+=9)box(x,-.03,-128,3,.01,.14,white);

 /* every building within a kilometre, true footprint and height */
 const FM=STYLES.map(facade),roof=new T.MeshStandardMaterial({color:0x6d6a66,roughness:.95});
 const cap={p:[],n:[],u:[]},bd=STYLES.map(()=>({p:[],n:[],u:[]})),TW=26,TH=29.6;
 for(const[s,h0,h1,r]of A.city.b){const q=bd[s],v=[];for(let i=0;i<r.length;i+=2)v.push(new T.Vector2(r[i],r[i+1]));if(T.ShapeUtils.isClockWise(v))v.reverse();let per=0;const total=v.reduce((a,p,i)=>a+p.distanceTo(v[(i+1)%v.length]),0),k=Math.max(1,Math.round(total/(TW/4)))*(TW/4)/total;
  for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length],l=a.distanceTo(b),nx=(b.y-a.y)/l,nz=-(b.x-a.x)/l,u0=per*k/TW,u1=(per+l)*k/TW;per+=l;const y0=h0/TH,y1=h1/TH;
   for(const[p,y,u,w]of[[a,h0,u0,y0],[b,h1,u1,y1],[b,h0,u1,y0],[a,h0,u0,y0],[a,h1,u0,y1],[b,h1,u1,y1]]){q.p.push(p.x,y,p.y);q.n.push(nx,0,nz);q.u.push(u,w)}}
  if(h0<1&&h1>11&&Math.hypot(r[0],r[1])<520&&s!==5){const e=bd[8];let q8=0;for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length],l=a.distanceTo(b),nx=(b.y-a.y)/l,nz=-(b.x-a.x)/l,o=.35,ax=a.x+nx*o,az=a.y+nz*o,bx=b.x+nx*o,bz=b.y+nz*o,u0=q8/36,u1=(q8+l)/36;q8+=l;
    for(const[x,y,z,u,w]of[[ax,0,az,u0,0],[bx,5,bz,u1,.125],[bx,0,bz,u1,0],[ax,0,az,u0,0],[ax,5,az,u0,.125],[bx,5,bz,u1,.125]]){e.p.push(x,y,z);e.n.push(nx,0,nz);e.u.push(u,w)}
    const t=[[ax,5,az],[a.x,5,a.y],[bx,5,bz],[bx,5,bz],[a.x,5,a.y],[b.x,5,b.y]];for(const[x,y,z]of t){cap.p.push(x,y,z);cap.n.push(0,1,0);cap.u.push(x,z)}
    /* cornice at the roof line */
    const c=.5,h=1.3;for(const[x,y,z]of[[a.x+nx*c,h1-h,a.y+nz*c],[b.x+nx*c,h1+.4,b.y+nz*c],[b.x+nx*c,h1-h,b.y+nz*c],[a.x+nx*c,h1-h,a.y+nz*c],[a.x+nx*c,h1+.4,a.y+nz*c],[b.x+nx*c,h1+.4,b.y+nz*c]]){cap.p.push(x,y,z);cap.n.push(nx,0,nz);cap.u.push(x+z,y)}}}
  const g=new T.ShapeGeometry(new T.Shape(v)).rotateX(Math.PI/2).translate(0,h1,0);const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+2];ix[i+2]=t}g.computeVertexNormals();add(g,roof)}
 bd.forEach((q,i)=>{if(!q.p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(q.u,2));add(g,FM[i])});
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(cap.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(cap.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(cap.u,2));roof.side=T.DoubleSide;add(g,roof)}
 /* Ally Detroit Center's twin gothic gables */
 for(const s of[-1,1]){const sh=poly([[-17,0],[17,0],[2,30],[0,40],[-2,30]]);add(new T.ExtrudeGeometry(sh,{depth:5,bevelEnabled:false}).translate(0,184,s*19-2.5).rotateY(Math.PI/2*0).translate(96,0,-310),FM[6]);add(new T.ExtrudeGeometry(sh,{depth:5,bevelEnabled:false}).translate(0,184,s*17-2.5).rotateY(Math.PI/2).translate(96,0,-310),FM[6])}
 /* Windsor shoreline across the river */
 for(let i=0;i<70;i++){const x=-1100+i*33+R(-9,9),z=river(x)+R(690,800),h=R()<.2?R(45,95):R(9,34);const g=new T.BoxGeometry(R(16,40),h,R(14,26)),u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*1.2,u.getY(k)*h/TH);add(g.translate(x,h/2,z),FM[pick([1,3,4,2])])}
 const shore=new T.MeshStandardMaterial({color:0x5d6b48,roughness:1});floor(poly([[-1500,river(-1500)+660],[1700,river(1700)+660],[1700,2400],[-1500,2400]]),shore,1);

 /* river */
 const wn=A.tex.water;wn.wrapS=wn.wrapT=T.RepeatWrapping;wn.repeat.set(1/26,1/26);wn.anisotropy=aniso;const WM=new T.MeshStandardMaterial({color:0x24434c,roughness:.13,metalness:.25,normalMap:wn,normalScale:new T.Vector2(.75,.75)});
 {const g=new T.PlaneGeometry(3400,900).rotateX(-Math.PI/2).translate(0,-2.4,540);worldUV(g);const m=new T.Mesh(g,WM);scene.add(m)}
 {const L=240,a=Math.atan(.22);const g=worldUV(new T.BoxGeometry(L*2,3.6,1.2)).rotateY(-a).translate(0,-1.5,river(0));add(g,CO)}

 /* fountain basin: plain black granite pool, about where the real one sits */
 const F=FOUNT,black=scan('granite_tile_04',2,{color:0x4a4a4e});cyl(F.x,0,F.z,F.r,F.r-.25,.62,black,72);cyl(F.x,.62,F.z,F.r-.25,F.r-.25,.06,black,72);
 {const m=new T.Mesh(new T.CircleGeometry(F.r-1,64).rotateX(-Math.PI/2).translate(F.x,.7,F.z),WM);scene.add(m)}cyl(F.x,.6,F.z,2.1,1.9,.75,black,48);
 for(const[w,d]of[[1,.42],[.42,1],[.74,.74],[.9,.62],[.62,.9]])wall(F.x,0,F.z,F.r*2*w,.68,F.r*2*d);wall(F.x,0,F.z,3.8,1.35,3.8);

 /* stepped granite pyramid */
 for(let i=0;i<6;i++)block(PYR.x,i*.42,PYR.z,17-i*2.5,.42,14-i*2,i%2?GD:GR);

 /* granite planters and seat walls: the main cover */
 const planters=[];const soil=new T.MeshStandardMaterial({color:0x3d3026,roughness:1});
 const planter=(x,z,w,d,trees,h=1.12)=>{block(x,0,z,w,h,d,GD);box(x,h,z,w+.12,.09,d+.12,CO);box(x,h+.06,z,w-.7,.05,d-.7,soil);for(const[a,b]of trees)planters.push([x+a,h,z+b])};
 planter(-41,8,3,9,[[0,-2.6],[0,2.6]]);planter(17,-8,9,3,[[-2.7,0],[2.6,0]]);planter(40,2,3,9,[[0,-2.5],[0,2.7]]);planter(-20,32,10,3,[[-3,0],[3,0]]);planter(3,-27,3,8,[[0,-1.8],[0,2]]);planter(23,-31,8,3,[[2,0],[-2.3,0]]);
 const seat=(x,z,w,d,h=1.05)=>{block(x,0,z,w,h,d,CO);box(x,h,z,w+.08,.07,d+.08,GD)};
 seat(-34,22,.7,7);seat(-14,-3,6,.7);seat(14,6,.7,6);seat(8,31,7,.7);seat(33,-18,.7,7);seat(-46,-8,.7,6);seat(-7,-34,7,.7);seat(45,-31,.7,6);seat(-8,40,.7,5);seat(46,20,.7,6);seat(-47,34,6,.7);seat(13,-19,.7,5);
 seat(-3,-6,.7,4);seat(27,10,5,.7);seat(-30,-37,5,.7);seat(14,24,.7,4);seat(-15,8,4,.7);seat(38,-29,5,.7);planter(9,8,2.6,2.6,[[0,0]]);planter(-14,38,2.6,2.6,[[0,0]]);planter(34,14.5,2.6,2.6,[[0,0]]);
 /* taller concrete service blocks break the long sight lines */
 block(-30,0,8,5,3.1,3.4,CO);box(-30,3.1,8,5.3,.18,3.7,GD);block(26,0,-20,3.4,3.1,5,CO);box(26,3.1,-20,3.7,.18,5.3,GD);block(20,0,16,2.6,3.1,4.4,CO);box(20,3.1,16,2.9,.18,4.7,GD);
 const door=new T.MeshStandardMaterial({color:0x3a4146,roughness:.45,metalness:.8});box(-30,0,9.72,1.1,2.15,.05,door);box(24.28,0,-20,.05,2.15,1.1,door);box(20,0,18.22,1.1,2.15,.05,door);

 for(const[m,list]of groups){const g=mergeGeometries(list);if(m===FM[0]||FM.includes(m)||m===roof)g.computeBoundingSphere();const o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=![shore,white,AS].includes(m)&&!FM.includes(m)&&m!==roof;scene.add(o)}

 /* scanned props */
 const inst=(name,list,filter,shadow=true)=>{const src=A.glb[name].scene;src.updateMatrixWorld(true);const M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0);src.traverse(o=>{if(!o.isMesh||filter&&!filter(o))return;const i=new T.InstancedMesh(o.geometry,o.material,list.length);list.forEach(([x,y,z,r=0,s=1],k)=>{M.compose(new T.Vector3(x,y,z),Q.setFromAxisAngle(Y,r),new T.Vector3(s,s,s)).multiply(o.matrixWorld);i.setMatrixAt(k,M)});i.castShadow=shadow;i.receiveShadow=true;i.computeBoundingSphere();scene.add(i)})};
 const H=Math.PI/2,bar=[],bar2=[];
 const run=(x,z,n,v)=>{for(let i=0;i<n;i++){const a=(i-(n-1)/2)*1.58;bar.push([x+(v?0:a),0,z+(v?a:0),v?H:0])}wall(x,0,z,v?.62:n*1.58,.84,v?n*1.58:.62)};
 const run2=(x,z,n,v)=>{for(let i=0;i<n;i++){const a=(i-(n-1)/2)*1.6;bar2.push([x+(v?0:a),0,z+(v?a:0),v?H:0])}wall(x,0,z,v?.46:n*1.6,1.12,v?n*1.6:.46)};
 run2(-19,14,3,1);run2(10,-2,3,0);run2(37,-8,3,0);run2(-38,-30,3,0);run2(-10,24,3,0);run2(8,19,2,1);run2(-43,-20,3,1);run2(47,-10,3,1);run2(-4,-13,3,0);run2(34,-37,3,0);run2(-22,42,3,0);run2(49,38,3,1);
 for(let x=-52;x<=53;x+=1.6)bar2.push([x,0,B.z0-.5,0]);for(let z=-41;z<=48;z+=1.6){bar2.push([B.x0-.5,0,z,H]);bar2.push([B.x1+.5,0,z,H])}for(let x=-52;x<=53;x+=1.58)bar.push([x,0,B.z1+.6,0]);
 inst('concrete_road_barrier',bar);inst('concrete_road_barrier_02',bar2);
 const cars=[[14,-36,.2],[-47,24,1.75],[48,9,1.5],[-12,-39,1.45]];inst('covered_car',cars.map(([x,z,r])=>[x,0,z,r]));for(const[x,z,r]of cars){const c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));wall(x,0,z,1.7*c+4.2*s,1.25,1.7*s+4.2*c)}
 const crates=[];for(const[x,z,n,r]of[[-24,-34.5,3,0],[41,36,3,1],[2,-4,2,0],[-34,38,2,1],[25,4,3,1],[-12,17,2,0],[1,36,3,1],[43,-17,2,0],[-37,-24,2,1],[14,-26,2,0]]){for(let i=0;i<n;i++)for(let k=0;k<2;k++)crates.push([x+(r?0:0)+(r?(k-.5)*.56:0),i*.46,z+(r?0:(k-.5)*.56),r?H:0,1]);wall(x,0,z,r?1.12:1.24,n*.46,r?1.24:1.12)}inst('wooden_military_crate',crates);
 const bench=(x,z,r)=>[x,0,z,r],bl=[bench(-14,33.6,0),bench(20,-5.6,0),bench(-36.5,11,H),bench(5.9,-24,H),bench(36,-1,H),bench(-49,2,H),bench(12,42,0),bench(-2,44,0),bench(28,44,0)];
 inst('modular_street_seating',bl.map(([x,,z,r])=>[x+1.16*Math.cos(r),0,z-1.16*Math.sin(r),r]),o=>/^(seat|seat_back|crossbar|back_support|legs_single)$/.test(o.name)||/back_support/.test(o.name)||/^legs_single/.test(o.name));for(const[x,,z,r]of bl)wall(x,0,z,r?.6:1.9,.48,r?1.9:.6);
 const lamps=[];for(const[x,z]of[[-44,-2],[-20,20],[8,-14],[34,8],[12,36],[-6,-20],[44,-20],[-40,42],[40,45],[24,-41],[-32,-39]]){lamps.push([x,0,z,R(6),1.25]);wall(x,0,z,.26,4.6,.26)}for(let x=-110;x<108;x+=18)lamps.push([x,0,river(x)-5,0,1.25],[x,0,-70,0,1.25]);inst('street_lamp_01',lamps);const bulbs=[];A.glb.street_lamp_01.scene.traverse(o=>{if(o.isMesh&&/bulb|glass/.test(o.material.name)){o.material.emissive=new T.Color(0xffb45e);o.material.emissiveIntensity=0;bulbs.push(o.material)}});
 const tc=[[-16.4,-5.5],[13,33],[35,3],[-37.5,-1],[28,-13]];inst('metal_trash_can',tc.map(([x,z])=>[x-.5,0,z]),o=>!/rust|lid/.test(o.name));for(const[x,z]of tc)wall(x,0,z,.56,.9,.56);
 const ub=[[-27,10.4,0],[24,-23.2,H]];inst('utility_box_01',ub.map(([x,z,r])=>[x,0,z,r]));for(const[x,z]of ub)wall(x,0,z,.55,1.12,.5);
 /* worn ground: stains, cracks, leaves, manholes, engraved name, event banners */
 const decal=(n,draw,list,o={})=>{const t=canvasTex(n,draw,true);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;const m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...o}),list.length),M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0);list.forEach(([x,z,s,r=R(6.28),q=s],i)=>m.setMatrixAt(i,M.compose(new T.Vector3(x,.006+i*.00004,z),Q.setFromAxisAngle(Y,r),new T.Vector3(s,1,q))));m.receiveShadow=true;m.computeBoundingSphere();scene.add(m)};
 const spots=(n,a,b,far=0)=>Array.from({length:n},()=>{let x,z;do{x=R(-52-far,52+far);z=R(-40-far*.5,46+far*.5)}while(ground(x,z)<0||Math.hypot(x-FOUNT.x,z-FOUNT.z)<9.5||Math.abs(x-PYR.x)<9.5&&Math.abs(z-PYR.z)<8);return[x,z,R(a,b)]});
 decal(256,(g,n)=>{for(let i=0;i<60;i++){const x=n/2+R(-60,60),y=n/2+R(-60,60),r=R(10,60),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(24,20,17,.16)');q.addColorStop(1,'rgba(24,20,17,0)');g.fillStyle=q;g.fillRect(0,0,n,n)}},spots(60,1.2,5.5,20),{roughness:.45});
 decal(512,(g,n)=>{g.strokeStyle='rgba(18,15,13,.8)';for(let k=0;k<4;k++){let x=n/2,y=n/2,a=R(6.28);g.lineWidth=R(1.6,3.2);g.beginPath();g.moveTo(x,y);for(let i=0;i<34;i++){a+=R(-.5,.5);x+=Math.cos(a)*8;y+=Math.sin(a)*8;g.lineTo(x,y);if(i%11===5)g.lineWidth*=.8}g.stroke()}},spots(26,2,5,8));
 decal(512,(g,n)=>{for(let i=0;i<150;i++){const a=R(6.28),d=Math.pow(R(),.6)*n*.46;g.save();g.translate(n/2+Math.cos(a)*d,n/2+Math.sin(a)*d);g.rotate(R(6.28));g.fillStyle=pick(['#8a5a24','#a4702c','#6d4a22','#7c6a2e','#59431f']);g.beginPath();g.ellipse(0,0,R(6,10),R(2.5,4.5),0,0,7);g.fill();g.strokeStyle='rgba(40,25,10,.6)';g.lineWidth=1;g.beginPath();g.moveTo(-9,0);g.lineTo(9,0);g.stroke();g.restore()}},[...planters.map(([x,,z])=>[x+R(-2.6,2.6),z+R(-2.6,2.6),R(2.6,4)]).filter(([x,z])=>ground(x,z)===0),...spots(14,1.5,3)]);
 const steam=[[-8,-24],[19,37],[-40,30],[30,-12]];decal(256,(g,n)=>{const c=n/2;g.fillStyle='#3a3835';g.beginPath();g.arc(c,c,c-4,0,7);g.fill();g.fillStyle='#504d49';g.beginPath();g.arc(c,c,c-16,0,7);g.fill();g.fillStyle='#2b2927';for(let i=-5;i<6;i++)for(let j=-5;j<6;j++)if(i*i+j*j<30)g.fillRect(c+i*19-6,c+j*19-6,12,12);g.strokeStyle='#1c1b19';g.lineWidth=5;g.beginPath();g.arc(c,c,c-5,0,7);g.stroke()},steam.map(([x,z])=>[x,z,.95]),{roughness:.5,metalness:.7});
 decal(1024,(g,n)=>{g.font='600 150px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(20,16,14,.78)';g.fillText('HART PLAZA',n/2,n/2,n-40)},[[-3,24.6,11,0]]);
 const cloth=canvasTex(1024,(g,n)=>{const c=['#1d5f9e','#a8322b'],t=['DETROIT','CHICAGO'];for(let i=0;i<2;i++){g.save();g.translate(i*n/2,0);g.fillStyle=c[i];g.fillRect(0,0,n/2,n);for(let k=0;k<26;k++){g.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},${R(.05)})`;g.fillRect(R(n/2),0,R(6,50),n)}g.fillStyle='#fff';g.translate(n/4,n/2);g.rotate(-Math.PI/2);g.textAlign='center';g.textBaseline='middle';g.font='700 250px "Barlow Condensed","Arial Narrow",sans-serif';g.fillText(t[i],0,-20,n-90);g.font='600 74px "Barlow Condensed","Arial Narrow",sans-serif';g.fillText('City vs City',0,140);g.restore()}},true),bm=new T.MeshStandardMaterial({map:cloth,roughness:.92,side:T.DoubleSide,emissiveMap:cloth,emissive:0xffffff,emissiveIntensity:0});
 const flag=(i,x,y,z,r,W=.62,Hh=1.5)=>{const g=new T.PlaneGeometry(W,Hh,4,6),u=g.attributes.uv,p=g.attributes.position;for(let k=0;k<u.count;k++){u.setX(k,(u.getX(k)+i)/2);p.setZ(k,Math.sin(u.getY(k)*5+i)*.03)}g.computeVertexNormals();const m=new T.Mesh(g,bm);m.position.set(x,y,z);m.rotation.y=r;m.castShadow=m.receiveShadow=true;scene.add(m)};
 lamps.slice(0,11).forEach(([x,,z],i)=>{flag(x<0?0:1,x+.42,3.1,z,0)});flag(0,-32.53,1.75,8,-H,1.35,2.5);flag(1,27.73,1.75,-20,H,1.35,2.5);flag(0,18.67,1.75,16,-H,1.35,2.5);flag(1,-27.47,1.75,8,H,1.35,2.5);
 /* trees */
 const tl=planters.map(([x,y,z])=>[x,y,z,R(6.28),R(.95,1.25)]);for(const[x,y,z]of planters)wall(x,y,z,.28,3,.28);const far=hi?24:10;for(let i=0;i<far;i++){const n=i%2;tl.push(n?[-112+i*7,0,-62-R(9),R(6),R(1.5,2.1)]:[-114+i*6.6,0,Math.min(river(-114+i*6.6)-12,B.z1+8+R(14)),R(6),R(1.4,2)])}
 A.glb.tree.scene.traverse(o=>{if(o.isMesh){o.material.side=T.DoubleSide;if(/leaves/.test(o.material.name)){o.material.alphaTest=.4;o.material.transparent=false;o.material.color.set(0xb9c79a)}}});inst('tree',tl);
 /* river railing */
 {const steel=new T.MeshStandardMaterial({color:0x8b9196,roughness:.35,metalness:.9}),n=150,p=new T.InstancedMesh(new T.CylinderGeometry(.025,.025,1.1,8),steel,n),m=new T.Matrix4();for(let i=0;i<n;i++){const x=-118+i*1.52;p.setMatrixAt(i,m.makeTranslation(x,.55,river(x)-1.2))}scene.add(p);for(const y of[.35,.7,1.1]){const g=new T.Mesh(new T.CylinderGeometry(.03,.03,232,8).rotateZ(Math.PI/2).rotateY(-Math.atan(.22)),steel);g.position.set(-5,y,river(-5)-1.2);scene.add(g)}}
 /* match scoreboard: LED wall on a steel frame */
 const scr=document.createElement('canvas');scr.width=1024;scr.height=432;const st=new T.CanvasTexture(scr);st.colorSpace=T.SRGBColorSpace;{const dark=new T.MeshStandardMaterial({color:0x17181b,roughness:.5,metalness:.6}),g=new T.Group();const b=(x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),dark);m.position.set(x,y,z);m.castShadow=true;g.add(m)};b(0,6.6,-.3,10.4,4.7,.4);for(const x of[-4.4,4.4]){b(x,3,-.4,.25,6,.25);b(x,1.6,-1.6,.12,3.8,.12)}const s=new T.Mesh(new T.PlaneGeometry(10,4.22),new T.MeshBasicMaterial({map:st,color:0xcccccc}));s.position.set(0,6.6,-.08);g.add(s);g.position.set(2,0,-44.4);scene.add(g)}
 return{WM,scr,st,FM,bulbs,bm,steam,lamps:lamps.slice(0,11)}}
