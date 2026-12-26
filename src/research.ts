// Permanent, profile-specific research. Rewards come from distinct completed
// contracts, not repeated wins or time spent running a factory.
export const technologies = [
  {id:'distribution',title:'Balanced distribution',branch:'Logistics',cost:1,wins:4,requires:[],machines:['distributor'],
    description:'Divide a stream evenly between connected outlets without copying cargo.'},
  {id:'priority',title:'Priority supply',branch:'Logistics',cost:2,wins:8,requires:['distribution'],machines:['priorityMerger'],
    description:'Feed a critical trunk from a preferred input; use other lines only when it is empty.'},
  {id:'overflow',title:'Overflow management',branch:'Logistics',cost:2,wins:12,requires:['priority'],machines:['overflow'],
    description:'Keep a primary customer supplied and send surplus to a secondary line when the primary outlet is full.'},
  {id:'underground',title:'Underground transport',branch:'Infrastructure',cost:3,wins:16,requires:['distribution'],machines:['tunnelIn','tunnelOut'],
    description:'Cross dense factory districts underneath obstacles using paired endpoints up to 12 tiles apart.'},
  {id:'arrays',title:'Modular construction',branch:'Infrastructure',cost:2,wins:8,requires:['distribution'],machines:[],
    description:'Stamp a rectangular array of a saved blueprint in one atomic, undoable construction action.'},
  {id:'constantProcessing',title:'Constant processing',branch:'Mathematics',cost:2,wins:8,requires:[],machines:['constant'],
    description:'Embed one raw resource in a binary operation. Process a variable input without producing and transporting the constant separately.'},
  {id:'dualProcessing',title:'Dual processing',branch:'Mathematics',cost:2,wins:12,requires:[],machines:['dual'],
    description:'Compute two different results from a single pair of inputs. Both physical outputs must be connected; a blocked branch eventually stalls the machine.'},
] as const;
export type TechId=typeof technologies[number]['id'];
export type Research=TechId[];
export type ResearchProgress={campaign:number;lab:number;industrial:number;frontier:number;daily:number};
export const technologyMachines:readonly string[]=technologies.flatMap(t=>[...t.machines]);
export const machineTechnology=(id:string)=>technologies.find(t=>(t.machines as readonly string[]).includes(id));
export function validResearch(value:unknown):value is Research{
  if(!Array.isArray(value)||value.length>technologies.length||new Set(value).size!==value.length)return false;
  return value.every(id=>{const t=technologies.find(t=>t.id===id);return !!t&&t.requires.every(r=>value.includes(r));});
}
export function researchEarned(p:ResearchProgress){
  return Math.floor(p.campaign/4)+Math.floor(p.lab/8)+p.industrial+p.frontier+Math.floor(p.daily/5);
}
export function researchSpent(research:Research){return technologies.filter(t=>research.includes(t.id)).reduce((sum,t)=>sum+t.cost,0);}
export function researchBalance(p:ResearchProgress,research:Research){return Math.max(0,researchEarned(p)-researchSpent(research));}
export function researchProblem(id:string,p:ResearchProgress,research:Research):string|undefined{
  const t=technologies.find(t=>t.id===id);
  if(!t)return 'Unknown technology.';
  if(research.includes(t.id))return 'Already researched.';
  if(p.campaign<t.wins)return 'Complete '+t.wins+' campaign orders.';
  if(!t.requires.every(r=>research.includes(r)))return 'Research '+t.requires.map(r=>technologies.find(n=>n.id===r)!.title).join(', ')+' first.';
  if(researchBalance(p,research)<t.cost)return 'Need '+t.cost+' research points.';
}
export function unlockResearch(id:string,p:ResearchProgress,research:Research):Research|undefined{
  if(researchProblem(id,p,research))return;
  return [...research,id as TechId];
}
// Daily challenges keep their original roster; Lab grants Distributor without research
// and otherwise shares the saved game’s engineering research.
// Sandbox and custom orders let players experiment regardless of research.
export type TechnologyMode='research'|'open'|'standard'|'lab';
export function technologyAllowed(id:string,research:Research,mode:TechnologyMode){
  const t=machineTechnology(id);
  return !t||mode==='open'||(mode==='lab'&&id==='distributor')||((mode==='research'||mode==='lab')&&research.includes(t.id));
}
export function arrayAllowed(research:Research,mode:TechnologyMode){return mode==='open'||((mode==='research'||mode==='lab')&&research.includes('arrays'));}
