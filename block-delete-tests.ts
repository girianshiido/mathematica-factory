import assert from 'node:assert/strict';
import {blockCells,deleteBlock,constructionLimit} from './src/floor';
import {cloneCells} from './src/plans';
import {floorProblem,logisticsRevisionOrders,logisticsFloor} from './src/logistics';
import type {Cell} from './src/game';

export function runBlockDeleteTests(){
 const original:Cell[]=[
  {id:'feed',x:-2,y:-1,dir:0,lane:1,res:'X'},
  {id:'hub',x:2,y:1,dir:1,lane:4},
  {id:'src',x:-1,y:-1,dir:0,res:'3'},
  {id:'program',x:0,y:0,dir:2,flip:true,program:['sq','inv']},
  {id:'belt',x:1,y:1,dir:0,mode:2},
  {id:'cross',x:2,y:-1,dir:1},
  {id:'tunnelIn',x:2,y:0,dir:0},
  {id:'tunnelOut',x:4,y:0,dir:0},
  {id:'add',x:-3,y:-1,dir:3}
 ];
 const frozen=cloneCells(original),a={x:-2,y:-1},b={x:2,y:1};
 for(const [first,last] of [[a,b],[b,a],[{x:a.x,y:b.y},{x:b.x,y:a.y}],[{x:b.x,y:a.y},{x:a.x,y:b.y}]]){
  const res=deleteBlock(original,first,last);
  assert.deepEqual(res.removed,blockCells(original,a,b,false));
  assert.deepEqual(res.cells,[original[0],original[1],original[7],original[8]]);
  assert.deepEqual(original,frozen);
  assert.equal(res.cells[0],original[0]);assert.equal(res.cells[1],original[1]);
 }
 const single=deleteBlock(original,{x:0,y:0},{x:0,y:0});
 assert.deepEqual(single.removed,[original[3]]);
 for(const [p,q] of [[{x:2,y:1},{x:2,y:1}],[{x:-2,y:-1},{x:-2,y:-1}],[{x:50,y:50},{x:60,y:60}]]){
  const no=deleteBlock(original,p,q);assert.equal(no.cells,original);assert.equal(no.removed.length,0);
 }
 const all=deleteBlock(original,{x:-100,y:-100},{x:100,y:100});
 assert.deepEqual(all.cells,original.slice(0,2));assert.equal(all.removed.length,7);
 // At maximum construction size the edit is linear in occupied tiles, not area.
 const large:Cell[]=Array.from({length:constructionLimit-2},(_,i)=>({id:'belt',dir:0,x:1000+i,y:10000}));
 large.push(original[0],original[1]);
 assert.equal(deleteBlock(large,{x:-1e9,y:-1e9},{x:1e9,y:1e9}).removed.length,constructionLimit-2);
 const spec=logisticsRevisionOrders[0].logistics!;
 const terminals=logisticsFloor(spec);
 const unchanged=deleteBlock(terminals,{x:-1e6,y:-1e6},{x:1e6,y:1e6});
 assert.equal(unchanged.cells,terminals);assert.equal(floorProblem(spec,unchanged.cells),undefined);
 console.log('Block delete: all four corner orders, terminals, single tile, empty selection, large floors, configuration and freight protection passed.');
}
if(process.argv.includes('--block-delete'))runBlockDeleteTests();
