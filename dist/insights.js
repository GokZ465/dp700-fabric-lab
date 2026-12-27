// Map the stable bank order and the original exercise family IDs to DP-700 objectives.
const skills=['Workspace settings','Lifecycle & Git','Security & governance','Orchestration','Loading patterns','Batch transformations','Streaming & KQL','Monitoring','Troubleshooting','Performance tuning']
const skillDomains=[0,0,0,0,1,1,1,2,2,2],day=86400000,insightPage=pages.length
pages.push('Weak spots')
const guideURL='https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700'
const anchors=['configure-microsoft-fabric-workspace-settings','implement-lifecycle-management-in-fabric','configure-security-and-governance','orchestrate-processes','design-and-implement-loading-patterns','ingest-and-transform-batch-data','ingest-and-transform-streaming-data','monitor-fabric-items','identify-and-resolve-errors','optimize-performance']
const mapping=[
 '00220 01111 11232 22222 23333 33444 44445 55555 55555 55655 56666 77777 77788 88888 88899 99999 99',
 '02001 11222 22333 44655 55556 56666 77777 88889 99999 32647',
 '02001 11122 22233 45555 55555 66666 77788 88999 99997 12582',
 '02001 11222 22333 44455 55556 56666 77788 88999 98778 19266',
 '22221 13344 44556 65599 87899 9'
].map(x=>x.replaceAll(' ',''))
banks.forEach((b,j)=>b.forEach((q,i)=>{
 q.skill=Number(q.family?mapping[4][q.family-1]:mapping[j][i])
 q.ref=j?'Mock '+j+' Q'+(i+1):q.family?'Drill '+q.id.slice(7):'Practice Q'+(i+1)
}))
state.tracking??={};state.work??={};state.flags??={}
const track=q=>state.tracking[q.id]||{},skipQ=q=>state.answers[q.id]==='Skipped'
let certainty=''
function record(q,a,confidence=''){
 const t=track(q),skip=a==='Skipped',ok=a===q.correctAnswer,now=Date.now()
 const streak=ok&&confidence!=='Unsure'?(t.streak||0)+1:0
 const misses=(t.misses??Number(wrong(q)&&!skipQ(q)))+Number(!ok&&!skip)
 const gap=[0,1,3,7,14][Math.min(streak,4)]
 state.tracking[q.id]={count:(t.count||0)+1,misses,streak,confidence:skip?'':confidence,last:now,due:(!streak||misses||t.due||wrong(q))?now+gap*day:0}
 state.answers[q.id]=a
}
function recordWork(i,ok){let x=state.work[i]??={tries:0,passed:0};x.tries++;x.passed+=Number(!!ok)}
function flipFlag(){let id=set[pos].id;if(state.flags[id])delete state.flags[id];else state.flags[id]=true;save();paint()}
function chooseConfidence(t){certainty=certainty===t?'':t;if(mode==='exam'){state.exam.confidence??={};state.exam.confidence[set[pos].id]=certainty;save()}paint()}
function studyTools(q){
 return '<div class="row wrap confidence">'+btn(state.flags[q.id]?'★ Saved':'☆ Save','flipFlag()',state.flags[q.id]?'active':'outline')+
 (shown?tag(skills[q.skill])+'<a target="_blank" rel="noopener" href="'+guideURL+'#'+anchors[q.skill]+'">Study objective</a>':'<small>Confidence (optional)</small>'+['Unsure','Confident'].map(t=>btn(t,"chooseConfidence('"+t+"')",certainty===t?'active':'outline')).join(''))+'</div>'
}
const isDue=q=>track(q).due?track(q).due<=Date.now():wrong(q)
const inMock=q=>state.exam&&banks[state.exam.n].includes(q)
const needs=q=>wrong(q)||track(q).confidence==='Unsure'||isDue(q)
function urgency(q){let t=track(q);return (wrong(q)?6:0)+(t.confidence==='Confident'&&wrong(q)?4:0)+(t.confidence==='Unsure'?2:0)+Math.min(3,t.misses||0)+(isDue(q)?2:0)}
function summarize(pool){
 const n=pool.length,skipped=pool.filter(skipQ).length,correct=pool.filter(q=>!wrong(q)).length
 return {n,correct,skipped,missed:n-correct-skipped,pct:n?Math.round(100*correct/n):null,unsure:pool.filter(q=>track(q).confidence==='Unsure').length}
}
function snapshot(){
 const answered=all.filter(q=>state.answers[q.id]),issues=answered.filter(needs).sort((a,b)=>urgency(b)-urgency(a)||(track(b).last||0)-(track(a).last||0))
 const groups=skills.map((name,i)=>{
  let pool=answered.filter(q=>q.skill===i),priority=pool.filter(needs).reduce((v,q)=>v+urgency(q),0)/(pool.length+4)
  return {name,i,...summarize(pool),priority}
 }).sort((a,b)=>b.priority-a.priority||b.n-a.n)
 const domains=subjects.map((name,j)=>({name,...summarize(answered.filter(q=>skillDomains[q.skill]===j))}))
 const hands=[...labs.map(l=>l[0]),...items.slice(0,4)].map((name,i)=>({name,completed:i<6?state.done.includes(i):!!state.tasks[i-6],...state.work[i]}))
 return {answered,issues,groups,domains,hands,due:answered.filter(isDue),saved:all.filter(q=>state.flags[q.id]),summary:summarize(answered)}
}
function reportData(){
 const {answered,issues,groups,domains,hands,summary,due,saved}=snapshot()
 const focus=groups.filter(g=>g.priority).slice(0,3).map(g=>g.name)
 const samples=issues.filter(q=>!inMock(q)).map(q=>({ref:q.ref,skill:skills[q.skill],topic:q.title,question:q.question,result:skipQ(q)?'Skipped':wrong(q)?'Incorrect':track(q).confidence==='Unsure'?'Correct but unsure':'Correct, due for recall',confidence:track(q).confidence||'Unrated',knownMisses:track(q).misses??Number(wrong(q)&&!skipQ(q)),chosen:q.choices[state.answers[q.id]]||'Skipped',expected:q.choices[q.correctAnswer]}))
 const tracked=answered.filter(q=>track(q).count)
 return {date:new Date().toISOString().slice(0,10),summary,focus,domains,skills:groups.map(({priority,...s})=>s),due:due.length,saved:saved.length,trackedAttempts:tracked.reduce((n,q)=>n+track(q).count,0),recovered:tracked.filter(q=>track(q).misses&&!wrong(q)).length,hands,mocks:state.history.slice(0,5).map(h=>({mock:h.n,correct:h.score,total:50,date:h.date})),samples}
}
function textReport(d){
 const line=g=>'- '+g.name+' — '+(g.n?g.correct+'/'+g.n+' correct ('+g.pct+'%), '+g.missed+' missed, '+g.skipped+' skipped, '+g.unsure+' unsure':'untested')
 const sample=[],used=new Set()
 for(let s of d.samples)if(!used.has(s.topic)&&sample.length<10){sample.push(s);used.add(s.topic)}
 return ['# FabricLab · DP-700 study report · '+d.date,
 'Please coach me on DP-700 using these results. Explain my biggest misconception with an example, then ask me one new scenario at a time. Wait for my answer, explain each option and revisit mistakes. If evidence is thin, start with a diagnostic.',
 '',d.summary.correct+'/'+d.summary.n+' correct on latest answers including skips. '+d.due+' due for review. '+d.saved+' saved.',
 'Priority topics — '+(d.focus.join(', ')||'No unresolved items yet. Check untested skills.'),
 'Tracking since the update — '+d.trackedAttempts+' submissions, '+d.recovered+' previously missed questions now correct.',
 'Old progress contains only latest answers. Small samples are tentative. Skill mapping is approximate.','',
 '## Domains',...d.domains.map(line),'','## Skills',...d.skills.map(line),'',
 '## Recent timed mocks',...d.mocks.map(h=>'- '+h.date+' · Mock '+h.mock+' · '+h.correct+'/50'),...(d.mocks.length?[]:['None yet.']),'',
 '## Hands-on tasks',...d.hands.map(h=>'- '+h.name+' — '+(h.completed?'completed':'incomplete')+(h.tries?' · '+h.passed+'/'+h.tries+' tracked runs passed':'')),
 '','## Review examples ('+sample.length+' distinct topics from '+d.samples.length+' items)',
 ...sample.map(s=>'- '+s.ref+' · '+s.topic+' · '+s.result+' · '+s.confidence+' · '+s.knownMisses+' known misses\n  '+s.question+'\n  My choice — '+s.chosen+'\n  Practice key — '+s.expected)].join('\n')
}
function downloadReport(json){
 const d=reportData(),blob=new Blob([json?JSON.stringify(d,null,2):textReport(d)],{type:json?'application/json':'text/plain;charset=utf-8'})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='FabricLab-DP700-'+d.date+(json?'.json':'.txt');document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function copyReport(){
 const box=$('shareText'),status=$('copyStatus')
 try{await navigator.clipboard.writeText(box.value);status.textContent='Copied. Paste into your ChatGPT conversation.'}
 catch{box.focus();box.select();status.textContent='Text selected. Use Ctrl+C, ⌘C or your device’s Copy command.'}
}
function sharePanel(){
 $('shareBox').hidden=false;$('shareText').value=textReport(reportData());$('shareBox').scrollIntoView({block:'center'})
}
function practiceList(kind,i){
 const s=snapshot(),pool=kind==='saved'?s.saved:kind==='skill'?banks[0].filter(q=>q.skill===i):s.due
 let candidates=mix(pool.filter(q=>!inMock(q))).sort((a,b)=>urgency(b)-urgency(a)||Number(!!state.answers[a.id])-Number(!!state.answers[b.id]))
 if(kind==='skill')candidates=candidates.filter((q,j,a)=>a.findIndex(x=>x.title===q.title)===j).concat(candidates)
 return [...new Set(candidates)]
}
function drill(kind,i){
 set=practiceList(kind,i).slice(0,kind==='skill'?5:10)
 if(!set.length)return insights()
 attempts={};begin('coach')
}
function quickLink(){return btn('Weak spots & export','openPage(insightPage)')}
function insights(){
 const s=snapshot(),t=s.summary,top=s.groups.find(g=>g.priority),due=practiceList('due').length,saved=practiceList('saved').length
 const next=all.map(q=>track(q).due).filter(d=>d>Date.now()).sort((a,b)=>a-b)[0]
 main.innerHTML=`<div class="spread wrap"><div>${head('Weak spots','See what to revisit and share a study report with ChatGPT.')}</div>${go('Export report','sharePanel()')}</div>
 <section id=shareBox class="panel share" hidden><div class="spread wrap"><h2>Share your progress</h2>${btn('Close',"$('shareBox').hidden=true")}</div><p>Copy this summary into chat or attach the text file. JSON includes all review items outside active mocks. Both omit private papers and editor code. Nothing is sent automatically.</p>
 <textarea id=shareText readonly rows=8 aria-label="ChatGPT study report"></textarea><div class="row wrap">${go('Copy for ChatGPT','copyReport()')}${btn('Download TXT','downloadReport(false)')}${btn('Download JSON','downloadReport(true)')}</div><p id=copyStatus role=status></p></section>
 <details class="panel transfer"><summary>Move progress from another browser or the original site</summary>
 <p>Download a progress backup here, then paste its contents into the destination browser. This is separate from your coaching report.</p>
 ${btn('Save progress backup','backupProgress()')}
 <p>For an earlier version, open the original site in Chrome or Edge. Press F12, select Application, expand Local Storage, and select the site. Copy the value for dp700FabricLab (public) or fabricLab1 (private). Paste it only here. The old value may include your editor code. Import reads recognized study data locally and ignores code and private papers.</p>
 <textarea id=transfer rows=3 autocomplete=off spellcheck=false aria-label="Progress backup" placeholder="Paste progress JSON here"></textarea>
 <p>Existing answers take priority. Active exams are left alone. This is a one-time merge, with no automatic sync.</p>${go('Import missing progress','importProgress()')}<p id=transferStatus role=status></p></details>
 <div class=dash><div class="panel night"><div class=kicker>Next practice</div><h2>${top?top.name:t.n?'Expand your coverage':'Start your diagnostic'}</h2><p>${top?top.correct+' of '+top.n+' correct. Revisit this skill with a short drill.':t.n?'No open mistakes. Try a fresh mix.':'Answer 12 questions to get your first recommendations.'}</p><br>${top?go('Practice this skill','drill(\'skill\','+top.i+')'):go('Start 12 questions','coach()')}</div>
 <div class=panel><h2>Review queue</h2><div class=metrics><div><b>${due}</b><small>Due now</small></div><div><b>${t.unsure}</b><small>Unsure</small></div><div><b>${saved}</b><small>Saved</small></div></div><div class="row wrap">${due?go('Review due','drill(\'due\')'):''}${saved?btn('Practice saved','drill(\'saved\')'):''}</div><small>${next?'Next scheduled review · '+new Date(next).toLocaleString():'Save a question with the star during practice.'}</small></div></div>
 <section class=panel><div class="spread wrap"><h2>Skill breakdown</h2><a href="${guideURL}" target="_blank" rel=noopener>DP-700 study guide</a></div><p>Latest answer per question, including skips. Fewer than five answers is an early signal.</p>
 ${s.groups.map(g=>`<div class=skillrow><div><h3>${g.name}</h3><small>${subjects[skillDomains[g.i]]}</small></div><div><div class=spread><small>${g.n?g.correct+' / '+g.n+' correct':'Untested'}</small><strong>${g.n?g.pct+'%':'—'}</strong></div><div class=bar><div style="width:${g.pct||0}%"></div></div><small>${g.missed} missed · ${g.skipped} skipped · ${g.unsure} unsure</small></div>${btn('Drill',"drill('skill',"+g.i+")")}</div>`).join('')}
 <details><summary>How practice priorities work</summary>Each question maps to one estimated skill, including case studies. Mistakes, confident errors, repeat misses and uncertainty increase priority. Wrong, skipped and unsure answers are due immediately. After a successful review, intervals grow from 1 to 3, 7 and 14 days. A new miss resets the interval. Active mock questions stay out of drills. Old answers count toward accuracy. Repeat tracking began with this update.</details></section>
 <section class=panel><div class="spread wrap"><h2>Questions to revisit</h2><select id=reason aria-label="Filter questions" onchange="showIssues(this.value)"><option value=all>All review items</option><option value=mis>Confident mistakes</option><option value=guess>Unsure answers</option><option value=repeat>Repeat mistakes</option><option value=skip>Skipped</option><option value=star>Saved</option></select></div><div id=issues></div></section>
 <section class=panel><h2>Hands-on progress</h2>${s.hands.map((x,j)=>'<div class="spread wrap task"><div><h3>'+x.name+'</h3><small>'+(x.completed?'Completed':'Incomplete')+(x.tries?' · '+x.passed+'/'+x.tries+' runs passed':'')+'</small></div>'+btn('Open',j<6?'openPage(0);lab('+j+')':'openPage(6);workspace('+(j-6)+')')+'</div>').join('')}</section>`
 showIssues('all')
}
function showIssues(filter){
 const s=snapshot(),pool=(filter==='star'?s.saved:s.issues).filter(q=>!inMock(q)&&({all:true,mis:wrong(q)&&track(q).confidence==='Confident',guess:track(q).confidence==='Unsure',repeat:track(q).misses>=2,skip:skipQ(q),star:true}[filter]))
 $('issues').innerHTML=pool.slice(0,30).map(q=>'<div class="spread wrap task"><div class=grow><h3>'+esc(q.title)+'</h3><small>'+q.ref+' · '+skills[q.skill]+' · '+(!state.answers[q.id]?'Unanswered':skipQ(q)?'Skipped':wrong(q)?'Incorrect':'Correct')+' · '+(track(q).confidence||'Unrated')+'</small></div>'+btn('Retry','retryItem('+all.indexOf(q)+')')+'</div>').join('')+(pool.length>30?'<small>Showing 30 of '+pool.length+'.</small>':pool.length?'':'<p>No matching questions. Active mocks are excluded.</p>')
}
function retryItem(i){set=[all[i]];begin('retry')}

function backupProgress(){
 const {answers,tracking,history,done,tasks,flags,work}=state
 const b=new Blob([JSON.stringify({answers,tracking,history,done,tasks,flags,work})],{type:'application/json'})
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='FabricLab-backup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function importProgress(){
 let src
 try{src=JSON.parse($('transfer').value);if(!src?.answers||typeof src.answers!=='object'||Array.isArray(src.answers))throw Error()}
 catch{$('transferStatus').textContent='Paste a FabricLab progress backup or the original local storage value. A coaching report is a separate file.';return}
 let added=0
 const num=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e13?v:0
 for(const q of all){
  const id=q.id,a=src.answers[id],t=src.tracking?.[id]
  if(src.flags?.[id]===true)state.flags[id]=true
  if(state.answers[id]||inMock(q)||typeof a!=='string'||!(a==='Skipped'||Object.hasOwn(q.choices,a)))continue
  state.answers[id]=a;added++
  if(t&&num(t.count))state.tracking[id]={count:num(t.count),misses:num(t.misses),streak:num(t.streak),due:num(t.due),last:num(t.last),confidence:['Unsure','Confident'].includes(t.confidence)?t.confidence:''}
 }
 labs.forEach((_,i)=>{if(Array.isArray(src.done)&&src.done.includes(i)&&!state.done.includes(i))state.done.push(i)})
 for(let i=0;i<10;i++){
  if(i<4&&src.tasks?.[i]===true)state.tasks[i]=true
  const w=src.work?.[i];if(w&&!state.work[i]&&num(w.tries))state.work[i]={tries:num(w.tries),passed:Math.min(num(w.tries),num(w.passed))}
 }
 if(Array.isArray(src.history))for(let h of src.history.slice(0,100)){
  if(!h||![1,2,3].includes(h.n)||!Number.isInteger(h.score)||h.score<0||h.score>50||typeof h.date!=='string'||!/^[0-9 .\/-]{5,25}$/.test(h.date))continue
  if(!state.history.some(x=>x.n===h.n&&x.date===h.date&&x.score===h.score))state.history.push({n:h.n,date:h.date,score:h.score})
 }
 save();insights();$('transferStatus').parentElement.open=true;$('transferStatus').textContent='Merged study progress. Added '+added+' answers. Existing answers kept.';$('transferStatus').scrollIntoView({block:'nearest'})
}
