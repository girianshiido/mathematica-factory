import type { Cell } from './game';

// Compact, version-stable tuple encoding; optional data is present only when
// needed. Never alias the work-in-progress layout or a mutable Program array.
type Tile = [number, number, string, number, (string | null)?, (number | null)?, (boolean | null)?, (number | null)?, string[]?];
export type SavedPlan = { cost: number; tiles?: Tile[]; certified?: boolean; validationVersion?: number };
type Workshop = { cells: Cell[]; plan?: SavedPlan; best?: number };
export const cloneCells = (cells: Cell[]) => cells.map(c => ({...c, ...(c.program ? {program:[...c.program]} : {})}));
export const legacyCostOf = (cells: Cell[]) => cells.filter(c => !['belt','cross','hub','feed'].includes(c.id)).length;
export const costOf = (cells: Cell[]) => cells.filter(c => !['belt','cross','hub','feed','tunnelIn','tunnelOut'].includes(c.id)).length;
// Accept legacy prices only when the archived tiles actually explain the
// difference. Unverified historical scores are never guessed from a work-in-progress floor.
export function repriceWorkshop<T>(value:T):T{
  if(!value||typeof value!=='object'||!Array.isArray((value as any).cells))return value;
  const s=value as any;
  const reprice=(plan:any,cells?:Cell[])=>{
    if(!plan||typeof plan.cost!=='number')return;
    try{
      const floor=Array.isArray(plan.tiles)?unpack(plan.tiles):cells;
      if(floor&&plan.cost===legacyCostOf(floor))plan.cost=costOf(floor);
    }catch{}
  };
  if(s.plan){
    const old=s.plan.cost;reprice(s.plan,s.cells);
    if(s.plan.cost<old){
      if(typeof s.best==='number')s.best=Math.min(s.best,s.plan.cost);
      else s.best=s.plan.cost;
      if(s.finishedCost===old&&s.done)s.finishedCost=s.plan.cost;
    }
  }
  const record=(r:any)=>reprice(r?.plan);
  const archives=(a:any)=>{record(a?.compact);record(a?.supply);};
  record(s.production);archives(s.engineering);
  if(Array.isArray(s.growth?.records))s.growth.records.forEach(record);
  if(Array.isArray(s.growth?.archives))for(const a of s.growth.archives){record(a?.production);archives(a?.engineering);}
  return value;
}
export function pack(cells: Cell[]): Tile[] {
  return cells.map(c => {
    const tile: Tile = [c.x,c.y,c.id,c.dir];
    if (c.res !== undefined) tile[4] = c.res;
    if (c.lane !== undefined) tile[5] = c.lane;
    if (c.flip !== undefined) tile[6] = c.flip;
    if (c.mode !== undefined) tile[7] = c.mode;
    if (c.program) tile[8] = [...c.program];
    return tile;
  });
}
export function unpack(tiles: Tile[]): Cell[] {
  return tiles.map(([x,y,id,dir,res,lane,flip,mode,program]) => ({
    x,y,id,dir,
    ...(res != null ? {res} : {}),
    ...(lane != null ? {lane} : {}),
    ...(flip != null ? {flip} : {}),
    ...(mode != null ? {mode} : {}),
    ...(program ? {program:[...program]} : {}),
  }));
}
export function savedLayout(s?: Workshop): Cell[] | undefined {
  return s?.plan ? (s.plan.tiles ? unpack(s.plan.tiles) : cloneCells(s.cells)) : undefined;
}
export function materialize<T extends Workshop>(s: T): T {
  if (s.plan && !s.plan.tiles) s.plan = {...s.plan,tiles:pack(s.cells)};
  return s;
}
export function archivePlan(s: Workshop, certified = false): boolean {
  const cost = costOf(s.cells), prior = s.plan;
  const length = prior?.tiles?.length ?? s.cells.length;
  if (prior && (prior.cost < cost || (prior.cost === cost && length < s.cells.length))) return false;
  s.plan = {cost,tiles:pack(s.cells),...(certified ? {certified:true} : {})};
  return true;
}
export function compactSave<T extends Workshop>(s: T): T {
  if (!s.plan?.tiles || JSON.stringify(s.plan.tiles) !== JSON.stringify(pack(s.cells))) return s;
  return {...s,plan:{...s.plan,tiles:undefined}};
}
