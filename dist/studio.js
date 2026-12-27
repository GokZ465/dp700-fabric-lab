const raw=[[1,'East',45,1],[2,'West',95,2],[3,'East',60,3],[2,'West',35,5],[4,'West',80,6],[5,'East',20,7],[1,'East',75,8]].map(([id,region,amount,hour])=>({id,region,amount,hour}))
const items=['Pipeline','SQL endpoint','KQL queryset','PySpark notebook','Lakehouse','Monitor'],ops=['Copy Orders','Keep latest ID','Amount ≥ 50','Write Silver'],langs=['','SQL','KQL','PySpark']
let tabIndex=0,drag=null
state.pipe??=[];state.tasks??={};state.code??={};state.runs??=[]
const getTable=(r,cols=Object.keys(r[0]||raw[0]))=>table(cols.join('|'),r.map(row=>cols.map(c=>esc(row[c]))))
function workspace(i=tabIndex){tabIndex=i
main.innerHTML=head('Workspace','Fabric simulator · Local data and a limited query language for each editor.')+`<div class=desk><aside>${items.map((t,j)=>btn(svg(paths[[0,2,3,1,2,5][j]],17)+t,'workspace('+j+')',i===j?'active':'')).join('')}</aside><article><div class="spread wrap"><div class=kicker>Retail / ${items[i]}</div>${tag(i<4&&state.tasks[i]?'Completed':'Sandbox')}</div><br><div id=work></div></article></div>`
if(!i)builder();else if(i<4)editor(i);else $('work').innerHTML=i===4?'<h2>Orders</h2>'+getTable(raw)+'<h2>Silver</h2>'+(state.silver?getTable(state.silver):'Run a pipeline with a Silver destination first.'):'<h2>Run history</h2>'+(state.runs.length?table('Local time|Item|Outcome',state.runs):'No runs yet.')
}
function logRun(out,pass){recordWork(6+tabIndex,pass);if(pass)state.tasks[tabIndex]=true;state.runs.unshift([new Date().toLocaleTimeString(),items[tabIndex],esc(out)]);state.runs.length=Math.min(30,state.runs.length);save();if(pass)document.querySelector('article .tag').textContent='Completed'}
function builder(){
$('work').innerHTML='<h2>High-value orders</h2><p>Copy Orders, keep the latest hour per ID, then keep amounts of at least 50 and write to Silver. Expect IDs 1, 3 and 4.</p><br><div class="row wrap">'+ops.map((t,i)=>'<button class=outline draggable=true ondragstart="grab(event,'+i+',-1)" onclick="insert('+i+')">＋ '+t+'</button>').join('')+'</div><div class=canvas id=canvas ondragover="over(event)" ondragleave="this.classList.remove(\'over\')" ondrop="dropAt(event,state.pipe.length)">'+(state.pipe.map((x,i)=>'<div class=node draggable=true ondragstart="grab(event,'+x+','+i+')" ondragover="over(event)" ondragleave="this.classList.remove(\'over\')" ondrop="dropAt(event,'+i+')"><small>0'+(i+1)+' · On success</small><h3>'+ops[x]+'</h3><div class=row>'+(i?btn('Earlier','shiftNode('+i+',-1)',''):'')+(i<state.pipe.length-1?btn('Later','shiftNode('+i+',1)',''):'')+btn('Remove','removeNode('+i+')','')+'</div></div>').join('')||'<p>Drag activities here or click to add them.</p>')+'</div><div class="row wrap">'+go('Run pipeline','runPipe()')+btn('Clear canvas','state.pipe=[];save();builder()')+'</div><div id=output aria-live=polite></div><details open><summary>Orders · source preview</summary>'+getTable(raw)+'</details>'
}
function over(e){e.preventDefault();e.stopPropagation();e.currentTarget.classList.add('over')}
function grab(e,x,j){drag=[x,j];e.dataTransfer.setData('text/plain',ops[x]);e.target.ondragend=()=>drag=null}
function dropAt(e,i){e.preventDefault();e.stopPropagation();if(!drag)return;let [x,j]=drag;if(j!==-1)state.pipe.splice(j,1);drag=null;insert(x,i)}
function insert(x,i=state.pipe.length){state.pipe.splice(i,0,x);save();builder()}
function removeNode(i){state.pipe.splice(i,1);save();builder()}
function shiftNode(i,d){insert(state.pipe.splice(i,1)[0],i+d)}
function runPipe(){
let p=state.pipe,r=raw,lines=[],error=p[0]!==0?'Start with Copy Orders.':p.at(-1)!==3?'Finish with Write Silver.':new Set(p).size!==p.length?'Use each activity once.':''
if(error){logRun(error);$('output').innerHTML='<div class="feedback bad">'+error+'</div>';return}
for(let x of p){let old=r.length;if(x===1)r=r.filter(a=>!r.some(b=>a.id===b.id&&a.hour<b.hour));if(x===2)r=r.filter(a=>a.amount>=50);lines.push([ops[x],old,r.length])}
state.silver=r;let pass=p.join()==='0,1,2,3';logRun('Wrote '+r.length+' rows',pass)
$('output').innerHTML=table('Activity|Input|Output',lines)+getTable(r)+'<div class="feedback '+(pass?'good':'bad')+'">'+(pass?'Target met. Silver is now available to all three editors.':'Silver updated. Check ID 2. Filtering before deduplication can resurrect an older order. Keep the newest row before applying the threshold.')+'</div>'+btn('Open SQL','workspace(1)')
}
const starter=['','SELECT * FROM Orders WHERE amount >= 50','Orders\n| where amount >= 50','Orders.filter("amount >= 50")']
const solved=['','SELECT region, SUM(amount) FROM Orders WHERE amount >= 50 GROUP BY region','Orders\n| where amount >= 50\n| summarize sum(amount) by region','Orders.filter("amount >= 50").groupBy("region").sum("amount")']
function editor(i){
$('work').innerHTML='<h2>Regional totals</h2><p>From raw Orders, keep amounts of at least 50. Sum amount by region, including all qualifying versions. Aim for East 135 and West 175.</p><textarea id=code rows=5 spellcheck=false aria-label="Query" oninput="state.code[tabIndex]=this.value;save();$(\'output\').innerHTML=\'\'" onkeydown="if(event.ctrlKey&&event.key===\'Enter\')runQuery()"></textarea><div class="row wrap">'+go('Run '+langs[i],'runQuery()')+btn('Load solution','fillCode(true)')+btn('Reset','fillCode(false)')+'</div><div id=output aria-live=polite></div><details><summary>Supported syntax</summary>Use Orders or Silver after a pipeline run. Try one numeric comparison on amount, hour or id, then an optional grouped sum. Change the group or numeric field. Use the form shown below. No other syntax runs here.<div class=feedback>'+esc(solved[i])+'</div></details><details open><summary>Orders · raw data</summary>'+getTable(raw)+'</details>'
$('code').value=state.code[i]??starter[i]
}
function fillCode(ok){$('code').value=(ok?solved:starter)[tabIndex];$('code').oninput()}
function query(i,text){
let s=text.trim().replace(/\s+/g,' '),src,filter,field,group
if(i===1){let a=s.match(/^select (\*|(region|id|hour|amount)\s*,\s*sum\(\s*(amount|hour|id)\s*\)) from (orders|silver)(?: where ([\w .><=!-]+?))?(?: group by (\w+))?;?$/i)
if(a&&a[2]?.toLowerCase()===a[6]?.toLowerCase())[, ,group,field,src,filter]=a}
if(i===2){let a=s.match(/^(Orders|Silver)(?:\s*\|\s*where ([\w .><=!-]+?))?(?:\s*\|\s*summarize sum\((amount|id|hour)\) by (region|id|hour|amount))?$/);if(a)[,src,filter,field,group]=a}
if(i===3){let a=s.match(/^(Orders|Silver)(?:\.filter\("([\w .><=!-]+)"\))?(?:\.groupBy\("(region|id|hour|amount)"\)\.sum\("(amount|id|hour)"\))?$/);if(a)[,src,filter,group,field]=a}
if(!src)throw Error('Check the table, grouping and syntax against Supported syntax below. Use the exact case for KQL and PySpark.')
let r=src.toLowerCase()==='orders'?raw:state.silver
if(!r)throw Error('Silver does not exist yet. Run a pipeline first.')
if(filter){let f=filter.toLowerCase().trim().match(/^(amount|id|hour)\s*(>=|<=|==|=|!=|>|<)\s*(-?\d+(?:\.\d+)?)$/)
if(!f||i===2&&f[2]==='='||i===1&&f[2]==='==')throw Error('Use one numeric comparison. SQL equality uses = and KQL uses ==.')
let [,key,op,val]=f;val=Number(val);r=r.filter(row=>{let a=row[key];return {'>':a>val,'<':a<val,'>=':a>=val,'<=':a<=val,'=':a===val,'==':a===val,'!=':a!==val}[op]})}
if(group){group=group.toLowerCase();field=field.toLowerCase();let totals=new Map();for(let a of r)totals.set(a[group],(totals.get(a[group])||0)+a[field]);r=[...totals].map(([k,total])=>({[group]:k,total}))}
return r
}
function runQuery(){try{let r=query(tabIndex,$('code').value),ok=r.length===2&&r.some(x=>x.region==='East'&&x.total===135)&&r.some(x=>x.region==='West'&&x.total===175)
logRun(r.length+' rows',ok);$('output').innerHTML='<div class="feedback '+(ok?'good':'')+'">'+(ok?'Target met. Filtering before grouping excludes low-value rows.':r.length+' rows returned. Check the threshold, grouping and aggregation.')+'</div>'+(r.length?getTable(r):'')+(ok?btn(tabIndex===3?'View history':'Next editor','workspace('+(tabIndex===3?5:tabIndex+1)+')'):'')}catch(e){logRun('Syntax or source error');$('output').innerHTML='<div class="feedback bad">'+esc(e.message)+'</div>'}}
