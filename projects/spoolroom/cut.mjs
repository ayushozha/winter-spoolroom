// Every order accepts any of the four tapes. Lengths are whole centimetres.
export const colours=['Cobalt','Tangerine','Yellow','Garnet']
const sum=a=>a.reduce((s,x)=>s+x,0)
function valid(ns,low,high){
 if(!Array.isArray(ns)||ns.length<low||ns.length>high||!ns.every(x=>Number.isInteger(x)&&x>0&&x<=999))throw Error('Use whole centimetres from 1 to 999.')
}
export function check(stock,order){valid(stock,4,4);valid(order,1,6)}
function features(list){return [sum(list)/40,list.length,Math.max(...list)/25,Math.min(...list)/25]}
export function classify(order,history){
 valid(order,1,6)
 if(history.length<9||history.length>256)throw Error('Use between 9 and 256 training rows.')
 const query=features(order)
 return history.map(({today,next},index)=>{
  valid(today,1,6);valid(next,2,2)
  const distance=Math.sqrt(features(today).reduce((s,x,i)=>s+(x-query[i])**2,0))
  return {today,next,distance,index}
 }).sort((a,b)=>a.distance-b.distance||a.index-b.index).slice(0,9)
}
// Necessary and sufficient for two unsplit lengths: one long roll or two suitable rolls.
export function fits(left,[x,y]){
 const hi=Math.max(x,y),lo=Math.min(x,y)
 let first=0,second=0
 for(const value of left){
  if(value>first){second=first;first=value}
  else if(value>second)second=value
 }
 return first>=x+y||(first>=hi&&second>=lo)
}
export function bestFit(stock,order){
 check(stock,order)
 const left=stock.slice(),cuts=stock.map(()=>[])
 for(const x of [...order].sort((a,b)=>b-a)){
  let pick=-1
  for(let i=0;i<left.length;i++)if(left[i]>=x&&(pick<0||left[i]<left[pick]))pick=i
  if(pick<0)return null
  left[pick]-=x;cuts[pick].push(x)
 }
 return {left,cuts}
}
export function plan(stock,order,history){
 check(stock,order)
 const neighbors=classify(order,history)
 const score=left=>neighbors.filter(d=>fits(left,d.next)).length
 const naive=bestFit(stock,order)
 if(naive)naive.score=score(naive.left)
 let best=null,options=0
 const pieces=[...order].sort((a,b)=>b-a),left=stock.slice(),cuts=stock.map(()=>[])
 const visited=new Set()
 function branch(i){
  const key=i+'|'+left.join(',')
  if(visited.has(key))return
  visited.add(key)
  if(i===pieces.length){
   options++
   const hits=score(left)
   const short=sum(left.filter(x=>x<12))
   const touched=cuts.filter(a=>a.length>0).length
   const rank=hits*1e6-short*1e4-touched*1e3+Math.max(...left)
   if(!best||rank>best.rank)best={score:hits,left:left.slice(),cuts:cuts.map(xs=>xs.slice()),rank}
   return
  }
  const size=pieces[i]
  for(let index=0;index<4;index++){
   if(left[index]<size)continue
   left[index]-=size;cuts[index].push(size)
   branch(i+1)
   left[index]+=size;cuts[index].pop()
  }
 }
 branch(0)
 return {best,naive,neighbors,options}
}
// Deterministic examples for a classroom studio. These values are not observations.
export function samples(){
 let seed=56271
 const roll=(lo,hi)=>{seed=seed*16807%2147483647;return lo+seed%(hi-lo+1)}
 return Array.from({length:120},(_,i)=>{
  const k=roll(0,2),n=[3,2,4][k]
  const today=Array.from({length:n},()=>roll([27,42,15][k],[46,64,32][k]))
  const future=i%7===0?(k+1)%3:k
  const next=Array.from({length:2},()=>roll([66,34,54][future],[76,51,64][future]))
  const stock=Array.from({length:4},()=>roll(48,94))
  return {today,next,stock}
 })
}
export function backtest(rows){
 if(rows.length<12)throw Error('Replay needs at least 12 rows.')
 const n=Math.min(24,Math.floor(rows.length*.25)),training=rows.slice(0,-n)
 const trials=rows.slice(-n).map(({today,next,stock})=>{
  const {best,naive}=plan(stock,today,training)
  const ok=solution=>!!solution&&fits(solution.left,next)
  return {today,next,stock,feasible:!!best,forecast:ok(best),baseline:ok(naive)}
 })
 const total=key=>trials.filter(row=>row[key]).length
 return {trials,training:training.length,forecast:total('forecast'),baseline:total('baseline'),possible:total('feasible')}
}
export function fromText(text){
 if(text.length>32000)throw Error('Use at most 32,000 characters.')
 const rows=text.trim().split(/\r?\n/).filter(x=>x.trim())
 if(rows.length<12||rows.length>256)throw Error('Provide 12 to 256 lines.')
 return rows.map((row,i)=>{
  try{
   const fields=row.trim().split('|')
   if(fields.length!==3)throw Error()
   const [stock,today,next]=fields.map(group=>group.trim().split(/[, ]+/).map(s=>/^\d{1,3}$/.test(s)?Number(s):NaN))
   check(stock,today);valid(next,2,2)
   return {stock,today,next}
  }catch{throw Error('Check the three groups of lengths on line '+(i+1)+'.')}
 })
}
export const toText=rows=>rows.map(r=>[r.stock,r.today,r.next].map(a=>a.join(' ')).join(' | ')).join('\n')
