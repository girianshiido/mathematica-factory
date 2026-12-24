import type { Cell } from './game';

// Compact, version-stable tuple encoding; optional data is present only when
// needed. Never alias the work-in-progress layout or a mutable Program array.
type Tile = [number, number, string, number, (string | null)?, (number | null)?, (boolean | null)?, (number | null)?, string[]?];
export type SavedPlan = { cost: number; tiles?: Tile[]; certified?: boolean };
type Workshop = { cells: Cell[]; plan?: SavedPlan; best?: number };
export const cloneCells = (cells: Cell[]) => cells.map(c => ({...c, ...(c.program ? {program:[...c.program]} : {})}));
export const costOf = (cells: Cell[]) => cells.filter(c => !['belt','cross','hub','feed'].includes(c.id)).length;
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
