import type {Cell,Mission} from './game';
import {num,op,eq,type V} from './math';
import {logisticsData} from './logistics-data';
import {logisticsRevisionData} from './logistics-revision-data';

export type Rect=[number,number,number,number]; // inclusive x1,y1,x2,y2
export type Supply={pattern:string;value:number;values?:number[]};
export type Customer={pattern:string;quota:number;allowed:number[];minimum?:Record<number,number>;rule?:'sq'|'cube'|'inv';position?:[number,number];deadline?:number};
export type Regime={name:string;sources?:string[];customers?:Partial<Customer>[];minTotal?:number;cycle?:number};
export type LogisticsSpec={revision?:2;cycle?:number;regimes?:Regime[];index:number;name:string;brief:string;hint:string;par:number;terminals:Cell[];sources:Supply[];customers:Customer[];bounds?:Rect;walls?:Rect[];footprint:number;minTotal:number};
export const logisticsFamilies=['Flow distribution','Priority supply','Overflow management','Underground works'];
export const logisticsSpecs:LogisticsSpec[]=logisticsData;
export const logisticsRevisionSpecs:LogisticsSpec[]=logisticsRevisionData;
export const groupSize=(s:LogisticsSpec)=>s.revision?3:8;
export function regimeSpec(s:LogisticsSpec,r:Regime):LogisticsSpec{return {...s,regimes:undefined,cycle:r.cycle??s.cycle,minTotal:r.minTotal??s.minTotal,sources:s.sources.map((v,i)=>({...v,pattern:r.sources?.[i]??v.pattern})),customers:s.customers.map((v,i)=>({...v,...r.customers?.[i]}))};}
const asOrder=(s:LogisticsSpec):Mission=>({
  name:s.name,d:s.revision?1:0,goal:s.brief,lead:s.brief,hint:s.hint,par:s.par,twoStar:s.par+Math.max(1,Math.ceil(s.par/3)),count:20,
  logistics:s,industrial:{index:s.index,quotas:s.customers.map(c=>c.quota)},
  lanes:s.customers.map((c,i)=>({name:'Freight D'+(i+1),goal:customerText(c),d:0,par:0,count:c.quota,hint:s.hint,logistics:s,test:()=>false})),test:()=>false,
});
export const logisticsOrders=logisticsSpecs.map(asOrder);
export const logisticsRevisionOrders=logisticsRevisionSpecs.map(asOrder);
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
    (rate60(c.pattern)<60?' · service capacity '+rate60(c.pattern):'')+(c.rule?' · '+({sq:'x²',cube:'x³',inv:'1/x'}[c.rule]):' · unchanged')+(c.position?' · item index ≡ '+c.position[1]+' mod '+c.position[0]+' (first = 0)':'')+(c.deadline?' · ≤ '+c.deadline+' ticks from emission':'');
}
// A shipment is an exact object with a unique identity, not merely a number.
// Routers pass its wrapper unchanged. Copies or fabricated / transformed cargo
// cannot satisfy a second customer, even when their displayed numbers match.
type FreightTag={origin:number;serial:number;original:V;tick:number};
export class FreightLedger {
  private origins=new WeakMap<V,FreightTag>();
  private delivered=new WeakSet<FreightTag>();
  private serials:number[];
  lastOrigin=-1;
  lastIssue='';
  constructor(readonly spec:LogisticsSpec){this.serials=spec.sources.map(()=>0);}
  emit(lane:number,tick=0){
    const s=this.spec.sources[lane],serial=this.serials[lane]++;
    const value=num(s.values?s.values[serial%s.values.length]:s.value);
    this.origins.set(value,{origin:lane,serial,original:value,tick});return value;
  }
  trace(v:V,args:V[]){
    if(!this.spec.revision)return v;
    const tags=new Set(args.map(a=>this.origins.get(a)).filter((a):a is FreightTag=>!!a));
    // Processing may change the value, never create a second shipment or
    // conflate two unrelated shipments.
    if(tags.size!==1)return {...v} as V;
    const copy={...v} as V;this.origins.set(copy,[...tags][0]);return copy;
  }
  receive(lane:number,v:V,tick=0){
    const tag=this.origins.get(v),c=this.spec.customers[lane];
    this.lastOrigin=tag?.origin??-1;
    this.lastIssue=!tag?'Not original freight':this.delivered.has(tag)?'Duplicate shipment':!c?.allowed.includes(tag.origin)?'Wrong supply station':
      c.position&&tag.serial%c.position[0]!==c.position[1]?'Wrong shipment position':
      c.deadline!==undefined&&tick-tag.tick>c.deadline?'Delivery deadline exceeded':
      !eq(v,c.rule?op(c.rule,tag.original):tag.original)?'Wrong processing result':'';
    if(this.lastIssue)return false;
    this.delivered.add(tag!);return true;
  }
}
