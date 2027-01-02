// Stand By: draws the bay, the props and the targets from the measurements in stages.js, and answers "what did that bullet hit?"
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {FT,TGT,POP,zoneAt,isHead,baseY} from './stages.js?v=20270102g';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI;
const rng=s=>()=>(s=Math.imul(s^s>>>15,1|s),s^=s+Math.imul(s^s>>>7,61|s),((s^s>>>14)>>>0)/4294967296);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const ctex=(c,rep,an=8)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=an;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const std=(color,roughness=.7,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o});
const path=(g,P,k,h)=>{g.beginPath();P.forEach(([x,y],i)=>g[i?'lineTo':'moveTo']((x+23)*k,(h-y)*k));g.closePath()};

/* one picture of a target, used on the range and on the score sheet */
export const paintTarget=(t,k=10,marks=1)=>{const K=TGT[t.t],W=46,h=K.h;return canvas(W*k,Math.round(h*k),(g,w,H)=>{const r=rng(7),white=t.ns;
 path(g,K.out,k,h);g.save();g.clip();g.fillStyle=white?'#f1efe9':'#c79a64';g.fillRect(0,0,w,H);
 for(let x=0;x<w;x+=k*.34){g.fillStyle=`rgba(${white?'90,90,90':'70,42,14'},${.03+.05*r()})`;g.fillRect(x,0,k*.14,H)}
 for(let i=0;i<900;i++){g.fillStyle=r()<.5?`rgba(60,36,12,${.05*r()})`:`rgba(255,238,205,${.06*r()})`;g.fillRect(r()*w,r()*H,1+r()*k*.9,1+r()*k*.25)}
 if(t.hc){g.fillStyle='#17181a';for(const[ax,s,v]of t.hc){if(ax==='x')s<0?g.fillRect(0,0,(v+23)*k,H):g.fillRect((v+23)*k,0,w,H);else g.fillRect(0,(h-v)*k,w,H)}}
 g.strokeStyle=white?`rgba(60,60,60,${.34*marks})`:`rgba(58,32,8,${.5*marks})`;g.lineWidth=Math.max(1,k*.16);for(const[,s]of K.zones){if(s.c){g.beginPath();g.arc((s.c[0]+23)*k,(h-s.c[1])*k,s.r*k,0,7);g.stroke()}else{path(g,s,k,h);g.stroke()}}
 g.lineWidth=k*K.border*2*.5;g.strokeStyle='rgba(50,28,8,.2)';path(g,K.out,k,h);g.stroke();
 g.fillStyle=white?`rgba(60,60,60,${.45*marks})`:`rgba(58,32,8,${.6*marks})`;g.font=`600 ${k*2.6}px sans-serif`;g.textAlign='center';const L=t.t==='u'?[['A',0,40],['C',-11.2,40],['C',11.2,40],['D',-18.7,40],['D',18.7,40],['A',0,69]]:t.t==='i'?[['A',0,34],['C',-11.2,34],['C',11.2,34],['D',-18.7,34],['D',18.7,34]]:[['-0',0,38.1],['-0',0,68.5],['-1',0,21],['-3',0,5]];for(const[s,x,y]of L)g.fillText(s,(x+23)*k,(h-y+.9)*k);
 if(white){g.strokeStyle='rgba(25,25,25,.0)'}g.restore()})};

const shapeOf=K=>{const s=new T.Shape();K.out.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x/100,y/100));return s};
const popShape=k=>{const P=POP[k],I=.0254,s=new T.Shape(),a=Math.asin(Math.min(.98,P.nw/2/P.r)),ty=P.cy+P.top,w=P.tr,b=Math.asin(Math.min(.98,w/P.r));
 s.moveTo(-P.bw/2*I,0);s.lineTo(P.bw/2*I,0);s.lineTo(P.nw/2*I,(P.cy-P.r*Math.cos(a))*I);s.absarc(0,P.cy*I,P.r*I,-PI/2+a,PI/2-b,false);s.lineTo(w*I,ty*I);s.absarc(0,ty*I,w*I,0,PI,false);s.lineTo(-w*I,(P.cy+P.r*Math.cos(b))*I);s.absarc(0,P.cy*I,P.r*I,PI/2+b,PI*1.5-a,false);s.lineTo(-P.bw/2*I,0);return s};
const popHit=(k,x,y)=>{const P=POP[k],r=.18;if(y<0)return false;if(Math.hypot(x,y-P.cy)<=P.r+r||Math.hypot(x,y-P.cy-P.top)<=P.tr+r)return true;if(y>P.cy&&y<P.cy+P.top&&Math.abs(x)<=P.tr+r)return true;return y<P.cy&&Math.abs(x)<=P.bw/2+(P.nw-P.bw)/2*(y/P.cy)+r};

export class Range{
 constructor(scene,A,hi){this.scene=scene;this.A=A;this.hi=hi;this.g=new T.Group();scene.add(this.g);this.mats={};const an=hi?8:4;
  const rep=(n,c,k)=>{const t=A.tex[n].clone();t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(k,k);t.anisotropy=an;if(c)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
  this.gravel=new T.MeshStandardMaterial({map:rep('gravel_c',true,1/2.6),normalMap:rep('gravel_n',false,1/2.6),roughness:.95,color:new T.Color(.9,.9,.9)});
  this.bermM=new T.MeshStandardMaterial({map:rep('berm',true,1),roughness:1,color:new T.Color(.66,.63,.61)});this.grassM=new T.MeshStandardMaterial({map:rep('grass_c',true,1),roughness:1,color:new T.Color(.92,.95,.8)});
  this.pine=std(0xd2ad78,.75);this.red=std(0xb3261e,.6);this.steel=std(0x2b2d30,.55,.6);this.white=std(0xe6e5df,.55,.1);
  this.ply=new T.MeshStandardMaterial({map:rep('ply',true,1/1.15),roughness:.85});
  const fence=canvas(128,128,(g)=>{g.clearRect(0,0,128,128);g.strokeStyle='#ff6a1c';g.lineWidth=7;for(let i=0;i<4;i++){g.beginPath();g.moveTo(0,16+i*32);g.lineTo(128,16+i*32);g.stroke();g.lineWidth=5;g.beginPath();g.moveTo(16+i*32,0);g.lineTo(16+i*32,128);g.stroke();g.lineWidth=7}g.fillStyle='#d94f0c';for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.fillRect(12+i*32,12+j*32,8,8)});
  this.fence=new T.MeshStandardMaterial({map:ctex(fence,true,an),transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.6,emissive:0xff5a10,emissiveIntensity:.06});
  const tuft=canvas(256,192,(g)=>{g.scale(2,2);const r=rng(3);for(let i=0;i<70;i++){const x=64+(r()-.5)*60,l=30+r()*58;g.strokeStyle=['#8a8a52','#9a9560','#b3a36c','#767d4a','#c4b47c'][r()*5|0];g.lineWidth=.7+r()*.9;g.beginPath();g.moveTo(x,96);g.quadraticCurveTo(x+(r()-.5)*12,96-l*.6,x+(r()-.5)*58,96-l);g.stroke()}});
  this.tuft=new T.MeshStandardMaterial({map:ctex(tuft),alphaTest:.35,side:T.DoubleSide,roughness:1});
  const hole=canvas(32,32,(g)=>{const q=g.createRadialGradient(16,16,4,16,16,15);q.addColorStop(0,'#0c0a08');q.addColorStop(.55,'#15110d');q.addColorStop(.62,'rgba(222,200,160,.9)');q.addColorStop(.78,'rgba(120,90,60,.35)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,32,32)});
  this.holeM=new T.MeshBasicMaterial({map:ctex(hole),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});this.holeG=new T.PlaneGeometry(.0155,.0155);
  const splat=canvas(64,64,(g)=>{const r=rng(9);g.fillStyle='rgba(60,62,66,.85)';for(let i=0;i<60;i++){const a=r()*7,d=r()*r()*28;g.beginPath();g.arc(32+Math.cos(a)*d,32+Math.sin(a)*d,1+r()*3.4*(1-d/34),0,7);g.fill()}});this.splatM=new T.MeshBasicMaterial({map:ctex(splat),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
  /* the woods around the club */
  const tt=A.tex.trees;tt.wrapS=T.RepeatWrapping;tt.colorSpace=T.SRGBColorSpace;for(const[R,h,y,n,c,o]of[[86,22,-2,6,0xb7bfb8,.37],[66,15,-2,7,0xe2e4dc,0]]){const m=tt.clone();m.needsUpdate=true;m.repeat.set(n,1);m.offset.x=o;const t=new T.Mesh(new T.CylinderGeometry(R,R,h,64,1,true),new T.MeshBasicMaterial({map:m,side:T.BackSide,transparent:true,alphaTest:.08,color:c,fog:false}));t.position.y=y+h/2;t.renderOrder=-5+ (R<80?1:0);scene.add(t)}
  const grd=new T.Mesh(this.worldUV(new T.PlaneGeometry(190,190).rotateX(-PI/2),4),this.grassM);grd.position.y=-.03;grd.receiveShadow=true;scene.add(grd);
 }
 worldUV(g,s=1){const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/s,p.getZ(i)/s);return g}
 mat(t){const k=t.t+(t.ns?'n':'')+JSON.stringify(t.hc||0);return this.mats[k]||(this.mats[k]=new T.MeshStandardMaterial({map:ctex(paintTarget(t,10),false,this.hi?8:4),roughness:.92,side:T.DoubleSide}))}
 mesh(g,m,sh=true){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=sh;this.g.add(o);return o}
 set(st){const old=this.g;this.scene.remove(old);old.traverse(o=>{if(o.isMesh&&!o.userData.keep)o.geometry.dispose()});this.g=new T.Group();this.scene.add(this.g);this.st=st;const F=FT,wood=[],red=[],steel=[],solid=[];
  const bar=(x,y,z,w,h,d,ry=0,rz=0)=>{const g=new T.BoxGeometry(w,h,d);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);return g.translate(x,y,z)};
  /* targets */
  this.targets=st.targets.map(t=>{const K=TGT[t.t],o=new T.Group(),y=baseY(t)*F,q=new T.Group(),off=t.off||[0,0,0],yaw=(t.yaw||0)*PI/180;o.position.set(t.x*F,0,-t.d*F);o.rotation.y=yaw;q.position.set(off[0]/100,y+K.h/200+off[1]/100,off[2]/100);if(t.inv)q.rotation.z=PI;if(t.roll)q.rotation.z=t.roll*PI/180;
   const g=new T.ShapeGeometry(shapeOf(K)),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)*100+23)/46,p.getY(i)*100/K.h);g.translate(0,-K.h/200,0);const m=new T.Mesh(g,this.mat(t));m.castShadow=m.receiveShadow=true;q.add(m);o.add(q);this.g.add(o);
   if(!t.nostand){const top=y+(t.inv?K.h*.9:K.sh*.8)/100,S=this.A.glb.props.scene.getObjectByName('stand').clone();S.traverse(c=>{if(c.isMesh){c.userData.keep=1;c.castShadow=c.receiveShadow=true}});S.position.set(0,0,-.014);o.add(S);for(const s of[-1,1]){const k=new T.Mesh(new T.BoxGeometry(.036,top-.03,.018),this.pine);k.position.set(s*.205,(top+.03)/2,-.016);k.castShadow=true;o.add(k)}}
   o.updateMatrixWorld(true);return{...t,K,o,q,inv_:q.matrixWorld.clone().invert(),n:V(0,0,1).transformDirection(q.matrixWorld),c:q.getWorldPosition(V()),holes:[]}});
  /* steel */
  this.steel_=(st.steel||[]).map(s=>{const o=new T.Group();o.position.set(s.x*F,.03,-s.d*F);const g=new T.ExtrudeGeometry(popShape(s.k),{depth:.01,bevelEnabled:false,curveSegments:this.hi?20:10}),m=new T.Mesh(g,this.white);m.castShadow=m.receiveShadow=true;o.add(m);this.g.add(o);steel.push(bar(s.x*F,.015,-s.d*F,.34,.03,.42),bar(s.x*F,.06,-s.d*F-.05,.2,.09,.03));return{...s,o,down:false,a:0,va:0,y:.03}});
  /* walls */
  this.walls=(st.walls||[]).map(w=>{const ax=w.x1*F,az=-w.d1*F,bx=w.x2*F,bz=-w.d2*F,L=Math.hypot(bx-ax,bz-az),a=Math.atan2(-(bz-az),bx-ax),h=w.h*F,cx=(ax+bx)/2,cz=(az+bz)/2,at=(x,y,lw,lh,ld)=>{const g=new T.BoxGeometry(lw,lh,ld);g.translate(x,y,0);g.rotateY(a);return g.translate(cx,0,cz)};
   if(w.solid){const P=w.port?[w.port[0]*F,w.port[1]*F,w.port[2]*F,w.port[3]*F]:null,pc=(x0,x1,y0,y1)=>{const g=new T.BoxGeometry(x1-x0,y1-y0,.018);g.translate((x0+x1)/2,(y0+y1)/2,0);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)+.3,p.getY(i));g.rotateY(a);solid.push(g.translate(cx,0,cz))};
    if(P){pc(-L/2,P[0],0,h);pc(P[1],L/2,0,h);pc(P[0],P[1],0,P[2]);pc(P[0],P[1],P[3],h);for(const[x,y,lw,lh]of[[(P[0]+P[1])/2,P[2],P[1]-P[0]+.08,.04],[(P[0]+P[1])/2,P[3],P[1]-P[0]+.08,.04],[P[0]-.02,(P[2]+P[3])/2,.04,P[3]-P[2]],[P[1]+.02,(P[2]+P[3])/2,.04,P[3]-P[2]]])wood.push(at(x,y,lw,lh,.05))}else pc(-L/2,L/2,0,h);
    for(const x of[-L/2+.02,L/2-.02])wood.push(at(x,h/2,.04,h,.07))}
   else{for(const x of[-L/2+.022,0,L/2-.022])if(x||L>1.5)wood.push(at(x,h/2+.02,.044,h-.04,.044));for(const y of[.12,h*.52,h-.03])wood.push(at(0,y,L-.05,.05,.03));const f=new T.PlaneGeometry(L-.03,h-.1),u=f.attributes.uv,p=f.attributes.position;for(let i=0;i<4;i++)u.setXY(i,p.getX(i)/.28,p.getY(i)/.28);const m=new T.Mesh(f,this.fence);m.position.set(cx,h/2+.05,cz);m.rotation.y=a;m.renderOrder=2;m.castShadow=false;this.g.add(m)}
   for(const x of[-L/2+.05,L/2-.05])steel.push(at(x,.04,.1,.08,.5));return{ax,az,bx,bz,L,h,port:w.port&&w.port.map(v=>v*F)}});
  /* barrels, two high */
  this.barrels=(st.barrels||[]).map(([x,d])=>{for(const y of[0,.889]){const b=this.A.glb.props.scene.getObjectByName('barrel').clone();b.traverse(c=>{if(c.isMesh){c.userData.keep=1;c.castShadow=c.receiveShadow=true}});b.position.set(x*F,y,-d*F);b.rotation.y=x+y;this.g.add(b)}return{x:x*F,z:-d*F,r:.292,h:1.778}});
  /* fault lines: painted 2x4s on edge */
  const edge=st.faults||st.area.rects.flatMap(([a,b,c,d])=>[[a,c,b,c],[a,d,b,d],[a,c,a,d],[b,c,b,d]]);for(const[x1,d1,x2,d2]of edge){const L=Math.hypot(x2-x1,d2-d1)*F,a=Math.atan2(d2-d1,x2-x1);const g=new T.BoxGeometry(L+.04,.04,.04);g.rotateY(a);red.push(g.translate((x1+x2)/2*F,.02,-(d1+d2)/2*F))}
  /* start marks */
  const S=st.start;if(!S.up||true)for(const k of[-.14,.14]){const m=new T.Mesh(new T.PlaneGeometry(.1,.24).rotateX(-PI/2),std(0xf1efe6,.9));m.position.set(S.x*F+k,.008,-S.d*F);this.g.add(m)}
  if(st.id==='26-02')for(const y of[4,5]){const m=new T.Mesh(new T.PlaneGeometry(.1,.1),std(0xffc21a,.7,0,{side:T.DoubleSide}));m.position.set(-8.3*F,y*F,.03);this.g.add(m)}
  const put=(L,m)=>{if(L.length){const g=mergeGeometries(L.map(x=>x.index?x.toNonIndexed():x));this.mesh(g,m)}};put(wood,this.pine);put(red,this.red);put(steel,this.steel);put(solid,this.ply);
  this.bay(st);this.trees&&0;return this}
 /* the bay: gravel floor and a U of dirt sized to the stage, with room around it */
 bay(st){const F=FT,xs=[...st.targets.map(t=>Math.abs(t.x)),...(st.steel||[]).map(s=>Math.abs(s.x)),...st.area.rects.flatMap(r=>[Math.abs(r[0]),Math.abs(r[1])])],ds=[...st.targets.map(t=>t.d),...(st.steel||[]).map(s=>s.d)],front=Math.min(...st.area.rects.map(r=>r[2])),W=Math.max(7.6,Math.max(...xs)*F+2.6),D=Math.max(...ds)*F+3.4,up=-front*F+7;
  this.W=W;this.D=D;this.up=up;const fl=this.mesh(this.worldUV(new T.PlaneGeometry(2*W+16,D+up+26).rotateX(-PI/2).translate(0,0,(up+14-D)/2)),this.gravel);fl.castShadow=false;
  const r=rng(11),n2=(a,b)=>Math.sin(a*1.7+b*.9)*.5+Math.sin(a*.63-b*1.9+2)*.5,R=3,pts=[];const add=(x,z,nx,nz)=>pts.push([x,z,nx,nz]);
  const st_=.7;for(let z=up;z>-D+R;z-=st_)add(-W,z,-1,0);for(let i=0;i<=8;i++){const a=i/8*PI/2;add(-W+R-R*Math.cos(a),-D+R-R*Math.sin(a),-Math.cos(a),-Math.sin(a))}for(let x=-W+R+st_;x<W-R;x+=st_)add(x,-D,0,-1);for(let i=0;i<=8;i++){const a=PI/2-i/8*PI/2;add(W-R+R*Math.cos(a),-D+R-R*Math.sin(a),Math.cos(a),-Math.sin(a))}for(let z=-D+R+st_;z<=up;z+=st_)add(W,z,1,0);
  const pr=[[-.5,0],[0,.02],[.5,.42],[1.1,1.0],[1.9,1.75],[2.8,2.5],[3.7,3.05],[4.6,3.35],[5.6,3.45],[6.8,3.3],[8.6,2.2],[11,0]],cut=6,tot=pts.length;let s=0;const pos=[],uv=[],uvg=[];this.top=[];
  pts.forEach(([x,z,nx,nz],i)=>{if(i)s+=Math.hypot(x-pts[i-1][0],z-pts[i-1][1]);const e=Math.min(1,Math.min(i,tot-1-i)*st_/6),k=e*e*(3-2*e);pr.forEach(([o,h],j)=>{const w=n2(s*.5,j*1.3),hh=h*k*(1+.09*w)+(j>1&&j<11?.12*n2(s*2.1,j*2)*k:0),oo=o*(.55+.45*k)+(j>1?.28*w*k:.1*n2(s*1.3,3));const X=x+nx*oo,Z=z+nz*oo;pos.push(X,Math.max(j>10?-.05:0,hh),Z);uv.push(s/4.2,(o+h*.6)/4.2);uvg.push(X/3,Z/3);if(j>=5&&j<=9&&r()<.9)this.top.push([X,hh,Z,k]);if(j===1&&r()<.35)this.top.push([X-nx*.1,0,Z-nz*.1,.6])})});
  const mk=(a,b,U,m)=>{const ix=[],J=pr.length;for(let i=0;i<tot-1;i++)for(let j=a;j<b;j++){const p=i*J+j;ix.push(p,p+J,p+1,p+1,p+J,p+J+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(ix);g.computeVertexNormals();const o=this.mesh(g,m);o.castShadow=false};
  this.bermM.side=this.grassM.side=T.DoubleSide;mk(0,cut,uv,this.bermM);mk(cut,pr.length-1,uvg,this.grassM);
  const q=mergeGeometries([new T.PlaneGeometry(.62,.44).translate(0,.2,0),new T.PlaneGeometry(.62,.44).rotateY(PI/2).translate(0,.2,0)]),N=Math.min(this.hi?1500:500,this.top.length*3),im=new T.InstancedMesh(q,this.tuft,N),M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion();for(let i=0;i<N;i++){const p=this.top[r()*this.top.length|0],c=.55+r()*.9;M.compose(V(p[0]+(r()-.5)*.8,p[1]-.05,p[2]+(r()-.5)*.8),Q.setFromEuler(E.set(0,r()*6,0)),V(c,c*(.8+r()*.5),c));im.setMatrixAt(i,M)}im.receiveShadow=true;this.g.add(im);
  /* where the squad waits */
  const P=this.A.glb.props.scene,keep=o=>o.traverse(c=>{if(c.isMesh){c.userData.keep=1;c.castShadow=c.receiveShadow=true}});const sx=-Math.min(W-2.6,5.4),sz=-front*F+4.6;this.squad=[sx,sz];const can=P.getObjectByName('canopy').clone();keep(can);can.position.set(sx,0,sz);this.g.add(can);const tb=P.getObjectByName('table').clone();keep(tb);tb.position.set(sx,0,sz+.9);this.g.add(tb);
  const sg=canvas(512,320,(g)=>{g.fillStyle='#efece4';g.fillRect(0,0,512,320);g.fillStyle='#ff5a0a';g.fillRect(0,0,512,74);g.fillStyle='#16181a';g.font='700 50px "Barlow Condensed",sans-serif';g.textAlign='center';g.fillText(st.org+'  '+(st.set||st.id),256,55);let z=86;g.font=`700 ${z}px "Barlow Condensed",sans-serif`;while(g.measureText(st.name).width>470)g.font=`700 ${--z}px "Barlow Condensed",sans-serif`;g.fillText(st.name,256,190);g.font='600 42px "Barlow Condensed",sans-serif';g.fillText(st.rounds+' rounds, '+st.method,256,268)}),sm=new T.Mesh(new T.BoxGeometry(1,.62,.02),[this.pine,this.pine,this.pine,this.pine,std(0xffffff,.8,0,{map:ctex(sg)}),this.pine]);sm.castShadow=true;sm.position.set(W-1.5,1.15,-front*F+.2);sm.rotation.y=-.75;this.g.add(sm);for(const k of[-.42,.42]){const p=this.mesh(new T.BoxGeometry(.04,1.45,.03).translate(k,.72,-.02),this.pine);p.position.copy(sm.position).setY(0);p.rotation.y=-.75}}
 tape(){for(const t of this.targets){t.holes.forEach(h=>t.q.remove(h));t.holes=[]}for(const s of this.steel_){s.down=false;s.a=s.va=0;s.o.rotation.x=0;(s.sp||[]).forEach(x=>s.o.remove(x));s.sp=[]}}
 /* ---------- bullets ---------- returns {hits, steel, solid, p} */
 shoot(o,d){let best=1e9,kind='berm';const take=(t,k)=>{if(t>.05&&t<best){best=t;kind=k}};
  if(d.y<-1e-4)take(-o.y/d.y,'dirt');
  for(const w of this.walls){const ex=w.bx-w.ax,ez=w.bz-w.az,den=d.x*ez-d.z*ex;if(Math.abs(den)<1e-7)continue;const qx=w.ax-o.x,qz=w.az-o.z,t=(qx*ez-qz*ex)/den,u=(qx*d.z-qz*d.x)/den,y=o.y+d.y*t;if(t<=0||u<0||u>1||y>w.h+.02)continue;if(w.port){const c=(u-.5)*w.L;if(c>w.port[0]&&c<w.port[1]&&y>w.port[2]&&y<w.port[3])continue}take(t,'wall')}
  for(const b of this.barrels){const fx=o.x-b.x,fz=o.z-b.z,a=d.x*d.x+d.z*d.z,B=fx*d.x+fz*d.z,c=fx*fx+fz*fz-b.r*b.r,q=B*B-a*c;if(q<0)continue;const t=(-B-Math.sqrt(q))/a;if(t>0&&o.y+d.y*t<b.h)take(t,'wall')}
  {/* dirt: walk the ray until it is under the slope */const W=this.W,D=this.D;for(let t=1;t<90;t+=.15){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,out=Math.max(Math.abs(x)-W,-D-z);if(out>0&&y<Math.min(3.4,out*.88)){take(t,'berm');break}}}
  const L=[];const P=V();for(const t of this.targets){const dn=d.dot(t.n);if(Math.abs(dn)<1e-4)continue;const k=P.copy(t.c).sub(o).dot(t.n)/dn;if(k<=.05||k>best+.03)continue;const p=o.clone().addScaledVector(d,k),l=p.clone().applyMatrix4(t.inv_),x=l.x*100,y=l.y*100+t.K.h/2,z=zoneAt(t,x,y);if(z!==null)L.push({k,t,x,y,z,p,l,back:dn>0})}
  for(const s of this.steel_){if(s.down)continue;const k=(s.o.position.z+.01-o.z)/d.z;if(!(k>.05)||k>best+.03)continue;const x=(o.x+d.x*k-s.o.position.x)/.0254,y=(o.y+d.y*k-s.y)/.0254;if(popHit(s.k,x,y))L.push({k,s,p:o.clone().addScaledVector(d,k),x,y})}
  L.sort((a,b)=>a.k-b.k);const out={hits:[],steel:null,kind,p:o.clone().addScaledVector(d,Math.min(best,120)),t:best};
  for(const h of L){if(h.s){out.steel=h.s.id;out.sobj=h.s;h.s.down=true;h.s.va=1.1;const m=new T.Mesh(new T.PlaneGeometry(.11,.11),this.splatM);m.position.set(h.x*.0254,h.y*.0254,.0125);h.s.o.add(m);(h.s.sp=h.s.sp||[]).push(m);out.kind='steel';out.p=h.p;out.t=h.k;break}
   if(h.back){out.kind='paper';out.p=h.p;break}const m=new T.Mesh(this.holeG,this.holeM);m.userData.keep=1;m.position.set(h.l.x,h.l.y,.0015);m.rotation.z=Math.random()*6;h.t.q.add(m);h.t.holes.push(m);out.hits.push({id:h.t.id,ns:!!h.t.ns,z:h.z,head:isHead(h.t,h.y),x:h.x,y:h.y,i:this.targets.indexOf(h.t)});out.kind='paper';out.p=h.p;out.t=h.k;
   /* cardboard stops the bullet for scoring, unless it only nicked the edge */
   const c=zoneAt(h.t,h.x,h.y),inside=insideOut(h.t,h.x,h.y);if(inside)break;void c}
  return out}
 /* how far a sideways lean can go before the head meets a wall */
 clear(x,z,dx,dz,y){let m=1;const t=(a)=>{if(a>0&&a<m)m=a};for(const w of this.walls){if(y>w.h)continue;const ex=w.bx-w.ax,ez=w.bz-w.az,den=dx*ez-dz*ex;if(Math.abs(den)<1e-9)continue;const qx=w.ax-x,qz=w.az-z,k=(qx*ez-qz*ex)/den,u=(qx*dz-qz*dx)/den;if(u>=-.02&&u<=1.02)t(k)}for(const b of this.barrels){const fx=x-b.x,fz=z-b.z,a=dx*dx+dz*dz,B=fx*dx+fz*dz,c=fx*fx+fz*fz-(b.r+.1)**2,q=B*B-a*c;if(q>0)t((-B-Math.sqrt(q))/a)}return m}
 /* keep feet out of walls and barrels */
 push(p,r=.24){for(const w of this.walls){const ex=w.bx-w.ax,ez=w.bz-w.az,t=Math.max(0,Math.min(1,((p.x-w.ax)*ex+(p.z-w.az)*ez)/(w.L*w.L))),x=p.x-w.ax-ex*t,z=p.z-w.az-ez*t,l=Math.hypot(x,z);if(l<r&&l>1e-5){p.x+=x/l*(r-l);p.z+=z/l*(r-l)}}for(const b of this.barrels){const x=p.x-b.x,z=p.z-b.z,l=Math.hypot(x,z),R=b.r+r-.04;if(l<R&&l>1e-5){p.x+=x/l*(R-l);p.z+=z/l*(R-l)}}}
 tick(dt){for(const s of this.steel_)if(s.down&&s.a<1.5){s.va+=dt*9*Math.sin(.15+s.a);s.a=Math.min(1.5,s.a+s.va*dt);if(s.a>=1.5&&!s.hit){s.hit=1;this.onClank?.(s)}s.o.rotation.x=-s.a}}
}
const insideOut=(t,x,y)=>{const P=t.K.out;let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[m,n]=P[j];if((b>y)!==(n>y)&&x<(m-a)*(y-b)/(n-b)+a)c=!c}if(!c)return false;let m=1e9;for(let i=0;i<P.length;i++){const[a,b]=P[i],[e,f]=P[(i+1)%P.length],u=e-a,v=f-b,k=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(x-a-k*u,y-b-k*v))}return m>.45};

/* ---------- the plan view, drawn from the same numbers ---------- downrange points right */
export const drawPlan=(c,st,big)=>{const g=c.getContext('2d'),w=c.width,h=c.height,X=[],D=[];for(const r of st.area.rects){X.push(r[0],r[1]);D.push(r[2],r[3])}for(const t of st.targets){X.push(t.x-1,t.x+1);D.push(t.d+1)}for(const s of st.steel||[]){X.push(s.x-.5,s.x+.5);D.push(s.d+1)}for(const q of st.walls||[]){X.push(q.x1,q.x2);D.push(q.d1,q.d2)}for(const b of st.barrels||[])X.push(b[0]-1,b[0]+1);
 const x0=Math.min(...X),x1=Math.max(...X),d0=Math.min(...D),d1=Math.max(...D),pad=.09,k=Math.min(w*(1-2*pad)/(d1-d0),h*(1-2*pad)/(x1-x0),big?w/26:w/12),ox=w/2-(d0+d1)/2*k,oy=h/2-(x0+x1)/2*k,px=d=>ox+d*k,py=x=>oy+x*k,lw=Math.max(big?2:5,w/220),line=(a,b,e,f)=>{g.beginPath();g.moveTo(px(b),py(a));g.lineTo(px(f),py(e));g.stroke()},F=Math.max(15,w/(big===2?24:42));
 g.clearRect(0,0,w,h);if(big){g.strokeStyle='#ffffff14';g.lineWidth=1;const s=3;for(let d=Math.ceil(-ox/k/s)*s;px(d)<w;d+=s){g.beginPath();g.moveTo(px(d),0);g.lineTo(px(d),h);g.stroke()}for(let x=Math.ceil(-oy/k/s)*s;py(x)<h;x+=s){g.beginPath();g.moveTo(0,py(x));g.lineTo(w,py(x));g.stroke()}g.fillStyle='#b9bbb6';g.font=`500 ${F*.9}px Barlow,sans-serif`;g.textAlign='left';g.fillText('One square is one yard',14,h-14);g.textAlign='right';g.fillText('Downrange \u2192',w-14,h-14)}
 g.fillStyle='#ff5a0a26';for(const r of st.area.rects)g.fillRect(px(r[2]),py(r[0]),(r[3]-r[2])*k,(r[1]-r[0])*k);g.strokeStyle='#ff5a0a';g.lineWidth=lw;g.lineCap='round';for(const e of st.faults||st.area.rects.flatMap(([a,b,c,d])=>[[a,c,b,c],[a,d,b,d],[a,c,a,d],[b,c,b,d]]))line(...e);
 g.strokeStyle='#8fa0aa';g.lineWidth=lw*1.4;for(const q of st.walls||[])line(q.x1,q.d1,q.x2,q.d2);g.fillStyle='#3f86cf';for(const b of st.barrels||[]){g.beginPath();g.arc(px(b[1]),py(b[0]),Math.max(4,.96*k),0,7);g.fill()}
 const hw=big?.74:Math.max(.74,7/k);for(const ns of[0,1])for(const t of st.targets){if(!!t.ns!==!!ns||t.row==='low')continue;const a=(t.yaw||0)*PI/180,x=t.x+(t.off?t.off[0]/30.48*Math.cos(a):0),d=t.d-(ns?4/k:0),c_=Math.cos(a)*hw,s_=Math.sin(a)*hw;g.strokeStyle=ns?'#f4f2ea':'#d6a566';g.lineWidth=lw*(ns?1.3:2.2);line(x-c_,d-s_,x+c_,d+s_);if(big&&!ns){g.fillStyle='#efece4';g.font=`600 ${F}px "Barlow Condensed",sans-serif`;g.textAlign='left';g.fillText(t.row?t.id+' and '+'T'+(+t.id.slice(1)+1):t.id,px(d)+lw*3+4,py(x)+F*.35)}}
 g.fillStyle='#dfe3e6';for(const s of st.steel||[]){g.beginPath();g.arc(px(s.d),py(s.x),Math.max(big?6:8,.35*k),0,7);g.fill();if(big){g.font=`600 ${F}px "Barlow Condensed",sans-serif`;g.textAlign='left';g.fillText(s.id,px(s.d)+.35*k+8,py(s.x)+F*.35)}}
 const S=st.start;g.fillStyle='#fff';g.beginPath();g.arc(px(S.d),py(S.x),Math.max(big?6:8,.4*k),0,7);g.fill()};
