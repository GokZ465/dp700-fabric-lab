const subjects=['Implement & manage','Ingest & transform','Monitor & optimize'],mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(p=>p[1])
function profile(pool=all){return subjects.map((name,index)=>{let list=pool.filter(q=>skillDomains[q.skill]===index&&state.answers[q.id]),n=list.length,c=list.filter(q=>!wrong(q)).length;return {name,index,n,c,p:n?Math.round(100*c/n):null,rank:(c+2)/(n+4)}})}
const weak=()=>profile().sort((a,b)=>a.rank-b.rank)[0]
function ribbon(){let s='';for(let j=0;j<102;j++){let t=j/101;s+='<path fill="none" stroke="url(#violet)" stroke-width="1.6" d="M '+(-60+460*t)+' 550 C '+(200+460*t)+' '+(520-800*t)+' '+(180+280*t)+' '+(-390+1200*t)+' '+(502+370*t)+' '+(26+225*t)+' S 920 22 950 -150"/>'}return '<svg viewBox="0 0 820 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="violet" x1="0" y1="0" x2="1" y2=".25"><stop stop-color="#9681ff"/><stop offset=".48" stop-color="#4620ef"/><stop offset=".8" stop-color="#2817c3"/><stop offset="1" stop-color="#866efe"/></linearGradient></defs>'+s+'</svg>'}
function dashboard(){
let a=all.filter(q=>state.answers[q.id]),w=a.filter(wrong).length,d=profile(),ready=d.every(x=>x.n>=10),p=a.length?Math.round(100*(1-w/a.length))+'%':'—',ws=weak(),h=state.history[0]
main.innerHTML=`<section class=splash>${ribbon()}<div class=kicker><span class=dot></span>DP-700 &nbsp; / &nbsp; Data engineering</div><h1>Fabric practice<br>studio.</h1><p>${a.length?'Focus on '+ws.name+'. Your next mock prioritizes weaker topics and unseen problems.':'Start with a 12-question diagnostic or build a working pipeline in the simulator.'}</p><div class="row wrap">${go(state.exam?'Resume exam':a.length?'Adaptive mock':'Start diagnostic',state.exam?'openPage(2);resume()':'coach()')}${btn('Open workspace','openPage(6)')}</div></section>
<div class="spread wrap exportbar"><div><b>Weak spots</b><p>${snapshot().due.length} due for review · Share your results with ChatGPT</p></div><div class="row wrap">${btn('See breakdown','openPage(insightPage)')}${go('Export report','openPage(insightPage);sharePanel()')}</div></div>
<div class=dash><section class=panel><div class=spread><h2>Exam readiness</h2>${tag(ready?d.every(x=>x.p>=80)?'On track':'Keep practicing':'Calibrating')}</div>
<div class=metrics><div><b>${p}</b><small>Accuracy</small></div><div><b>${a.length} / ${all.length}</b><small>Answered</small></div><div><b>${w}</b><small>To review</small></div><div><b>${state.done.length+Object.keys(state.tasks||{}).length} / 10</b><small>Labs & tasks</small></div></div>
${d.map(x=>'<div class=spread><span>'+x.name+'</span><small>'+x.n+' tried · '+(x.n?x.p+'%':'—')+'</small></div><div class=bar><div style="width:'+x.p+'%"></div></div>').join('')}
<small>Target 80% per domain after 10 answers each. Based on latest answers in this browser. This is a study goal, not a predicted Microsoft score.</small></section>
<section class="panel night"><div class=kicker>Next session &nbsp; / &nbsp; 01</div><br><h2>${a.length?ws.name:'Find your weak spots'}</h2><p style="margin:10px 0 20px">${a.length?'Six focused questions plus three from each other domain.':'Try four questions per domain. Check each answer to learn why it works.'}</p>${go('Start 12 questions','coach()')}<hr style="margin:26px 0;border:0;border-top:1px solid #464451"><div class=spread><small>Last timed mock</small><b>${h?h.score+'/50':'No attempts'}</b></div></section></div>
<div class="spread wrap"><h2>Practice library</h2>${btn('Review mistakes','openPage(3)')}</div>${[[6,'Data workspace','Build a pipeline and query sample orders'],[0,'Guided labs','Six step-by-step simulations'],[1,'Question bank','602 practice items with explanations'],[2,'Mock exams','Adaptive coaching and three timed papers']].map(([j,t,l],i)=>'<div class="row item"><div class="icon purple">'+svg(paths[i])+'</div><div class=grow><h3>'+t+'</h3><small>'+l+'</small></div>'+btn('Open','openPage('+j+')')+'</div>').join('')}`
}
let attempts={}
function coachBox(){return '<div class="panel night"><h2>Adaptive coaching</h2><p>12 questions with immediate explanations. '+(Object.keys(state.answers).length?'Focus on '+weak().name:'Start with an even mix of the three domains')+'.</p><br>'+go('Start session','coach()')+'</div>'}
function coach(){
openPage(2);clearInterval(timer);let w=weak(),fresh=!Object.keys(state.answers).length
set=[];attempts={}
for(let x of profile()){
let pool=banks[0].filter(q=>domain(q)===x.name),topics=new Set(all.filter(wrong).map(q=>q.title)),seen=new Set(),score=q=>(needs(q)?urgency(q)+3:state.answers[q.id]?0:2)+(topics.has(q.title)?2:0)
let candidates=mix(pool).sort((a,b)=>score(b)-score(a))
let limit=fresh?4:w.index===x.index?6:3
for(let q of candidates){if(seen.has(q.title))continue;seen.add(q.title);set.push(q);if(seen.size===limit)break}
}
set=mix(set);begin('coach')
}
function report(){let missed=set.filter(q=>attempts[q.id]!==q.correctAnswer);main.innerHTML=head((set.length-missed.length)+' / '+set.length+' correct','Next focus · '+weak().name)+ '<div class=panel>'+table('Domain|Correct',subjects.map(t=>{let qs=set.filter(q=>subjects[skillDomains[q.skill]]===t);return [t,qs.filter(q=>attempts[q.id]===q.correctAnswer).length+' / '+qs.length]}))+quickLink()+go('Next adaptive mock','coach()')+'</div>'+missed.map(q=>'<div class=panel><h3>'+esc(q.title)+'</h3><p>'+esc(q.question)+'</p><br><b>'+esc(q.choices[q.correctAnswer])+'</b><p>'+esc(q.explanation)+'</p></div>').join('');scrollTo(0,0)}
openPage(state.exam?2:5)
