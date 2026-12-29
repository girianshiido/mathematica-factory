import assert from 'node:assert/strict';
import {catalog,Factory,sandbox,dx,dy,type Cell} from './src/game';
import {compare,comparisonMode,comparisonChoice,comparisonUnlocked,comparisons,controlGroups,visibleControlIds} from './src/control';
import {blueprintRestriction,createBlueprint,blueprintCells,validBlueprint} from './src/blueprints';
import {pack,unpack,costOf} from './src/plans';
import {num,q,make,vec,str,source,eq} from './src/math';
import {processingTicks} from './src/timing';

export function runComparison6325Tests(){
  assert.deepEqual(catalog.test,catalog.compare);
  assert(!controlGroups.some(g=>visibleControlIds(g.ids).includes('compare')));
  const values=[num(2),num(-1,3),vec('c',1,2),vec('p',3,2,1),source('I'),source('E12'),make('row',q(2),q(-1)),make('sqrt',q(2))];
  for(const a of values)for(const b of values){
    assert.equal(str(compare(a,b,0)),eq(a,b)?'1':'0');
    assert.equal(str(compare(a,b,1)),eq(a,b)?'0':'1');
  }
  for(const a of [num(-2,3),num(0),num(2,3),num(4,6)])for(const b of [num(-2,3),num(0),num(2,3)]){
    const d=a.v[0][0]*b.v[0][1]-b.v[0][0]*a.v[0][1];
    [d===0n,d!==0n,d<0n,d<=0n,d>0n,d>=0n].forEach((value,i)=>assert.equal(str(compare(a,b,i)),value?'1':'0'));
  }
  for(let mode=2;mode<6;mode++)assert.throws(()=>compare(source('i'),num(0),mode),/rational scalars/);
  const permissions={domain:6,wins:0,allControl:false,history:false};
  for(let mode=0;mode<comparisons.length;mode++){
    const c:Cell={...comparisonChoice(mode),x:0,y:0,dir:3,flip:true};
    assert.equal(comparisonMode(c),mode);
    assert.equal(comparisonUnlocked(mode,0,false),mode===0);
    assert.equal(comparisonUnlocked(mode,3,false),mode===0);
    assert(comparisonUnlocked(mode,4,false));
    assert(comparisonUnlocked(mode,0,true));
    assert.equal(!!blueprintRestriction([c],permissions),mode!==0);
    assert.equal(blueprintRestriction([c],{...permissions,wins:4}),undefined);
    assert.equal(blueprintRestriction([c],{...permissions,allControl:true}),undefined);
    const plan=createBlueprint('cmp','Comparison',[c]);
    assert(validBlueprint(plan));
    assert.deepEqual(pack(blueprintCells(plan)),pack([c]));
  }
  const legacy:Cell={id:'compare',mode:0,dir:2,x:0,y:0,flip:true};
  assert.equal(blueprintRestriction([legacy],permissions),undefined);
  assert.equal(comparisonMode({id:'test',mode:5}),0,'Old equality machine ignores its unused mode');
  assert.equal(costOf([legacy]),costOf([{...legacy,id:'test'}]));
  // Compare exact production traces including physical directions, swapped
  // inputs, old saved IDs, and both industrial machining regimes.
  for(const processing of [undefined,1,2] as const)for(let dir=0;dir<4;dir++)for(const flip of [false,true])for(const [a,b] of [['1','1'],['1','2'],['i','i'],['X','X'],['I','E12']]){
    const out=(id:string)=>{
      const part=(side:number,res:string):Cell=>({id:'src',x:dx[side],y:dy[side],dir:(side+2)%4,res});
      const c:Cell={id,x:0,y:0,dir,flip,mode:id==='test'?5:0};
      const cells=unpack(pack([c,part((dir+2)%4,a),part((dir+3)%4,b),{id:'hub',x:dx[dir],y:dy[dir],dir:0}]));
      const trace:string[]=[];
      const f=new Factory(cells,{...sandbox,processing},(_ok,v)=>trace.push(f.time+':'+str(v[0])),1);
      for(let t=0;t<24;t++)f.step();
      assert(trace.length>0);
      assert(trace.every(v=>v.endsWith(a===b?':1':':0')));
      assert.equal(processingTicks(c,{...sandbox,processing}),1);
      return trace;
    };
    assert.deepEqual(out('test'),out('compare'));
  }
  console.log('Unified Comparator: exact relations, legacy IDs, save and blueprint round trips, access licences and 120 matched production traces passed.');
}
