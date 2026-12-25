import type {Cell,Mission} from './game';
import {num,type V} from './math';
import {logisticsData} from './logistics-data';

export type Rect=[number,number,number,number]; // inclusive x1,y1,x2,y2
export type Supply={pattern:string;value:number};
export type Customer={pattern:string;quota:number;allowed:number[];minimum?:Record<number,number>};
export type LogisticsSpec={index:number;name:string;brief:string;hint:string;par:number;terminals:Cell[];sources:Supply[];customers:Customer[];bounds?:Rect;walls?:Rect[];footprint:number;minTotal:number};
export const logisticsFamilies=['Flow distribution','Priority supply','Overflow management','Underground works'];
export const logisticsSpecs:LogisticsSpec[]=logisticsData;
export const logisticsOrders:Mission[]=logisticsSpecs.map(s=>({
  name:s.name,d:0,goal:s.brief,lead:s.brief,hint:s.hint,par:s.par,twoStar:s.par+Math.max(1,Math.ceil(s.par/3)),count:20,
  logistics:s,industrial:{index:s.index,quotas:s.customers.map(c=>c.quota)},
  lanes:s.customers.map((c,i)=>({name:'Freight D'+(i+1),goal:customerText(c),d:0,par:0,count:c.quota,hint:s.hint,logistics:s,test:()=>false})),test:()=>false,
}));
export const within=(r:Rect,x:number,y:number)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
export const buildable=(s:LogisticsSpec,x:number,y:number)=>(!s.bounds||within(s.bounds,x,y))&&!s.walls?.some(r=>within(r,x,y));
export function logisticsFloor(s:LogisticsSpec){return s.terminals.map(c=>({...c}));}
export function floorProblem(s:LogisticsSpec,cells:Cell[]){
  const same=(a:Cell,b:Cell)=>a.x===b.x&&a.y===b.y&&a.id===b.id&&a.dir===b.dir&&a.lane===b.lane&&a.res===b.res;
  const fixed=cells.filter(c=>c.id==='feed'||c.id==='hub');
  if(fixed.length!==s.terminals.length||s.terminals.some(c=>!fixed.some(f=>same(c,f))))return 'Supply stations and depots are fixed.';
  if(cells.some(c=>!buildable(s,c.x,c.y)))return 'Equipment outside the buildable site or on a protected surface.';
  return undefined;
}
export const pulse=(pattern:string,tick:number)=>pattern[(tick-1)%pattern.length]==='1';
export function rate60(pattern:string){return 60*[...pattern].filter(x=>x==='1').length/pattern.length;}
export function customerText(c:Customer){
  return c.quota+' / 60 ticks · '+c.allowed.map(i=>'S'+(i+1)).join(' or ')+
    (c.minimum?' · '+Object.entries(c.minimum).map(([i,n])=>'≥ '+n+' from S'+(+i+1)).join(', '):'')+
    (rate60(c.pattern)<60?' · service capacity '+rate60(c.pattern):'');
}
// A shipment is an exact object with a unique identity, not merely a number.
// Routers pass its wrapper unchanged. Copies or fabricated / transformed cargo
// cannot satisfy a second customer, even when their displayed numbers match.
export class FreightLedger {
  private origins=new WeakMap<V,number>();
  private delivered=new WeakSet<V>();
  lastOrigin=-1;
  lastIssue='';
  constructor(readonly spec:LogisticsSpec){}
  emit(lane:number){
    const value=num(this.spec.sources[lane].value);
    this.origins.set(value,lane);return value;
  }
  receive(lane:number,v:V){
    const from=this.origins.get(v);
    this.lastOrigin=from??-1;
    this.lastIssue=from===undefined?'Not original freight':this.delivered.has(v)?'Duplicate shipment':!this.spec.customers[lane]?.allowed.includes(from)?'Wrong supply station':'';
    if(this.lastIssue)return false;
    this.delivered.add(v);return true;
  }
}
