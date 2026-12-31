import assert from 'node:assert/strict';
import {cellInputSides,cellOutputs,Factory,sandbox,beltInlet,type Cell,levels} from './src/game';
import {beltPreviewInlets,drawnBeltMode,previewConnection,previewInlets} from './src/build-feedback';
import {foundationLicences,foundationToolAllowed,foundationUnlocks,foundationProgress} from './src/onboarding';
import {blueprintRestriction} from './src/blueprints';
import {activeMission} from './src/campaign5';
import {makeBackup,parseBackup,serializeBackup} from './src/backups';
import {relocateCell} from './src/floor';
import {layoutDelta,replayLayout} from './src/history';
import {str} from './src/math';
export function runUX640Tests(){
  const cell=(x:number,y:number,id:string,dir=0,mode?:number,res?:string):Cell=>({x,y,id,dir,mode,res});
  const base=(n:number)=>({domain:0,wins:n,allControl:false,history:false,guidedTools:true,foundationWins:n});
  assert.deepEqual(foundationUnlocks(1),['mul']);
  assert.deepEqual(foundationUnlocks(2),['sub']);
  assert.equal(foundationProgress([3,3,undefined,3]),2);
  assert.equal(foundationProgress(Array(8).fill(3)),8);
  for(const [id,n] of Object.entries(foundationLicences)){
    assert(!foundationToolAllowed(id,true,n-1));assert(foundationToolAllowed(id,true,n));assert(foundationToolAllowed(id,false,0));
    assert(blueprintRestriction([cell(0,0,id)],base(n-1)));
  }
  assert(!foundationToolAllowed('compare',true,5));
  assert(foundationToolAllowed('compare',true,6));
  // Original foundations introduce precisely these operations; no change to
  // goals or pars. All recipe operators already available at their first use.
  for(let i=0;i<8;i++){
    const m=activeMission(i,levels[i]);
    for(const recipe of [m.recipe,m.otherRecipe,...(m.lanes??[]).map(l=>l.recipe)]){
      for(const token of recipe?.split(' ')??[])assert(foundationToolAllowed(token,true,i),m.name+' / '+token);
    }
  }
  const profile={name:'QA',last:1,completed:0,active:0,legacy:0,stars:0,guidedTools:true};
  assert.equal(parseBackup(serializeBackup(makeBackup(profile,[]))).profile.guidedTools,true);
  assert.equal(parseBackup(serializeBackup(makeBackup({...profile,guidedTools:undefined},[]))).profile.guidedTools,undefined);
  for(let dir=0;dir<4;dir++)for(let inlet=0;inlet<4;inlet++)if(dir!==inlet){
    const c=cell(0,0,'belt',dir,drawnBeltMode(dir,inlet));
    assert.equal(beltInlet(c),inlet);assert.deepEqual(cellInputSides(c),[inlet]);
  }
  assert.deepEqual(cellInputSides(cell(0,0,'split',1)),[3]);
  assert.deepEqual(cellOutputs(cell(0,0,'split',1)),[1,2,0]);
  const cells=[
    cell(0,0,'src',0,undefined,'3'),cell(1,0,'belt',1,drawnBeltMode(1,2)),
    cell(1,1,'belt',0,drawnBeltMode(0,3)),cell(2,1,'hub'),
    cell(2,0,'src',2,undefined,'2'), // an unintended side input must not steal the corner
  ];
  const find=({x,y}:{x:number;y:number})=>cells.find(c=>c.x===x&&c.y===y);
  const shipped:string[]=[];const f=new Factory(cells,sandbox,(ok,v)=>{if(ok)shipped.push(str(v[0]));});
  for(const n of f.nodes.values())if(n.id!=='tunnelOut')assert.deepEqual(previewInlets(n,find),n.inlets);
  assert.deepEqual(beltPreviewInlets(cells[1],find),[2]);
  assert(!previewConnection(cells[1],find).blocked);
  for(let i=0;i<40;i++)f.step();
  assert(shipped.length>2&&shipped.every(x=>x==='3'));
  const invalid=cell(1,1,'split',0);const blockedFind=(p:{x:number;y:number})=>p.x===1&&p.y===1?invalid:find(p);
  assert(previewConnection(cells[1],blockedFind).blocked);
  const moved=relocateCell(cells,{x:1,y:0},{x:4,y:0})!;
  assert(!relocateCell(cells,{x:1,y:0},{x:1,y:1}));
  assert.equal(moved.find(c=>c.x===4&&c.y===0)?.mode,cells[1].mode);
  const delta=layoutDelta(cells,moved)!;
  assert.deepEqual(replayLayout(moved,delta).cells.sort((a,b)=>a.x-b.x||a.y-b.y),cells.slice().sort((a,b)=>a.x-b.x||a.y-b.y));
  console.log('6.4 onboarding, backup migration, drawn corner connectivity, port geometry and relocation passed');
}
