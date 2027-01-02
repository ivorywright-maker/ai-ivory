// Stand By: the courses of fire and the scoring. Nothing in this file draws anything, so the numbers can be checked on their own.
// Every distance is in feet, copied from the published stage diagrams. x = right of the centerline, d = downrange from the front of the box.
export const FT=.3048,TW=45/30.48; // one foot in metres, one target width (45 cm) in feet
const IN=2.54;
/* ---------- targets: outlines and scoring lines in centimetres, y up from the bottom edge ---------- */
export const TGT={
 // USPSA cardboard, rulebook appendix B1
 u:{h:75,sh:60,out:[[-7.5,75],[7.5,75],[7.5,60],[17.5,60],[22.5,55],[22.5,15],[15,0],[-15,0],[-22.5,15],[-22.5,55],[-17.5,60],[-7.5,60]],
  zones:[['A',[[-7.5,55],[7.5,55],[7.5,27],[-7.5,27]]],['A',[[-5,72.5],[5,72.5],[5,67.5],[-5,67.5]]],['C',[[-7.5,75],[7.5,75],[7.5,60],[15,55],[15,27],[10,15],[-10,15],[-15,27],[-15,55],[-7.5,60]]]],rest:'D',border:.5},
 // IPSC cardboard, rulebook appendix B1
 i:{h:57,sh:57,out:[[-7.5,57],[7.5,57],[22.5,38],[22.5,19],[7.5,0],[-7.5,0],[-22.5,19],[-22.5,38]],
  zones:[['A',[[-2.5,54.5],[2.5,54.5],[7.5,38],[7.5,29.5],[2.5,22],[-2.5,22],[-7.5,29.5],[-7.5,38]]],['C',[[-7.5,57],[7.5,57],[15,38],[15,23.5],[5,12],[-5,12],[-15,23.5],[-15,38]]]],rest:'D',border:.5},
 // IDPA cardboard: 18 x 30 in, 6 in head with a 4 in circle, 8 in body circle; the outer lines are traced from IDPA's own classifier sheet
 d:{h:30*IN,sh:24*IN,out:[[-3,30],[3,30],[3,24],[5.7,24],[9,21.8],[9,6],[5.75,0],[-5.75,0],[-9,6],[-9,21.8],[-5.7,24],[-3,24]].map(p=>p.map(v=>v*IN)),
  zones:[['0',{c:[0,15*IN],r:4*IN}],['0',{c:[0,27*IN],r:2*IN}],['1',[[-3,30],[3,30],[3,24],[-3,24]].map(p=>p.map(v=>v*IN))],['1',[[-3.9,24],[3.9,24],[6,21.8],[6,9],[4,6],[-4,6],[-6,9],[-6,21.8]].map(p=>p.map(v=>v*IN))]],rest:'3',border:.5}};
/* steel: rulebook appendix B2, inches */
export const POP={full:{r:6,cy:27.38,tr:3,top:11.63,bw:8,nw:6},mini:{r:4,cy:18.25,tr:2,top:7.75,bw:5.38,nw:4}};
const inPoly=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[m,n]=P[j];if((b>y)!==(n>y)&&x<(m-a)*(y-b)/(n-b)+a)c=!c}return c};
const segD=(x,y,a,b,c,d)=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));return Math.hypot(x-a-t*u,y-b-t*v)};
const edgeD=(P,x,y)=>{let m=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];m=Math.min(m,segD(x,y,a[0],a[1],b[0],b[1]))}return m};
const touches=(s,x,y,r)=>s.c?Math.hypot(x-s.c[0],y-s.c[1])<=s.r+r:inPoly(s,x,y)||edgeD(s,x,y)<=r;
export const BR=.45; // half the width of a 9 mm hole, in cm
/* hit at (x,y) cm on a target: null = clean miss, '' = paper but no score (border or hard cover), or the zone. A hole that touches a line takes the better zone. */
export const zoneAt=(t,x,y)=>{const K=TGT[t.t];if(!inPoly(K.out,x,y)&&edgeD(K.out,x,y)>BR)return null;
 if(t.hc&&t.hc.every(([ax,s,v])=>s*((ax==='x'?x:y)-v)>BR))return'';
 if(!inPoly(K.out,x,y)||edgeD(K.out,x,y)<K.border-BR)return'';
 for(const[z,s]of K.zones)if(touches(s,x,y,BR))return z;return K.rest};
export const isHead=(t,y)=>t.t!=='i'&&y>=TGT[t.t].sh;

/* ---------- helpers for the layouts ---------- */
const H=TW/2,box=(id='A')=>({rects:[[-1.5,1.5,-3,0]],label:id});
const u=(id,x,d,h,o={})=>({id,t:'u',x,d,h,ref:'sh',need:2,...o}); // h = feet to the shoulders
const ns=(x,d,h,o={})=>({id:'NS',t:'u',ns:true,x,d,h,ref:'sh',...o});
const inv=(x,d,yb,o={})=>({id:'NS',t:'u',ns:true,x,d:d-.04,inv:true,yb,nostand:true,...o}); // upside-down no-shoot, yb = height of its top (wide) edge
const A_TOP=55,cm=v=>v/30.48;
const wall=(x1,d1,x2,d2,o={})=>({x1,d1,x2,d2,h:6,...o});
const V='Virginia Count',C='Comstock',L='Limited';
const PDF='https://storage.uspsa.org/classifiers/',YT=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);

export const STAGES=[
/* ============ USPSA ============ */
{id:'99-11',org:'USPSA',name:'El Presidente',by:'Jeff Cooper',method:V,rounds:12,points:60,hhf:10.596,
 brief:'Three targets, ten yards. Start with your back to them and your hands up. On the beep, turn and draw, put two on each, reload, then two more on each.',
 area:box(),start:{x:0,d:-2.8,up:true},hands:'Hands above shoulders',
 targets:[-1,0,1].map((k,i)=>u('T'+(i+1),k*(3+TW),30,5,{need:4})),
 strings:[{phases:[{n:6,per:2},{n:6,per:2}]}],pdf:PDF+'99/99-11.pdf',yt:'https://www.youtube.com/watch?v=MGso9APaN-U'},
{id:'06-03',org:'USPSA',name:'Can You Count',by:'Mark Ramsey and John Golson',method:V,rounds:20,points:100,hhf:14.829,
 brief:'Close and very fast. First string: five on the left outside target, reload, five on the left inside one. Second string: the same on the right, inside then outside.',
 area:box(),start:{x:0,d:-1.5},hands:'Hands at sides',
 targets:[u('T1',-(4+H*Math.SQRT1_2),6,4,{yaw:45,need:5}),u('T2',-(1+H),10,5,{need:5}),u('T3',1+H,10,5,{need:5}),u('T4',4+H*Math.SQRT1_2,6,4,{yaw:-45,need:5}),
  ns(-(4+H*Math.SQRT1_2),6,4,{yaw:45,off:[-30,0,2],nostand:true}),ns(4+H*Math.SQRT1_2,6,4,{yaw:-45,off:[30,0,2],nostand:true})],
 strings:[{only:['T1','T2'],phases:[{n:5,one:true},{n:5,one:true}]},{only:['T3','T4'],phases:[{n:5,one:true},{n:5,one:true}]}],pdf:PDF+'06/06-03.pdf',yt:YT('USPSA classifier 06-03 Can You Count')},
{id:'13-01',org:'USPSA',name:'Disaster Factor',by:'Robert Porter',method:V,rounds:12,points:60,
 brief:'Three stacks: a high target, a white no-shoot across the middle, a low target. Turn and draw, shoot the whole top row or the whole bottom row, reload, then shoot the other row.',
 area:box(),start:{x:0,d:-2.8,up:true},hands:'Hands above shoulders',
 targets:[-1,0,1].flatMap((k,i)=>{const x=k*(.75+TW);return[u('T'+(2*i+1),x,31,5.5,{row:'top'}),ns(x,31-.04,55/12,{nostand:true}),u('T'+(2*i+2),x,31-.08,(55-7.5)/12,{row:'low',nostand:true})]}),
 strings:[{phases:[{n:6,per:2,row:true},{n:6,per:2,row:true}]}],pdf:PDF+'13/13-01.pdf',yt:YT('USPSA classifier 13-01 Disaster Factor')},
{id:'08-03',org:'USPSA',name:'Six',by:'1911 Design Team',method:C,rounds:6,points:30,hhf:10.666,
 brief:'Six shots, no reload, nowhere to hide. Turn and draw, two on each half-black target, and knock down both steel poppers. The small one stands right in front of the big one.',
 area:box(),start:{x:0,d:-2.8,up:true},hands:'Hands above shoulders',
 targets:[u('T1',-(6+H),15,5,{hc:[['x',-1,-7.5]]}),u('T2',6+H,21,5,{hc:[['x',1,7.5]]})],
 steel:[{id:'PP1',k:'full',x:0,d:36},{id:'MP1',k:'mini',x:0,d:30}],
 strings:[{phases:[{n:6}]}],pdf:PDF+'08/08-03.pdf',yt:YT('USPSA classifier 08-03 Six')},
{id:'19-01',org:'USPSA',name:'Hi-Jinx',by:'David Jenkins',method:C,rounds:12,points:60,hhf:9.818,
 brief:'Six targets in a row, eleven yards out, with a wall in the way. Shoot what you can see, slide across the box, and find the rest. Upside-down no-shoots guard the two ends.',
 area:{rects:[[-8,8,-4,0]]},start:{x:0,d:-2},hands:'Wrists below belt',
 targets:[...[-9.69,-6.214,-2.738,2.738,6.214,9.69].map((x,i)=>u('T'+(i+1),x,33,5,{ref:'top'})),inv(-9.69,33,5-cm(75-38)),inv(9.69,33,5-cm(75-38))],
 walls:[wall(-4,21,4,21)],
 strings:[{phases:[{n:12}]}],pdf:PDF+'19/19-01.pdf',yt:YT('USPSA classifier 19-01 Hi Jinx')},
{id:'20-01',org:'USPSA',name:'Wish You Were Here',by:'USPSA',method:C,rounds:12,points:60,hhf:8.327,
 brief:'A wide, shallow box behind two walls with a gap in the middle. Work the gap and both ends for five targets and two far poppers.',
 area:{rects:[[-10,10,-4,0]]},start:{x:0,d:-3.5},hands:'Wrists below belt',
 targets:[-(1+1.5*TW+10+H),-(1+TW),0,1+TW,1+1.5*TW+10+H].map((x,i)=>u('T'+(i+1),x,20,5,{ref:'top'})).concat([inv(0,20,5-cm(75-A_TOP)-5/12)]),
 steel:[{id:'P1',k:'full',x:-11,d:30},{id:'P2',k:'full',x:11,d:30}],
 walls:[wall(-10,4,-2,4),wall(2,4,10,4),wall(-2,4,-2,12),wall(2,4,2,12)],
 strings:[{phases:[{n:12}]}],pdf:PDF+'20/20-01.pdf',yt:YT('USPSA classifier 20-01 Wish You Were Here')},
{id:'22-01',org:'USPSA',name:'Righty Tighty',by:'USPSA',method:C,rounds:18,points:90,
 brief:'Nine targets in three groups, hidden by walls. Press into the back corners to see the sides, and use the front gap for the middle. The last three targets you shoot must be strong hand only.',
 area:{rects:[[-6,6,-19,0]]},start:{x:0,d:-8},hands:'Wrists below belt',
 targets:[...[0,1,2].map(i=>u('L'+(i+1),-(7+H+i*(1+TW)),0,5)),...[0,1,2].map(i=>u('R'+(i+1),7+H+i*(1+TW),0,5)),...[0,1,2].map(i=>u('M'+(i+1),4-H-i*(2+TW),10+4*i,5)),
  inv(-(7+H+2*(1+TW)),0,5-8/12),inv(7+H+2*(1+TW),0,5-8/12),inv(4-H-(2+TW),14,5-8/12)],
 walls:[wall(-6,0,2,0),wall(-6,-16,-6,-8),wall(-6,-8,-6,0),wall(6,-16,6,-8),wall(6,-8,6,0)],
 faults:[[2,0,6,0],[-6,-16,-6,-19],[-6,-19,6,-19],[6,-19,6,-16]],lastSHO:3,
 strings:[{phases:[{n:18}]}],pdf:PDF+'22/22-01.pdf',yt:YT('USPSA classifier 22-01 Righty Tighty')},
{id:'09-10',org:'USPSA',name:"Life's Little Problems",by:'US Nationals Design Team',method:C,rounds:12,points:60,hhf:11.872,
 brief:'Close targets, awkward wall. Two are only visible through a low port, so you have to get down. The other four are around the left and right edges, two of them behind no-shoots.',
 area:{rects:[[-4,4,-4,0]]},start:{x:0,d:-3.6},hands:'Hands at sides',
 targets:[u('T1',-14+H,11,5,{roll:38,off:[-27,-2,-2]}),u('T2',-(8+H),8,5),u('T3',-3.1,8,32/12),u('T4',3.1,8,32/12),u('T5',8+H,8,5),u('T6',14+H,11,5),
  ns(-14+H,11,5,{}),ns(8+H,8,5,{off:[30,0,2],nostand:true})],
 walls:[wall(-4,0,4,0,{h:8,solid:true,port:[-.75,.75,14/12,35/12]}),wall(-4,0,-4,8,{h:8,solid:true}),wall(4,0,4,8,{h:8,solid:true})],
 strings:[{phases:[{n:12}]}],low:true,pdf:PDF+'09/09-10.pdf',yt:YT("USPSA classifier 09-10 Life's Little Problems")},
{id:'26-02',org:'USPSA',name:'Darwinism',by:'Skyler Davis',method:C,rounds:14,points:70,
 brief:'New for 2026. Start with both hands on the wall marks, then work an L-shaped area. Every opening shows something different: six targets at odd angles, half of them painted black, and two mini poppers way out.',
 area:{rects:[[-20,0,-8,0],[-8,0,-.01,4]]},start:{x:-9,d:-1.2},hands:'Hands on the wall marks',
 targets:[['T1',-26.6,8,[-20,-8],[['x',-1,-2.5]]],['T2',-12-H,20],['T3',-10.9,10,[-16,0],[['y',-1,29.5]]],['T4',-6-H,20],['T5',8,10,[-8,4]],['T6',10+H,8,[0,-8],[['x',1,2.5]]]]
  .map(([id,x,d,aim,hc])=>({id,t:'i',x,d,h:5,ref:'top',need:2,hc,yaw:aim?Math.atan2(aim[0]-x,d-aim[1])*180/Math.PI:0})),
 steel:[{id:'P1',k:'mini',x:-1,d:32},{id:'P2',k:'mini',x:2,d:32}],
 walls:[wall(-16,0,-8,0),wall(-8,0,-8,8),wall(-22,0,-22,8),wall(-10,10,-10,18),wall(4,0,4,8),wall(4,8,8,8)],
 faults:[[0,-8,0,4],[-8,4,0,4],[-20,0,-16,0],[-20,-8,-20,0],[-20,-8,0,-8]],
 strings:[{phases:[{n:14}]}],pdf:PDF+'26/26-02%20Darwinism.pdf',yt:YT('USPSA classifier 26-02 Darwinism')},
/* ============ IDPA ============ distances are measured back from the targets */
{id:'5x5',org:'IDPA',name:'5x5 Classifier',by:'IDPA',method:L,rounds:25,
 brief:'One target, ten yards, four strings. Five shots. Five more with your strong hand only. Five, a slide-lock reload, and five. Then four to the body and one to the head.',
 area:{rects:[[-1.5,1.5,-33,-30]]},start:{x:0,d:-30.6},hands:'Hands at sides',
 targets:[{id:'T1',t:'d',x:0,d:0,h:5,ref:'top'}],
 strings:[{say:'Five shots, both hands',phases:[{n:5,b:5}]},{say:'Five shots, strong hand only',hand:'S',phases:[{n:5,b:5}]},{say:'Five shots, reload, five shots',load:5,phases:[{n:5,b:5},{n:5,b:5}]},{say:'Four body, one head',phases:[{n:5,b:4,h:1}]}],
 classes:[['Master',18.47],['Expert',22.93],['Sharpshooter',28.39],['Marksman',36.18],['Novice',1e9]],pdf:'https://idpa.com/documents/6/download',yt:'https://www.youtube.com/watch?v=mDYPXfDYgGE'},
...(()=>{const T=()=>[[-(6+1.5),6],[0,4],[6+1.5,5]].map(([x,h],i)=>({id:'T'+(i+1),t:'d',x,d:0,h,ref:'top'})),S=(n,name,o)=>({id:'72-'+n,org:'IDPA',set:'72',name,by:'IDPA',method:L,rounds:24,hands:'Hands at sides',targets:T(),pdf:'https://idpa.com/documents/9/download',yt:'https://www.youtube.com/watch?v=LF4khQ0U0Ok',...o}),two={b:2};
 return[
 S(1,'72-Round, Stage 1',{brief:'Seven yards, three targets at three heights. Two to each body, a slide-lock reload, two to each head. Then everyone once more strong hand only, and once more weak hand only.',
  area:{rects:[[-1.5,1.5,-24,-21]]},start:{x:0,d:-21.6},
  strings:[{say:'Two to each body, reload, two to each head',load:6,phases:[{n:6,b:2},{n:6,h:2}]},{say:'Two each, strong hand only',hand:'S',phases:[{n:6,b:2}]},{say:'Two each, weak hand only',hand:'W',out:true,phases:[{n:6,b:2}]}]}),
 S(2,'72-Round, Stage 2',{brief:'Ten yards with your back turned: two each, reload, two each. Then shoot while you walk toward the targets, and again while you back away.',
  area:{rects:[[-2,2,-34,-15]]},start:{x:0,d:-30.5},faults:[[-2,-15,2,-15],[-2,-30,2,-30]],
  strings:[{say:'Turn, two each, reload, two each',load:6,start:{x:0,d:-30.5,up:true},phases:[{n:6,b:2},{n:6,b:2}]},{say:'Two each while moving forward',move:1,start:{x:0,d:-30.5},phases:[{n:6,b:2}]},{say:'Two each while backing up',move:-1,start:{x:0,d:-15.5},phases:[{n:6,b:2}]}]}),
 S(3,'72-Round, Stage 3',{brief:'The long one. From behind a barricade at twenty yards: two each, reload, advance to the barrels at fifteen, two each. Then barrel to barrel. Stay behind cover and lean out to shoot.',
  area:{rects:[[-7,7,-66,-45]]},start:{x:0,d:-61.2},faults:[[-3.5,-45,-3.5,-49],[3.5,-45,3.5,-49]],
  walls:[wall(-1,-60,1,-60,{h:6,solid:true})],barrels:[[-4.46,-44.05],[4.46,-44.05]],
  strings:[{say:'Barricade, reload, then barrels',load:6,phases:[{n:6,b:2,cover:'P4'},{n:6,b:2,cover:'P5'}]},{say:'One barrel, reload, the other barrel',load:6,start:{x:-4.4,d:-46.4},phases:[{n:6,b:2,cover:'P5'},{n:6,b:2,cover:'P5x'}]}]})]})()
];
export const byId=Object.fromEntries(STAGES.map(s=>[s.id,s]));
export const IDPA72=[['Master',72],['Expert',95],['Sharpshooter',140],['Marksman or Novice',1e9]];
export const CLASS=p=>p>=95?'Grand Master':p>=85?'Master':p>=75?'A':p>=60?'B':p>=40?'C':'D';

/* where a target's bottom-centre sits, in feet, before offsets */
export const baseY=t=>t.inv?t.yb-cm(75-0)+0:t.h-cm(t.ref==='top'?TGT[t.t].h:TGT[t.t].sh);

/* ---------- scoring ---------- a shot: {t,string,phase,hand,hits:[{id,z,head,ns}],steel,foot,cover,moving} */
const PTS={A:5,C:3,D:1};
export const scoreUSPSA=(st,shots,times)=>{const r={A:0,C:0,D:0,M:0,NS:0,steel:0,notes:[],by:{}};let pts=0,pen=0;const P=(n,why)=>{if(n>0){pen+=10*n;r.notes.push([why,-10*n])}};
 const hits={};for(const s of shots)for(const h of s.hits){if(!h.z)continue;if(h.ns)r.NS++;else(hits[h.id]=hits[h.id]||[]).push(h.z)}
 let extra=0;for(const t of st.targets){if(t.ns)continue;const z=(hits[t.id]||[]).sort((a,b)=>PTS[b]-PTS[a]);r.by[t.id]=z.slice();const best=z.slice(0,t.need);for(const k of best){r[k]++;pts+=PTS[k]}const m=t.need-best.length;r.M+=m;extra+=Math.max(0,z.length-t.need)}
 for(const s of st.steel||[]){if(shots.some(q=>q.steel===s.id)){r.steel++;pts+=5}else r.M++}
 P(r.M,r.M===1?'1 miss':r.M+' misses');P(r.NS,r.NS===1?'1 no-shoot hit':r.NS+' no-shoot hits');
 if(st.method==='Virginia Count'){const req=st.strings.map(s=>s.phases.reduce((a,p)=>a+p.n,0));P(req.reduce((a,n,i)=>a+Math.max(0,shots.filter(s=>s.string===i).length-n),0),'Extra shots');P(extra,'Extra hits')}
 let noRel=0,mix=0,foot=0;st.strings.forEach((S,i)=>{const Q=shots.filter(s=>s.string===i);S.phases.forEach((p,k)=>{const q=Q.filter(s=>s.phase===k);if(k<S.phases.length-1)noRel+=Math.max(0,q.length-p.n);
   const ids=s=>s.hits.filter(h=>!h.ns&&h.z).map(h=>h.id);if(p.row){const rows=q.map(s=>st.targets.find(t=>t.id===ids(s)[0])?.row).filter(Boolean);if(rows.length)mix+=rows.filter(x=>x!==rows[0]).length}
   if(p.one){const T=q.flatMap(ids);if(T.length)mix+=T.filter(x=>x!==T[0]).length}});
   if(S.only)mix+=Q.flatMap(s=>s.hits).filter(h=>!h.ns&&h.z&&!S.only.includes(h.id)).length;if(Q.some(s=>s.foot))foot++});
 P(noRel,'Shots fired before the reload');P(mix,'Wrong target for that part');P(foot,'Foot over the line');
 if(st.lastSHO){const ord=[];for(const s of shots)for(const h of s.hits)if(!h.ns&&!ord.includes(h.id))ord.push(h.id);const last=ord.slice(-st.lastSHO);if(ord.length>=st.targets.filter(t=>!t.ns).length-0)P(shots.filter(s=>s.hand!=='S'&&s.hits.some(h=>last.includes(h.id)&&!h.ns)).length,'Last three not strong hand only');else if(ord.length>6)P(shots.filter(s=>s.hand!=='S'&&s.hits.some(h=>ord.slice(6).includes(h.id)&&!h.ns)).length,'Last three not strong hand only')}
 const time=Math.round(times.reduce((a,b)=>a+b,0)*100)/100,net=Math.max(0,pts-pen);r.pts=pts;r.pen=pen;r.net=net;r.time=time;r.hf=time>0?net/time:0;r.pct=st.hhf?Math.min(110,r.hf/st.hhf*100):null;r.cls=r.pct==null?null:CLASS(r.pct);return r};
export const scoreIDPA=(st,shots,times)=>{const r={z0:0,z1:0,z3:0,M:0,notes:[],strings:[]};let down=0,pen=0;const P=(n,why)=>{if(n>0){pen+=n;r.notes.push([why,n])}};
 st.strings.forEach((S,i)=>{const Q=shots.filter(s=>s.string===i),req=S.phases.reduce((a,p)=>a+p.n,0);let sd=0,wrong=false;const need={};for(const p of S.phases)for(const t of st.targets){const n=need[t.id]=need[t.id]||{b:0,h:0};n.b+=p.b||0;n.h+=p.h||0}
  const scored=[];for(const t of st.targets){const all=Q.flatMap(s=>s.hits).filter(h=>h.id===t.id&&h.z!=='').map(h=>({v:+h.z,head:h.head})).sort((a,b)=>a.v-b.v),use=(n,head)=>{const g=[];for(let k=0;k<n;k++){let j=all.findIndex(h=>!h.head===!head);if(j<0){j=0;if(all.length&&(S.phases.some(p=>p.h)))wrong=true}if(all[j]){g.push(all[j].v);all.splice(j,1)}else g.push(5)}return g};
   const n=need[t.id],B=[];/* heads first so a head hit is never spent on a body slot */const hd=[];for(let k=0;k<n.h;k++){const j=all.findIndex(h=>h.head);hd.push(j<0?null:all.splice(j,1)[0].v)}B.push(...use(n.b,false));for(const v of hd)B.push(v==null?(all.length?(wrong=true,all.splice(0,1)[0].v):5):v);scored.push(...B)}
  const over=Math.max(0,Q.length-req);if(over){scored.sort((a,b)=>a-b);for(let k=0;k<over;k++){const j=scored.findIndex(v=>v<5);if(j>=0)scored[j]=5}scored.sort((a,b)=>a-b)}
  for(const v of scored){sd+=v;v===0?r.z0++:v===1?r.z1++:v===3?r.z3++:r.M++}down+=sd;const N=st.strings.length>1?`String ${i+1}: `:'';
  if(over)P(3,N+'extra shots');if(Q.length<req)P(3,N+'not enough shots');if(wrong)P(3,N+'wrong part of the target');
  const noRel=S.phases.slice(0,-1).some((p,k)=>Q.filter(s=>s.phase===k).length>p.n);if(noRel&&!over)P(3,N+'reload missed');
  if(S.hand&&Q.some(s=>s.hand!==S.hand))P(10,N+'wrong hand');if(S.move&&Q.filter(s=>s.moving*S.move<=.15).length>1)P(3,N+'stopped moving');if(Q.some(s=>s.foot))P(3,N+'over the line');if(Q.some(s=>s.cover))P(3,N+'out of cover');
  r.strings.push({time:times[i]||0,down:sd})});
 const raw=Math.round(times.reduce((a,b)=>a+b,0)*100)/100;r.raw=raw;r.down=down;r.pen=pen;r.total=Math.round((raw+down+pen)*100)/100;r.cls=st.classes?st.classes.find(c=>r.total<=c[1])[0]:null;return r};
export const score=(st,a,b)=>st.org==='USPSA'?scoreUSPSA(st,a,b):scoreIDPA(st,a,b);
