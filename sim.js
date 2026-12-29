/* Pure logic for the Florence audit. No DOM. The ledger, the hidden problem, the tests and the statistics all live here, so they can be checked. */
(function(root){
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* ---- the calendar of 1472 was Julian ---- */
const jdn=(y,m,d)=>367*y-Math.floor(7*(y+5001+Math.trunc((m-9)/7))/4)+Math.trunc(275*m/9)+d+1729777;
const ML=[31,29,31,30,31,30,31,31,30,31,30,31],MN=['January','February','March','April','May','June','July','August','September','October','November','December'],J0=jdn(1472,1,1);
const md=i=>{let m=0;while(i>=ML[m]){i-=ML[m];m++}return[m,i+1]},dow=i=>(J0+i)%7,/* 0 is Monday */date=i=>{const[m,d]=md(i);return`${d} ${MN[m]}`};
const closed=i=>{const[m,d]=md(i);return dow(i)===6||m===5&&d===24||m===11&&d===25};

/* ---- people and suppliers, all invented ---- */
const WHO=[['Tommaso Gelli','buyer'],['Matteo Baldi','manager'],['Piero Nardi','cashier'],['Lapo Fini','bookkeeper']];
const VN=['Vanni Wool','Rosso Dye Works','Bardo Paper','Cecchi Transport','Lotti Candles','Neri Timber','Orlandi Silk','Parenti Locks','Salvi Ink','Tani Stone','Ubaldi Grain','Venturi Oil','Zeno Couriers','Corsi Leather','Dini Copper','Falco Stables','Ghini Linen','Marri Glass','Nuti Rope','Pucci Repairs','Renzi Wax','Simoni Wine','Tosi Iron','Verri Books','Lippi Bricks','Conti New Mill'],GHOST='Compagnia San Luca';
const LIMIT=100;
/* each hidden problem: who, what leaves a trace, the weakness behind it */
const SCH=[
 {k:'ghost',who:0,t:'Payments to a supplier that does not exist',rule:'Every supplier is verified before the first payment.',cause:'The buyer can add a new supplier alone, and nobody checks that it exists.',fix:'Have someone outside purchasing verify each new supplier against the guild register, and review the list every quarter.',fx:'Money was paid for goods that never arrived.'},
 {k:'dup',who:2,t:'Invoices paid twice',rule:'Each invoice is paid once.',cause:'Nothing compares a new payment with earlier ones, and one person both holds the cash and handles the invoices.',fix:'Mark each invoice as paid, block repeated invoice numbers, and give invoices and cash to different people.',fx:'Second payments left the bank and never reached the suppliers.'},
 {k:'split',who:0,t:'Large orders split to avoid approval',rule:'Orders of 100 florins or more need the owner’s signature.',cause:'The limit looks at each payment on its own, so nobody sees several orders to one supplier on one day.',fix:'Apply the limit to the total per supplier per day, and report near-limit orders to the owner.',fx:'Orders escaped review, at prices well above the market.'},
 {k:'skim',who:3,t:'Ledger amounts higher than what was paid',rule:'Every ledger entry agrees with the supplier’s signed receipt.',cause:'The bookkeeper records payments and also checks them, sometimes alone in the building on closed days.',fix:'Have someone independent reconcile the ledger to signed receipts each month, and review entries made on closed days.',fx:'The difference between the ledger and the receipts was taken.'},
 {k:'gap',who:2,t:'Vouchers missing and cash gone',rule:'Every voucher number is accounted for, and cash is counted by someone independent.',cause:'The cashier keeps the vouchers and is the only person who counts the cash.',fix:'Account for every voucher number, and have surprise cash counts done by someone who doesn’t handle cash.',fx:'Cash left the box with no record.'},
 {k:'none',who:-1,t:'Careless records, but no sign of fraud',rule:'Records are complete and kept.',cause:'Delivery slips are kept loose, with no log and no one responsible.',fix:'Log and file every delivery slip the same day, and check the file monthly.',fx:'Some payments can’t be fully supported, though the goods did arrive.'}];

/* ---- one year of the bank ---- */
function makeCase(seed,scheme,power=1){const r=rng(seed*7919+13),pick=(a,b)=>a+Math.floor(r()*(b-a+1)),nz=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185307*r()),L=[],s=scheme===undefined?Math.floor(rng(seed*31+5)()*6):scheme;
 const inv=VN.map(()=>pick(100,900)),open=[];for(let i=0;i<366;i++)if(!closed(i))open.push(i);
 const add=(d,v,amt,o={})=>{const x={d,v,inv:o.inv!==undefined?o.inv:++inv[v]||pick(1000,4000),amt:Math.round(amt*100)/100,rcpt:o.rcpt!==undefined?o.rcpt:true,req:0,app:1,pay:2,rec:3,t:!!o.t};x.paid=o.paid!==undefined?Math.round(o.paid*100)/100:x.amt;x.own=x.amt>=LIMIT;L.push(x);return x};
 const amt=()=>Math.max(.5,Math.exp(3.7+1.3*nz()));
 for(const d of open){const n=pick(5,10);for(let i=0;i<n;i++){const v=Math.floor(25*r()**1.3);add(d,v,amt())}}
 /* ordinary slips, present in every case */
 for(let i=0;i<3;i++){const a=L[pick(50,L.length-200)];add(open[Math.min(open.length-1,open.indexOf(a.d)+pick(6,20))],a.v,a.amt,{inv:a.inv,rcpt:true})}
 for(let i=0;i<3;i++)add(open[pick(200,290)],25,30+r()*50,{rcpt:true});
 const days=[];for(let i=0;i<366;i++)if(closed(i))days.push(i);for(let i=0;i<3;i++)add(days[pick(3,days.length-4)],pick(0,24),amt(),{rcpt:true});
 for(let i=0;i<5;i++){const a=L[pick(0,L.length-1)];a.paid=Math.round((a.amt+(r()<.5?-1:1)*Math.min(1,a.amt/4))*100)/100}
 {const d=open[pick(60,200)],v=pick(0,24);add(d,v,72+r()*20,{rcpt:true});add(d,v,72+r()*20,{rcpt:true})}
 {const a=pick(120,180);let n=0;for(const x of L)if(n<9&&x.d>=open[a]&&x.d<=open[a+9]&&r()<.14){x.app=3;n++}}
 /* about one delivery slip in fifty is lost, evenly */
 {const n=Math.round(L.length*.02),u=new Set();while(u.size<n){const x=L[pick(0,L.length-1)];if(x.v<25)u.add(x)}u.forEach(x=>x.rcpt=false)}
 /* the hidden problem */
 const N=k=>Math.round(k*power);let miss=[],loss=0;
 if(s===0)for(let i=0,n=N(44);i<n;i++){const a=60+r()*39;loss+=a;add(open[Math.floor((i+.5)/n*open.length)],26,a,{rcpt:false,t:1,inv:101+i})}
 if(s===1)for(let i=0,n=N(46),c=L.filter(x=>x.amt>20&&x.amt<400&&x.v<25&&!x.t);i<n;i++){const a=c[Math.floor((i+.5)/n*c.length)],j=open.indexOf(a.d);loss+=a.amt;add(open[Math.min(open.length-1,Math.max(0,j)+pick(4,18))],a.v,a.amt,{inv:a.inv,rcpt:true,t:1})}
 if(s===2)for(let i=0,n=N(24);i<n;i++){const d=open[Math.floor((i+.5)/n*open.length)],v=[3,9][i%2];for(let j=0;j<3;j++){const a=74+r()*25;loss+=a*.18;add(d,v,a,{rcpt:true,t:1})}}
 if(s===3)for(let i=0,n=N(60);i<n;i++){const d=i%3?days[Math.floor((i+.5)/n*days.length)]:open[pick(0,open.length-1)],p=25+r()*150,a=p*(1.15+r()*.25);loss+=a-p;add(d,pick(0,24),a,{paid:p,rcpt:true,t:1})}
 L.sort((a,b)=>a.d-b.d);const gone=new Set(),tot=L.length+4+(s===4?N(38):0),free=[];
 /* spoiled vouchers are kept and marked void; stolen ones are simply absent */
 while(gone.size<tot-L.length)gone.add(pick(20,tot-20));const g=[...gone],stolen=s===4?g.slice(4):[];let no=1,k=0;for(let i=1;i<=tot;i++){if(!gone.has(i)){L[k].no=1000+i;k++}}
 g.forEach((n,i)=>{const bad=i>=4,a=bad?30+r()*140:0;loss+=a;const j=Math.min(L.length-1,Math.round(n/tot*L.length));miss.push({no:1000+n,d:L[j].d,amt:Math.round(a*100)/100,t:bad})});
 L.forEach((x,i)=>x.i=i);return{seed,s,L,miss,loss:Math.round(loss),ghost:GHOST,total:L.reduce((a,x)=>a+x.amt,0)}}
const vname=v=>v===26?GHOST:VN[v];

/* ---- tests over the whole ledger. hi: more than ordinary slips explain ---- */
const digits=L=>{const c=Array(9).fill(0);for(const x of L){let a=x.amt;while(a>=10)a/=10;while(a<1)a*=10;c[Math.floor(a+1e-9)-1]++}return c};
const BEN=[1,2,3,4,5,6,7,8,9].map(d=>Math.log10(1+1/d)),mad=L=>digits(L).reduce((a,c,i)=>a+Math.abs(c/L.length-BEN[i]),0)/9;
const TESTS=[
 {k:'dup',n:'Same invoice paid twice',w:'Compares supplier and invoice number across the year.',max:8,f:L=>{const m=new Map(),o=[];for(const x of L){const k=x.v+'/'+x.inv;if(m.has(k))o.push(x.i);else m.set(k,x.i)}return o}},
 {k:'gap',n:'Missing voucher numbers',w:'Looks for breaks in the sequence.',max:10,f:(L,c)=>c.miss.map(m=>m.no)},
 {k:'closed',n:'Entries on closed days',w:'Sundays, Saint John’s Day and Christmas.',max:10,f:L=>L.filter(x=>closed(x.d)).map(x=>x.i)},
 {k:'split',n:'Orders split below the limit',w:'Same supplier, same day, each between 70 and 100 florins.',max:26,f:L=>{const m={};for(const x of L)if(x.amt<LIMIT&&x.amt>=70)(m[x.d+'/'+x.v]=m[x.d+'/'+x.v]||[]).push(x);return Object.values(m).filter(a=>a.length>1&&a.reduce((s,x)=>s+x.amt,0)>=LIMIT).flat().map(x=>x.i)}},
 {k:'norec',n:'Paid with no delivery slip',w:'Matches payments to proof that goods arrived.',max:66,f:L=>L.filter(x=>!x.rcpt).map(x=>x.i)},
 {k:'vendor',n:'Suppliers missing from the approved list',w:'Matches suppliers to the bank’s own list.',max:8,f:L=>L.filter(x=>x.v>=25).map(x=>x.i)},
 {k:'diff',n:'Ledger differs from the receipt',w:'Compares what was recorded with what the supplier signed for.',max:15,f:L=>L.filter(x=>Math.abs(x.amt-x.paid)>.005).map(x=>x.i)},
 {k:'sod',n:'One person did two steps',w:'Finds payments approved and recorded by the same person.',max:14,f:L=>L.filter(x=>new Set([x.req,x.app,x.pay,x.rec]).size<4).map(x=>x.i)}];
const run=(k,c)=>{const t=TESTS.find(x=>x.k===k),ids=t.f(c.L,c);return{k,ids,n:ids.length,hi:ids.length>t.max}};
/* which hidden problem lights up which test */
const SIG={dup:[1],gap:[4],closed:[3],split:[2],norec:[0],vendor:[0],diff:[3],sod:[]};

/* ---- field work. r: how far the source can be trusted ---- */
const FIELD=[
 {k:'guild',n:'Ask the guild for its register',src:'Outside confirmation',r:.95,sig:[0]},
 {k:'letters',n:'Write to the suppliers',src:'Outside confirmation',r:.95,sig:[1,3]},
 {k:'cash',n:'Count the cash by surprise',src:'Your own observation',r:.9,sig:[4]},
 {k:'store',n:'Inspect the warehouse book',src:'Original documents',r:.85,sig:[0]},
 {k:'orders',n:'Inspect the original order letters',src:'Original documents',r:.85,sig:[2]},
 {k:'door',n:'Read the porter’s door book',src:'Independent internal record',r:.8,sig:[3]}];
const fl=n=>Math.round(n).toLocaleString('en');
function field(k,c){const hi=FIELD.find(f=>f.k===k).sig.includes(c.s),T=c.L.filter(x=>x.t),sum=T.reduce((a,x)=>a+x.amt,0),n=T.length,st=c.miss.filter(m=>m.t);let t;
 if(k==='guild')t=hi?`The guild has no record of ${GHOST}. The bank paid it ${n} times, ${fl(sum)} florins in all.`:'Every supplier is on the guild’s register. Conti New Mill joined this year, which is why the bank’s own list missed it.';
 if(k==='letters')t=c.s===1?`The suppliers say they were paid once. ${n} second payments, ${fl(sum)} florins, never reached them.`:c.s===3?`The suppliers received less than the ledger says in ${n} cases. The difference is ${fl(c.loss)} florins.`:c.s===0?`Real suppliers agree with the ledger, apart from a few small copying slips. The letter to ${GHOST} came back undelivered.`:'The suppliers agree with the ledger, apart from a few small copying slips and three repeat invoices they had already refunded.';
 if(k==='cash')t=hi?`The box is ${fl(c.loss)} florins short. ${st.length} missing vouchers have no void slip behind them.`:'The cash agrees with the ledger. The four missing voucher numbers are in the drawer, inked over and marked void.';
 if(k==='store')t=hi?`${n} deliveries paid for were never entered at the warehouse, all from one supplier.`:'The goods arrived. About one delivery slip in fifty has been lost, spread evenly over all suppliers.';
 if(k==='orders')t=hi?`${n/3} orders were written as one and then cut into three, all on the same day. Prices ran about 18% above the market.`:'The orders match the payments. Two small orders fell on the same day by chance.';
 if(k==='door')t=hi?`The bookkeeper came in alone on ${new Set(T.filter(x=>closed(x.d)).map(x=>x.d)).size} closed days. The entries were made then.`:'Three closed-day visits in the year, each with two people signed in and a note explaining why.';
 return{k,hi,t}}

/* ---- witnesses: true remarks, but only remarks ---- */
const SAY=[
 ['I choose the suppliers and write the orders. I know every merchant between here and Pisa.','I approve payments, and anything of 100 florins or more goes on to the owner.','I pay out the money, and I keep the cash box and the vouchers.','I write up the ledger every day, and I check it at month end.'],
 [/*ghost*/[null,'Purchasing runs itself. Tommaso even finds new suppliers without troubling me.','One supplier’s money is always collected by Tommaso. He says they are busy people.',`I have written ${GHOST} in the ledger dozens of times. I have never met anyone from there.`],
  /*dup*/['A wool merchant joked that we are generous and pay some bills twice. I took it as a joke.','Piero handles the invoices and the cash himself. It saves us a clerk.',null,'Some invoice numbers feel familiar when I write them down. I am paid to write, not to ask.'],
  /*split*/[null,'Large orders used to go to the owner every week. This year there are hardly any. Odd, for a growing bank.','The same supplier will come three times in one morning, each time just under the limit.','I have pages of nineties in the ledger. Ninety-four, ninety-seven, ninety-one.'],
  /*skim*/['A supplier told me what he was paid. I could have sworn the ledger said more.','Lapo is devoted. He even comes in on Sundays.','I pay what the supplier signs for. Once I saw a higher figure in the ledger. Lapo called it a fee.',null],
  /*gap*/['I asked for an old voucher and was told it had been spoiled. That happens a lot, it seems.','The cash box is Piero’s affair. Nobody else has ever counted it.',null,'The voucher numbers jump. Piero says he spoils some with ink.'],
  /*none*/['Delivery slips go in a box by the door. When the door is open, some blow away.','We are busy, and the paperwork suffers. I would not say more than that.','Now and then I spoil a voucher. I ink it over and keep it in the drawer.','I sometimes enter a payment with no slip. The goods are in the yard, so I know they came.']],
 ['Nothing worries me. We pay our suppliers and they are happy.','Worried? The accounts balance every month. What more could you want?','Everything I do is in order. You may ask anyone.','The ledger balances to the last coin. A balanced ledger speaks for itself.']];
const HERR=['I don’t like to gossip, but {x} has a new horse.','You should ask {x} about that house in the hills.','{x} has been short-tempered since the summer.'];
function witness(c,w){const s=c.s,h=SAY[1][s][w],guilty=SCH[s].who===w;let x=(w+1+c.seed%3)%4;if(x===w)x=(x+1)%4;if(SCH[s].who===x){x=(x+1)%4;if(x===w)x=(x+1)%4}return{role:SAY[0][w],worry:h||SAY[2][w],hint:!!h&&s<5,rumor:HERR[(w+c.seed)%3].replace('{x}',WHO[x][0].split(' ')[0]),about:x,guilty}}

/* ---- Bayes over the six explanations ---- */
const bayes=ev=>{let p=Array(6).fill(1/6);for(const e of ev){p=p.map((v,h)=>{const base=e.sig.includes(h)?.95:.04,l=e.hi?base:1-base;return v*(e.r*l+(1-e.r)*.5)});const t=p.reduce((a,b)=>a+b,0);p=p.map(v=>v/t)}return p};

/* ---- attribute sampling ---- */
const cdf=(k,n,p)=>{if(p<=0)return 1;if(p>=1)return k>=n?1:0;let q=Math.exp(n*Math.log(1-p)),s=q;for(let i=1;i<=k;i++){q*=(n-i+1)/i*p/(1-p);s+=q}return Math.min(1,s)};
function size(conf,tol,exp){for(let k=0,n=1;k<400;k++){n=Math.max(n,k+1);while(cdf(k,n,tol)>1-conf+1e-12){n++;if(n>4000)return{n:Infinity,k}}if(k/n>=exp-1e-12)return{n,k}}return{n:Infinity,k:0}}
function upper(k,n,conf){if(k>=n)return 1;let a=k/n,b=1;for(let i=0;i<60;i++){const m=(a+b)/2;cdf(k,n,m)>1-conf?a=m:b=m}return b}
function draw(N,n,r){const s=new Set();while(s.size<Math.min(n,N))s.add(Math.floor(r()*N));return[...s]}
/* chance that a random sample of n contains none of the K bad items among N */
const none=(N,K,n)=>{let p=1;for(let i=0;i<n;i++)p*=Math.max(0,(N-K-i)/(N-i));return p};

/* ---- risk ---- */
const detection=(ar,ir,cr)=>Math.min(1,ar/(ir*cr));
const BR=[['Rome',9,.3,9],['Venice',6,.25,6],['Milan',5,.45,6],['Bruges',7,.8,10],['London',4,.7,8],['Lyon',5,.35,5]];/* name, size, likelihood, impact */
const found=(d,i)=>BR[i][2]*BR[i][3]*(1-Math.exp(-d/(BR[i][1]*4)));
function plan(kind,total=120){if(kind===0)return BR.map(()=>total/6);if(kind===1){const s=BR.reduce((a,b)=>a+b[1],0);return BR.map(b=>total*b[1]/s)}const d=BR.map(()=>0);for(let i=0;i<total;i++){let b=0,g=-1;BR.forEach((_,j)=>{const x=found(d[j]+1,j)-found(d[j],j);if(x>g){g=x;b=j}});d[b]++}return d}
const worth=d=>d.reduce((a,x,i)=>a+found(x,i),0);

/* ---- controls along a payment ---- */
const CT=[['rule','Written rule','Directive'],['deter','Notice of penalties','Deterrent'],['prev','Two signatures','Preventive'],['det','Monthly reconciliation','Detective'],['corr','Repair and refund process','Corrective'],['comp','Owner reviews the small team','Compensating']];
function controls(on,seed=1,n=1000){const r=rng(seed),o={ok:0,never:0,stop:0,fixed:0,found:0,missed:0,path:[]};for(let i=0;i<n;i++){const u=[r(),r(),r(),r(),r(),r()];let bad=u[0]<.1;if(bad&&on.rule&&u[1]<.25||bad&&on.deter&&u[2]<.2){bad=false;o.never++;o.path.push(1);continue}if(!bad){o.ok++;o.path.push(0);continue}
  if(on.prev&&u[3]<.7||!on.prev&&on.comp&&u[3]<.4){o.stop++;o.path.push(2);continue}if(on.det&&u[4]<.8){if(on.corr&&u[5]<.9){o.fixed++;o.path.push(3)}else{o.found++;o.path.push(4)}continue}o.missed++;o.path.push(5)}return o}

/* ---- next year ---- */
const FIX=[['Fix the weakness',.06],['Fix part of it, later',.45],['Dismiss someone, change nothing else',.7],['Accept the risk',1]];
root.SIM={rng,jdn,date,dow,closed,md,WHO,VN,GHOST,vname,LIMIT,SCH,makeCase,digits,BEN,mad,TESTS,run,SIG,FIELD,field,witness,bayes,cdf,size,upper,draw,none,detection,BR,found,plan,worth,CT,controls,FIX,fl};
})(typeof window==='undefined'?globalThis:window);
