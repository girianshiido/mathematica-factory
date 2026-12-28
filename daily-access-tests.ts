import assert from 'node:assert/strict';
import {dailyFloor,dailyWasAttempted,dailyStatus,dailyPlayable,playableMonths} from './src/daily-access';
import {daily,firstDay} from './src/daily';
import {makeBackup,parseBackup} from './src/backups';
import type {Cell} from './src/game';

export function runDailyAccessTests(){
  const today='2026-12-28',old='2026-12-27',key='daily'+old;
  const cells=dailyFloor(daily(old)),empty={cells,done:false,count:0};
  assert(cells.every(c=>c.id==='hub'||c.id==='feed'),'Daily starts with terminals only');
  assert.equal(dailyStatus(today,today),'available');
  assert.equal(dailyStatus(old,today),'missed');
  assert.equal(dailyStatus(old,today,empty,cells),'missed');
  assert.equal(dailyStatus(old,today,{...empty,dailyAttempted:false},cells),'missed');
  assert.equal(dailyStatus('2026-12-29',today,{...empty,dailyAttempted:true}),'future');
  assert.equal(dailyStatus('2025-12-31',today,{...empty,dailyAttempted:true}),'future');
  assert.equal(dailyStatus('2026-02-31',today,{...empty,dailyAttempted:true}),'future');
  const attempted={...empty,dailyAttempted:true};
  assert(dailyWasAttempted(attempted,cells));
  assert.equal(dailyStatus(old,today,attempted,cells),'started');
  assert.equal(dailyStatus(old,today,{...empty,done:true,best:3},cells),'solved');
  assert.equal(dailyStatus(old,today,{...empty,done:false,cleared:true},cells),'solved');
  assert.equal(dailyStatus(old,today,{...empty,count:1},cells),'started');
  const belt:Cell={id:'belt',dir:0,x:0,y:0};
  assert.equal(dailyStatus(old,today,{...empty,cells:[...cells,belt]},cells),'started');
  assert.equal(dailyStatus(old,today,{...empty,cells:cells.map((c,i)=>i===0?{...c,x:c.x+1}:c)},cells),'started');
  assert.equal(dailyStatus(old,today,{...empty,cells:[...cells].reverse()},cells),'missed');
  assert(dailyPlayable('started')&&dailyPlayable('solved')&&dailyPlayable('available'));
  assert(!dailyPlayable('missed')&&!dailyPlayable('future'));
  assert.deepEqual(playableMonths(today,['2026-01-02','2026-01-04','2026-09-10','2026-12-27','2027-01-01','2025-12-31']),['2026-01','2026-09','2026-12']);
  assert.deepEqual(playableMonths(today,[]),['2026-12']);
  const b=makeBackup({name:'Daily attempt regression',last:1,completed:0,active:-2,legacy:0,stars:0,dailySlot:key},[[key,JSON.stringify(attempted)]]);
  const restored=parseBackup(JSON.stringify(b));
  assert.equal(JSON.parse(restored.entries[0][1]).dailyAttempted,true);
  // All historical and structural initial floors contain only terminals.
  for(let i=0;i<520;i++){
    const date=new Date(Date.parse(firstDay)+i*86400000).toISOString().slice(0,10),floor=dailyFloor(daily(date));
    assert(floor.every(c=>c.id==='hub'||c.id==='feed'),date);
  }
  console.log('Daily access: missed dates, legacy layouts, persistent attempts, month navigation, backup and 520 fresh floors OK');
}
