import {calibrateIndustry} from './industrial-balance';
import {timedQuota,timingCurrent} from './timing';
import type { Cell, Mission } from './game';
import { reference } from './contracts';
import { eq, str, type V } from './math';
import { commissionVersion, type ProductionRecord } from './production';
import { archiveEngineering, betterIndustrialRate, type EngineeringArchive } from './engineering';
import { cloneCells } from './plans';
import { constructionLimit, extendPlant } from './floor';
import { growthPars } from './growth-pars';

export const growthId=-4, growthSlot='growth';
export const reviewSlot=(stage:number)=>'growth-review-'+stage;
// An expanding plant with stable customer IDs. Recipes deliberately share
// intermediates across phases and mathematical domains.
const A='3 2 mul 1 add 3 mul', B='A 2 2 mul mul';
const C='A 3 2 mul 1 add mul', D='A B mul';
const E='3 2 mul 1 add 3 2 2 mul mul div', F='B inv';
const G='E sq', H='1 F add';
const I='E 2 i mul add', J='I sq';
const K='I conj', L='I 1 i add div';
const M='X E add sq', N='M diff';
const O='M X F sub mul', P='O diff';
const Q='A E row 1 F row mat', R='Q inv';
const S='Q trans Q mul';
// Uppercase aliases are expanded in order; the raw identity uses @I to
// distinguish it from the named complex intermediate I.
const formulas:Record<string,string>={A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T:'Q @I E12 add mul R mul'};
function expand(s:string):string{
  return s.split(' ').map(t=>t==='@I'?'I':formulas[t]?expand(formulas[t]):t).join(' ');
}
type StageDesign={name:string;domain:number;products:[string,string];titles:[string,string];raised:[number,20|40|60][];brief:string;hint:string};
export const growthStages:StageDesign[]=[
  {name:'Foundry startup',domain:0,products:['A','B'],titles:['Forged cores','Rail sections'],raised:[],brief:'Establish the first two production lines.',hint:'One common intermediate supplies both customers.'},
  {name:'Heavy fabrication',domain:0,products:['C','D'],titles:['Reduction gears','Industrial frames'],raised:[[0,40]],brief:'Supply two new customers while doubling the output of the original foundry.',hint:'Reuse the forged cores and rail sections rather than duplicating every operation.'},
  {name:'Hydraulic division',domain:1,products:['E','F'],titles:['Pressure ratios','Calibration fractions'],raised:[],brief:'Rational arithmetic becomes available. The foundry remains under contract.',hint:'The old rail sections can act as a denominator.'},
  {name:'Precision engineering',domain:1,products:['G','H'],titles:['Squared ratios','Calibrated tolerances'],raised:[[1,40]],brief:'Expand the hydraulic division and double heavy fabrication output.',hint:'Use the existing rational values as intermediate products.'},
  {name:'Optical division',domain:2,products:['I','J'],titles:['Optical amplitudes','Signal transforms'],raised:[[2,40]],brief:'Complex arithmetic opens; hydraulic output must double.',hint:'Use the pressure ratio as a real component. Share the complex stream before further processing.'},
  {name:'Signal processing',domain:2,products:['K','L'],titles:['Mirrored amplitudes','Phase compensation'],raised:[[4,40]],brief:'Develop signal processing without interrupting optical exports.',hint:'The existing optical amplitude is a common input.'},
  {name:'Profile division',domain:3,products:['M','N'],titles:['Machined profiles','Profile slopes'],raised:[[3,40]],brief:'Add symbolic polynomial production and increase precision engineering output.',hint:'The pressure ratio shifts the polynomial variable.'},
  {name:'Advanced machining',domain:3,products:['O','P'],titles:['Composite profiles','Composite slopes'],raised:[[6,40]],brief:'Use existing profiles in larger expressions and double profile production.',hint:'Combine a profile and a linear polynomial; derive the result.'},
  {name:'Matrix assembly',domain:4,products:['Q','R'],titles:['Transmission matrices','Inverse transmissions'],raised:[[0,60]],brief:'Open matrix assembly. Original foundry exports must now run at maximum rate.',hint:'Several scalar products from earlier phases can be assembled into rows.'},
  {name:'Industrial metropolis',domain:4,products:['S','T'],titles:['Gram matrices','Conjugated shears'],raised:[[5,40],[8,40]],brief:'Deliver twenty simultaneous mathematical products at sustained rates. Increase signal and matrix output.',hint:'The existing transmission matrix and its inverse are useful for both new contracts.'},
];

export const growthRecipes=growthStages.map(s=>s.products.map(expand));
export const growthOrders:Mission[]=growthStages.map((s,stage)=>{
  const quotas:number[]=[],lanes:Mission[]=[];
  for(let i=0;i<=stage;i++){
    const g=growthStages[i];quotas.push(20,20);
    for(const [pair,n] of g.raised)quotas[pair*2]=quotas[pair*2+1]=n;
    for(let j=0;j<2;j++){
      const recipe=growthRecipes[i][j],target=reference(recipe)[0];
      lanes.push({name:g.titles[j],d:g.domain,recipe,target,goal:str(target),test:(v:V)=>eq(v,target),par:0,count:20,lead:g.hint,hint:g.hint});
    }
  }
  return calibrateIndustry({name:s.name,d:s.domain,goal:lanes.length+' continuous production lines',lanes,count:20,par:growthPars[stage]?.machines??0,
    growthStage:stage,processing:stage<3?1:2,industrial:{index:-1,quotas:quotas.map(timedQuota)},hint:s.hint,test:()=>false},51+stage);
});
export const growthMaxDepots=growthOrders.at(-1)!.lanes!.length;
export type GrowthArchive={production:ProductionRecord;engineering:EngineeringArchive};
export type GrowthProgress={stage:number;records:ProductionRecord[];archives:GrowthArchive[]};
export const validGrowthStage=(stage:unknown):stage is number=>typeof stage==='number'&&Number.isSafeInteger(stage)&&stage>=0&&stage<growthStages.length;
export function growthFloor(stage:number):Cell[]{
  return growthOrders[stage].lanes!.map((_,lane)=>{
    const g=Math.floor(lane/2);
    return {id:'hub',dir:0,lane,x:5+(g%2)*18,y:Math.floor(g/2)*15+(lane%2)*5};
  });
}
export function growSite(cells:Cell[],stage:number):Cell[]|undefined{
  const hubs=cells.filter(c=>c.id==='hub').length,desired=growthFloor(stage);
  if(hubs===desired.length)return cloneCells(cells);
  if(hubs>desired.length||cells.length+desired.length-hubs>constructionLimit)return;
  // New customers prefer the next district but are placed without collision.
  // Existing depot positions, machines, routes and settings are never altered.
  return extendPlant(cells,desired,false);
}
export function recordMilestone(g:GrowthProgress,record:ProductionRecord,production:ProductionRecord,engineering:EngineeringArchive):GrowthProgress{
  const records=[...g.records],archives=[...g.archives],prior=records[g.stage];
  if(!prior||!timingCurrent(prior,growthOrders[g.stage])||record.plan.cost<prior.plan.cost||(record.plan.cost===prior.plan.cost&&record.footprint<prior.footprint)||(record.plan.cost===prior.plan.cost&&record.footprint===prior.footprint&&prior.commissionVersion!==commissionVersion&&record.commissionVersion===commissionVersion))records[g.stage]=record;
  archives[g.stage]={production,engineering};
  return {stage:g.stage,records,archives};
}

// Reviews change only the selected phase's certified evidence. The active
// stage, later checkpoints and current working floor are never restored here.
export function reviewMilestone(g:GrowthProgress,stage:number,record:ProductionRecord):GrowthProgress{
  if(!validGrowthStage(stage)||stage>=g.stage||!g.records[stage])return g;
  const mission=growthOrders[stage],previous=g.archives[stage];
  const current=timingCurrent(previous?.production,mission);
  const production=current&&!betterIndustrialRate(record,previous.production,mission)?previous.production:record;
  const engineering=archiveEngineering(current?previous.engineering:undefined,record);
  const revised=recordMilestone({...g,stage},record,production,engineering);
  return {...revised,stage:g.stage};
}
