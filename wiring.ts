// Offline only. Materialize a DAG as ordinary game tiles, with no free fan-out.
// A fixed station is either X/Y (Input Lab) or one of the supplied depots.
import assert from 'node:assert/strict';
import { type Cell, catalog } from './src/game';
import {pipelineArity} from './src/processors';
export type Wire = { id: string; args: Wire[]; res?: string; program?: string[]; mode?: number; flip?:boolean };
export const node = (id: string, ...args: Wire[]): Wire => ({ id, args });
export const raw = (res: string): Wire => ({ id: 'src', res, args: [] });
export function usage(outputs: Wire[]) {
  const uses = new Map<Wire, number>();
  function visit(w: Wire) {
    const count = uses.get(w) ?? 0;
    uses.set(w, count + 1);
    if (!count) w.args.forEach(visit);
  }
  outputs.forEach(visit);
  return uses;
}
export function cost(outputs: Wire[]) {
  let total = 0;
  for (const [w, n] of usage(outputs)) total += Number(w.id !== 'X' && w.id !== 'Y') + Math.floor(n / 2);
  return total;
}
// Share complete subexpressions, not just leaves. Group operations only when
// the machine library offers them together at this stage.
export function merge(outputs: Wire[], leaves = true) {
  const ids = new Map<Wire, number>(),
    cache = new Map<string, Wire>(),
    done = new Map<Wire, Wire>();
  function visit(w: Wire): Wire {
    if (done.has(w)) return done.get(w)!;
    const args = w.args.map(visit);
    const key = [w.id, w.res, w.program, w.mode, w.flip, ...args.map((a) => ids.get(a))].join('/');
    let out = cache.get(key);
    if (!out) {
      out = { ...w, args };
      ids.set(out, ids.size);
      if (w.id !== 'src' || leaves) cache.set(key, out);
    }
    done.set(w, out);
    return out;
  }
  return outputs.map(visit);
}
export type Link = { source: Cell; dest: Cell; top: boolean; side: number; inlet?:number };
export function wire(outputs: Wire[], terminals: Cell[], three = true, compact = false, links?: Link[]) {
  const cells = terminals.slice(),
    hubs = cells.filter((c) => c.id === 'hub');
  const paired = hubs.length === 1 && outputs.length === 2;
  const sites = new Map<Wire, Cell>(),
    tracks: number[][] = [],
    tiles = new Map<string, Cell>();
  function belt(x: number, y: number, d: number) {
    const k = x + ',' + y,
      old = tiles.get(k);
    if (old) {
      assert(old.id === 'belt' && old.dir % 2 !== d % 2, 'Invalid crossing ' + k);
      old.id = 'cross';
      if ((old.dir + 1) % 4 !== d) old.dir = d;
    } else {
      const t = { x, y, dir: d, id: 'belt' };
      tiles.set(k, t);
      cells.push(t);
    }
  }
  function route(source: Cell, dest: Cell, top: boolean, side: number, lane = 0, inlet?:number) {
    if (links) {
      links.push({ source, dest, top, side, inlet });
      return;
    }
    const start = source.x + (side === 1 ? 0 : side === 2 ? 2 : source.id === 'feed' ? 1 + source.lane! : 1);
    const end = dest.x - (top ? 0 : dest.id === 'hub' ? 1 + lane : 1);
    if (compact && !top && source.y === dest.y && !side && dest.x - source.x === 3) {
      belt(source.x + 1, source.y, 0);
      belt(source.x + 2, source.y, 0);
      return;
    }
    if (compact && dest.id === 'hub' && source.id !== 'split') {
      for (let b = source.y; b < dest.y; b++) belt(start, b, 1);
      for (let x = start; x > dest.x; x--) belt(x, dest.y, 2);
      return;
    }
    const left = Math.min(start, end),
      right = Math.max(start, end);
    let i = 0;
    while (tracks[i]?.some((p, j, t) => !(j % 2) && p <= right && t[j + 1] >= left)) i++;
    (tracks[i] ??= []).push(left, right);
    const level = -3 - i;
    if (side === 2) {
      belt(source.x, source.y + 1, 0);
      belt(source.x + 1, source.y + 1, 0);
      belt(start, source.y + 1, 3);
    } else for (let a = source.x + 1; a < start; a++) belt(a, source.y, 0);
    for (let b = source.y - Number(side === 1); b > level; b--) belt(start, b, 3);
    const step = Math.sign(end - start);
    assert(step);
    for (let a = start; a !== end; a += step) belt(a, level, step > 0 ? 0 : 2);
    for (let b = level; b < dest.y; b++) belt(end, b, 1);
    for (let a = end; a < dest.x; a++) belt(a, dest.y, 0);
  }
  let pos = 7;
  const remaining = usage(outputs),
    second = new Set<Wire>();
  function machine(id: string, res?: string, program?: string[], mode?: number,flip?:boolean) {
    const cell: Cell = {
      id: id === 'prod' ? 'sum' : id,
      x: pos,
      y: -2,
      dir: 0,
      res,
      program,
      mode: id === 'prod' ? 1 : mode??0,
      ...(flip===undefined?{}:{flip}),
    };
    pos += 3;
    cells.push(cell);
    return cell;
  }
  function fetch(w: Wire): [Cell, number] {
    if (!sites.has(w)) {
      if (w.id === 'X' || w.id === 'Y') sites.set(w, cells.find((c) => c.id === 'feed' && c.res === w.id)!);
      else {
        const args = w.args.map(fetch);
        if(w.id==='merger'){assert(links&&args.length>=2&&args.length<=3);}
        else assert.equal(args.length,w.id==='pipeline'?pipelineArity(w):catalog[w.id === 'prod' ? 'sum' : w.id][2]);
        const cell = machine(w.id, w.res, w.program, w.mode,w.flip);
        sites.set(w, cell);
        args.forEach(([a, side], j) => route(a, cell, args.length === 2 && j === (w.flip?1:0), side, 0, ['merger','selector','multiplexer'].includes(w.id)?[3,2,1][j]:undefined));
      }
    }
    const left = remaining.get(w)!;
    remaining.set(w, left - 1);
    const prev = sites.get(w)!;
    if (second.delete(w)) return [prev, 1];
    if (left > 1) {
      const fork = machine('split');
      route(prev, fork, false, 0);
      sites.set(w, fork);
      if (three && left >= 3) {
        second.add(w);
        pos++;
        return [fork, 2];
      }
      return [fork, 1];
    }
    return [prev, 0];
  }
  outputs.forEach((w, i) => {
    const [a, side] = fetch(w);
    route(a, paired ? hubs[0] : hubs[i], paired && i === 0, side, paired ? 0 : i);
  });
  assert.equal(cells.length, new Set(cells.map((c) => c.x + ',' + c.y)).size);
  return cells;
}
export const machineCount = (cells: Cell[]) =>
  cells.filter((c) => !['hub', 'feed', 'belt', 'cross'].includes(c.id)).length;
