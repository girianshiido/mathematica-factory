import type { Cell } from './game';
import { spacing } from './contracts';

export type Point = { x: number; y: number };
export const sameTile = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
const tileKey = (p: Point) => p.x + ',' + p.y;
export const constructionLimit = 7000;

// Relocating is an atomic layout edit. The destination must be free, and
// the complete machine configuration travels with it (including fixed lane IDs).
export function relocateCell(cells: Cell[], from: Point, to: Point): Cell[] | undefined {
  const index = cells.findIndex((c) => sameTile(c, from));
  if (
    index < 0 ||
    !Number.isSafeInteger(to.x) ||
    !Number.isSafeInteger(to.y) ||
    cells.some((c) => sameTile(c, to))
  )
    return;
  return cells.map((c, i) => (i === index ? { ...c, x: to.x, y: to.y } : c));
}
export function depotAt(cells: Cell[], lane = 0): Cell | undefined {
  return cells.find((c) => c.id === 'hub' && (c.lane ?? 0) === lane);
}
export function alignLine(source: Cell[], destination: Point): Cell[] {
  const hub = depotAt(source);
  if (!hub) return [];
  return source
    .filter((c) => c.id !== 'hub' && c.id !== 'feed')
    .map((c) => ({ ...c, x: c.x + destination.x - hub.x, y: c.y + destination.y - hub.y }));
}

// Include the player's original depot locations, even when they have been
// moved away from the default axes. Append new depots close to the latest
// one, looking for a vacant spot without overwriting existing equipment.
export function extendPlant(previous: Cell[], floor: Cell[], automatic = true): Cell[] | undefined {
  const oldHubs = previous.filter((c) => c.id === 'hub').sort((a, b) => (a.lane ?? 0) - (b.lane ?? 0));
  const targets = floor.filter((c) => c.id === 'hub').sort((a, b) => (a.lane ?? 0) - (b.lane ?? 0));
  if (
    !oldHubs.length ||
    oldHubs.length >= targets.length ||
    oldHubs.some((h, i) => h.lane !== targets[i].lane)
  )
    return;
  const cells = [...previous, ...floor.filter((c) => c.id !== 'hub')].map((c) => ({ ...c }));
  const keys = new Set(cells.map(tileKey));
  if (keys.size !== cells.length || cells.length + targets.length - oldHubs.length > constructionLimit)
    return;

  let last: Point = oldHubs[oldHubs.length - 1];
  for (const target of targets.slice(oldHubs.length)) {
    const preferred = automatic ? { x: last.x, y: last.y + spacing } : target;
    let spot: Point | undefined;
    // Keep room for incoming belts. If the preferred position is occupied,
    // find another near it, even on a large or irregular existing plant.
    const clear = (p: Point) => {
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -1; dy <= 1; dy++) if (keys.has(tileKey({ x: p.x + dx, y: p.y + dy }))) return false;
      return true;
    };
    if (clear(preferred)) spot = preferred;
    for (let r = 1; !spot; r++) {
      for (let x = -r; x <= r && !spot; x++)
        for (let y = -r; y <= r && !spot; y++) {
          if (Math.max(Math.abs(x), Math.abs(y)) !== r) continue;
          const p = { x: preferred.x + x, y: preferred.y + y };
          if (clear(p)) spot = p;
        }
    }
    cells.push({ ...target, x: spot.x, y: spot.y });
    keys.add(tileKey(spot));
    last = spot;
  }
  return cells;
}

// Move the complete selected rectangle as one edit. Overlap with the original
// rectangle is allowed; collision with any unselected tile rejects the move.
export function blockCells(cells: Cell[], a: Point, b: Point, includeTerminals: boolean) {
  return cells.filter(c =>
    (includeTerminals || (c.id !== 'hub' && c.id !== 'feed')) &&
    c.x >= Math.min(a.x,b.x) && c.x <= Math.max(a.x,b.x) &&
    c.y >= Math.min(a.y,b.y) && c.y <= Math.max(a.y,b.y));
}
// Deletion shares the inclusive rectangle selection rules with copy/move.
// Terminals are protected even when the rectangle covers the entire floor.
export function deleteBlock(cells: Cell[], a: Point, b: Point) {
  const selected = blockCells(cells,a,b,false);
  const removed = new Set(selected);
  return {cells: selected.length ? cells.filter(c=>!removed.has(c)) : cells, removed: selected};
}
export function translateBlock(cells: Cell[], selection: Cell[], offset: Point): Cell[] | undefined {
  if (!selection.length || !Number.isSafeInteger(offset.x) || !Number.isSafeInteger(offset.y)) return;
  const keys = new Set(selection.map(tileKey));
  const occupied = new Set(cells.map(tileKey));
  if (keys.size !== selection.length || selection.some(c => !occupied.has(tileKey(c)))) return;
  const others = new Set(cells.filter(c => !keys.has(tileKey(c))).map(tileKey));
  if (selection.some(c => {
    const p = {x:c.x+offset.x,y:c.y+offset.y};
    return !Number.isSafeInteger(p.x) || !Number.isSafeInteger(p.y) || others.has(tileKey(p));
  })) return;
  return cells.map(c => keys.has(tileKey(c)) ? {...c,x:c.x+offset.x,y:c.y+offset.y} : c);
}
