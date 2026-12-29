/* The company, cut open. Rooms are real functions; arrows show direction going down and reporting coming up. */
window.ROOMS=[
['board','Board of directors',5,-20,2,'Accountable for governance. Sets direction and risk appetite, and monitors results.','Reports to: shareholders or owners'],
['strat','IT strategy committee',5,2,11,'Board level. Advises the board on IT strategy and alignment.','Reports to: the board'],
['acom','Audit committee',5,11,20,'Oversees audit, and receives its reports directly.','Reports to: the board'],
['ceo','Chief executive',4,-20,-10,'Leads management, and answers to the board.','Reports to: the board'],
['cfo','Finance',4,-10,0,'Budgets, investment cases, chargeback.','Reports to: chief executive'],
['cio','Chief information officer',4,0,10,'Leads IT. Turns business strategy into IT plans.','Reports to: chief executive'],
['ciso','Information security',4,10,20,'Sets the security program. Needs enough independence from IT operations to raise problems.','Reporting line varies between companies'],
['steer','IT steering committee',3,-20,-7,'Executive level. Sets priorities, approves project plans and budgets, monitors delivery.','Reports to: executive management'],
['pmo','Portfolio and architecture',3,-7,4,'Keeps the investment list, the target architecture and the roadmap.','Supports: the steering committee'],
['risk','Risk and compliance',3,4,13,'Second line. Guides, challenges, and keeps the risk register.','Reports to: executive management'],
['dpo','Privacy officer',3,13,20,'Advises on and monitors privacy, with independence.','Reports to: the highest management level'],
['dev','Development',2,-20,-9,'Builds and changes applications. No access to move code into production.','Reports to: chief information officer'],
['qa','Quality assurance',2,-9,-2,'Checks that the process is followed. Independent of the team it reviews.','Reports outside development'],
['ops','Operations',2,-2,9,'Runs production systems and moves approved releases into them.','Reports to: chief information officer'],
['desk','Service desk',2,9,20,'Logs and resolves user issues.','Reports to: operations'],
['biz','Business units',1,-20,1,'First line. Own the processes, the data and the risk.','Reports to: chief executive'],
['dc','Data center',1,1,20,'Systems and data, kept by IT as custodian.','Run by: operations'],
['audit','Internal audit',3,26,35,'Third line. Independent assurance. Owns no controls.','Reports to: audit committee, for its work'],
['vend','Vendors',1,40,51,'Do the work they are contracted for. Accountability stays with the company.','Managed through: the contract'],
['reg','Regulators and standards bodies',1,-41,-29,'Set the outside requirements.','Outside the company'],
['cust','Customers',0,-6,6,'Receive the service. The data is about them.','Outside the company']];
/* which rooms each topic touches, and the flows: from, to, down or up */
window.SHORT={board:'Board',strat:'Strategy committee',acom:'Audit committee',ceo:'CEO',cfo:'Finance',cio:'CIO',ciso:'Security',steer:'Steering committee',pmo:'Portfolio',risk:'Risk',dpo:'Privacy',dev:'Development',qa:'QA',ops:'Operations',desk:'Service desk',biz:'Business units',dc:'Data center',audit:'Internal audit',vend:'Vendors',reg:'Regulators',cust:'Customers'};
window.FLOWS=[
{r:['reg','board','risk','ciso','biz','vend'],f:[['reg','risk','d'],['risk','biz','d'],['risk','vend','d'],['risk','board','u']]},
{r:['board','strat','acom','ceo','cio','steer','audit','dev','ops'],f:[['board','ceo','d'],['ceo','cio','d'],['cio','ops','d'],['strat','board','u'],['steer','ceo','u'],['ops','cio','u'],['audit','acom','u']]},
{r:['board','ceo','ciso','risk','biz','dev','ops','desk'],f:[['ceo','ciso','d'],['ciso','dev','d'],['ciso','ops','d'],['ciso','biz','d']]},
{r:['pmo','steer','cio','biz','dc','dev'],f:[['biz','pmo','u'],['pmo','steer','u'],['pmo','dev','d'],['pmo','dc','d']]},
{r:['board','risk','ciso','biz','audit','cio'],f:[['board','risk','d'],['biz','risk','u'],['risk','board','u'],['audit','acom','u']]},
{r:['dpo','cust','biz','vend','dc','reg'],f:[['cust','biz','u'],['biz','dc','d'],['dc','vend','d'],['dpo','biz','d'],['dpo','board','u']]},
{r:['biz','dc','ops','dpo','risk'],f:[['biz','dc','d'],['biz','ops','d'],['dc','biz','u']]},
{r:['steer','pmo','cfo','cio','dev','ops'],f:[['cfo','steer','d'],['pmo','steer','u'],['steer','cio','d'],['cio','dev','d'],['cio','ops','d']]},
{r:['vend','cfo','cio','risk','dc','ops'],f:[['cio','vend','d'],['vend','ops','u'],['risk','vend','d']]},
{r:['ops','desk','cio','steer','board','cust'],f:[['cust','desk','u'],['ops','cio','u'],['cio','steer','u'],['steer','board','u']]},
{r:['qa','dev','ops','cio'],f:[['qa','dev','d'],['dev','ops','d'],['qa','cio','u']]}];
window.makeWorld=function(H){
const Q=THREE,$=i=>document.getElementById(i),cv=$('cv'),host=$('sc'),small=innerWidth<900,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ren=new Q.WebGLRenderer({canvas:cv,antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));ren.outputEncoding=Q.sRGBEncoding;ren.shadowMap.enabled=!small;ren.shadowMap.type=Q.PCFSoftShadowMap;
const sc=new Q.Scene(),cam=new Q.PerspectiveCamera(32,1,1,700),col=k=>new Q.Color(k).convertSRGBToLinear(),M=(k,o)=>new Q.MeshLambertMaterial({color:col(k),...o}),O=new Q.Object3D(),V=new Q.Vector3();
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};const hemi=new Q.HemisphereLight('#ffffff','#b7c7d6',.95),sun=new Q.DirectionalLight('#fff6e6',.85);sun.position.set(40,85,75);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0007;sun.shadow.normalBias=.2;Object.assign(sun.shadow.camera,{left:-75,right:75,top:60,bottom:-45,near:10,far:240});sc.add(hemi,sun);
const ground=new Q.Mesh(new Q.PlaneGeometry(1600,1600),new Q.MeshBasicMaterial({color:col('#8fcdf0')}));ground.rotation.x=-Math.PI/2;sc.add(ground);
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new Q.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o},box=(a,b,c,m,x,y,z)=>mesh(new Q.BoxGeometry(a,b,c),m,x,y,z);
const FH=7,FD=13,white=M('#ffffff'),slab=M('#dfe8ee'),ink=M('#10223a'),glass=new Q.MeshLambertMaterial({color:col('#7fb6d4'),transparent:true,opacity:.28}),wood=M('#d8b98f'),leaf=M('#4b9a6a');
const plaza=mesh(new Q.CylinderGeometry(60,60,.6,64),M('#cfe6f2'),4,.1,7);plaza.scale.z=.5;sc.add(plaza);
const lathe=new Q.LatheGeometry([[.01,0],[.42,0],[.36,.9],[.4,1.25],[.3,1.42],[.12,1.5],[.01,1.52]].map(a=>new Q.Vector2(...a)),14),head=new Q.SphereGeometry(.25,14,10);
const R={},pick=[];const y0=f=>(f-1)*FH+.6;
/* person, desk, table, rack */
const P=(g,x,y,z,m,s=1.45)=>{const a=mesh(lathe,m,x,y,z),b=mesh(head,M('#e8b996'),x,y+1.72*s,z);a.scale.setScalar(s);b.scale.setScalar(s);g.add(a,b)},D=(g,x,y,z)=>{g.add(box(2.6,.16,1.3,wood,x,y+1.45,z),box(.14,1.4,1.1,ink,x-1.15,y+.7,z),box(.14,1.4,1.1,ink,x+1.15,y+.7,z),box(1.1,.75,.08,ink,x,y+2.05,z-.2),box(.96,.6,.02,new Q.MeshBasicMaterial({color:col('#8fd0f0')}),x,y+2.05,z-.15))};
const CL=['#10223a','#2f7fb5','#7b8da0','#c65a16','#3d8a63'];
for(const r of ROOMS){const[k,name,f,a,b]=r,g=new Q.Group(),cx=(a+b)/2,w=b-a,body=M(CL[(k.length+f)%5]),floorM=M('#d5e2ea'),back=M('#f6f9fb');let y=y0(f||1),cz=0;sc.add(g);const it={k,name,g,floorM,back,on:1,c:[cx,y+3,0]};R[k]=it;
 if(f&&k!=='vend'&&k!=='reg'){g.add(box(w-.15,.5,FD,floorM,cx,y-.25,0),box(w-.15,FH-.5,.3,back,cx,y+FH/2-.25,-FD/2+.15));for(const e of[a,b])g.add(box(.18,FH-.5,FD,glass,e,y+FH/2-.25,0))}
 const z=1.2;if(k==='board'||k==='strat'||k==='acom'||k==='steer'){const tw=w*.62;g.add(box(tw,.22,2.6,wood,cx,y+1.5,z),box(tw*.6,1.4,.8,ink,cx,y+.7,z));const n=Math.max(2,Math.floor(tw/2.1));for(let i=0;i<n;i++)P(g,cx-tw/2+(i+.5)*tw/n,y,z-2.2,M(CL[i%5]));if(k==='board')g.add(box(6,2.6,.12,ink,cx,y+4.2,-FD/2+.45))}
 else if(k==='dc'){for(let i=0;i<7;i++){const x=a+2+i*(w-4)/6;g.add(box(1.7,4.6,2.4,ink,x,y+2.3,-1.5));for(let j=0;j<5;j++)g.add(box(1.2,.12,.04,new Q.MeshBasicMaterial({color:col(j%2?'#4fb3e8':'#ff7a1a')}),x,y+.9+j*.75,-.26))}}
 else if(k==='vend'){g.add(box(w,11,11,back,cx,5.8,0),box(w+.6,.6,11.6,slab,cx,11.6,0));for(let j=0;j<3;j++)for(let i=0;i<4;i++)g.add(box(1.7,1.8,.1,M('#7cc4ea'),a+1.6+i*2.6,3+j*3.1,5.55));it.c=[cx,8,4]}
 else if(k==='reg'){g.add(box(w,1.2,12,slab,cx,.9,0),box(w-1.6,6.4,9,back,cx,4.6,-.6),box(w,1.1,11.4,slab,cx,8.4,0));for(let i=0;i<5;i++)g.add(mesh(new Q.CylinderGeometry(.42,.5,6.4,14),white,a+1.4+i*2.3,4.6,4.8));const s=new Q.Shape();s.moveTo(-6.2,0);s.lineTo(6.2,0);s.lineTo(0,2.6);const e=new Q.ExtrudeGeometry(s,{depth:11.4,bevelEnabled:false});e.translate(0,0,-5.7);g.add(mesh(e,back,cx,8.95,0));it.c=[cx,7,5]}
 else if(k==='cust'){for(let i=0;i<9;i++)P(g,-7+i*1.9+(i%2)*.5,.4,17+(i*7%4)*1.5,M(CL[i%5]),1.35);it.c=[0,3,19]}
 else{const n=Math.max(1,Math.floor(w/4.4));for(let i=0;i<n;i++){const x=a+(i+.5)*w/n;D(g,x,y,z);P(g,x,y,z-1.7,i?M(CL[(i+f)%5]):body)}g.add(box(Math.min(3,w*.3),3.2,.9,wood,b-w*.2,y+1.6,-FD/2+.9))}
 it.pts=g.children.filter(o=>o.isMesh);it.pts.forEach(o=>{o.userData.c=o.material.color.clone()});pick.push(it)}
/* roof, core, audit wing, trees */
sc.add(box(41,.6,FD+.8,slab,0,y0(6)-.2,0),box(3,FH*5+3,FD,slab,-21.8,FH*2.5+1.6,0),box(41,.5,FD+1,slab,0,.45,0));{const y=y0(3);sc.add(box(1.1,y-.6,1.1,slab,27,y/2,-4),box(1.1,y-.6,1.1,slab,34,y/2,-4),box(1.1,y-.6,1.1,slab,30.5,y/2,4),box(9.4,.5,FD+.6,slab,30.5,y+FH-.3,0))}
for(let i=0;i<26;i++){const a=i*2.4,d=40+(i*13%30),x=4+Math.cos(a)*d*1.02,z=10+Math.sin(a)*d*.6;if(x>-44&&x<54&&z<11||z>30||Math.hypot((x-4)/56,(z-7)/27)>.95||Math.abs(x)<14)continue;sc.add(mesh(new Q.CylinderGeometry(.22,.3,2.4,6),wood,x,1.5,z),mesh(new Q.IcosahedronGeometry(1.7+(i%3)*.35,1),leaf,x,3.9,z))}
/* flows */
const tube=new Q.Group();sc.add(tube);const NB=60,balls=new Q.InstancedMesh(new Q.SphereGeometry(.42,12,8),new Q.MeshBasicMaterial({color:0xffffff}),NB);balls.frustumCulled=false;sc.add(balls);const kd=col('#ff7a1a'),ku=col('#0f6fae');for(let i=0;i<NB;i++)balls.setColorAt(i,kd);let cur=[];
const anchor=k=>{const c=R[k].c;return new Q.Vector3(c[0],c[1]+(k==='cust'?1:.6),Math.max(c[2],FD/2+.4))};
const flows=l=>{while(tube.children.length){const t=tube.children.pop();t.geometry.dispose();t.material.dispose()}cur=l.map(([a,b,d],i)=>{const p=anchor(a),q=anchor(b),s=(i%3-1)*.9;p.x+=s;q.x+=s;const m=p.clone().lerp(q,.5);m.z+=3+p.distanceTo(q)*.16;const c=new Q.QuadraticBezierCurve3(p,m,q);const t=new Q.Mesh(new Q.TubeGeometry(c,40,.13,8),new Q.MeshBasicMaterial({color:d==='d'?kd:ku,transparent:true,opacity:.8}));tube.add(t);const e=new Q.Mesh(new Q.ConeGeometry(.6,1.5,12),new Q.MeshBasicMaterial({color:d==='d'?kd:ku})),tan=c.getTangent(.97);e.position.copy(c.getPoint(.97));e.quaternion.setFromUnitVectors(new Q.Vector3(0,1,0),tan);tube.add(e);return{c,d}})};
let lit=null,health=null,az=.2,el=.17,zm=1,tt=0,tg=[],gz=.2;const base=new Q.Color(),dim=col('#c3d3de'),hot=col('#ff9a4d'),dimD=col('#2a3c52');
const tags=()=>{tg=ROOMS.filter(r=>lit?lit.includes(r[0]):['board','ceo','steer','audit','vend','reg','cust','dc','biz','cio'].includes(r[0]));$('tags').innerHTML=tg.map(r=>`<span class="tag" id="g-${r[0]}"></span>`).join('');tg.forEach(r=>$('g-'+r[0]).textContent=SHORT[r[0]])};
const show=t=>{lit=t<0?null:FLOWS[t].r;flows(t<0?[['board','ceo','d'],['ceo','cio','d'],['cio','ops','d'],['ops','cio','u'],['cio','steer','u'],['steer','board','u'],['audit','acom','u']]:FLOWS[t].f);tags()};
const size=()=>{const w=host.clientWidth,h=host.clientHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()},rs=new ResizeObserver(size);rs.observe(host);size();
const pt=new Map(),zoom=f=>zm=Math.min(1.6,Math.max(.35,zm*f)),span=()=>{const[a,b]=[...pt.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};let moved=0,multi=false;const turn=(a,b)=>{az=Math.max(-1.1,Math.min(1.1,az+a));el=Math.min(.9,Math.max(.02,el+b))};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1){moved=0;multi=false}else multi=true};cv.onpointercancel=e=>pt.delete(e.pointerId);
cv.onpointerup=e=>{pt.delete(e.pointerId);if(moved<7&&!multi&&!pt.size){const b=cv.getBoundingClientRect();let k=null,d=60;for(const r of pick){V.set(...r.c).project(cam);const q=Math.hypot((V.x+1)/2*b.width+b.left-e.clientX,((1-V.y)/2*b.height+b.top-e.clientY)*1.6);if(q<d){d=q;k=r.k}}H.room(k)}};
cv.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p)return;moved+=Math.abs(e.clientX-p[0])+Math.abs(e.clientY-p[1]);if(pt.size===2){const a=span();pt.set(e.pointerId,[e.clientX,e.clientY]);zoom(a/Math.max(1,span()));return}turn(-(e.clientX-p[0])*.006,(e.clientY-p[1])*.004);pt.set(e.pointerId,[e.clientX,e.clientY])};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(1+Math.sign(e.deltaY)*.09)},{passive:false});$('zi').onclick=()=>zoom(.84);$('zo').onclick=()=>zoom(1.2);cv.onkeydown=e=>{const k={ArrowLeft:()=>turn(.1,0),ArrowRight:()=>turn(-.1,0),ArrowUp:()=>turn(0,.07),ArrowDown:()=>turn(0,-.07),'+':()=>zoom(.88),'=':()=>zoom(.88),'-':()=>zoom(1.12)}[e.key];if(k){k();e.preventDefault()}};
let t0=performance.now(),th=null;const frame=n=>{requestAnimationFrame(frame);if(document.hidden){t0=n;return}const dt=Math.min(.05,(n-t0)/1000);t0=n;tt+=calm?0:dt;H.tick(dt);const dk=dark();if(th!==dk){th=dk;sc.background=new Q.Color(dk?'#0b1726':'#8fcdf0');ground.material.color.copy(col(dk?'#0b1726':'#8fcdf0'));plaza.material.color.copy(col(dk?'#1c3450':'#cfe6f2'));hemi.intensity=dk?.42:.6;sun.intensity=dk?.5:.72}
 const e=calm?1:Math.min(1,dt*5),DM=dk?dimD:dim;for(const r of pick){const on=!lit||lit.includes(r.k)?1:0;if(Math.abs(r.on-on)<.002&&r.th===dk)continue;r.on+=(on-r.on)*e;if(Math.abs(r.on-on)<.002)r.on=on;r.th=r.on===on?dk:null;for(const o of r.pts){if(o.material===glass||o.material===wood||o.material===ink||o.material===slab||o.material===white)continue;base.copy(o.userData.c);if(o.material===r.floorM&&lit&&on)base.lerp(hot,.85);o.material.color.copy(DM).lerp(base,.12+.88*r.on)}}
 let c=0;cur.forEach((f,i)=>{for(let j=0;j<4&&c<NB;j++){const u=(tt*.22+j/4+i*.13)%1;f.c.getPoint(u,V);O.position.copy(V);O.scale.setScalar(Math.min(1,u*8,(1-u)*8));O.updateMatrix();balls.setMatrixAt(c,O.matrix);balls.setColorAt(c,f.d==='d'?kd:ku);c++}});balls.count=c;balls.instanceMatrix.needsUpdate=true;if(balls.instanceColor)balls.instanceColor.needsUpdate=true;
 gz+=(az-gz)*(calm?1:Math.min(1,dt*6));const rr=92*zm*Math.max(1,1.7/cam.aspect),a=gz+(calm||pt.size?0:Math.sin(tt*.15)*.03);cam.position.set(5+Math.sin(a)*Math.cos(el)*rr,16.5+Math.sin(el)*rr,Math.cos(a)*Math.cos(el)*rr);cam.lookAt(5,16,0);ren.render(sc,cam);
 const w=host.clientWidth,h=host.clientHeight,put=[];tg.forEach(r=>{const g=$('g-'+r[0]);if(!g)return;const it=R[r[0]];V.set(it.c[0],it.c[1]+(r[0]==='vend'?6:r[0]==='reg'?6:r[0]==='cust'?1.8:2.3),Math.max(it.c[2],FD/2)).project(cam);let x=Math.max(8+g.offsetWidth/2,Math.min(w-8-g.offsetWidth/2,(V.x+1)/2*w)),y=Math.max(26,Math.min(h-54,(1-V.y)/2*h));/* nudge labels apart */for(const p of put)if(Math.abs(p[0]-x)<(p[2]+g.offsetWidth)/2+3&&Math.abs(p[1]-y)<21)y=p[1]+21;put.push([x,y,g.offsetWidth]);g.style.left=x+'px';g.style.top=y+'px'})};
show(-1);requestAnimationFrame(frame);return{show,zoom}};
