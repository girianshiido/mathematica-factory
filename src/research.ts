import type {Mission} from './game';
import {calendarResearch} from './economy';

// Permanent, profile-specific research. Rewards come from distinct completed
// contracts, not repeated wins or time spent running a factory.
export const logisticsLicences = [
  {id:'distribution',title:'Balanced distribution',branch:'Logistics',cost:1,wins:4,requires:[],machines:['distributor'],
    description:'Divide a stream evenly between connected outlets without copying cargo.'},
  {id:'priority',title:'Priority supply',branch:'Logistics',cost:2,wins:4,requires:['distribution'],machines:['priorityMerger'],
    description:'Feed a critical trunk from a preferred input; use other lines only when it is empty.'},
  {id:'overflow',title:'Overflow management',branch:'Logistics',cost:2,wins:4,requires:['priority'],machines:['overflow'],
    description:'Keep a primary customer supplied and send surplus to a secondary line when the primary outlet is full.'},
  {id:'underground',title:'Underground transport',branch:'Infrastructure',cost:3,wins:8,requires:['distribution'],machines:['tunnelIn','tunnelOut'],
    description:'Cross dense factory districts underneath obstacles using paired endpoints up to 12 tiles apart.'},
  {id:'arrays',title:'Modular construction',branch:'Infrastructure',cost:2,wins:8,requires:['distribution'],machines:[],
    description:'Stamp a rectangular array of a saved blueprint in one atomic, undoable construction action.'},
] as const;
export const technologies = [
  {id:'dualProcessing',title:'Dual processing',branch:'Mathematics',cost:4,wins:16,requires:[],machines:['dual'],
    description:'Compute two distinct results from one object or one pair of inputs. Both outlets must be connected. Share an intermediate without rebuilding its supply.'},
  {id:'multiplexing',title:'Conditional multiplexing',branch:'Mathematics',cost:6,wins:28,requires:[],machines:['multiplexer'],
    description:'Select one of two independent input streams with a Boolean command. Consume only the selected object and its command; the other stream retains its place.'},
  {id:'pipelinedMachining',title:'Pipelined machining',branch:'Mathematics',cost:8,wins:40,requires:['dualProcessing'],machines:['pipeline'],
    description:'Two internal machining slots overlap expensive mathematical operations while preserving output order. Same latency per item; higher sustained throughput on timed industrial sites.'},
  {id:'constantProcessing',title:'Constant processing',branch:'Mathematics',cost:16,wins:64,requires:[],machines:['constant'],
    description:'Embed one raw resource in a binary operation. Process a variable input without producing and transporting the constant separately.'},
] as const;
const allTechnologies=[...logisticsLicences,...technologies] as const;
export type TechId=typeof allTechnologies[number]['id'];
export type Research=TechId[];
// Record every historical purchase price, not just Constant. Former paid
// logistics licences are still recorded as owned, but never charged again.
type PaidId=typeof technologies[number]['id'];
type HistoricalPrices=Partial<Record<PaidId,number>>;
export type ResearchWallet={version:3;owned:Research;paid:HistoricalPrices};
type LegacyWallet={version:2;owned:Research;constantPaid?:2|8};
const oldPrice:Record<PaidId,number>={dualProcessing:2,multiplexing:3,pipelinedMachining:4,constantProcessing:8};
const allowedPrices:Record<PaidId,number[]>={dualProcessing:[2,4],multiplexing:[3,6],pipelinedMachining:[4,8],constantProcessing:[2,8,16]};
export type ResearchProgress={campaign:number;lab:number;industrial:number;frontier:number;daily:number};
export const technologyMachines:readonly string[]=allTechnologies.flatMap(t=>[...t.machines]);
export const machineTechnology=(id:string)=>allTechnologies.find(t=>(t.machines as readonly string[]).includes(id));
export function validResearch(value:unknown):value is Research{
  if(!Array.isArray(value)||value.length>allTechnologies.length||new Set(value).size!==value.length)return false;
  return value.every(id=>{const t=allTechnologies.find(t=>t.id===id);return !!t&&t.requires.every(r=>value.includes(r));});
}
export function validResearchSave(value:unknown):value is Research|LegacyWallet|ResearchWallet{
  if(validResearch(value))return true;
  if(!value||typeof value!=='object'||Array.isArray(value))return false;
  const w=value as Partial<ResearchWallet|LegacyWallet>;
  if(!validResearch(w.owned))return false;
  if(w.version===2){
    return Object.keys(w).every(k=>['version','owned','constantPaid'].includes(k))&&
      (w.owned.includes('constantProcessing')?(w.constantPaid===2||w.constantPaid===8):w.constantPaid===undefined);
  }
  if(w.version!==3||Object.keys(w).some(k=>!['version','owned','paid'].includes(k))||!w.paid||typeof w.paid!=='object'||Array.isArray(w.paid))return false;
  const ids=technologies.filter(t=>w.owned!.includes(t.id)).map(t=>t.id);
  return Object.keys(w.paid).length===ids.length&&ids.every(id=>allowedPrices[id].includes(w.paid![id]!));
}
export function researchWallet(value:unknown):ResearchWallet{
  if(!validResearchSave(value))return {version:3,owned:[],paid:{}};
  if(!Array.isArray(value)&&value.version===3)return {version:3,owned:[...value.owned],paid:{...value.paid}};
  const owned=Array.isArray(value)?value:value.owned;
  const paid:HistoricalPrices={};
  for(const t of technologies)if(owned.includes(t.id))paid[t.id]=t.id==='constantProcessing'?(Array.isArray(value)?2:value.constantPaid!):oldPrice[t.id];
  return {version:3,owned:[...owned],paid};
}
export function researchBreakdown(p:ResearchProgress,beforeDaily=0){
  return {campaign:Math.floor(p.campaign/4),lab:Math.floor(p.lab/8),industrial:p.industrial,frontier:p.frontier,daily:calendarResearch(p.daily,beforeDaily)};
}
export function researchEarned(p:ResearchProgress,beforeDaily=0){
  return Object.values(researchBreakdown(p,beforeDaily)).reduce((sum,n)=>sum+n,0);
}
export function researchSpent(w:ResearchWallet){return Object.values(w.paid).reduce((sum,n)=>sum+n,0);}
export function researchRefund(research:Research){return logisticsLicences.filter(t=>research.includes(t.id)).reduce((sum,t)=>sum+t.cost,0);}
export function researchBalance(p:ResearchProgress,w:ResearchWallet,beforeDaily=0){return Math.max(0,researchEarned(p,beforeDaily)-researchSpent(w));}
export function researchProblem(id:string,p:ResearchProgress,w:ResearchWallet,beforeDaily=0):string|undefined{
  const t=technologies.find(t=>t.id===id);
  if(!t)return 'Unknown technology.';
  if(w.owned.includes(t.id))return 'Already researched.';
  if(p.campaign<t.wins)return p.campaign+'/'+t.wins+' campaign wins';
  if(!t.requires.every(r=>w.owned.includes(r)))return 'Research '+t.requires.map(r=>technologies.find(n=>n.id===r)!.title).join(', ')+' first.';
  const balance=researchBalance(p,w,beforeDaily);
  if(balance<t.cost)return 'Need '+(t.cost-balance)+' more RP';
}
export function buyResearch(id:string,p:ResearchProgress,w:ResearchWallet,beforeDaily=0):ResearchWallet|undefined{
  const t=technologies.find(t=>t.id===id);
  if(!t||researchProblem(id,p,w,beforeDaily))return;
  return {version:3,owned:[...w.owned,t.id],paid:{...w.paid,[t.id]:t.cost}};
}
export function researchComplete(research:Research){return technologies.every(t=>research.includes(t.id));}
// Paid engineering research is independent of the free logistics licences.
// Old purchased licences stay valid, but no longer count against the wallet.
export type TechnologyMode='research'|'open'|'standard'|'lab'|'daily-routing';
export function technologyModeFor(index:number,m:Pick<Mission,'logistics'|'task'>):TechnologyMode{
  return m.logistics?.workshop!==undefined?'lab':index===-2?(m.task?.routing?'daily-routing':'standard'):
    index===-1||index===-3||m.logistics?'open':m.task?'lab':'research';
}
export const technologyModeText:Record<TechnologyMode,string>={
  research:'Campaign & industrial sites: purchased processors; automatic logistics licences.',
  open:'All research and logistics machines are available here, subject to the domain and site layout.',
  lab:'Input Lab & Tooling Workshop: logistics licences are free; paid processors require research.',
  standard:'Daily challenge: fixed ordinary machine roster, independent of research.',
  'daily-routing':'Daily routing challenge: fixed roster with Distributor; paid processors are unavailable.',
};
export function licenceAllowed(id:string,research:Research,mode:TechnologyMode,wins=0){
  const t=logisticsLicences.find(t=>t.id===id);
  if(!t||mode==='standard')return false;
  if(mode==='daily-routing')return id==='distribution';
  return mode==='open'||mode==='lab'||wins>=t.wins||research.includes(t.id);
}
export function technologyAllowed(id:string,research:Research,mode:TechnologyMode,wins=0){
  const t=machineTechnology(id);
  if(!t)return true;
  if(mode==='standard')return false;
  if(mode==='daily-routing')return id==='distributor';
  if(logisticsLicences.some(l=>l.id===t.id))return licenceAllowed(t.id,research,mode,wins);
  return mode==='open'||research.includes(t.id);
}
export function arrayAllowed(research:Research,mode:TechnologyMode,wins=0){return licenceAllowed('arrays',research,mode,wins);}
