// Alternate floor planner for large shared plants. Keep the same graph and ports.
// Place nearby processors together, then find short conveyor paths allowing only
// perpendicular straight crossings. The simulator is the final acceptance test.
import type { Cell } from './src/game';
import { wire, type Wire, type Link } from './wiring';
const stride = 128,
  step = [1, stride, -1, -stride];
const key = (c: Cell) => c.x + 64 + (c.y + 128) * stride;
const point = (k: number) => ({ x: (k % stride) - 64, y: Math.floor(k / stride) - 128 });
const exit = (e: Link) => (e.side === 1 ? 3 : e.side === 2 ? 1 : 0);
const inlet = (e: Link) => e.inlet??(e.dest.id === 'hub' ? 2 : e.top ? 3 : 2);
function place(cells: Cell[], links: Link[], seed: number) {
  const units = cells.filter((c) => c.id !== 'hub');
  const slots: Cell[] = [];
  const adj = new Map<Cell, Cell[]>();
  for (const c of cells) adj.set(c, []);
  for (const { source: a, dest: b } of links) {
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  }
  const spacing = 5 + (seed % 3);
  const columns = 3 + (Math.floor(seed / 3) % 4);
  const h = Math.ceil(units.length / columns);
  const hubs = cells.filter((c) => c.id === 'hub');
  const center = hubs[Math.floor(hubs.length / 2)].y;
  for (let i = 0; i < units.length; i++) {
    const c = units[i];
    c.x = 5 - (1 + (i % columns)) * spacing;
    c.y = center + (Math.floor(i / columns) - Math.floor(h / 2)) * spacing;
    slots.push(c);
  }
  const score = (c: Cell) => {
    let d = 0;
    for (const n of adj.get(c)!) d += Math.abs(n.x - c.x) + Math.abs(n.y - c.y);
    return d;
  };
  function swap(a: Cell, b: Cell) {
    [a.x, b.x] = [b.x, a.x];
    [a.y, b.y] = [b.y, a.y];
  }
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 9000; i++) {
    const a = slots[Math.floor(rand() * slots.length)],
      b = slots[Math.floor(rand() * slots.length)];
    const before = score(a) + score(b);
    swap(a, b);
    if (score(a) + score(b) > before + (1 - i / 9000) * rand() * 15) swap(a, b);
  }
}
export function compact(outputs: Wire[], hubs: Cell[]) {
  return compactGraph(()=>{const edges:Link[]=[];const cells=wire(outputs,hubs,true,false,edges);return {cells,edges};});
}
// Explicit multi-output physical graphs (not expression fan-out).
export function compactGraph(make:()=>{cells:Cell[];edges:Link[]}) {
  for (let seed = 1; seed <= 12; seed++) {
    const {cells,edges}=make();
    place(cells, edges, seed);
    const W = stride * 800,
      blocked = new Uint8Array(W),
      tiles = new Map<number, Cell>();
    // Edge endpoints reserve their own square. Belt crossings need free
    // neighbours on both sides, so bends are never converted to crossings.
    for (const c of cells) {
      const k = key(c);
      blocked[k] = 1;
      if (c.id === 'split'||c.id==='distributor') for (const s of step) blocked[k + s] = 1;
    }
    for (const e of edges) {
      blocked[key(e.source) + step[exit(e)]] = 1;
      blocked[key(e.dest) + step[inlet(e)]] = 1;
    }
    const dist = (e: Link) => Math.abs(e.source.x - e.dest.x) + Math.abs(e.source.y - e.dest.y);
    edges.sort((a, b) => (seed % 2 ? 1 : -1) * (dist(a) - dist(b)));
    const queue = new Int32Array(W),
      seen = new Int32Array(W),
      parent = new Int32Array(W);
    let stamp = 0;
    function path(e: Link) {
      const first = key(e.source) + step[exit(e)],
        last = key(e.dest) + step[inlet(e)];
      let used = 1;
      stamp++;
      queue[0] = first;
      seen[first] = stamp;
      for (let j = 0; j < used && seen[last] !== stamp; j++) {
        const p = queue[j];
        for (let d = 0; d < 4; d++) {
          const s = step[d];
          let q = p + s;
          while (blocked[q] === 2 + (1 - (d % 2))) q += s;
          if (
            q < stride ||
            q >= W - stride ||
            q % stride < 3 ||
            q % stride > 124 ||
            seen[q] === stamp ||
            (q !== last && blocked[q])
          )
            continue;
          parent[q] = p;
          seen[q] = stamp;
          queue[used++] = q;
        }
      }
      if (seen[last] !== stamp) return false;
      let out = (inlet(e) + 2) % 4;
      for (let p = last; ; ) {
        const prev = p === first ? key(e.source) : parent[p];
        const incoming = Math.abs(p - prev) >= stride ? (p > prev ? 1 : 3) : p > prev ? 0 : 2;
        const c = { ...point(p), dir: out, id: 'belt' };
        tiles.set(p, c);
        cells.push(c);
        blocked[p] = out === incoming ? 2 + (out % 2) : 1;
        if (p === first) break;
        for (let k = p - step[incoming]; k !== prev; k -= step[incoming]) {
          const cross = tiles.get(k)!;
          cross.id = 'cross';
          if ((cross.dir + 1) % 4 !== incoming) cross.dir = incoming;
          blocked[k] = 1;
        }
        out = incoming;
        p = prev;
      }
      return true;
    }
    if (edges.every(path) && cells.length <= 2500) return cells;
  }
}
