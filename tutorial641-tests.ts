import assert from 'node:assert/strict';
import {Factory,type Cell,levels} from './src/game';
import {tutorialId,tutorialLessons,tutorialLayout,tutorialInstruction,tutorialTargetReady,tutorialTools} from './src/tutorial';
import {drawnBeltMode} from './src/build-feedback';
import {relocateCell} from './src/floor';
import {growthId} from './src/growth';
import {str} from './src/math';
const belt=(x:number,y:number,dir=0,inlet=2):Cell=>({x,y,id:'belt',dir,mode:drawnBeltMode(dir,inlet)});
export function runTutorial641Tests(){
  assert(tutorialId<growthId);
  assert.deepEqual([...tutorialTools].sort(),['add','belt','src']);
  for(let i=0;i<tutorialLessons.length;i++){
    const {mission,cells}=tutorialLessons[i];let course=tutorialLayout(i),delivered:string[]=[];
    const train=(floor:Cell[])=>(new Factory(floor,mission,(ok,v)=>{if(ok&&tutorialTargetReady(i,floor))delivered.push(str(v[0]));},3));
    const broken=train(course);
    for(let t=0;t<80;t++)broken.step();
    assert.equal(delivered.length,0,'Each initial exercise requires a build action');
    if(i===0)course.push(belt(-1,0));
    if(i===1)course.push(belt(-1,-1),belt(0,-1),belt(1,-1,1,2),belt(1,0,1,3),belt(1,1,0,3));
    if(i===2)course.push({x:0,y:0,id:'add',dir:0});
    if(i===3){
      assert(!tutorialTargetReady(i,course));
      course=relocateCell(course,{x:-2,y:1},{x:-2,y:0})!;
      assert(!tutorialTargetReady(i,course));
      assert.match(tutorialInstruction(i,course,0,false),/Rotate/);
      course.find(c=>c.id==='src')!.dir=0;
      assert(tutorialTargetReady(i,course));
    }
    const working=train(course);
    for(let t=0;t<80;t++)working.step();
    assert(delivered.length>=mission.count,mission.name+' must actually deliver');
    assert(delivered.every(s=>s===str(mission.target!)));
    assert.deepEqual(tutorialLayout(i),cells,'Practice edits cannot mutate reset templates');
    assert.notEqual(mission,levels[i],'Practice is not a campaign mission');
  }
  console.log('6.4.1: four independent, physically valid training circuits; editable templates and relocation/rotation checked');
}
