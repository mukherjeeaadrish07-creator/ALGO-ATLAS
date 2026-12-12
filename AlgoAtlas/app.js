
const {useState,useEffect}=React, html=htm.bind(React.createElement);
/* Concept graph: id|name|x|y|prerequisites */
const C=Object.fromEntries(`fun|Fundamentals|8|170|
cx|Complexity|158|50|fun
arr|Arrays|158|170|fun
rec|Recursion|158|300|fun
sort|Sorting|308|50|arr,cx
gr|Graph representation|308|130|arr
memo|Memoization|308|230|rec,cx
state|DP state definition|308|320|rec
bs|Binary search|458|50|sort
bfs|BFS/DFS|458|130|gr,rec
trans|DP transitions|458|320|state
dp|Dynamic programming|608|260|memo,trans`.split('\n').map(l=>{const [id,name,x,y,p]=l.split('|');return [id,{id,name,x:+x,y:+y,pre:p?p.split(','):[]}]}));
const IDS=Object.keys(C);

/* Diagnostics: id,concept,difficulty,prompt,options,answer,why,P(correct | recursion,state,implementation,other),facet */
const D=[
['d1','rec',1,'f(n) returns 1 if n ≤ 1, else n × f(n−1). What is f(4)?','10|24|4|It never stops',1,'4 × 3 × 2 × 1 = 24.',[.3,.85,.8,.7]],
['d2','rec',2,'g(n): if n == 0 return 0; else return g(n−2)+1. What happens for g(5)?','Returns 2|Returns 3|Never reaches the base case|Returns 5',2,'5, 3, 1, −1 … skips 0.',[.25,.85,.75,.7]],
['d3','state',3,'Fewest coins to make amount A, unlimited coins. Which state is sufficient?','dp[a] = fewest coins that make a|dp[i] = value of coin i|dp[a] = last coin used|dp = coins used so far',0,'The remaining subproblem is fully described by the amount.',[.75,.25,.85,.7]],
['d4','state',3,'0/1 knapsack. Which state is sufficient?','dp[i] = best value of first i items|dp[i][c] = best value of first i items within capacity c|dp[c] = weight of item c|dp[i] = weight of item i',1,'Both the items considered and the capacity left matter.',[.75,.2,.8,.65]],
['d5','memo',2,'How many distinct subproblems does memoized fib(n) solve?','About 2ⁿ|About n|About log n|About n²',1,'Each value 0..n is computed once.',[.45,.65,.8,.6]],
['d6','trans',2,'You climb 1 or 2 steps at a time. Which transition counts the ways?','w[n]=w[n−1]+w[n−2]|w[n]=2·w[n−1]|w[n]=w[n−2]+1|w[n]=max(w[n−1],w[n−2])',0,'The last move came from n−1 or n−2.',[.65,.4,.8,.65]],
['d7','cx',3,'T(n) = 2T(n/2) + O(n) solves to','O(n)|O(n log n)|O(n²)|O(log n)',1,'log n levels, each doing O(n) work.',[.55,.8,.8,.55]],
['d8','dp',3,'Which problem has overlapping subproblems that DP can reuse?','Maximum of an array|Checking an array is sorted|Longest increasing subsequence|Reversing a string',2,'The best subsequence ending at each index is reused.',[.7,.55,.85,.55],'recognition'],
['d9','arr',2,'p[0]=a[0]. Which range correctly fills p[i]=p[i−1]+a[i] for an array of length n?','i = 0 to n−1|i = 1 to n−1|i = 1 to n|i = n−1 down to 1',1,'Start at 1 and stop at the last valid index, going forward.',[.8,.8,.3,.7],'implementation']
].map(([id,concept,diff,prompt,o,ans,why,L,facet])=>({id,concept,diff,prompt,opts:o.split('|'),ans,why,L,facet,min:5}));

/* Activities: id,concept,difficulty,prompt,options,answer,why,hint,minutes,objective */
const A=[
['a1','fun',1,'x=5; y=x; x=x+2. What is y?','7|5|2|3',1,'y copied the value 5.','Assignment copies the number.',8,'Trace variable state'],
['a2','cx',2,'i runs 1..n; inside, j starts at 1 and doubles while j < n. Total time?','O(n)|O(log n)|O(n log n)|O(n²)',2,'n passes of log n steps.','Count the inner loop first.',10,'Analyse nested loops'],
['a3','arr',2,'P[i] is the sum of the first i elements. Sum of positions l..r (1-based)?','P[r]−P[l]|P[r]−P[l−1]|P[r−1]−P[l]|P[r]+P[l]',1,'Remove only the elements before l.','Test l = 1.',10,'Use prefix sums'],
['a4','sort',2,'What does a stable sort preserve?','Order of equal keys|Memory use|Running time|The original indices of all items',0,'Equal keys keep their relative order.','Think of ties.',8,'Know sorting guarantees'],
['a5','bs',2,'About how many probes does binary search need on 1,000,000 items?','1,000|20|500,000|6',1,'2²⁰ is about a million.','Halve repeatedly.',8,'Bound binary search'],
['a6','rec',2,'h(0)=0, h(n)=n+h(n−1). What is h(4)?','4|24|10|It never stops',2,'4+3+2+1+0.','Expand until the base case.',12,'Trace a recursion to its base case'],
['a7','memo',3,'In memoized search, when do you return the cached value?','Before recursing, if the state is stored|After recomputing it|Only at the base case|Never for repeated states',0,'The check avoids repeating the subtree.','What work should be skipped?',12,'Place the cache lookup'],
['a8','state',3,'Maximum sum with no two adjacent elements. Best state dp[i]?','Value of element i|Best sum using the first i elements|Number of elements taken|Sum of all first i elements',1,'It captures the answer for a prefix.','Name the smaller version of the question.',15,'Define a DP state'],
['a9','trans',3,'For that problem, the transition with value a[i] is','dp[i−1]+a[i]|max(dp[i−1], dp[i−2]+a[i])|max(a[i], a[i−1])|dp[i−2]+dp[i−1]',1,'Either skip element i or take it.','Two choices for element i.',15,'Build a transition from choices'],
['a10','dp',4,'Transfer: in how many ways can 1×2 dominoes tile a 2×5 board?','5|10|8|32',2,'t(n)=t(n−1)+t(n−2): 1,2,3,5,8.','Look at how the last column is covered.',15,'Recognise DP in an unfamiliar problem'],
['a11','gr',2,'100,000 vertices and 200,000 edges. Best general representation?','Adjacency matrix|Adjacency list|Sorted vertex array|Stack',1,'Space grows with V+E, not V².','The graph is sparse.',8,'Choose a graph representation'],
['a12','bfs',2,'Shortest path by edge count in an unweighted graph?','DFS|Binary search|BFS|Sorting',2,'BFS visits by increasing distance.','Explore level by level.',10,'Choose a traversal']
].map(([id,concept,diff,prompt,o,ans,why,hint,min,obj])=>({id,concept,diff,prompt,opts:o.split('|'),ans,why,hint,min,obj}));
const R=[
{id:'r1',concept:'rec',diff:2,prompt:'k(0)=1, k(n)=2·k(n−1). What is k(5)?',opts:['10','16','32','64'],ans:2,why:'Five doublings of 1.'},
{id:'r2',concept:'state',diff:3,prompt:'Count grid paths moving only right or down. State dp[r][c] means',opts:['ways to reach cell (r,c)','the last move made','rows remaining only','total cells visited'],ans:0,why:'Each cell is its own counting subproblem.'}];

/* Intelligence engine */
const SW={contest:1,practice:.7,diagnostic:.8,activity:.6,retention:.8,combination:.8,unknown:.5}, AW={none:1,hint:.5,editorial:.25,unknown:.6};
const wt=r=>SW[r.source]*AW[r.assistance];
const usable=rs=>rs.filter(r=>r.contest_status!=='active');
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const pct=v=>v==null?'—':Math.round(v*100)+'%';
const num=v=>v==null?'—':Math.round(v);
function stat(rs){const g={};rs.forEach(r=>{const k=r.concept+'|'+(r.problem||r.id)+'|'+r.facet,x=g[k]||(g[k]={w:0,s:0,max:0}),w=wt(r);x.w+=w;x.s+=w*r.outcome;x.max=Math.max(x.max,w)});
 let W=0,S=0;Object.values(g).forEach(x=>{W+=x.max;S+=x.max*x.s/x.w});return {W,S,m:W?100*(2+S)/(4+W):null,c:100*(1-Math.exp(-W/5))}}
const level=m=>m==null?'unassessed':m<50?'weak':m<70?'developing':'strong';
const HN=['Recursion gap','DP state-definition gap','Implementation gap','Other or unknown'];
const norm=a=>{const t=a.reduce((x,y)=>x+y,0);return a.map(v=>v/t)};
const ent=p=>-p.reduce((s,v)=>s+(v?v*Math.log2(v):0),0);
const upd=(p,L,ok)=>norm(p.map((v,i)=>v*(ok?L[i]:1-L[i])));
const gain=(p,L)=>{const c=p.reduce((s,v,i)=>s+v*L[i],0);return ent(p)-c*ent(upd(p,L,true))-(1-c)*ent(upd(p,L,false))};
const down=(id,s=new Set())=>{IDS.forEach(k=>{if(C[k].pre.includes(id)&&!s.has(k)){s.add(k);down(k,s)}});return s};
const up=(id,s=new Set())=>{C[id].pre.forEach(k=>{s.add(k);up(k,s)});return s};

function analyse(all,budget){
 const rs=usable(all), M={};IDS.forEach(k=>M[k]=stat(rs.filter(r=>r.concept===k&&r.facet!=='combination')));
 const hist=rs.filter(r=>r.source!=='diagnostic'&&r.facet!=='combination');
 const ev=[hist.filter(r=>r.concept==='rec'),hist.filter(r=>r.concept==='state'),hist.filter(r=>r.facet==='implementation')];
 const prior=norm([...ev.map(e=>{const s=stat(e);return .1+(s.W?3*Math.max(0,1-s.m/100-.3)*s.c/100:0)}),.25]);
 let post=prior,prev=prior;
 rs.filter(r=>r.source==='diagnostic').forEach(r=>{const q=D.find(q=>q.id===r.problem);if(q){prev=post;post=upd(post,q.L,r.outcome>=.5)}});
 const next=D.filter(q=>!all.some(r=>r.problem===q.id)).map(q=>({q,ig:gain(post,q.L)})).sort((a,b)=>b.ig-a.ig)[0];
 const link={rec:post[0],state:post[1],trans:post[1],arr:post[2]};
 const ranked=A.map(q=>{const m=M[q.concept],pre=C[q.concept].pre,gap=m.m==null?.4:1-m.m/100;
  const parts=[q.concept in link?(gap+link[q.concept])/2:gap, pre.length?avg(pre.map(p=>(M[p].m??50)/100)):1,
   1-Math.abs(q.diff-1-3*(m.m??50)/100)/4, all.some(r=>r.problem===q.id)?0:1, m.m==null?.5:1-m.c/100];
  return {q,parts,score:[.35,.25,.2,.1,.1].reduce((s,w,i)=>s+w*parts[i],0),blocked:pre.filter(p=>M[p].m!=null&&M[p].m<50),done:all.some(r=>r.problem===q.id&&r.solved)}}).sort((a,b)=>b.score-a.score);
 const open=ranked.filter(x=>!x.done&&!x.blocked.length);
 const top=post.indexOf(Math.max(...post.slice(0,3)));
 const repair=open.find(x=>x.q.concept===['rec','state','arr'][top])||open[0];
 const tr=ranked.find(x=>x.q.id==='a10');
 const path=[];
 if(next)path.push({phase:'Diagnose',label:C[next.q.concept].name+' question',min:5});
 if(repair)path.push({phase:'Repair foundation',label:repair.q.obj,min:repair.q.min,id:repair.q.id});
 open.filter(x=>x!==repair&&x!==tr).slice(0,3).forEach(x=>path.push({phase:'Practice',label:x.q.obj,min:x.q.min,id:x.q.id}));
 if(!tr.done)path.push({phase:'Transfer',label:tr.blocked.length?'Locked until prerequisites reach 50':tr.q.obj,min:15,id:tr.blocked.length?null:'a10'});
 path.push({phase:'Reassess',label:'Delayed retention check, 2 days after follow-up',min:5});
 const days=[];path.forEach(p=>{let d=days[days.length-1];if(!d||d.t+p.min>budget){d={t:0,items:[]};days.push(d)}d.t+=p.min;d.items.push(p)});
 const neck=IDS.filter(k=>M[k].m!=null&&M[k].m<50).map(k=>({k,p:(1-M[k].m/100)*(1+down(k).size/11)})).sort((a,b)=>b.p-a.p)[0];
 ranked.forEach(x=>{x.value=.6*x.score+.25*down(x.q.concept).size/11+.15*(1-M[x.q.concept].c/100);x.roi=x.value/x.q.min});
 const plan=repair?[repair]:[];let used=repair?repair.q.min:0;open.filter(x=>x!==repair).sort((a,b)=>b.roi-a.roi).forEach(x=>{if(used+x.q.min<=budget){plan.push(x);used+=x.q.min}});
 return {all,rs,M,prior,prev,post,next,ranked,repair,days,neck,plan,used,fr:fractures(rs,M)};
}

/* Synthetic history: concept,outcome,difficulty,attempts,source,assistance,minutes,facet */
const seed=(p,s)=>s.split(';').map((l,i)=>{const [concept,o,d,n,source,assistance,t,facet]=l.split(',');return {id:p+(i+1),concept,outcome:+o,difficulty:+d,attempts:+n,source,assistance,duration:t?+t:null,facet:facet||'understanding',contest_status:source==='contest'?'finished':null}});
const BASE='fun,1,1,1,practice,none,6;arr,1,2,1,contest,none,12;cx,1,2,2,practice,unknown,;sort,1,2,1,practice,none,15;arr,1,2,2,practice,none,10,implementation;dp,0,3,4,contest,none,35;dp,0,3,3,contest,none,;dp,0,3,5,practice,hint,40;';
const SEED={arjun:seed('AR-',BASE+'rec,0,2,4,practice,none,25;rec,0,2,3,contest,none,30;rec,1,2,2,practice,editorial,20;state,1,3,2,contest,none,18'),
 rohan:seed('RO-',BASE+'rec,1,2,1,contest,none,11;rec,1,2,1,practice,none,9;rec,1,3,1,contest,none,14;state,0,3,4,practice,none,32;state,0,3,3,contest,none,;state,1,3,2,practice,editorial,20')};
const WHO={arjun:'Arjun (synthetic, 1250)',rohan:'Rohan (synthetic, 1250)',me:'Personal'};
const fresh=()=>({arjun:SEED.arjun,rohan:SEED.rohan,me:[]});

/* Import validation */
function clean(o){if(!o||!o.id)return null;const key=String(o.concept||'').trim().toLowerCase(),c=IDS.find(k=>k===key||C[k].name.toLowerCase()===key);
 const n=v=>v===''||v==null?null:Number(v),outcome=({solved:1,failed:0})[String(o.outcome).toLowerCase()]??n(o.outcome);
 const difficulty=n(o.difficulty),attempts=n(o.attempts),duration=n(o.duration);
 if(!c||!(outcome>=0&&outcome<=1)||outcome==null||(difficulty!=null&&!(difficulty>=1&&difficulty<=5))||(attempts!=null&&!(Number.isInteger(attempts)&&attempts>0))||(duration!=null&&!(duration>=0)))return null;
 return {id:String(o.id),problem:o.problem?String(o.problem):undefined,concept:c,outcome,difficulty,attempts,duration,
  source:Object.keys(SW).includes(o.source)?o.source:'unknown',assistance:Object.keys(AW).includes(o.assistance)?o.assistance:'unknown',
  contest_status:o.contest_status?String(o.contest_status).trim().toLowerCase():null,facet:['implementation','recognition','combination'].includes(o.facet)?o.facet:'understanding',pair:o.pair?String(o.pair):undefined,solved:o.solved===true,time:Number(o.time)||undefined}}

const Score=({x})=>html`<p><code>score ${x.score.toFixed(2)}</code> <span class="mut">${['gap','readiness','difficulty fit','novelty','revision'].map((n,i)=>n+' '+x.parts[i].toFixed(2)).join(', ')}</span></p>`;

function summary(rs){const g=s=>{const x=rs.filter(r=>r.source===s);return x.length+' records, '+pct(avg(x.map(r=>r.outcome>=.5?1:0)))+' success'};
 const d=rs.filter(r=>r.duration!=null);
 return [['Contest',g('contest')],['Practice',g('practice')],['Overall success',pct(avg(rs.map(r=>r.outcome>=.5?1:0)))],['Known attempts',rs.reduce((n,r)=>n+(r.attempts||0),0)],['Mean observed duration',num(avg(d.map(r=>r.duration)))+' min ('+d.length+' records)'],
 ['By difficulty',[1,2,3,4,5].map(v=>{const x=rs.filter(r=>r.difficulty===v);return x.length?'L'+v+' '+pct(avg(x.map(r=>r.outcome>=.5?1:0))):null}).filter(Boolean).join(', ')||'—']]}
const headline=a=>a.neck?'Your next step is '+C[a.neck.k].name.replace(/^(?!DP|BFS)./,x=>x.toLowerCase())+'.':a.rs.length?'No confirmed bottleneck yet.':'Import records or answer a diagnostic to begin.';

function ProgressOld({a,save,go}){
 const firstOf=k=>a.rs.find(r=>r.concept===k&&r.source==='diagnostic');
 const rows=IDS.map(k=>{const base=firstOf(k);if(!base)return null;const isF=r=>r.concept===k&&['activity','retention'].includes(r.source)&&r.time>base.time;
  const b=a.rs.filter(r=>r.concept===k&&r.source==='diagnostic'),f=a.rs.filter(isF);if(!f.length)return null;const before=stat(a.rs.filter(r=>r.concept===k&&r.facet!=='combination'&&!isF(r))),after=a.M[k];
  return [C[k].name,pct(avg(b.map(r=>r.outcome))),pct(avg(f.map(r=>r.outcome))),num(before.m)+' → '+num(after.m),num(before.c)+' → '+num(after.c)]}).filter(Boolean);
 const tr=a.rs.find(r=>r.problem==='a10');
 const table=(head,body)=>html`<div class="scroll"><table><thead><tr>${head.map(h=>html`<th key=${h}>${h}</th>`)}</tr></thead><tbody>${body.map((r,i)=>html`<tr key=${i}>${r.map((v,j)=>html`<td key=${j}>${v}</td>`)}</tr>`)}</tbody></table></div>`;
 return html`<div><${DNA} a=${a}/><${Flags} a=${a} go=${go}/><${Feed} a=${a}/><section><h2>Mastery</h2>${table(['Concept','Status','Mastery','Confidence','Records'],IDS.map(k=>[C[k].name,level(a.M[k].m),num(a.M[k].m),num(a.M[k].c)+'%',a.rs.filter(r=>r.concept===k).length]))}</section>
  <section><h2>Baseline and follow-up</h2>${rows.length?table(['Concept','Baseline accuracy','Follow-up accuracy','Mastery','Confidence'],rows):html`<p class="mut">Insufficient evidence. Answer a diagnostic, then a learning-path question on the same concept.</p>`}
  <p class="mut">These are observed changes on small samples. They do not show that the practice caused them. In-browser answers cannot verify independent solving.</p>
  <p>Unfamiliar transfer: ${tr?(tr.outcome?'correct on first attempt':'not correct on first attempt'):'not attempted'}.</p></section>
  <section><h2>Delayed retention</h2>${R.map(q=>{const f=a.rs.find(r=>r.source==='activity'&&r.concept===q.concept),due=f&&f.time+1728e5,had=a.all.some(r=>r.problem===q.id);
   return html`<div key=${q.id}><h3>${C[q.concept].name}</h3>${had||(due&&Date.now()>=due)?html`<${Quiz} q=${q} kind="retention" recs=${a.all} save=${save}/>`:html`<p class="mut">${due?'Due '+new Date(due).toLocaleString():'No due date until you attempt a follow-up activity.'}</p>`}</div>`})}</section></div>`}

/* Combination tasks and derived insights */
const X=[
{id:'x1',pair:'arr+rec',concept:'arr',diff:3,facet:'combination',prompt:'sum(i) must return the sum of a[i..n−1]. Which body is correct?',opts:['if i==n−1 return 0; return a[i]+sum(i+1)','if i==n return 0; return a[i]+sum(i+1)','return a[i]+sum(i+1)','if i==n return a[i]; return sum(i+1)'],ans:1,why:'The empty suffix is 0 and each call adds one element.',hint:'What does an empty suffix sum to?'},
{id:'x2',pair:'rec+state',concept:'rec',diff:3,facet:'combination',prompt:'f(i) is the best non-adjacent sum from index i, found by recursively taking or skipping. What must the memo key contain?',opts:['i and the sum so far','the chosen items','only i','the recursion depth and sum'],ans:2,why:'The best remaining value depends only on the start index.',hint:'What changes the future choices?'}];
SEED.rohan.push({id:'RO-X1',problem:'hx1',pair:'arr+rec',concept:'arr',outcome:0,difficulty:3,attempts:2,source:'practice',assistance:'none',duration:18,facet:'combination',contest_status:null});
const fractures=(rs,M)=>X.map(q=>{const [x,y]=q.pair.split('+'),ev=rs.filter(r=>r.pair===q.pair),m=avg(ev.map(r=>r.outcome));
 const status=!ev.length?'untested':m>=.5?'no fracture seen':!(M[x].m>=60&&M[y].m>=60)?'individual concepts need work first':ev.length<2?'possible, needs more evidence':'likely fracture';
 return {q,x,y,ev,status,show:status.startsWith('possible')||status.startsWith('likely'),c:stat(ev).c}});
function unlockText(k,M){const met=p=>M[p].m>=50,kids=IDS.filter(d=>C[d].pre.includes(k));
 if(!kids.length)return C[k].name+' has no dependent concepts.';
 if(met(k))return C[k].name+' already meets the readiness level of 50.';
 const open=kids.filter(d=>C[d].pre.every(p=>p===k||met(p))),wait=kids.filter(d=>!open.includes(d));
 return 'Improving '+C[k].name+' could make '+open.length+' additional concept(s) accessible'+(open.length?': '+open.map(d=>C[d].name).join(', '):'')+'.'+(wait.length?' Still waiting: '+wait.map(d=>C[d].name+' (also needs '+C[d].pre.filter(p=>p!==k&&!met(p)).map(p=>C[p].name).join(', ')+')').join('; ')+'.':'')+' Total dependent concepts: '+down(k).size+'.'}

function Fractures({a,f,setF,save}){const x=a.fr[f];
 return html`<section><h2>Knowledge fractures</h2><div class="row">${a.fr.map((v,i)=>html`<button key=${i} class=${f===i?'on':''} onClick=${()=>setF(i)}>${C[v.x].name} + ${C[v.y].name}: ${v.status}</button>`)}</div>
  ${x&&html`<div><p>Combination evidence: ${x.ev.length?x.ev.map(r=>r.id+' '+(r.outcome>=.5?'passed':'missed')).join(', '):'none yet'}. Confidence ${num(x.c)}%, so uncertainty stays ${x.c<50?'high':'moderate'}. A likely fracture needs two records and both concepts at 60 or more.</p><h3>Bridge exercise</h3><${Quiz} key=${x.q.id} q=${x.q} kind="combination" recs=${a.all} save=${save}/></div>`}</section>`}

const MIS={d1:'Unwinding recursive calls',d2:'Recursion base case',d3:'DP state definition',d4:'DP state definition',d5:'Counting memoized subproblems',d6:'DP transition reasoning',d7:'Complexity recurrences',d8:'Recognising overlapping subproblems',d9:'Loop boundaries'};
function Misses({a}){const g={};a.rs.filter(r=>r.source==='diagnostic'&&MIS[r.problem]&&r.outcome<.5).forEach(r=>{const x=g[MIS[r.problem]]||(g[MIS[r.problem]]={name:MIS[r.problem],k:r.concept,n:0,t:0});x.n++;x.t=Math.max(x.t,r.time||0)});
 const list=Object.values(g);
 return html`<section><h2>Misconception memory</h2>${!list.length&&html`<p class="mut">No incorrect diagnostic answers recorded.</p>`}${list.map(x=>{const ok=a.rs.some(r=>r.concept===x.k&&r.facet!=='combination'&&r.outcome>=.5&&r.time>x.t);return html`<p key=${x.name}>${x.name} (${C[x.k].name}), ${x.n} observation(s): <span class=${ok?'strong':'developing'}>${ok?'resolved by a later correct reassessment':'open'}</span></p>`})}</section>`}

function Flags({a,go}){const list=IDS.flatMap(k=>{const ev=a.rs.filter(r=>r.concept===k&&r.facet!=='combination'),rate=f=>avg(ev.filter(f).map(r=>r.outcome));
  const old=rate(r=>r.source==='contest'||r.source==='practice'),strong=rate(r=>r.source==='diagnostic'||r.source==='retention'||r.problem==='a10'),help=rate(r=>r.assistance==='hint'||r.assistance==='editorial'),solo=rate(r=>r.assistance==='none'),out=[];
  if(old>=.67&&strong!=null&&strong<.5)out.push('Historical performance is strong, but independent application needs more evidence.');
  if(help>=.5&&solo!=null&&solo<.5)out.push('Assisted results are stronger than unassisted results.');
  if(a.M[k].m>=60&&a.M[k].c<30)out.push('The mastery estimate rests on little evidence.');
  return out.map(t=>({k,t}))});
 return html`<section><h2>Evidence discrepancies</h2>${!list.length&&html`<p class="mut">None in the current evidence.</p>`}${list.map((x,i)=>html`<p key=${i}>${C[x.k].name}: ${x.t} <button onClick=${()=>go(A.find(q=>q.concept===x.k).id)}>Run targeted assessment</button></p>`)}</section>`}

function Feed({a}){const list=a.all.filter(r=>r.time).sort((x,y)=>y.time-x.time).slice(0,8);
 return html`<section><h2>Recent learning activity</h2>${!list.length&&html`<p class="mut">No timestamped actions yet. Seeded history has no dates.</p>`}${list.map(r=>html`<p key=${r.id}><small>${new Date(r.time).toLocaleString()}</small> ${r.problem==='a10'?'Transfer assessment completed':r.source==='diagnostic'?'Diagnostic completed, hypotheses updated':r.source==='retention'?'Concept reassessed':r.source==='combination'?'Combination assessment completed':r.solved?'Learning activity completed':'Learning activity attempted'}: ${C[r.concept].name}.${r.source==='diagnostic'&&r.outcome<.5?' Misconception recorded.':''} Roadmap recalculated.</p>`)}</section>`}

function Plan({a,go}){return html`<section><h2>Today’s practice plan</h2><p>${a.used} min scheduled, ${a.plan.length} activities.${a.plan[0]?' Primary objective: '+a.plan[0].q.obj+'.':''}</p>
  ${a.plan.map(x=>html`<p key=${x.q.id}>${x.q.obj}, ${x.q.min} min. <span class="mut">${x.value>.6?'High':x.value>.4?'Medium':'Low'} priority, ${x.roi.toFixed(3)} value per minute.</span> <button onClick=${()=>go(x.q.id)}>Open</button></p>`)}
  <small>Learning value is a heuristic estimate, not a guaranteed improvement.</small></section>`}

function Revision({a,go}){const list=IDS.filter(k=>a.M[k].m!=null).map(k=>{const ev=a.rs.filter(r=>r.concept===k),last=Math.max(0,...ev.map(r=>r.time||0)),lost=ev.some(r=>r.source==='retention'&&r.outcome<.5);
  if(!lost&&a.M[k].c>=40&&last&&Date.now()-last<6048e5)return null;
  return {k,lost,q:A.find(q=>q.concept===k),why:lost?'Confirmed retention weakness: a delayed check was missed.':'Needs more recent evidence ('+(last?'last assessed '+new Date(last).toLocaleDateString():'no dated assessment')+'). This does not mean it was forgotten.'}}).filter(Boolean).sort((x,y)=>y.lost-x.lost||a.M[x.k].c-a.M[y.k].c).slice(0,5);
 return html`<section><h2>Revision queue</h2>${!list.length&&html`<p class="mut">Nothing is queued.</p>`}${list.map(x=>html`<p key=${x.k}><b>${C[x.k].name}</b>: ${x.why} ${x.q.obj}, ${x.q.min} min. <button onClick=${()=>go(x.q.id)}>Open</button></p>`)}</section>`}

function DNA({a}){return html`<section><h2>Programmer skill DNA</h2>${[['Conceptual understanding',r=>r.facet==='understanding'],['Implementation',r=>r.facet==='implementation'],['Algorithm recognition',r=>r.facet==='recognition'],['Complexity reasoning',r=>r.concept==='cx'],['Independent application (unassisted)',r=>r.assistance==='none'],['Knowledge transfer',r=>r.problem==='a10']].map(([n,f])=>{const s=stat(a.rs.filter(f));return html`<div key=${n}><p>${n}: ${s.m==null?'Unassessed':num(s.m)+', confidence '+num(s.c)+'%'}</p><div class="bar"><i style=${{width:(s.m||0)+'%'}}></i></div></div>`})}</section>`}

const KEY='algoatlas-v5';
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&['arjun','rohan','me'].every(k=>Array.isArray(d[k]))){d.rohan=[...d.rohan,...SEED.rohan.filter(s=>!d.rohan.some(r=>r.id===s.id))];return d}}catch(e){}return fresh()}

/* ===== AlgoAtlas v6 presentation layer (engine above is unchanged) ===== */
const IC={overview:'M3 3h7v7H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 14h7v7H3z',investigate:'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20 20l-4.8-4.8',path:'M6 21V4M6 5h12l-3 4 3 4H6',progress:'M4 20V10M10 20V4M16 20v-7M2 20h20',judge:'M12 3v18M6 21h12M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z',search:'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20 20l-4.8-4.8',collapse:'M15 6l-6 6 6 6',plus:'M12 5v14M5 12h14',minus:'M5 12h14',reset:'M4 4v6h6M4 10a8 8 0 1 1 2 6',focus:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',print:'M7 8V3h10v5M7 17H4v-7h16v7h-3M7 14h10v7H7z',play:'M7 4l13 8-13 8z',lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',check:'M5 12l5 5 9-10',data:'M4 6c0-2.5 16-2.5 16 0v12c0 2.5-16 2.5-16 0zM4 12c0 2.5 16 2.5 16 0',x:'M6 6l12 12M18 6L6 18'};
const Ic=({n,s=16})=>html`<svg class="ic" width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d=${IC[n]}/></svg>`;
const Logo=({s=28})=>html`<svg width=${s} height=${s} viewBox="0 0 32 32" fill="none" aria-label="algoatlas"><path d="M16 4 4.5 27.5h23z" stroke="#C4F28A" strokeWidth="1.6" strokeLinejoin="round"/><path d="M9.2 18h13.6M16 4v14M16 18v9.5" stroke="#82AAFF" strokeWidth="1.2"/><circle cx="16" cy="4" r="2.3" fill="#C4F28A"/><circle cx="9.2" cy="18" r="1.8" fill="#82AAFF"/><circle cx="22.8" cy="18" r="1.8" fill="#B6A0F8"/><circle cx="16" cy="18" r="1.5" fill="#F2C078"/><circle cx="4.5" cy="27.5" r="1.8" fill="#0D131D" stroke="#C4F28A"/><circle cx="27.5" cy="27.5" r="1.8" fill="#0D131D" stroke="#C4F28A"/><circle cx="16" cy="27.5" r="1.5" fill="#0D131D" stroke="#82AAFF"/></svg>`;
const COL={weak:'#EF8585',developing:'#F2C078',strong:'#C4F28A',unassessed:'#748399'};
const NAV=[['Overview','overview','Overview'],['Investigate','investigate','Investigate'],['Learning Path','path','Learning path'],['Progress','progress','Progress'],['Judge Lab','judge','Judge Lab']];
const first=w=>WHO[w].split(' ')[0];
const rating=w=>(WHO[w].match(/\d{4}/)||[''])[0];
const nm=(k)=>C[k].name;
const Ring=({v,col,s=48})=>{const r=s/2-4,L=2*Math.PI*r;return html`<svg width=${s} height=${s} aria-hidden="true"><circle cx=${s/2} cy=${s/2} r=${r} fill="none" stroke="#202C3D" strokeWidth="4"/><circle cx=${s/2} cy=${s/2} r=${r} fill="none" stroke=${col} strokeWidth="4" strokeLinecap="round" strokeDasharray=${L} strokeDashoffset=${L*(1-Math.max(0,Math.min(100,v||0))/100)} transform=${'rotate(-90 '+s/2+' '+s/2+')'} style=${{transition:'stroke-dashoffset .4s'}}/></svg>`};

/* Quiz: A-D options, keyboard navigation, same scoring as before */
function Quiz({q,kind,recs,save}){
 const rec=recs.find(r=>r.problem===q.id),[sel,setSel]=useState(null),[hint,setHint]=useState(false),[sent,setSent]=useState(false);
 const locked=kind==='activity'?!!rec?.solved:!!rec, show=rec&&(locked||sent);
 const submit=()=>{const ok=sel===q.ans;setSent(true);
  save(rec?{...rec,attempts:(rec.attempts||1)+1,solved:ok,hinted:rec.hinted||hint}:{id:'app-'+q.id,problem:q.id,concept:q.concept,outcome:ok?1:0,difficulty:q.diff,attempts:1,source:kind,assistance:hint?'hint':'unknown',duration:null,facet:q.facet||'understanding',pair:q.pair,contest_status:null,solved:ok,hinted:hint,time:Date.now()})};
 const pick=i=>{setSel(i);setSent(false)};
 const key=e=>{if(locked)return;const n=q.opts.length,b=e.currentTarget.querySelectorAll('button'),cur=sel==null?0:sel;let ni=null;
  if(e.key==='ArrowDown'||e.key==='ArrowRight')ni=(cur+1)%n;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')ni=(cur+n-1)%n;else if('abcd'.indexOf(e.key.toLowerCase())>=0&&e.key.length===1&&'abcd'.indexOf(e.key.toLowerCase())<n)ni='abcd'.indexOf(e.key.toLowerCase());
  if(ni!=null){e.preventDefault();pick(ni);b[ni].focus()}else if(e.key==='Enter'&&sel!=null&&!sent){e.preventDefault();submit()}};
 return html`<div class="quiz"><p class="qp">${q.prompt}</p>
  <div class="opts" role="radiogroup" aria-label="Answer options" onKeyDown=${key}>${q.opts.map((o,i)=>html`<button key=${i} role="radio" aria-checked=${sel===i} tabIndex=${(sel===i||(sel==null&&i===0))?0:-1} disabled=${locked} class=${'op'+(show&&i===q.ans?' ok':show&&sel===i?' no':sel===i?' s':'')} onClick=${()=>pick(i)}><b>${'ABCD'[i]}</b><span>${o}</span></button>`)}</div>
  <div class="row" style=${{marginTop:12}}><button class="pri" disabled=${locked||sel==null||sent} onClick=${submit}>Submit answer</button>${q.hint&&!locked&&html`<button onClick=${()=>setHint(true)}>Show hint</button>`}<small>Keys: A–D or arrows, Enter to submit</small></div>
  ${hint&&html`<p class="developing">${q.hint}</p>`}
  ${show&&html`<div class=${'fb '+(rec.solved?'strong':'weak')} role="status"><b>${rec.solved?'Correct.':'Not correct.'}</b> ${q.why} <span class="mut">Attempts: ${rec.attempts}. Only the first attempt counts toward mastery.${rec.hinted?' Hint used.':''}</span></div>`}
  ${q.obj&&html`<p class="sm">Completion: submit the correct answer.</p>`}</div>`}

function Diagnostic({a,save}){
 const [id,setId]=useState(a.next?.q.id),q=D.find(x=>x.id===id),done=a.all.some(r=>r.problem===id);
 if(!q)return html`<p class="mut">All diagnostics are answered.</p>`;
 const n=D.filter(x=>a.all.some(r=>r.problem===x.id)).length+(done?0:1);
 return html`<div><div class="qm"><b>Question ${n} of ${D.length}</b><span class="chip">${nm(q.concept)}</span><span class="chip">Difficulty ${q.diff}</span>${!done&&html`<span class="chip">Info gain ${gain(a.post,q.L).toFixed(3)} bits</span>`}</div>
  <${Quiz} key=${id} q=${q} kind="diagnostic" recs=${a.all} save=${save}/>
  ${done&&a.next&&html`<div class="row" style=${{marginTop:10}}><button onClick=${()=>setId(a.next.q.id)}>Next diagnostic</button></div>`}</div>`}

const Hyps=({a})=>{const top=a.post.indexOf(Math.max(...a.post));return html`<div>${HN.map((n,i)=>html`<div key=${n} class="hr"><div class="hl"><span>${n}</span><code>${pct(a.prev[i])} → <b>${pct(a.post[i])}</b></code></div><div class=${'bar '+(i===top?'lead':'lv')}><i style=${{width:pct(a.post[i])}}></i></div></div>`)}
 <p class="sm">Amber marks the leading suspected gap. Illustrative model estimates, not validated diagnoses. Uncertainty: ${ent(a.post).toFixed(2)} of 2 bits.</p></div>`};

function Inspector({id,a,inv}){
 const c=C[id],s=a.M[id],ev=a.rs.filter(r=>r.concept===id),rank=a.ranked.find(x=>x.q.concept===id),known=ev.filter(r=>r.duration!=null),l=level(s.m),fr=a.fr.filter(f=>f.x===id||f.y===id);
 return html`<div>
  <div class="isec"><div class="l">Selected concept</div><div class="row" style=${{justifyContent:'space-between'}}><h2 style=${{margin:0,fontSize:20}}>${c.name}</h2><span class=${'pill '+l}>${l}</span></div></div>
  <div class="isec"><div class="l">Mastery and confidence</div><div class="nums"><div><div class=${'big '+l}>${num(s.m)}</div><small>Mastery</small></div><div><div class="big" style=${{color:'var(--blue)'}}>${s.c?num(s.c)+'%':'0%'}</div><small>Confidence</small></div></div>
   ${s.m==null?html`<p class="mut">${nm(id)} needs more evidence before it can be assessed.</p>`:html`<p class="sm">${ev.length} records, success ${pct(avg(ev.map(r=>r.outcome>=.5?1:0)))}, ${known.length} with observed duration.</p>`}</div>
  <div class="isec"><div class="l">Prerequisite analysis</div>${c.pre.length?c.pre.map(p=>html`<button key=${p} class="gp" onClick=${()=>inv&&inv(p)}><span>${nm(p)}</span><div class="bar"><i style=${{width:(a.M[p].m||0)+'%',background:COL[level(a.M[p].m)]}}></i></div><code>${num(a.M[p].m)}</code></button>`):html`<p class="mut">No prerequisites.</p>`}
   <p class="sm">${down(id).size} dependent concept(s). ${unlockText(id,a.M)}</p></div>
  <div class="isec"><div class="l">Knowledge fractures</div>${fr.length?fr.map(f=>html`<p key=${f.q.id} class="sm" style=${{color:f.show?'var(--amber)':undefined}}>${nm(f.x)} + ${nm(f.y)}: ${f.status}</p>`):html`<p class="sm">No combination tests involve this concept.</p>`}</div>
  <div class="isec"><div class="l">Recommended intervention</div><p style=${{margin:0}}>${rank.blocked.length?'Repair '+rank.blocked.map(nm).join(', ')+' first.':rank.q.obj+' ('+rank.q.min+' min).'}</p></div>
  <details><summary>Mathematical explanation</summary>
   <p><code>M = 100 × (2 + ${s.S.toFixed(2)}) / (4 + ${s.W.toFixed(2)}) ${s.W?'= '+num(s.m):'(unassessed)'}<br/>C = 100 × (1 − e^(−${s.W.toFixed(2)}/5)) = ${num(s.c)}</code></p>
   <p class="sm">Weight = source × assistance. Repeats of one problem are averaged and counted once.</p>
   <div class="scroll"><table><tbody>${ev.map(r=>html`<tr key=${r.id}><td>${r.id}</td><td>${r.outcome}</td><td>${r.source}, ${r.assistance}</td><td>w ${wt(r).toFixed(2)}</td></tr>`)}</tbody></table></div>
   <p class="sm">Prior: ${HN.map((n,i)=>n+' '+pct(a.prior[i])).join('; ')}</p><${Score} x=${rank}/></details></div>`}

function Graph({a,sel,setSel,setF,focus,setFocus}){
 const [z,setZ]=useState(1),A1=up(sel),B=down(sel),mk={d:'#3A4A63',a:'#F2C078',l:'#C4F28A',c:'#EF8585'};
 const edges=IDS.flatMap(k=>C[k].pre.map(p=>{const isUp=(k===sel||A1.has(k))&&A1.has(p),isDown=(p===sel||B.has(p))&&B.has(k),weak=a.M[p].m!=null&&a.M[p].m<50,t=isUp?'a':isDown?'l':weak?'c':'d';return {p,k,t}})).sort((x,y)=>(x.t==='d'?0:1)-(y.t==='d'?0:1));
 return html`<div class=${'gcv'+(focus?' fx':'')}><div class="gctl" role="toolbar" aria-label="Graph controls">
  <button aria-label="Zoom in" title="Zoom in" onClick=${()=>setZ(Math.min(2,z+.25))}><${Ic} n="plus"/></button><button aria-label="Zoom out" title="Zoom out" onClick=${()=>setZ(Math.max(.75,z-.25))}><${Ic} n="minus"/></button><button aria-label="Reset view" title="Reset view" onClick=${()=>setZ(1)}><${Ic} n="reset"/></button>
  <button class=${focus?'on':''} aria-pressed=${focus} onClick=${()=>setFocus(!focus)}><${Ic} n="focus"/><span>Focus</span></button></div>
  <div class="gsc"><svg viewBox="0 0 740 370" style=${{width:(z*100)+'%',minWidth:660*z,display:'block'}} aria-label="Concept dependency graph">
  <defs><pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#293548"/></pattern>${Object.entries(mk).map(([i,c])=>html`<marker key=${i} id=${'ar'+i} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 4L0 8z" fill=${c}/></marker>`)}</defs>
  <rect width="740" height="370" fill="url(#dots)"/>
  ${edges.map(({p,k,t})=>{const s=C[p],e=C[k],x=(s.x+124+e.x)/2,hi=t!=='d';return html`<path key=${p+k} d=${`M${s.x+124} ${s.y+21}C${x} ${s.y+21} ${x} ${e.y+21} ${e.x-3} ${e.y+21}`} fill="none" stroke=${mk[t]} strokeWidth=${hi?2.2:1.3} strokeOpacity=${t==='d'?.9:t==='c'?.75:1} markerEnd=${'url(#ar'+t+')'}/>`})}
  ${a.fr.map((f,i)=>f.show&&html`<path key=${f.q.id} role="button" tabIndex="0" aria-label=${'Knowledge fracture: '+nm(f.x)+' and '+nm(f.y)} d=${['M240 212C262 240 262 272 240 300','M220 342C240 372 340 372 370 362'][i]} fill="none" stroke="#F2C078" strokeDasharray="6 4" strokeWidth=${f.status==='likely fracture'?4:2.5} style=${{cursor:'pointer'}} onClick=${()=>setF(i)} onKeyDown=${e=>{if(e.key==='Enter')setF(i)}}/>`)}
  ${IDS.map(k=>{const c=C[k],m=a.M[k].m,cf=a.M[k].c,l=level(m),col=COL[l];
   return html`<g key=${k} role="button" tabIndex="0" aria-label=${c.name+', '+l+(m!=null?', mastery '+num(m)+', confidence '+num(cf)+'%':'')} style=${{cursor:'pointer'}} onClick=${()=>setSel(k)} onKeyDown=${e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSel(k)}}}>
    ${k===sel&&html`<rect x=${c.x-4} y=${c.y-4} width="132" height="50" rx="11" fill="none" stroke="#C4F28A" strokeOpacity=".55"/>`}
    <rect x=${c.x} y=${c.y} width="124" height="42" rx="8" fill=${k===sel?'#202C3D':'#111824'} stroke=${col} strokeWidth=${k===sel?2:1.2} strokeDasharray=${m==null?'4 3':'none'}/>
    <text x=${c.x+62} y=${c.y+16} textAnchor="middle" fill="#E8EDF5" fontSize="11" fontWeight="600">${c.name}</text>
    <text x=${c.x+62} y=${c.y+29} textAnchor="middle" fill=${col} fontSize="9.5">${l}${m!=null?' · '+num(m):''}</text>
    <rect x=${c.x+10} y=${c.y+34} width="104" height="2.5" rx="1.2" fill="#202C3D"/><rect x=${c.x+10} y=${c.y+34} width=${1.04*(cf||0)} height="2.5" rx="1.2" fill="#82AAFF"/></g>`})}
  </svg></div>
  <div class="glg" aria-label="Legend"><span><i style=${{color:COL.weak}}></i>Weak</span><span><i style=${{color:COL.developing}}></i>Developing</span><span><i style=${{color:COL.strong}}></i>Strong</span><span><i class="d" style=${{color:COL.unassessed}}></i>Unassessed</span><span><i style=${{color:'#F2C078'}}></i>Prerequisites</span><span><i style=${{color:'#C4F28A'}}></i>Dependents</span><span><i style=${{color:'#EF8585'}}></i>Weak prerequisite</span><span><i class="d" style=${{color:'#F2C078'}}></i>Fracture</span><span style=${{gridColumn:'1/3'}}><i style=${{color:'#82AAFF'}}></i>Bar under node: confidence</span></div></div>`}

const insight=a=>{const n=a.neck;if(n)return {k:n.k,h:nm(n.k)+' is the main bottleneck.',t:'Mastery is '+num(a.M[n.k].m)+' and '+down(n.k).size+' concepts depend on it. '+unlockText(n.k,a.M)};
 const lf=a.fr.find(f=>f.status==='likely fracture');if(lf)return {k:lf.x,h:nm(lf.x)+' and '+nm(lf.y)+' do not connect yet.',t:'Both concepts look solid on their own, but the combination task was missed twice.'};
 const th=IDS.find(k=>a.M[k].m>=60&&a.M[k].c<30);if(th)return {k:th,h:nm(th)+' needs more evidence.',t:'Mastery looks '+level(a.M[th].m)+', but confidence is only '+num(a.M[th].c)+'%.'};
 return {k:null,h:a.rs.length?'No confirmed bottleneck yet.':'No evidence yet.',t:'Answer a diagnostic to start building the evidence base.'}};
const MiniNet=({a})=>html`<svg viewBox="0 0 740 370" aria-hidden="true"><g opacity=".9">${IDS.flatMap(k=>C[k].pre.map(p=>html`<line key=${p+k} x1=${C[p].x+62} y1=${C[p].y+21} x2=${C[k].x+62} y2=${C[k].y+21} stroke="#82AAFF" strokeOpacity=".28" strokeWidth="1.5"/>`))}
 ${IDS.map(k=>{const l=level(a.M[k].m);return html`<g key=${k}><circle cx=${C[k].x+62} cy=${C[k].y+21} r=${9+down(k).size} fill=${COL[l]} fillOpacity=".16" stroke=${COL[l]} strokeWidth="1.5" strokeDasharray=${l==='unassessed'?'3 3':'none'}/><circle cx=${C[k].x+62} cy=${C[k].y+21} r="3.5" fill=${COL[l]}/></g>`})}</g></svg>`;

const Dist=({a})=>{const n={weak:0,developing:0,strong:0,unassessed:0};IDS.forEach(k=>n[level(a.M[k].m)]++);return html`<section><h2>Mastery distribution</h2><div class="seg" role="img" aria-label="Mastery distribution">${Object.entries(n).filter(e=>e[1]).map(([l,v])=>html`<i key=${l} style=${{flex:v,background:COL[l]}}></i>`)}</div><div class="leg">${Object.entries(n).map(([l,v])=>html`<span key=${l}><i style=${{background:COL[l]}}></i>${l} ${v}</span>`)}</div></section>`};
const Gaps=({a,inv})=>{const g=IDS.filter(k=>a.M[k].m!=null).map(k=>({k,p:(1-a.M[k].m/100)*(1+down(k).size/11)})).sort((x,y)=>y.p-x.p).slice(0,5);
 return html`<section><h2>Priority knowledge gaps</h2>${!g.length&&html`<p class="mut">Not enough evidence yet.</p>`}${g.map(({k,p})=>html`<button key=${k} class="gp" onClick=${()=>inv(k)} title=${'Priority '+p.toFixed(2)+' = mastery gap × downstream reach'}><span>${nm(k)}</span><div class="bar"><i style=${{width:num(a.M[k].m)+'%',background:COL[level(a.M[k].m)]}}></i></div><code>${num(a.M[k].m)}</code></button>`)}<small>Ordered by mastery gap × downstream reach.</small></section>`};

function Overview({a,who,go,inv}){
 const as=IDS.filter(i=>a.M[i].m!=null),ind=a.rs.filter(r=>r.assistance==='none'),indR=avg(ind.map(r=>r.outcome>=.5?1:0)),dn=a.ranked.filter(x=>x.done).length,ins=insight(a),rp=a.repair;
 const kp=[['Assessed mastery',num(avg(as.map(i=>a.M[i].m))),as.length+' of 12 concepts assessed',avg(as.map(i=>a.M[i].m)),'#C4F28A'],['Evidence confidence',num(avg(as.map(i=>a.M[i].c)))+'%','Across assessed concepts',avg(as.map(i=>a.M[i].c)),'#82AAFF'],['Independent performance',pct(indR),ind.length+' unassisted record(s)',indR==null?null:indR*100,'#B6A0F8'],['Activities completed',dn,'of '+A.length+' learning activities',dn/A.length*100,'#F2C078']];
 const unl=IDS.filter(k=>a.M[k].m!=null&&a.M[k].m<50).sort((x,y)=>down(y).size-down(x).size).slice(0,3);
 return html`<div><div class="hd"><h1>Learning overview</h1><p class="mut">${WHO[who]}: ${a.rs.length} evidence records, ${as.length} of 12 concepts assessed. ${headline(a)}</p></div>
  <section class="hero"><div><h2>Your next move</h2>${rp?html`<p style=${{fontSize:18,margin:'0 0 4px',fontWeight:550}}>${rp.q.obj}</p><p class="mut" style=${{maxWidth:'52ch'}}>${a.neck?nm(a.neck.k)+' is the largest bottleneck (mastery '+num(a.M[a.neck.k].m)+'). ':''}${nm(rp.q.concept)} scores ${rp.score.toFixed(2)} on gap, readiness and difficulty fit.</p>
   <div class="meta"><span><b>${rp.q.min} min</b> estimated</span><span>Target <b>${nm(rp.q.concept)}</b></span><span><b>${down(rp.q.concept).size}</b> dependent concept(s)</span></div>
   <button class="pri ib" onClick=${()=>go(rp.q.id)}><${Ic} n="play" s=${14}/>Start activity</button>`:html`<p class="mut">All activities are complete.</p>`}</div><${MiniNet} a=${a}/></section>
  <div class="kpis">${kp.map(([t,v,s,r,c])=>html`<section key=${t} class="kpi"><${Ring} v=${r} col=${c}/><div><div class="big">${v}</div><small>${t}</small><small>${s}</small></div></section>`)}</div>
  <div class="ov2"><div><${Dist} a=${a}/><${Gaps} a=${a} inv=${inv}/><${Feed} a=${a}/></div>
   <div><section class="insight"><h2>${ins.h}</h2><p class="mut" style=${{margin:0}}>${ins.t}</p>${ins.k&&html`<div class="row" style=${{marginTop:10}}><button onClick=${()=>inv(ins.k)}>Investigate ${nm(ins.k)}</button></div>`}</section>
   <${Plan} a=${a} go=${go}/>
   <section><h2>Concept unlock potential</h2>${!unl.length&&html`<p class="mut">No weak concept is blocking others.</p>`}${unl.map(k=>html`<p key=${k} class="mut" style=${{margin:'6px 0'}}><b style=${{color:'var(--text)'}}>${nm(k)}</b>: ${unlockText(k,a.M)}</p>`)}</section>
   <${Flags} a=${a} go=${go}/></div></div></div>`}

function Learning({a,budget,setBudget,act,setAct,k,save,inv,setTab}){
 const done=a.ranked.filter(x=>x.done).map(x=>({s:'done',label:x.q.obj,c:x.q.concept,min:x.q.min,d:x.q.diff,why:'Completed with a correct answer.'}));
 const why={Diagnose:'Chosen for the highest expected information gain among unanswered diagnostics.',['Repair foundation']:'Closes the largest prerequisite gap before dependent work.',Practice:'Ranked by value per minute within your time budget.',Transfer:'Verifies that the skill carries over to an unfamiliar problem.',Reassess:'A delayed check shows whether the gain lasts.'};
 let cur=false;const todo=a.days.flatMap((d,di)=>d.items.map(p=>{const q=A.find(x=>x.id===p.id),dg=p.phase==='Diagnose'?a.next?.q:null,c=q?.concept||dg?.concept,blk=p.label.startsWith('Locked')||(!p.id&&p.phase==='Transfer'),s=blk?'blk':(!cur&&(cur=true))?'cur':'up';return {s,phase:p.phase,label:p.label,c:c||(p.phase==='Transfer'?'dp':null),min:p.min,d:q?.diff||dg?.diff,why:why[p.phase],id:p.id,day:di+1}}));
 const all=[...done,...todo],picked=A.find(q=>q.id===act),left=todo.length,tot=todo.reduce((s,x)=>s+x.min,0);
 return html`<div><div class="hd"><h1>Learning path</h1><p class="mut">${a.all.some(r=>r.source==='diagnostic'||r.source==='activity')?'Your learning path changed after the latest assessment.':'The path updates as you add evidence.'} ${a.neck?unlockText(a.neck.k,a.M):''}</p></div>
  <div class="row" style=${{margin:'16px 0'}}><div class="seg2" role="radiogroup" aria-label="Practice budget">${[15,30,60].map(v=>html`<button key=${v} role="radio" aria-checked=${v===budget} class=${v===budget?'on':''} onClick=${()=>setBudget(v)}>${v} min</button>`)}</div><span class="chip">${tot} min planned</span><span class="chip">${left} remaining</span><span class="chip">${a.days.length} day(s) at ${budget} min</span></div>
  <ol class="tl">${all.map((x,i)=>html`<li key=${i} class=${'ms '+x.s}><div class="mk">${x.s==='done'?html`<${Ic} n="check" s=${16}/>`:x.s==='blk'?html`<${Ic} n="lock" s=${15}/>`:i+1}</div><div class="mc"><div class="row" style=${{justifyContent:'space-between'}}><b>${x.label}</b><span class=${'pill '+(x.s==='done'?'strong':x.s==='cur'?'strong':x.s==='blk'?'developing':'unassessed')}>${{done:'Completed',cur:'Current',up:'Upcoming',blk:'Blocked by prerequisite'}[x.s]}</span></div>
   <div class="mt">${x.phase&&html`<span>${x.phase}</span>`}${x.c&&html`<span>Target: ${nm(x.c)}</span>`}<span>${x.min} min</span>${x.d&&html`<span>Difficulty ${x.d}</span>`}${x.c&&C[x.c].pre.length>0&&html`<span>Needs: ${C[x.c].pre.map(p=>nm(p)+' '+num(a.M[p].m)).join(', ')}</span>`}</div>
   <p class="sm" style=${{margin:'2px 0 0'}}>${x.s==='blk'?'Raise the prerequisite concepts to 50 to unlock this step.':x.why}</p>
   ${x.s!=='done'&&x.s!=='blk'&&html`<div class="row" style=${{marginTop:8}}>${x.id&&html`<button class=${x.s==='cur'?'pri':''} onClick=${()=>setAct(x.id)}>Open activity</button>`}${x.phase==='Diagnose'&&html`<button class=${x.s==='cur'?'pri':''} onClick=${()=>x.c&&inv(x.c)}>Open diagnostic</button>`}${x.phase==='Reassess'&&html`<button onClick=${()=>setTab('Progress')}>Open retention check</button>`}</div>`}</div></li>`)}</ol>
  ${picked&&html`<section><h2>${picked.obj}</h2><div class="qm"><span class="chip">${nm(picked.concept)}</span><span class="chip">Difficulty ${picked.diff}</span><span class="chip">${picked.min} min</span></div><${Quiz} key=${k+act} q=${picked} kind="activity" recs=${a.all} save=${save}/></section>`}
  <${Revision} a=${a} go=${setAct}/>
  <details><summary>Ranked recommendations and scoring</summary>${a.ranked.filter(x=>!x.done).map(x=>html`<div key=${x.q.id}><h3>${x.q.obj}: ${nm(x.q.concept)}, level ${x.q.diff}, ${x.q.min} min</h3><p class="mut">${x.blocked.length?'Locked. Repair '+x.blocked.map(nm).join(', ')+' first.':a.M[x.q.concept].m==null?'No evidence yet for this concept.':'Mastery is '+num(a.M[x.q.concept].m)+' and prerequisites allow practice.'}</p><${Score} x=${x}/></div>`)}</details></div>`}

function Progress({a,save,go}){
 return html`<div><div class="hd"><h1>Progress</h1><p class="mut">Every figure here comes from stored evidence. Small samples show observed change, not cause.</p></div>
  <section><h2>Mastery and confidence by concept</h2>${IDS.map(k=>html`<div key=${k} class="mrow" style=${{gridTemplateColumns:'150px 1fr 70px'}} title=${'Mastery '+num(a.M[k].m)+', confidence '+num(a.M[k].c)+'%'}><span>${nm(k)}</span><div><div class="bar"><i style=${{width:(a.M[k].m||0)+'%',background:COL[level(a.M[k].m)]}}></i></div><div class="bar" style=${{height:3,marginTop:3}}><i style=${{width:a.M[k].c+'%',height:3}}></i></div></div><code>${num(a.M[k].m)} · ${num(a.M[k].c)}%</code></div>`)}<small>Top bar: mastery. Thin blue bar: confidence in that estimate.</small></section>
  <section><h2>Concept mastery matrix</h2><div class="scroll"><div class="mx" style=${{minWidth:460}}><div class="h">Concept</div>${['understanding','implementation','recognition'].map(f=>html`<div key=${f} class="h">${f}</div>`)}
   ${IDS.flatMap(k=>[html`<div key=${k} class="h" style=${{color:'var(--text)'}}>${nm(k)}</div>`,...['understanding','implementation','recognition'].map(f=>{const m=stat(a.rs.filter(r=>r.concept===k&&r.facet===f)).m,l=level(m);return html`<div key=${k+f} style=${{background:m==null?'#192331':COL[l]+'33',color:m==null?'var(--mut)':COL[l],fontFamily:'var(--mono)'}} title=${m==null?'No evidence':l}>${m==null?'—':num(m)}</div>`})])}</div></div><small>Blank cells mean no evidence for that facet.</small></section>
  <${ProgressOld} a=${a} save=${save} go=${go}/>
  <section><h2>Evidence summary</h2><table><tbody>${summary(a.rs).map(([n,v])=>html`<tr key=${n}><th>${n}</th><td>${v}</td></tr>`)}</tbody></table></section></div>`}

function Judge({data,budget,ver,saver,reset,inv}){
 const L=['arjun','rohan'].map(w=>({w,b:analyse(data[w],budget)})),lead=b=>b.post.indexOf(Math.max(...b.post)),[x,y]=L,df=f=>f(x.b)!==f(y.b);
 const Tag=({d})=>html`<span class=${d?'df':'same'}>${d?'Differs':'Same'}</span>`;
 return html`<div><div class="hd"><h1 class="cmpH">Same rating. Different learning needs.</h1><p class="mut">Both learners carry a conventional rating of ${rating('arjun')}. The evidence underneath tells different stories.</p></div>
  <div class="row" style=${{margin:'12px 0'}}><button onClick=${reset}>Reset synthetic evidence</button></div>
  <div class="cmp">${L.map(({w,b})=>html`<section key=${w}><div class="row" style=${{justifyContent:'space-between'}}><h2 style=${{margin:0}}>${first(w)}</h2><span class="chip">Rating ${rating(w)}</span></div><p class="mut">${headline(b)}</p>
   <div class="cr"><div class="l"><span>Concept mastery (0–100, shared scale)</span><${Tag} d=${df(q=>['rec','state','dp'].map(k=>num(q.M[k].m)).join())}/></div>${['rec','state','dp'].map(k=>html`<div key=${k} class="mrow"><span>${nm(k)}</span><div class="bar"><i style=${{width:(b.M[k].m||0)+'%',background:COL[level(b.M[k].m)]}}></i></div><code>${num(b.M[k].m)}</code></div>`)}<small>Confidence ${['rec','state','dp'].map(k=>num(b.M[k].c)+'%').join(', ')}</small></div>
   <div class="cr"><div class="l"><span>Hypothesis distribution</span><${Tag} d=${lead(x.b)!==lead(y.b)}/></div><${Hyps} a=${b}/></div>
   <div class="cr"><div class="l"><span>Prerequisite gaps</span><${Tag} d=${df(q=>IDS.filter(k=>q.M[k].m!=null&&q.M[k].m<50).join())}/></div><p style=${{margin:0}}>${IDS.filter(k=>b.M[k].m!=null&&b.M[k].m<50).map(nm).join(', ')||'None below 50'}</p><small>${b.ranked.filter(r=>r.blocked.length).length} activities blocked by prerequisites</small></div>
   <div class="cr"><div class="l"><span>Recommended intervention</span><${Tag} d=${df(q=>q.repair?.q.id)}/></div><p style=${{margin:0}}>${b.repair?b.repair.q.obj+' ('+nm(b.repair.q.concept)+', '+b.repair.q.min+' min)':'All complete'}</p><p class="sm" style=${{margin:'4px 0 0'}}>${b.neck?unlockText(b.neck.k,b.M):''}</p></div>
   <div class="cr"><div class="l"><span>Adaptive path, ${budget} min a day</span><${Tag} d=${df(q=>q.days.flat?q.days.map(d=>d.items.map(i=>i.label).join()).join():'')}/></div>${b.days.slice(0,2).map((d,i)=>html`<p key=${i} class="sm" style=${{margin:'2px 0'}}><b style=${{color:'var(--text)'}}>Day ${i+1}</b> (${d.t} min): ${d.items.map(p=>p.phase).join(' → ')}</p>`)}<small>${b.days.length} day(s) in total</small></div>
   <details><summary>Run the next diagnostic</summary><${Diagnostic} key=${w+ver} a=${b} save=${saver(w)}/></details>
   <div class="row" style=${{marginTop:12}}><button onClick=${()=>inv(b.neck?.k||'rec',w)}>Investigate ${first(w)}</button></div></section>`)}</div>
  <section><h2>Why a rating alone cannot find the gap</h2><p class="mut" style=${{maxWidth:'80ch'}}>A rating compresses results into one number. Arjun and Rohan fail dynamic programming at the same rate, so both sit at ${rating('arjun')}. Arjun's evidence points to ${HN[lead(x.b)].toLowerCase()} (${pct(x.b.post[lead(x.b)])}); Rohan's points to ${HN[lead(y.b)].toLowerCase()} (${pct(y.b.post[lead(y.b)])}). Practising more dynamic programming would not help both equally.</p></section></div>`}

const Report=({a,who})=>html`<div class="report"><h1>algoatlas learning report</h1><p>${WHO[who]}. Generated ${new Date().toLocaleDateString()}. ${a.rs.length} evidence records.</p>
 <h2>Mastery and evidence confidence</h2><table><thead><tr><th>Concept</th><th>Status</th><th>Mastery</th><th>Confidence</th></tr></thead><tbody>${IDS.map(k=>html`<tr key=${k}><td>${nm(k)}</td><td>${level(a.M[k].m)}</td><td>${num(a.M[k].m)}</td><td>${num(a.M[k].c)}%</td></tr>`)}</tbody></table>
 <h2>Priority weaknesses</h2><p>${a.neck?nm(a.neck.k)+': mastery '+num(a.M[a.neck.k].m)+', '+down(a.neck.k).size+' dependent concepts. '+unlockText(a.neck.k,a.M):'No confirmed bottleneck yet.'}</p>
 <p>${HN.map((n,i)=>n+' '+pct(a.post[i])).join('; ')}. Illustrative model estimates.</p>
 <h2>Recommended activities</h2><ul>${a.plan.map(x=>html`<li key=${x.q.id}>${x.q.obj} (${nm(x.q.concept)}, ${x.q.min} min)</li>`)}</ul></div>`;

const STEPS=[['Judge Lab','Compare the two learners','Same rating, different evidence. Compare mastery, hypotheses and roadmaps side by side.'],['Investigate','Inspect their knowledge gaps','Select concepts in the graph and read the inspector. Switch learners in the sidebar to compare.'],['Investigate','Complete a diagnostic','Answer the next diagnostic yourself. No answers are filled in for you.'],['Investigate','Observe hypothesis changes','Read the session summary for the before and after probabilities.'],['Learning Path','Inspect the personalized roadmap','The roadmap was recalculated from the latest evidence.']];
function Palette({items,close}){const [q,setQ]=useState(''),[i,setI]=useState(0),ref=React.useRef(),list=items.filter(x=>x.l.toLowerCase().includes(q.toLowerCase())).slice(0,9);
 useEffect(()=>{ref.current&&ref.current.focus()},[]);
 const run=x=>{close();x.f()},key=e=>{if(e.key==='ArrowDown'){e.preventDefault();setI(Math.min(i+1,list.length-1))}else if(e.key==='ArrowUp'){e.preventDefault();setI(Math.max(i-1,0))}else if(e.key==='Enter'&&list[i]){e.preventDefault();run(list[i])}else if(e.key==='Escape')close()};
 return html`<div class="ov" onMouseDown=${e=>{if(e.target===e.currentTarget)close()}}><div class="pal" role="dialog" aria-modal="true" aria-label="Command palette"><input ref=${ref} value=${q} placeholder="Search pages, concepts and actions" aria-label="Search" onChange=${e=>{setQ(e.target.value);setI(0)}} onKeyDown=${key}/>
  ${list.map((x,j)=>html`<button key=${x.l} class=${'pi'+(j===i?' on':'')} onMouseEnter=${()=>setI(j)} onClick=${()=>run(x)}><span>${x.l}</span><small>${x.g}</small></button>`)}${!list.length&&html`<p class="mut" style=${{padding:'12px 16px',margin:0}}>No matches.</p>`}</div></div>`}

const KEY2='algoatlas-v5';
function App(){
 const [data,setData]=useState(load),[who,setWho]=useState('arjun'),[tab,setTab]=useState('Overview'),[budget,setBudget]=useState(30),[sel,setSel]=useState('rec'),[act,setAct]=useState(null),[ver,setVer]=useState(0);
 const [open,setOpen]=useState(false),[io,setIo]=useState(''),[msg,setMsg]=useState(''),[stored,setStored]=useState(true),[f,setF]=useState(null),[toast,setToast]=useState(null);
 const [col,setCol]=useState(false),[focus,setFocus]=useState(false),[pal,setPal]=useState(false),[pm,setPm]=useState(null),[sum,setSum]=useState(null);
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(data));setStored(true)}catch(e){setStored(false)}},[data]);
 useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(null),2800);return()=>clearTimeout(t)}},[toast]);
 useEffect(()=>{const h=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setPal(p=>!p)}else if(e.key==='Escape'){setFocus(false);setPal(false)}};window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h)},[]);
 useEffect(()=>{if(pm!=null)setTab(STEPS[pm][0])},[pm]);
 const a=analyse(data[who],budget),k=who+ver,say=(t,bad)=>{setMsg(t);setToast({t,k:bad?'err':'ok'})};
 const go=id=>{setAct(id);setTab('Learning Path')}, inv=(c,w)=>{if(w)setWho(w);setSel(c);setFocus(false);setTab('Investigate')};
 const saver=w=>rec=>{const prev=data[w],next=prev.some(r=>r.id===rec.id)?prev.map(r=>r.id===rec.id?rec:r):[...prev,rec],b=analyse(prev,budget),n=analyse(next,budget),c=rec.concept;
  setToast({t:rec.solved?'Correct answer recorded.':'Answer recorded. Plan recalculated.',k:rec.solved?'ok':'err'});
  setSum({w,c,ok:rec.solved,src:rec.source,m:[b.M[c].m,n.M[c].m],cf:[b.M[c].c,n.M[c].c],h:rec.source==='diagnostic'?[b.post,n.post]:null,dn:down(c).size,next:n.repair?n.repair.q.obj:'All activities complete'});
  setData(d=>({...d,[w]:d[w].some(r=>r.id===rec.id)?d[w].map(r=>r.id===rec.id?rec:r):[...d[w],rec]}))};
 const save=saver(who);
 const reset=()=>{setData(d=>({...d,arjun:SEED.arjun,rohan:SEED.rohan}));setVer(v=>v+1);setAct(null);setSum(null);say('Synthetic evidence restored. Personal data is unchanged.')};
 const merge=list=>{const ids=new Set(data.me.map(r=>r.id)),add=[];let dup=0,bad=0;
  list.forEach(o=>{const r=clean(o);if(!r)bad++;else if(ids.has(r.id))dup++;else{ids.add(r.id);add.push(r)}});
  setData(d=>({...d,me:[...d.me,...add]}));setWho('me');setVer(v=>v+1);say(`Imported ${add.length}, skipped ${dup} duplicates, rejected ${bad}.`,!add.length)};
 const csv=()=>{const [h,...l]=io.trim().split(/\r?\n/),keys=h.split(',').map(x=>x.trim().toLowerCase());
  if(!['id','concept','outcome'].every(x=>keys.includes(x)))return say('The first line needs id, concept and outcome columns.',1);
  merge(l.filter(Boolean).map(line=>{const v=line.split(',');return Object.fromEntries(keys.map((x,i)=>[x,(v[i]||'').trim()]))}))};
 const json=()=>{try{const o=JSON.parse(io);if(o.synthetic)return say('Synthetic exports stay separate from personal data.',1);if(!Array.isArray(o.records))throw 0;merge(o.records)}catch(e){say('Use JSON shaped like {"records":[…]}.',1)}};
 const items=[...NAV.map(([t,,lb])=>({l:'Go to '+lb,g:'Page',f:()=>setTab(t)})),...IDS.map(c=>({l:'Investigate '+nm(c),g:'Concept',f:()=>inv(c)})),{l:'Export learning report',g:'Action',f:()=>setTimeout(()=>window.print(),80)},{l:'Start judge presentation',g:'Action',f:()=>setPm(0)},{l:'Toggle sidebar',g:'Action',f:()=>setCol(c=>!c)}];
 const lbl=NAV.find(n=>n[0]===tab)[2],sw=e=>{setWho(e.target.value);setAct(null);setSum(null)};
 const opts=Object.entries(WHO).map(([v,n])=>html`<option key=${v} value=${v}>${n}</option>`);
 const insp=html`<div class="insp"><section style=${{marginTop:0}}><${Inspector} id=${sel} a=${a} inv=${setSel}/></section>
  <section><h2>Competing hypotheses</h2><${Hyps} a=${a}/></section>
  <section><h2>Next diagnostic</h2>${a.next&&html`<div class="why">Selected because it has the highest expected information gain (${a.next.ig.toFixed(3)} bits) of the unanswered diagnostics. It targets ${nm(a.next.q.concept).toLowerCase()}.</div>`}<${Diagnostic} key=${k} a=${a} save=${save}/></section></div>`;
 return html`<div class=${'app'+(col?' col':'')}>
  <nav class="side" aria-label="Screens"><div class="brand"><${Logo}/><div class="bt sx"><b>algoatlas</b><small>ATLAS Intelligence Engine</small></div></div>
   <div class="wl sx">Workspace</div><div class="navl">${NAV.map(([t,ic,lb])=>html`<button key=${t} class=${'nb'+(t===tab?' on':'')} data-tip=${lb} aria-current=${t===tab?'page':undefined} onClick=${()=>setTab(t)}><${Ic} n=${ic}/><span class="sx">${lb}</span></button>`)}</div>
   <div class="sb-b"><label class="lbl sx">Learner<select value=${who} onChange=${sw}>${opts}</select></label>
    <div class="dl sx"><div>Daily plan: ${a.used} of ${budget} min</div><div class="bar"><i style=${{width:Math.min(100,a.used/budget*100)+'%'}}></i></div></div>
    <div class="off"><i class="dot"></i><span class="sx">Offline workspace</span></div>
    <button class="nb" data-tip="Data and settings" onClick=${()=>setOpen(!open)} aria-expanded=${open}><${Ic} n="data"/><span class="sx">Data and settings</span></button>
    <button class="nb" data-tip=${col?'Expand sidebar':'Collapse sidebar'} aria-label="Toggle sidebar" aria-expanded=${!col} onClick=${()=>setCol(!col)}><${Ic} n="collapse"/><span class="sx">Collapse</span></button></div></nav>
  <div style=${{minWidth:0}}><div class="top"><span class="crumb">Workspace / <b>${lbl}</b></span><span class="sp"></span>
   ${who!=='me'&&html`<span class="chip demo">Demo mode</span>`}<select class="tsel" aria-label="Learner" value=${who} onChange=${sw}>${opts}</select><span class="chip">${first(who)}</span>
   <button class="srch ib" onClick=${()=>setPal(true)} aria-label="Search"><${Ic} n="search"/><span>Search</span><kbd>Ctrl K</kbd></button>
   <button class="ib" onClick=${()=>setPm(0)} title="Judge presentation"><${Ic} n="play" s=${14}/><span class="crumb">Present</span></button>
   <button class="ib" onClick=${()=>window.print()} title="Export learning report"><${Ic} n="print" s=${14}/><span class="crumb">Report</span></button></div>
  <main class="wrap">
  ${open&&html`<section style=${{marginTop:0}}><h2>Data</h2><p class="mut">CSV columns: id, concept, outcome (0 to 1), difficulty (1 to 5), attempts, source, duration, assistance, contest_status. No quoted commas. Imports go to Personal.</p>
   <textarea aria-label="Import or export text" value=${io} onChange=${e=>setIo(e.target.value)}></textarea>
   <div class="row" style=${{marginTop:8}}><input type="file" accept=".csv,.json" aria-label="Load file" onChange=${e=>{const fl=e.target.files[0];if(fl)fl.text().then(setIo).catch(()=>say('That file could not be read.',1))}}/>
   <button onClick=${csv}>Import CSV</button><button onClick=${json}>Import JSON</button>
   <button onClick=${()=>{setIo(JSON.stringify({synthetic:who!=='me',records:data[who]}));say('Export is in the box. Copy it to keep it.')}}>Export JSON</button>
   <button onClick=${reset}>Reset synthetic evidence</button><button onClick=${()=>{setData(d=>({...d,me:[]}));setVer(v=>v+1);say('Personal data cleared.')}}>Clear personal data</button></div><p role="status" class="sm">${msg}</p></section>`}
  ${!stored&&html`<p class="developing">Session only: storage is unavailable.</p>`}
  ${a.all.length>a.rs.length&&html`<p class="developing">${a.all.length-a.rs.length} active-contest records are excluded.</p>`}
  ${tab==='Overview'&&html`<${Overview} a=${a} who=${who} go=${go} inv=${inv}/>`}
  ${tab==='Investigate'&&html`<div><div class="hd"><h1>Investigate</h1><p class="mut">${nm(sel)} is selected. Select any concept to see its evidence, prerequisites and the next diagnostic.</p></div>
   <div class="inv"><div><${Graph} a=${a} sel=${sel} setSel=${setSel} setF=${setF} focus=${false} setFocus=${setFocus}/><${Fractures} key=${k} a=${a} f=${f} setF=${setF} save=${save}/><${Misses} a=${a}/></div>${insp}</div></div>`}
  ${tab==='Learning Path'&&html`<${Learning} a=${a} budget=${budget} setBudget=${setBudget} act=${act} setAct=${setAct} k=${k} save=${save} inv=${inv} setTab=${setTab}/>`}
  ${tab==='Progress'&&html`<${Progress} key=${k} a=${a} save=${save} go=${go}/>`}
  ${tab==='Judge Lab'&&html`<${Judge} data=${data} budget=${budget} ver=${ver} saver=${saver} reset=${reset} inv=${inv}/>`}
  </main></div>
  ${focus&&tab==='Investigate'&&html`<div class="fxo" role="dialog" aria-label="Graph focus mode"><div class="row" style=${{justifyContent:'space-between'}}><div><b>${nm(sel)}</b> <span class=${level(a.M[sel].m)}>${level(a.M[sel].m)} ${num(a.M[sel].m)}</span></div><button class="ib" onClick=${()=>setFocus(false)}><${Ic} n="x" s=${14}/>Exit focus (Esc)</button></div><${Graph} a=${a} sel=${sel} setSel=${setSel} setF=${setF} focus=${true} setFocus=${setFocus}/></div>`}
  ${pal&&html`<${Palette} items=${items} close=${()=>setPal(false)}/>`}
  ${sum&&html`<aside class="sum" role="status"><div class="sh"><b>Session summary</b><button class="ghost" style=${{border:0,padding:4}} aria-label="Dismiss" onClick=${()=>setSum(null)}><${Ic} n="x" s=${14}/></button></div>
   <p class="mut" style=${{margin:'6px 0'}}>${sum.ok?'Correct':'Not correct'}. Evidence added: 1 ${sum.src} record. Affected: ${nm(sum.c)} and ${sum.dn} dependent concept(s).</p>
   <div class="dlt"><div><small>Mastery</small><b>${num(sum.m[0])} → ${num(sum.m[1])}</b></div><div><small>Confidence</small><b>${num(sum.cf[0])}% → ${num(sum.cf[1])}%</b></div></div>
   ${sum.h&&html`<div>${HN.map((n,i)=>html`<div key=${n} class="hl"><small>${n}</small><code>${pct(sum.h[0][i])} → ${pct(sum.h[1][i])}</code></div>`)}</div>`}
   <p class="sm">Next recommended: ${sum.next}</p><div class="row"><button class="pri" onClick=${()=>{setTab('Learning Path');setSum(null)}}>View updated path</button></div></aside>`}
  ${pm!=null&&html`<div class="pm" role="region" aria-label="Presentation guide"><div><small>Step ${pm+1} of ${STEPS.length}</small><div><b>${STEPS[pm][1]}</b></div><small>${STEPS[pm][2]}</small></div><button disabled=${pm===0} onClick=${()=>setPm(pm-1)}>Previous</button><button class="pri" onClick=${()=>pm<STEPS.length-1?setPm(pm+1):setPm(null)}>${pm<STEPS.length-1?'Next':'Finish'}</button><button onClick=${()=>setPm(null)}>Exit</button></div>`}
  ${toast&&html`<div class=${'toast '+toast.k} role="status">${toast.t}</div>`}
  <${Report} a=${a} who=${who}/></div>`}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);
document.getElementById('root').style.padding=0;
