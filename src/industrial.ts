import {calibrateIndustry} from './industrial-balance';
import {timedQuota} from './timing';
import type { Cell, Mission } from './game';
import { reference } from './contracts';
import { eq, str, type V } from './math';
import { industrialPars } from './industrial-pars';

// Each department has a deliberately reusable intermediate, plus three
// different export products. Recipes are constructive witnesses, not restrictions.
type Department = { name:string; recipes:string[]; rate:20|40|60; domain:number };
type Design = [string,string,string,string,string]; // name, U, V, two other exports (plus U or third)
const designs:Design[][]=[
  [
    ['Power works','3 3 mul 3 mul 3 mul 3 mul 2 2 mul 2 mul 2 mul 2 mul add','3 2 mul 1 add','U V mul','U V sub'],
    ['Precision gears','3 3 mul 3 mul 3 mul 2 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul add','3 3 mul 2 add','U V quo','U V mod'],
    ['Rail steel','3 3 mul 3 mul 3 mul 3 mul 3 mul 2 2 mul 2 mul add','3 2 add 3 2 add mul','U V mul','U V add'],
    ['Twin furnaces','2 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul 1 sub','3 3 mul 3 mul','U V sub','U U mul'],
    ['Gear reduction','3 3 mul 3 mul 3 mul 3 mul 3 mul 3 mul 2 add','2 2 mul 3 mul','U V quo','U V mod'],
    ['Heavy forging','3 3 mul 3 mul 3 mul 3 mul 3 mul 3 mul 3 mul 1 add','2 2 mul 2 mul 2 mul 1 add','U V mul','U V sub'],
  ],[
    ['Ratio works','3 2 add 3 sq 2 add div sq','2 3 add inv','U V add','U inv'],
    ['Hydraulic plant','3 sq 1 add 3 cube 2 add div','3 2 div','U V mul','U V sub'],
    ['Pressure vessel','3 cube 1 sub 3 cube 1 add div cube','2 3 div','U V add','U inv'],
    ['Calibration hall','2 3 add 3 sq 2 add div cube','1 2 div','U V div','U V sub'],
    ['Fraction bank','3 2 add 2 cube 3 add div sq cube','3 2 div','U V add','U V mul'],
    ['Compound exchange','3 2 div 2 3 div add cube sq','3 2 add inv','U V sub','U inv'],
  ],[
    ['Rotor works','3 2 i mul add cube','i','U conj','U V mul'],
    ['Phase plant','2 3 i mul add sq sq','1 i add','U V div','U conj'],
    ['Signal forge','3 i add 2 i mul 1 sub mul cube','i','U V mul','U abs sq'],
    ['Wave foundry','1 2 i mul add sq cube','2 3 i mul add','U V mul','U V div'],
    ['Mirror works','3 2 i mul sub 2 i add mul cube','1 i sub','U conj','U V add'],
    ['Vector exchange','2 i add 3 i sub div cube sq','2 i mul 1 add','U V div','U abs sq'],
  ],[
    ['Profile works','X 2 add cube X 1 sub sq mul','X 1 add','U diff','U V comp'],
    ['Camshaft plant','X sq 2 X mul add 3 add cube','X 2 sub','U diff','U V mul'],
    ['Curvature mill','X 2 sub sq X 3 add cube mul','X 1 add','U diff diff','U V comp'],
    ['Symmetry forge','X sq 3 sub cube X mul','X 1 sub','U diff','U V comp'],
    ['Gear profiles','X 3 add sq sq X 2 sub sq mul','X 2 mul','U diff','U V comp'],
    ['Contact works','X 1 sub cube X 2 add cube mul','X sq 1 add','U diff','U V comp'],
  ],[
    ['Transmission','I 3 E12 mul add I 2 E21 mul add mul cube','I E12 add','U inv','U V mul'],
    ['Bearing hall','2 3 row 1 2 row mat sq','I E21 add','U trans','U V mul'],
    ['Frame assembly','I 2 E12 mul add I 3 E21 mul add mul sq cube','I 2 E21 mul add','U inv','U V mul'],
    ['Differential works','2 1 row 3 2 row mat cube sq','I E12 add','U trans','U V mul V U mul sub'],
    ['Precision tooling','3 2 row 2 3 row mat cube','I E21 add','U inv','U trans U mul'],
    ['Coordinate exchange','I 3 E21 mul add I 2 E12 mul add mul cube sq','2 1 row 1 1 row mat','U V mul U inv mul','U inv'],
  ],
];
function department(d:number,j:number,rate:Department['rate']):Department{
  const [name,u,v,p,q]=designs[d][j];
  const expand=(s:string)=>s.split(' ').map(t=>t==='U'?u:t==='V'?v:t).join(' ');
  return {name,domain:d,rate,recipes:[u,expand(p),expand(q)]};
}
export const industrialProjects = [
  ...designs.flatMap((_,d)=>[
    {name:['Ironworks','Hydraulic complex','Signal complex','Profile factory','Machine works'][d],d,stage:0,departments:[department(d,0,20),department(d,1,40)]},
    {name:['Steel megafactory','High-pressure refinery','Optical megafactory','Precision mill','Heavy engineering'][d],d,stage:1,departments:[department(d,2,20),department(d,3,40),department(d,4,60),department(d,5,60)]},
  ]),
  {name:'Grand Industrial Exchange',d:4,stage:2,departments:designs.map((_,d)=>department(d,d===0?5:3,d===0?60:d===1?40:d===2?60:d===3?40:60))},
];
export const industrialOrders:Mission[]=industrialProjects.map((p,i)=>{
  const quotas=p.departments.flatMap(g=>g.recipes.map(()=>timedQuota(g.rate)));
  const lanes=p.departments.flatMap(g=>g.recipes.map((recipe,j)=>{
    const target=reference(recipe)[0];
    const hint='Look for a shared intermediate in '+g.name+'. Feed its downstream operations from a common stream.';
    return {name:g.name+' · '+String.fromCharCode(65+j),d:g.domain,recipe,lead:hint,hint,target,goal:str(target),test:(v:V)=>eq(v,target),par:0,count:timedQuota(g.rate)};
  }));
  return calibrateIndustry({name:p.name,d:p.d,goal:lanes.length+' continuous production lines',lanes,processing:p.stage===0?1:2,industrial:{index:i,quotas},count:20,
    par:industrialPars[i]??200,hint:'All depots must meet their rate quotas in the same three consecutive measurement windows.',test:()=>false},40+i);
});
export function industrialFloor(m:Mission):Cell[]{
  // Compact depot clusters, separated by open construction space.
  return m.lanes!.map((_,lane)=>{
    const g=Math.floor(lane/3);
    return {id:'hub',dir:0,lane,x:5+(g%2)*18,y:Math.floor(g/2)*20+(lane%3)*6};
  });
}
export function industrialUnlocked(index:number,foundations:number[],won:(i:number)=>boolean){
  if(won(index))return true;
  const p=industrialProjects[index];
  if(!p)return false;
  return p.stage===2?Array.from({length:5},(_,d)=>won(d*2)).every(Boolean):
    foundations[p.d]===8&&(p.stage===0||won(index-1));
}
