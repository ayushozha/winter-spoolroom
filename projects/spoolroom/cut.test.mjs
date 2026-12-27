import {test} from 'node:test'
import assert from 'node:assert/strict'
import {plan,fits,bestFit,backtest,classify,samples,fromText,toText} from './cut.mjs'
const rows=samples()
test('the two-piece test matches an independent enumerator',()=>{
 for(let a=1;a<=8;a++)for(let b=1;b<=8;b++)for(let x=1;x<=10;x++)for(let y=1;y<=10;y++){
  const l=[a,b,1,2]
  assert.equal(fits(l,[x,y]),l.some((v,i)=>v>=x&&l.some((w,j)=>w-(i===j?x:0)>=y)))
 }
})
test('roll balance and order integrity across synthetic history',()=>{
 for(const {stock,today} of rows){
  const {best,naive}=plan(stock,today,rows.slice(0,96))
  if(naive)assert.ok(best.score>=naive.score)
  if(!best)continue
  best.cuts.forEach((xs,i)=>assert.equal(xs.reduce((s,x)=>s+x,best.left[i]),stock[i]))
  assert.deepEqual(best.cuts.flat().sort(),today.slice().sort())
 }
})
test('there is no valid plan when a single request exceeds every roll',()=>{
 assert.equal(plan([50,70,70,70],[71],rows).best,null)
 assert.equal(bestFit([50,70,70,70],[71]),null)
})
test('a later trial cannot affect retrieval in the training partition',()=>{
 const copy=structuredClone(rows)
 copy[110].next=[1,1]
 assert.deepEqual(classify([44,28,32],rows.slice(0,96)),classify([44,28,32],copy.slice(0,96)))
 assert.equal(backtest(rows).training,96)
 assert.equal(backtest(rows).trials.length,24)
})
test('roundtrips example histories and refuses partial records',()=>{
 assert.deepEqual(fromText(toText(rows)),rows)
 assert.throws(()=>fromText(toText(rows)+'\n9|4|1'),/121/)
 assert.throws(()=>plan([1,2,3,4],[0],rows))
 assert.throws(()=>plan([1,2,3,4],[2.2],rows))
})
