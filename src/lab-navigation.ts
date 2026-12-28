import {labSlotIndex,type Cell} from './game';
import {sections,integerSectionCount,routingSection} from './laboratory';

/** Only currently playable orders: historical/retired slots are never resume targets. */
export const labEntries=sections.flatMap((s,section)=>s.ids.map(slot=>({slot,section,index:labSlotIndex(slot)})));
const entryByIndex=new Map(labEntries.map(e=>[e.index,e]));
export const labEntry=(index:unknown)=>typeof index==='number'?entryByIndex.get(index):undefined;
export const labGroupOf=(section:number)=>section<integerSectionCount?0:section<routingSection?1:2;
export const labGroups=[
  {name:'Integer Lab',short:'Integers',sections:Array.from({length:integerSectionCount},(_,i)=>i)},
  {name:'Object Lab',short:'Objects',sections:Array.from({length:routingSection-integerSectionCount},(_,i)=>integerSectionCount+i)},
  {name:'Routing Lab',short:'Routing',sections:Array.from({length:sections.length-routingSection},(_,i)=>routingSection+i)}
];
type Solved=(index:number)=>boolean;
type ResumeSource='current'|'recent'|'existing'|'suggested';
export type LabResume={index:number;section:number;source:ResumeSource};
export const labGroupEntries=(group:number)=>labEntries.filter(e=>labGroupOf(e.section)===group);

/** Legacy evidence includes experiments and moved/rotated fixed terminals.
 * Ignore historical feed resource spelling and cell array order. */
export function labHasWork(saved:{cells?:Cell[];probes?:number[][]}|undefined,initial:readonly Cell[]):boolean{
  if(!saved)return false;
  if(saved.probes?.length)return true;
  if(!saved.cells)return false;
  if(saved.cells.some(c=>c.id!=='hub'&&c.id!=='feed'))return true;
  const signature=(cells:readonly Cell[])=>cells.map(c=>[c.id,c.lane??0,c.x,c.y,c.dir,!!c.flip].join(':')).sort().join('|');
  return signature(saved.cells)!==signature(initial);
}


/** Old profiles have no reliable chronology per order. Prefer an actual
 * unfinished factory, but never claim that it was the last one played. */
export function labResume(current:unknown,recent:unknown,solved:Solved,hasWork:(index:number)=>boolean,preferredSection?:number):LabResume{
  const c=labEntry(current),r=labEntry(recent);
  if(c)return {...c,source:'current'};
  if(r)return {...r,source:'recent'};
  const existing=labEntries.find(e=>!solved(e.index)&&hasWork(e.index));
  if(existing)return {...existing,source:'existing'};
  const suggested=labEntries.find(e=>e.section===preferredSection&&!solved(e.index))??
    labEntries.find(e=>!solved(e.index))??labEntries.find(e=>e.section===preferredSection)??labEntries[0];
  return {...suggested,source:'suggested'};
}

/** Continue in catalogue order, wrapping to skipped incomplete contracts. */
export function nextUnfinishedLab(index:number,solved:Solved):number|undefined{
  const i=labEntries.findIndex(e=>e.index===index);
  if(i<0)return undefined;
  return [...labEntries.slice(i+1),...labEntries.slice(0,i)].find(e=>!solved(e.index))?.index;
}

export function labGroupSection(group:number,resume:LabResume,solved:Solved):number|undefined{
  const g=labGroups[group];if(!g)return;
  if(g.sections.includes(resume.section))return resume.section;
  return g.sections.find(s=>labEntries.some(e=>e.section===s&&!solved(e.index)))??g.sections[0];
}
