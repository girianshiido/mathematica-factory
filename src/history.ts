import type {Cell} from './game';
import {cloneCells} from './plans';

/** Layout equality includes order (the simulation traverses that order) and
 * the complete machine configuration, including a Program's operation list. */
export function sameCell(a:Cell,b:Cell):boolean {
  return a===b || (a.x===b.x && a.y===b.y && a.id===b.id && a.dir===b.dir &&
    a.res===b.res && a.lane===b.lane && a.flip===b.flip && a.mode===b.mode &&
    (a.program===b.program || (!!a.program && !!b.program &&
      a.program.length===b.program.length && a.program.every((op,i)=>op===b.program![i]))));
}
export type LayoutDelta={start:number;remove:number;insert:Cell[]};
/** Preserve unchanged prefix/suffix rather than storing two whole floors.
 * A contiguous splice also preserves the exact ordering of the machines. */
export function layoutDelta(before:Cell[],after:Cell[]):LayoutDelta|undefined{
  let start=0,endBefore=before.length,endAfter=after.length;
  while(start<endBefore&&start<endAfter&&sameCell(before[start],after[start]))start++;
  if(start===endBefore&&start===endAfter)return undefined;
  while(endBefore>start&&endAfter>start&&sameCell(before[endBefore-1],after[endAfter-1])){
    endBefore--;endAfter--;
  }
  return {start,remove:endAfter-start,insert:cloneCells(before.slice(start,endBefore))};
}
export function replayLayout(cells:Cell[],delta:LayoutDelta):{cells:Cell[];inverse:LayoutDelta}{
  const {start,remove,insert}=delta;
  // Only store the reverse splice when replaying. Even a total replacement
  // costs no more history cells than the old whole-floor snapshot approach.
  const inverse={start,remove:insert.length,insert:cloneCells(cells.slice(start,start+remove))};
  return {cells:[...cells.slice(0,start),...cloneCells(insert),...cells.slice(start+remove)],inverse};
}
