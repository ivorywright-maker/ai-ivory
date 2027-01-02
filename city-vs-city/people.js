// People: real scanned-style humans, motion-captured legs, and arms solved so both hands hold the weapon.
import * as T from 'three';
const v=()=>new T.Vector3(),q=()=>new T.Quaternion();
const a=v(),b=v(),c=v(),d=v(),e=v(),q1=q(),q2=q(),m4=new T.Matrix4();
const wq=(o,t)=>o.getWorldQuaternion(t);
/* put a world-space rotation in front of a bone's current one */
const spin=(o,rot)=>{wq(o,q1).premultiply(rot);wq(o.parent,q2).invert();o.quaternion.copy(q2.multiply(q1));o.updateMatrixWorld(true)};
const axis=v(),rot=q();
export const spinAxis=(o,ax,ang)=>spin(o,rot.setFromAxisAngle(ax,ang));
const basis=(f,s,out)=>{const x=f.clone().normalize(),z=x.clone().cross(s).normalize(),y=z.clone().cross(x);return out.setFromRotationMatrix(m4.makeBasis(x,y,z))};
export const rig=(root)=>{const B={};root.traverse(o=>{if(o.isBone||/^Bip01/.test(o.name))B[o.name.replace(/^Bip01_?/,'')||'root']=o});root.updateMatrixWorld(true);
 const H={};for(const s of['L','R']){const h=B[s+'_Hand'],p=n=>h.worldToLocal(B[`${s}_Finger${n}`].getWorldPosition(v()));const f=p(2).clone().add(p(3)).normalize(),side=p(1).clone().sub(p(4)).normalize();H[s]={f,side,q:basis(f,side,q()).invert()}}
 return{B,H,root}};
/* close the fingers around a grip once; clips never touch the fingers after this */
export const grip=(r,s,trigger)=>{const{B,H}=r,h=B[s+'_Hand'];r.root.updateMatrixWorld(true);wq(h,q1);const F=H[s].f.clone().applyQuaternion(q1),S=H[s].side.clone().applyQuaternion(q1),palm=F.clone().cross(S).multiplyScalar(s==='R'?-1:1).normalize(),ax=F.clone().cross(palm).normalize();
 for(let n=1;n<5;n++){const k=n===1&&trigger?[.18,.55,.35]:[.95+.05*n,1.25,.7];['','1','2'].forEach((x,i)=>{const o=B[`${s}_Finger${n}${x}`];if(o)spinAxis(o,ax,k[i])})}
 const t=B[s+'_Finger0'];if(t){const n=S.clone().cross(F).normalize(),t1=B[s+'_Finger01'],t2=B[s+'_Finger02'];spinAxis(t,n,.75);spinAxis(t,F,s==='R'?-.35:.35);if(t1)spinAxis(t1,n,.25);if(t2)spinAxis(t2,n,.3)}};
const from=v(),to=v();
const point=(o,cur,want)=>spin(o,rot.setFromUnitVectors(from.copy(cur).normalize(),to.copy(want).normalize()));
/* two-bone arm: shoulder, elbow, wrist to target, elbow pushed toward pole */
const wrist=v(),HQ=q();
export const arm=(r,s,palmPos,F,S,pole,back=.085)=>{const{B,H}=r,u=B[s+'_UpperArm'],f=B[s+'_Forearm'],h=B[s+'_Hand'];
 wrist.copy(palmPos).addScaledVector(F,-back);
 u.getWorldPosition(a);f.getWorldPosition(b);h.getWorldPosition(c);const l1=a.distanceTo(b),l2=b.distanceTo(c);d.copy(wrist).sub(a);const L=Math.min(d.length(),(l1+l2)*.998);d.normalize();
 const x=(l1*l1-l2*l2+L*L)/(2*L),y=Math.sqrt(Math.max(0,l1*l1-x*x));e.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
 const el=v().copy(a).addScaledVector(d,x).addScaledVector(e,y);point(u,b.sub(a),el.clone().sub(a));
 f.getWorldPosition(b);h.getWorldPosition(c);point(f,c.sub(b),v().copy(a).addScaledVector(d,L).sub(b));
 basis(F,S,HQ).multiply(H[s].q);wq(h.parent,q2).invert();h.quaternion.copy(q2.multiply(HQ));h.updateMatrixWorld(true)};

const Fw=v(),Sd=v(),Fa=v();
const leg=(th,ca,ft,tgt,fq,pole)=>{const A=th.getWorldPosition(v()),K=ca.getWorldPosition(v()),C=ft.getWorldPosition(v()),l1=A.distanceTo(K),l2=K.distanceTo(C),D=tgt.clone().sub(A),L=Math.min(D.length(),(l1+l2)*.999);D.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),y=Math.sqrt(Math.max(0,l1*l1-x*x)),E=pole.clone().addScaledVector(D,-pole.dot(D)).normalize(),kn=A.clone().addScaledVector(D,x).addScaledVector(E,y);
 point(th,K.clone().sub(A),kn.clone().sub(A));ca.getWorldPosition(K);ft.getWorldPosition(C);point(ca,C.clone().sub(K),A.clone().addScaledVector(D,L).sub(K));wq(ft.parent,q2).invert();ft.quaternion.copy(q2.multiply(fq));ft.updateMatrixWorld(true)};
/* clips: keep the hips' height and lean, drop the forward travel, drop fingers and helpers */
export const cleanClip=(clip,keep)=>{const t=[];for(const k of clip.tracks){const[n,p]=k.name.split(/\.(?=[^.]+$)/);if(!keep.has(n)||/Finger|Hand|Mouth|Eye|Lip|Jaw|Cheek|brow|Nose|Tongue|Caninus|Masseter/i.test(n)||p==='scale')continue;const c=k.clone();if(p==='position'){if(n!=='Bip01')continue;const w=c.values=Float32Array.from(c.values);for(let i=0;i<w.length;i+=3)w[i]=w[i+2]=0}t.push(c)}return new T.AnimationClip(clip.name,clip.duration,t)};

export class Person{
 constructor(gltf,clips,scene){this.g=new T.Group();this.m=gltf.scene;this.g.add(this.m);scene.add(this.g);this.m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.material.envMapIntensity=.9;if(o.material.normalScale)o.material.normalScale.set(.9,.9)}});
  this.r=rig(this.m);grip(this.r,'R',true);grip(this.r,'L');this.mix=new T.AnimationMixer(this.m);this.a={};for(const k in clips){const x=this.a[k]=this.mix.clipAction(clips[k]);x.play();x.setEffectiveWeight(k==='idle'?1:0)}this.w={idle:1,walk:0,run:0,crouch:0};this.legs=0;this.low=0;this.fall=0;this.mix.update(Math.random()*2)}
 /* yaw/pitch = where they aim, vx/vz = how they move, ready = weapon up */
 update(dt,o){const r=this.r,B=r.B,sp=Math.hypot(o.vx,o.vz),fx=-Math.sin(o.yaw),fz=-Math.cos(o.yaw);let back=1,want=o.yaw;
  if(sp>.4&&!o.dead){want=Math.atan2(-o.vx,-o.vz);let df=Math.atan2(Math.sin(want-o.yaw),Math.cos(want-o.yaw));if(Math.abs(df)>1.75){want+=Math.PI;back=-1}}
  let dl=Math.atan2(Math.sin(want-this.legs),Math.cos(want-this.legs));this.legs+=dl*Math.min(1,dt*9);
  const W={idle:0,walk:0,run:0,crouch:0};if(o.dead)W.idle=1;else if(sp<.4)W.idle=1;else if(sp<2.6){W.walk=Math.min(1,(sp-.2)/1.1);W.idle=1-W.walk}else{W.run=Math.min(1,(sp-2.2)/1.4);W.walk=1-W.run}
  for(const k in W){this.w[k]+=(W[k]-this.w[k])*Math.min(1,dt*9);this.a[k]?.setEffectiveWeight(this.w[k])}
  this.a.walk.timeScale=back*Math.max(.6,sp/1.45);this.a.run.timeScale=back*Math.max(.7,sp/3.9);this.mix.update(dt);
  this.g.position.set(o.x,o.y,o.z);this.g.rotation.set(0,this.legs+Math.PI,0);
  if(o.dead){this.fall=Math.min(1,this.fall+dt*(1.1+this.fall*3.2));const t=this.fall*this.fall*(3-2*this.fall),k=this.k||(this.k={dir:Math.random()<.6?-1:1,l:Math.random()});
   axis.set(Math.cos(this.legs),0,-Math.sin(this.legs));this.g.quaternion.premultiply(rot.setFromAxisAngle(axis,k.dir*t*1.5));this.g.position.y+=t*.13;this.g.updateMatrixWorld(true);
   const bend=Math.sin(Math.min(1,this.fall*1.3)*Math.PI)*.8+t*.35;spinAxis(B.L_Thigh,axis,bend*(.5+k.l*.5));spinAxis(B.L_Calf,axis,-bend*1.3);spinAxis(B.R_Calf,axis,-bend*.7);spinAxis(B.Spine1,axis,k.dir*-.2*t);const up=c.set(0,1,0);spinAxis(B.L_UpperArm,axis,-.9*t*k.dir);spinAxis(B.R_UpperArm,axis,-1.3*t*k.dir);if(o.gun){o.gun.visible=this.fall<.35}return}
  this.fall=0;this.k=null;this.g.updateMatrixWorld(true);
  /* trained stance: feet stay planted where the clip put them while the hips drop and the knees take the bend */
  if(o.tac){const lo=this.low+=((o.low||0)-this.low)*Math.min(1,dt*6),rd=o.ready,idle=this.w.idle,F=Fw.set(-Math.sin(this.legs),0,-Math.cos(this.legs)),S=Sd.set(-F.z,0,F.x),drop=.045+.075*rd+lo*.36;
   const feet=['L','R'].map((s,i)=>{const f=B[s+'_Foot'],p=f.getWorldPosition(v()),k=idle*(.5+.5*rd);p.addScaledVector(F,(i?-.15-.16*lo:.16+.1*lo)*k).addScaledVector(S,(i?.07:-.07)*k);return{f,p,q:wq(f,q())}});
   this.g.position.y-=drop;this.g.updateMatrixWorld(true);['L','R'].forEach((s,i)=>leg(B[s+'_Thigh'],B[s+'_Calf'],feet[i].f,feet[i].p,feet[i].q,F))}
  /* turn the chest onto the target while the hips follow the feet */
  let tw=Math.atan2(Math.sin(o.yaw-this.legs),Math.cos(o.yaw-this.legs));tw=Math.max(-1.7,Math.min(1.7,tw))-.32*o.ready;const up=new T.Vector3(0,1,0),right=new T.Vector3(-fz,0,fx);
  for(const n of['Spine','Spine1','Spine2'])if(B[n])spinAxis(B[n],up,tw/3);const p=o.pitch*.55-.08*o.ready-(o.tac?.1+.16*o.ready+.12*this.low:0);for(const n of['Spine1','Spine2'])if(B[n])spinAxis(B[n],right,p/2);
  spinAxis(B.Neck,up,.32*o.ready*.5);spinAxis(B.Head,up,.32*o.ready*.5);spinAxis(B.Head,right,o.pitch*.4+(o.tac?.1+.14*o.ready+.1*this.low:0));if(o.scan)spinAxis(B.Head,up,o.scan);
  /* weapon to shoulder, then hands to weapon */
  if(o.gun){const g=o.gun,rd=o.ready,ya=o.yaw+(o.tac?0:(1-rd)*.55),pi=o.pitch*rd-(1-rd)*(o.tac?.85:.62);const sh=B.R_UpperArm.getWorldPosition(v()),hd=B.Head.getWorldPosition(v());g.rotation.set(pi,ya,0,'YXZ');g.updateMatrixWorld(true);
   const f=new T.Vector3(0,0,-1).applyQuaternion(g.quaternion),u=new T.Vector3(0,1,0).applyQuaternion(g.quaternion),rt=new T.Vector3(1,0,0).applyQuaternion(g.quaternion);
   if(o.tac)sh.addScaledVector(up,.02-.17*(1-rd)).addScaledVector(Fa.set(-Math.sin(o.yaw),0,-Math.cos(o.yaw)),.1*(1-rd));g.position.copy(sh).addScaledVector(f,g.userData.reach?.26+(g.userData.reach-.26)*rd:.36).addScaledVector(rt,g.userData.reach?-.16:-.07).addScaledVector(u,.035*rd-.1*(1-rd));g.visible=true;g.updateMatrixWorld(true);
   const P=g.userData.grips;arm(r,'R',g.localToWorld(v().copy(P.R)),f.clone().addScaledVector(u,-.18).normalize(),u.clone().addScaledVector(f,.18),rt.clone().multiplyScalar(.55).addScaledVector(up,-1));arm(r,'L',g.localToWorld(v().copy(P.L)),f.clone().addScaledVector(u,.12).addScaledVector(rt,.25).normalize(),u.clone(),rt.clone().multiplyScalar(-.45).addScaledVector(up,-1))}}
}
