import {dualModes,constantModes,pipelineModes} from './processors';
import { technologyMachines } from './research';
import { eq, make, num, q, type V } from './math';

export const controlGroups = [
  { title: 'Routing', wins: 4, ids: ['merger', 'compare'] },
  { title: 'Conditional logic', wins: 8, ids: ['selector', 'switch'] },
  { title: 'Timing & memory', wins: 16, ids: ['buffer', 'delay', 'counter'] },
] as const;
export const controlIds: readonly string[] = [...controlGroups.flatMap(g => [...g.ids]),...technologyMachines];
export const statefulIds = ['sum','lag','delta','rec','register','buffer','delay','counter','merger','distributor','priorityMerger','overflow','multiplexer','pipeline'];
export const comparisons = ['=', '≠', '<', '≤', '>', '≥'] as const;
export const comparisonNames = ['Equal', 'Not equal', 'Less than', 'Less than or equal', 'Greater than', 'Greater than or equal'] as const;
// Both saved IDs remain valid: the original equality device always ignores
// its mode field. New equality builds use that ID, preserving legacy plans.
export const isComparison = (id: string) => id==='test'||id==='compare';
export const comparisonMode = (c: {id:string;mode?:number}) => c.id==='test'?0:c.mode??0;
export const comparisonChoice = (mode:number) => mode===0?{id:'test',mode:0}:{id:'compare',mode};
export const comparisonUnlocked = (mode:number,wins:number,unrestricted:boolean) =>
  Number.isInteger(mode)&&mode>=0&&mode<comparisons.length&&(mode===0||controlUnlocked('compare',wins,unrestricted));
export const visibleControlIds = (ids:readonly string[]) => ids.filter(id=>id!=='compare');

export const capacities = [4, 8, 16, 32];
export const delays = [1, 2, 4, 8];
export const modeCount = (id: string) => id==='belt'?4: id==='dual'?dualModes.length:id==='pipeline'?pipelineModes.length:id==='constant'?constantModes.length:id === 'compare' ? comparisons.length : id === 'buffer' ? capacities.length : id === 'delay' ? delays.length : undefined;
export const controlSetting = (id: string, mode = 0) => id === 'compare' ? 'A ' + comparisons[mode] + ' B' : id === 'buffer' ? capacities[mode] + ' slots' : id === 'delay' ? delays[mode] + ' extra ticks' : '';
export function compare(a: V, b: V, mode = 0): V {
  if (mode < 2) return num(Number(mode === 0 ? eq(a,b) : !eq(a,b)));
  if (a.k !== 'n' || b.k !== 'n') throw Error('Ordered comparison needs rational scalars');
  const [x,y]=a.v[0], [u,v]=b.v[0], d=x*v-u*y;
  return num(Number(mode===2?d<0n:mode===3?d<=0n:mode===4?d>0n:d>=0n));
}
export function flag(v: V): boolean {
  if (eq(v,num(1))) return true;
  if (eq(v,num(0))) return false;
  throw Error('Condition must be 0 or 1');
}
export const counterValue = (n: number) => make('n',q(n));
export function controlUnlocked(id: string, wins: number, unrestricted: boolean) {
  return unrestricted || !controlIds.includes(id) || controlGroups.some(g=>g.wins<=wins&&(g.ids as readonly string[]).includes(id));
}
