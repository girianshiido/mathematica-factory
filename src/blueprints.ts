import {foundationToolAllowed} from './onboarding';
import {processorProblem} from './processors';
import { technologyAllowed, machineTechnology, type Research, type TechnologyMode } from './research';
import { catalog, resources, filters, type Cell } from './game';
import { constructionLimit, type Point } from './floor';
import { controlIds, controlUnlocked, modeCount, isComparison, comparisonMode, comparisonUnlocked } from './control';
import { cloneCells, pack, unpack, type SavedPlan } from './plans';

export const blueprintLimit=100;
export type Blueprint={id:string;name:string;tiles:NonNullable<SavedPlan['tiles']>};
export type BuildPermissions={domain:number;wins:number;allControl:boolean;history:boolean;guidedTools?:boolean;foundationWins?:number;research?:Research;technologyMode?:TechnologyMode};
const fixed=(c:Cell)=>c.id==='hub'||c.id==='feed';
export const blueprintCells=(b:Blueprint)=>unpack(b.tiles);
export function dimensions(cells:Cell[]){
  return {width:Math.max(...cells.map(c=>c.x))+1,height:Math.max(...cells.map(c=>c.y))+1};
}
// Normalize occupied cells only, not the selection rectangle. Rotation always
// keeps the upper-left occupied bounds stable, preserving all configurations.
export function normalizeBlock(cells:Cell[]){
  const keep=cloneCells(cells.filter(c=>!fixed(c)));
  if(!keep.length)return [];
  const x=Math.min(...keep.map(c=>c.x)),y=Math.min(...keep.map(c=>c.y));
  return keep.map(c=>({...c,x:c.x-x,y:c.y-y}));
}
export function rotateBlock(cells:Cell[]){
  if(!cells.length)return [];
  const {height}=dimensions(cells);
  return normalizeBlock(cells.map(c=>({...c,x:height-1-c.y,y:c.x,dir:(c.dir+1)%4})));
}
export function createBlueprint(id:string,name:string,cells:Cell[]):Blueprint{
  const result={id,name:name.trim(),tiles:pack(normalizeBlock(cells))};
  if(!validBlueprint(result))throw Error('Choose a name and a valid block of equipment.');
  return result;
}
const integer=(n:unknown,min:number,max:number)=>Number.isSafeInteger(n)&&Number(n)>=min&&Number(n)<=max;
const unaryProgram=(id:string)=>Object.hasOwn(catalog,id)&&catalog[id][2]===1&&!['program','belt','split','lag','sum','filter','register','delta','hub',...controlIds].includes(id);
export function validBlueprint(b:unknown):b is Blueprint{
  if(!b||typeof b!=='object')return false;
  const {id,name,tiles}=b as Blueprint;
  if(typeof id!=='string'||!/^[a-z0-9-]{1,60}$/.test(id)||typeof name!=='string'||!name.trim()||name.length>60||
    !Array.isArray(tiles)||!tiles.length||tiles.length>constructionLimit)return false;
  if(tiles.some(t=>!Array.isArray(t)||t.length<4||t.length>9||(t[8]!==undefined&&t[8]!==null&&!Array.isArray(t[8]))))return false;
  let cells:Cell[];
  try{cells=unpack(tiles);}catch{return false;}
  const keys=new Set<string>();
  for(const c of cells){
    if(!integer(c.x,0,1e9)||!integer(c.y,0,1e9)||typeof c.id!=='string'||!Object.hasOwn(catalog,c.id)||fixed(c)||
      !integer(c.dir,0,3)||c.lane!==undefined||
      (c.mode!==undefined&&!integer(c.mode,0,(modeCount(c.id)??(c.id==='sum'?2:filters.length))-1))||
      (c.flip!==undefined&&typeof c.flip!=='boolean')||
      (c.res!==undefined&&typeof c.res!=='string')||
      (c.id==='src'&&!c.res)||
      ((c.id==='src'||c.id==='register')&&c.res!==undefined&&!resources(6).includes(c.res)&&!/^[-+]?\d{1,9}$/.test(c.res))||
      (c.program!==undefined&&(!Array.isArray(c.program)||c.program.length>4||c.program.some(k=>typeof k!=='string'||!unaryProgram(k)))))return false;
    if(processorProblem(c,6))return false;
    const k=c.x+','+c.y;if(keys.has(k))return false;keys.add(k);
  }
  return Math.min(...cells.map(c=>c.x))===0&&Math.min(...cells.map(c=>c.y))===0;
}
export function validBlueprints(v:unknown):v is Blueprint[]{
  return Array.isArray(v)&&v.length<=blueprintLimit&&v.every(validBlueprint)&&new Set(v.map(b=>b.id)).size===v.length;
}
// Blueprints must not bypass domain, source, program or licence unlocks.
export function blueprintRestriction(cells:Cell[],p:BuildPermissions):string|undefined{
  for(const c of cells){
    if(!Object.hasOwn(catalog,c.id)||fixed(c))return 'Fixed stations cannot be copied.';
    if(!foundationToolAllowed(c.id,!!p.guidedTools,p.foundationWins??0))return catalog[c.id][0]+' is not unlocked yet.';
    if(catalog[c.id][3]>p.domain)return catalog[c.id][0]+' is locked in this domain.';
    if(machineTechnology(c.id)){
      if(!technologyAllowed(c.id,p.research??[],p.technologyMode??'research',p.wins))return catalog[c.id][0]+' needs '+machineTechnology(c.id)!.title+' licence or research (or is unavailable in this challenge).';
    }else if(isComparison(c.id)){
      if(!comparisonUnlocked(comparisonMode(c),p.wins,p.allControl))return 'This Comparator mode needs an engineering licence.';
    }else if(!controlUnlocked(c.id,p.wins,p.allControl))return catalog[c.id][0]+' needs an engineering licence.';
    const config=processorProblem(c,p.domain);if(config)return config;
    if(c.id==='lag'&&!p.history)return 'Lag is unavailable for this order.';
    if((c.id==='src'||c.id==='register')&&c.res!==undefined&&!resources(p.domain).includes(c.res))return 'Source '+c.res+' is unavailable in this domain.';
    if(c.id==='buffer'&&!p.allControl&&(c.mode??0)>(p.wins>=32?3:p.wins>=24?2:1))return 'This Buffer capacity is not unlocked yet.';
    if(c.id==='program'&&(c.program??['sq']).some(k=>!unaryProgram(k)||catalog[k][3]>p.domain))return 'A Program operation is locked in this domain.';
  }
}
export function pasteBlock(floor:Cell[],cells:Cell[],at:Point):Cell[]|undefined{
  if(!cells.length||floor.length+cells.length>constructionLimit||!Number.isSafeInteger(at.x)||!Number.isSafeInteger(at.y))return;
  const keys=new Set(floor.map(c=>c.x+','+c.y));
  const result=cloneCells(cells).map(c=>({...c,x:c.x+at.x,y:c.y+at.y}));
  for(const c of result){
    const k=c.x+','+c.y;
    if(fixed(c)||keys.has(k)||!integer(c.x,-1e9,1e9)||!integer(c.y,-1e9,1e9))return;
    keys.add(k);
  }
  return [...floor,...result];
}

// An array is a normal clipboard so placement, rotation, collision checks and
// Undo use exactly the same atomic path as a single blueprint.
export function blueprintArray(cells:Cell[],columns:number,rows:number,gap:number):Cell[]|undefined{
  if(!cells.length||cells.some(fixed)||!integer(columns,1,8)||!integer(rows,1,8)||!integer(gap,0,12)||cells.length*columns*rows>constructionLimit)return;
  const module=normalizeBlock(cells),{width,height}=dimensions(module),result:Cell[]=[];
  for(let y=0;y<rows;y++)for(let x=0;x<columns;x++)for(const c of cloneCells(module))
    result.push({...c,x:c.x+x*(width+gap),y:c.y+y*(height+gap)});
  return result;
}
