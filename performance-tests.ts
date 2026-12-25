import assert from 'node:assert/strict';
import {SpatialIndex} from './src/spatial';
import {Factory,sandbox,type Cell} from './src/game';
import {eq,num} from './src/math';
export function runPerformanceTests(){
  const nodes=Array.from({length:2200},(_,i)=>({x:(i%133)-80,y:Math.floor(i/133)*9-70,i}));
  const index=new SpatialIndex(nodes);
  for(const [x0,x1,y0,y1] of [[-80,-50,-70,-30],[-16,16,-16,16],[100,200,100,200],[-1e9,1e9,-1e9,1e9],[-64,-64,-70,-70]]){
    assert.deepEqual(index.query(x0,x1,y0,y1).map(n=>n.i).sort((a,b)=>a-b),nodes.filter(n=>n.x>=x0&&n.x<=x1&&n.y>=y0&&n.y<=y1).map(n=>n.i));
  }
  const cells:Cell[]=[];
  for(let y=0;y<40;y++)for(let x=0;x<160;x++)cells.push({x,y:y*2,id:x===0?'src':x%16===8?'sq':'belt',dir:0,...(x===0?{res:'1'}:{})});
  cells.push({x:160,y:0,id:'hub',dir:0});
  let delivered=0;
  const f=new Factory(cells,sandbox,(ok,items)=>{assert(ok&&eq(items[0],num(1)));delivered++;});
  for(let i=0;i<200;i++)f.step();
  assert.equal(delivered,14); // 160 transport ticks, then one shipment every three ticks
  assert.equal(f.nodes.size,6401);
  assert.equal(f.at(7,0)?.last?.k,'n');
  console.log('Spatial queries and 440-machine 6,401-tile transport simulation passed.');
}
