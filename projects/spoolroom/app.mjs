import {colours,plan,backtest,fromText,toText,samples} from './cut.mjs'
const el=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const panel=el('#panel')
let history=samples(),own=false,stock=[52,48,100,82],order=[44,28,32],result,policy='naive',dirty=false
const sampleInfo=()=>own?'Local history':'Simulated orders'
const reel=i=>'<i class="roll r'+i+'" aria-hidden="true"></i>'
const cm=x=>x+' cm'
function pop(title,body){
 el('#body').innerHTML='<h2 id="title">'+title+'</h2>'+body
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function lengths(){
 el('#pieces').innerHTML=order.map((x,i)=>'<div class="piece"><input type="number" aria-label="Length '+(i+1)+'" step="1" min="1" max="999" required value="'+x+'"><span>cm</span><button type="button" '+(order.length===1?'disabled':'')+' aria-label="Remove length '+(i+1)+'">×</button></div>').join('')
 el('#add').hidden=order.length>=6
 all('.piece button').forEach((btn,i)=>btn.onclick=()=>{read();order.splice(i,1);lengths();resetPlan()})
 all('.piece input').forEach(btn=>btn.oninput=resetPlan)
}
function read(){
 order=all('.piece input').map(x=>x.value===''?'':Number(x.value))
}
function resetPlan(){
 dirty=true
 el('#status').textContent='Select Plan cuts to update the worksheet.'
 paint()
}
function paint(){
 const active=dirty?null:result?.[policy]
 el('#save').disabled=!active
 el('#details').disabled=dirty||!result?.best
 el('#tapes').innerHTML=stock.map((s,i)=>{
  const left=active?active.left[i]:s
  const cut=active?active.cuts[i]:[]
  const max=Math.max(...stock)
  const tiny=cut.some(x=>x/max<.16)
  const fragments=cut.map(x=>'<span class="band" style="width:'+(x/s*100)+'%">'+(tiny?'':'<b>'+x+' cm</b>')+'</span>').join('')
  const words=cut.length?(tiny?cut.join(' + ')+' cm':''):(dirty?'':'Uncut')
  return '<div class="tape">'+reel(i)+'<div class="tag"><strong>'+colours[i]+'</strong><span>'+s+' cm</span></div><div class="track"><div class="measure" style="width:'+(s/max*100)+'%">'+fragments+(words?'<span class="unused" style="white-space:nowrap">'+words+'</span>':'')+'</div></div><div class="left">'+cm(left)+'<small>left</small></div></div>'
 }).join('')
 el('#context').textContent=active?sampleInfo()+' · '+active.score+' of 9 similar follow-ups fit · Any color works':'One width · Any color · Whole centimeters'
}
function calculate(){
 read()
 if(!el('#request').checkValidity()){resetPlan();return}
 try{
  const split=history.length-Math.min(24,Math.floor(history.length*.25))
  result=plan(stock,order,history.slice(0,split))
  policy=el('input[name=policy]:checked').value
  dirty=false
  el('#status').textContent=!result.best?'No arrangement fits. Change the stock or split the order.':!result[policy]?'Best fit got stuck. Forecast found a complete arrangement.':''
  paint()
 }catch(e){resetPlan();el('#status').textContent=e.message}
}
el('#add').onclick=()=>{
 read()
 if(order.length>=6)return
 order.push('');lengths();resetPlan();all('.piece input').at(-1).focus()
}
all('input[name=policy]').forEach(x=>x.onchange=resetPlan)
el('#request').onsubmit=e=>{e.preventDefault();calculate()}
el('#edit').onclick=()=>{
 pop('Edit stock','<form id="stock"><p>Enter remaining lengths for four rolls of the same width. This order can use any color. Each requested piece must come from one roll.</p>'+stock.map((v,i)=>'<label class="stock">'+reel(i)+colours[i]+'<input aria-label="'+colours[i]+' stock" type="number" min="1" max="999" required value="'+v+'"> cm</label>').join('')+'<button class="action">Update plan</button></form>')
 el('#stock').onsubmit=e=>{e.preventDefault();stock=all('.stock input').map(i=>Number(i.value));panel.close();calculate()}
}
const metrics=(a,b,n)=>'<div class="score"><div>Best fit<strong>'+a+' / '+n+'</strong></div><div>Forecast<strong>'+b+' / '+n+'</strong></div></div>'
el('#details').onclick=()=>{
 const {best,naive,neighbors,options}=result
 pop('Which lengths survive?',metrics(naive?.score??0,best.score,9)+'<p>These are the nine most similar earlier orders. The score counts how many of their next two-piece requests can be cut from today’s leftovers. Each request is tested separately. '+options+' distinct arrangements fit the current order.</p><div class="row"><strong>Next request</strong><strong>Best fit</strong><strong>Forecast</strong></div>'+neighbors.map(({next})=>'<div class="row"><span>'+next.join(' + ')+' cm</span><span>'+outcome(naive,next)+'</span><span>'+outcome(best,next)+'</span></div>').join('')+'<p>'+sampleInfo()+'. This is a comparison against past examples. The replay page checks unseen orders.</p>')
}
import {fits} from './cut.mjs'
function outcome(x,pair){return x&&fits(x.left,pair)?'Fits':'Miss'}
el('#replay').onclick=()=>{
 const r=backtest(history),n=r.trials.length
 const chart=k=>'<div class="grid">'+r.trials.map((d,i)=>'<span title="Order '+(i+1)+' · '+(d[k]?'Fit':'Miss')+'" class="'+(d[k]?'hit':'miss')+'">'+(d[k]?'✓':'×')+'</span>').join('')+'</div>'
 pop('Replay '+n+' unseen orders',metrics(r.baseline,r.forecast,n)+'<p>'+sampleInfo()+'. The first '+r.training+' entries train the model. The final '+n+' are set aside. A check means the studio could fill both orders without opening another roll.</p><strong>Best fit</strong>'+chart('baseline')+'<strong>Forecast</strong>'+chart('forecast')+'<p>This measures follow-up orders filled. It cannot tell us how much tape a real shop would save. '+r.possible+' of the starting orders had a feasible cut plan.</p><button id="trials" class="blue">Inspect individual orders</button>')
 el('#trials').onclick=()=>pop('Order by order','<p>Each row shows the current request, the follow-up and the results for best fit and forecast, in that order.</p>'+r.trials.map((d,i)=>'<div class="row"><strong>'+(i+1)+'</strong><span>'+d.today.join(' / ')+'</span><span>'+d.next.join(' / ')+'</span><span>'+(d.baseline?'✓':'×')+' · '+(d.forecast?'✓':'×')+'</span></div>').join(''))
}
el('#model').onclick=()=>{
 pop('How the forecast works','<p>A nearest-neighbor model compares total length, number of cuts, longest cut and shortest cut. It keeps nine similar orders from the training set.</p><p>The planner tries all feasible cut arrangements for the current order. It prefers leftovers that can fill more of the nine follow-ups. Ties favor fewer short remnants, then fewer rolls touched, then a longer single remainder.</p><p>Best fit takes the longest request first and chooses the shortest roll that can fit it. Neither strategy joins pieces or allows a cutting margin.</p><p><b>'+sampleInfo()+' · '+history.length+' rows.</b> You can replace the sample with 12 to 256 rows. Each line holds four roll lengths, today’s cuts and the next pair, separated by vertical bars. Data stays in this tab.</p><textarea spellcheck="false" id="history" aria-label="Order history"></textarea><p role="status" class="warn" id="error"></p><button class="blue" id="example">Restore sample data</button><button class="action" id="apply">Use this history</button>')
 el('#history').value=toText(history)
 el('#example').onclick=()=>{history=samples();own=false;panel.close();calculate()}
 el('#apply').onclick=()=>{
  try{history=fromText(el('#history').value);own=toText(history)!==toText(samples());panel.close();calculate()}
  catch(err){el('#error').textContent=err.message}
 }
}
el('#save').onclick=()=>{
 const solution=result[policy]
 if(!solution||dirty)return
 const csv=[['Tape','Length_cm','Cuts_cm','Remaining_cm'],...stock.map((s,i)=>[colours[i],s,solution.cuts[i].join(' '),solution.left[i]])].map(a=>a.join(',')).join('\r\n')+'\r\n'
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
 a.href=url;a.download='spoolroom-'+policy+'.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
}
el('#plan').onclick=()=>el('.piece input').focus()
el('#reset').onclick=()=>{stock=[52,48,100,82];order=[44,28,32];el('input[value=naive]').checked=true;lengths();calculate()}
lengths();calculate()
