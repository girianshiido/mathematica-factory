import assert from 'node:assert/strict';
import {logisticsRevisionOrders,FreightLedger} from './src/logistics';
import {logisticsRevisionStart,levels,layout} from './src/game';
import {ProductionTest} from './src/production';
import {costOf,pack} from './src/plans';
import {makeBackup,parseBackup} from './src/backups';
import {orderKey} from './src/contracts';
import {num,op} from './src/math';
import {logisticsRevisionWitnesses} from './logistics-revision-witnesses';
export function runLogisticsRevisionTests(debug=false){
  const run=(i:number,cells:typeof logisticsRevisionWitnesses[number])=>{const t=new ProductionTest(cells,logisticsRevisionOrders[i]);while(!t.done)t.step();return t;};
  for(let i=0;i<logisticsRevisionOrders.length;i++){
    const m=logisticsRevisionOrders[i],cells=logisticsRevisionWitnesses[i],t=run(i,cells);
    console.log(i+1,m.name,costOf(cells),t.windows[0],t.origins[0],JSON.stringify(t.regimeTests.map(t=>[t.windows[0],t.origins[0]])),t.qualified?'PASS':t.logisticsIssue??'RATE FAIL');
    if(!debug){assert(t.qualified,m.name+': '+t.logisticsIssue);assert.equal(costOf(cells),m.par);assert.equal(levels[logisticsRevisionStart+i],m);assert.deepEqual(layout(logisticsRevisionStart+i),m.logistics!.terminals);}
    const tech=i<3?'distributor':i<6?'priorityMerger':i<9?'overflow':'tunnelIn',alt=i<3?'split':i<6?'merger':i<9?'distributor':'belt';
    const a=run(i,cells.map(c=>c.id===tech?{...c,id:alt}:c));
    console.log('  Replacement', a.qualified?'ALSO PASSES':'FAIL');
    if(!debug)assert(!a.qualified,m.name+' ordinary replacement passed');
  }
  for(const [tech,alt] of [['priorityMerger','merger'],['overflow','distributor'],['distributor','split'],['tunnelIn','belt']])assert(!run(11,logisticsRevisionWitnesses[11].map(c=>c.id===tech?{...c,id:alt}:c)).qualified,'Mixed final: '+tech);
  const express=logisticsRevisionWitnesses[10].filter(c=>!c.id.startsWith('tunnel')).concat(Array.from({length:11},(_,x)=>({x,y:0,id:'belt',dir:0})));
  assert(!run(10,express).qualified,'A complete surface line must miss the express deadline');
  assert(!run(2,logisticsRevisionWitnesses[2].map(c=>c.id==='cube'?{...c,id:'sq'}:c)).qualified,'Wrong transformation must fail');
  const i=8,cells=logisticsRevisionWitnesses[i],record=run(i,cells).record()!;
  const state={cells,count:20,done:true,cleared:true,best:costOf(cells),plan:{cost:costOf(cells),tiles:pack(cells)},production:record};
  const profile={name:'Adaptive freight',last:1,completed:1,active:logisticsRevisionStart+i,legacy:0,stars:3};
  const backup=makeBackup(profile,[[orderKey(logisticsRevisionStart+i),JSON.stringify(state)]]);
  assert(parseBackup(JSON.stringify(backup)));
  const invalid=JSON.parse(JSON.stringify(state));invalid.production.freightRegimes[0].windows[0][0]=29;
  assert.throws(()=>parseBackup(JSON.stringify(makeBackup(profile,[[orderKey(logisticsRevisionStart+i),JSON.stringify(invalid)]]))));
  const ledger=new FreightLedger(logisticsRevisionOrders[1].logistics!);
  const x=ledger.emit(0,1),y=ledger.trace(op('sq',x),[x]);
  assert(ledger.receive(0,y,2));assert(!ledger.receive(0,ledger.trace(op('sq',x),[x]),3));assert(!ledger.receive(0,num(4),3));
}
if(process.argv.includes('--revision-logistics'))runLogisticsRevisionTests(process.argv.includes('--debug'));
