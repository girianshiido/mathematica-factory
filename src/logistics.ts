import type {Cell,Mission} from './game';
import {num,op,eq,type V} from './math';
import {logisticsData} from './logistics-data';
import {logisticsRevisionData} from './logistics-revision-data';
import {logistics6212Data} from './logistics6212-data';
import {logistics6320Data} from './logistics6320-data';

export type Rect=[number,number,number,number]; // inclusive x1,y1,x2,y2
export type Supply={pattern:string;value:number;values?:number[]};
export type Customer={product?:number;pattern:string;quota:number;allowed:number[];minimum?:Record<number,number>;rule?:'sq'|'cube'|'inv'|'sixth'|'invSq';position?:[number,number];deadline?:number;grade?:'positive'|'negative'};
export type Regime={name:string;sources?:string[];sourceValues?:number[][];customers?:Partial<Customer>[];minTotal?:number;cycle?:number};
export type LogisticsSpec={workshop?:number;revision?:2|3;cycle?:number;regimes?:Regime[];index:number;name:string;brief:string;lead?:string;hint:string;par:number;terminals:Cell[];sources:Supply[];customers:Customer[];bounds?:Rect;walls?:Rect[];footprint:number;minTotal:number};
export const logisticsFamilies=['Flow & timing','Supply & sorting','Storage & demand','Underground works'];
export const logisticsSpecs:LogisticsSpec[]=logisticsData;
export const logisticsRevisionSpecs:LogisticsSpec[]=logisticsRevisionData;
export const groupSize=(s:LogisticsSpec)=>s.revision?3:8;
export function regimeSpec(s:LogisticsSpec,r:Regime):LogisticsSpec{return {...s,regimes:undefined,cycle:r.cycle??s.cycle,minTotal:r.minTotal??s.minTotal,sources:s.sources.map((v,i)=>({...v,pattern:r.sources?.[i]??v.pattern,values:r.sourceValues?.[i]??v.values})),customers:s.customers.map((v,i)=>({...v,...r.customers?.[i]}))};}
const asOrder=(s:LogisticsSpec):Mission=>({
  name:s.name,d:s.revision?1:0,processing:s.workshop!==undefined?1:undefined,goal:s.brief,lead:s.brief,hint:s.hint,par:s.par,twoStar:s.par+Math.max(1,Math.ceil(s.par/3)),count:20,
  logistics:s,industrial:{index:s.index,quotas:s.customers.map(c=>c.quota)},
  lanes:s.customers.map((c,i)=>({name:c.product!==undefined?['Core stock','Finished tooling'][i]:'Freight D'+(i+1),goal:customerText(c),d:0,par:0,count:c.quota,hint:s.hint,logistics:s,test:()=>false})),test:()=>false,
});
export const logisticsOrders=logisticsSpecs.map(asOrder);
export const logisticsRevisionOrders=logisticsRevisionSpecs.map(asOrder);
export const logistics6212List=logistics6212Data.map(asOrder);
export const logistics6320List=logistics6320Data.map(asOrder);
export const currentLogisticsList=logistics6212List.map((m,i)=>logistics6320List.find(n=>n.logistics!.index===i)??m);

// One evolving integer workshop. Value orders and uniquely identified
// physical shipments coexist. Only the latter obey conservation of cargo.
const hub=(lane:number,x:number,y:number):Cell=>({id:'hub',dir:0,lane,x,y});
const feed=(lane:number,x:number,y:number,dir=0):Cell=>({id:'feed',dir,lane,x,y,res:'S'+(lane+1)});
const valueCustomer=(product:number,quota:number):Customer=>({product,pattern:'1',quota,allowed:[]});
const stock=[hub(0,5,0),hub(1,5,4)],press=[...stock,feed(0,-2,10),hub(2,3,10)];
const shapes=[2,-3,5,7,-4,9,11];
export const workshopSpecs:LogisticsSpec[]=[
  {workshop:0,revision:2,index:0,name:'Tooling contracts',brief:'Deliver 15 and 225 continuously. Both orders remain active as the workshop expands.',hint:'One stream of 15 can supply the two customers at once.',par:7,footprint:16,terminals:stock,sources:[],customers:[valueCustomer(15,20),valueCustomer(225,20)],minTotal:40},
  {workshop:1,revision:2,index:1,name:'Numbered production run',brief:'Keep both tool orders running. Square every numbered shipment from S1 and deliver 60 finished pieces per window to D3. Each shipment can count once.',hint:'A square press takes two ticks. The arrival rate exceeds the capacity of one press.',par:11,footprint:25,terminals:press,sources:[{pattern:'1',value:1,values:shapes}],customers:[valueCustomer(15,20),valueCustomer(225,20),{pattern:'1',quota:60,allowed:[0],rule:'sq'}],minTotal:100},
  {workshop:2,revision:2,index:2,name:'Priority tooling order',brief:'Maintain the finished freight line and increase D1 to 30. S1 delivers urgent work in two different schedules; all its shipments must be processed, with S2 filling spare capacity.',hint:'Keep the existing square presses. Supply their common input with priority freight before accepting reserve freight.',par:13,footprint:29,terminals:[...press,feed(1,-1,9,1)],sources:[{pattern:'1110',value:1,values:shapes},{pattern:'1',value:1,values:[4,8,-2,6]}],customers:[valueCustomer(15,30),valueCustomer(225,20),{pattern:'1',quota:60,allowed:[0,1],rule:'sq',minimum:{0:45}}],minTotal:110,regimes:[{name:'Reserve demand',sources:['1000','1'],customers:[{}, {}, {minimum:{0:15}}]}]},
];
export const workshopOrders=workshopSpecs.map(asOrder);

// Preserve all equipment, including moved terminals. New equipment-free
// locations are chosen close to the depot / station's intended district.
export function extendWorkshop(cells:Cell[],s:LogisticsSpec):Cell[]|undefined{
  const result=cells.map(c=>({...c})),keys=new Set(result.map(c=>c.x+','+c.y));
  for(const t of s.terminals){
    if(result.some(c=>c.id===t.id&&c.lane===t.lane))continue;
    if(result.length>=7000)return;
    let x=t.x,y=t.y;
    if(keys.has(x+','+y)){
      let found=false;
      for(let r=1;!found;r++)for(let dx=-r;dx<=r&&!found;dx++)for(let dy=-r;dy<=r&&!found;dy++){
        if(Math.max(Math.abs(dx),Math.abs(dy))!==r||keys.has((t.x+dx)+','+(t.y+dy)))continue;
        x=t.x+dx;y=t.y+dy;found=true;
      }
    }
    result.push({...t,x,y});keys.add(x+','+y);
  }
  return floorProblem(s,result)?undefined:result;
}
export const within=(r:Rect,x:number,y:number)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
export const buildable=(s:LogisticsSpec,x:number,y:number)=>(!s.bounds||within(s.bounds,x,y))&&!s.walls?.some(r=>within(r,x,y));
export function logisticsFloor(s:LogisticsSpec){return s.terminals.map(c=>({...c}));}
export function floorProblem(s:LogisticsSpec,cells:Cell[]){
  const same=(a:Cell,b:Cell)=>(s.workshop!==undefined||a.x===b.x&&a.y===b.y&&a.dir===b.dir)&&a.id===b.id&&a.lane===b.lane&&a.res===b.res;
  const fixed=cells.filter(c=>c.id==='feed'||c.id==='hub');
  if(fixed.length!==s.terminals.length||s.terminals.some(c=>!fixed.some(f=>same(c,f))))return s.workshop!==undefined?'Supply stations and customer IDs must be preserved.':'Supply stations and depots are fixed.';
  if(cells.some(c=>!buildable(s,c.x,c.y)))return 'Equipment outside the buildable site or on a protected surface.';
  return undefined;
}
export const pulse=(pattern:string,tick:number)=>pattern[(tick-1)%pattern.length]==='1';
export function rate60(pattern:string){return 60*[...pattern].filter(x=>x==='1').length/pattern.length;}
export function customerText(c:Customer){
  if(c.product!==undefined)return c.product+' · '+c.quota+' / 60 ticks · reproducible stock';
  return c.quota+' / 60 ticks · '+c.allowed.map(i=>'S'+(i+1)).join(' or ')+
    (c.minimum?' · '+Object.entries(c.minimum).map(([i,n])=>'≥ '+n+' from S'+(+i+1)).join(', '):'')+
    (rate60(c.pattern)<60?' · service capacity '+rate60(c.pattern):'')+(c.rule?' · '+({sq:'x²',cube:'x³',inv:'1/x',sixth:'x⁶',invSq:'1/x²'}[c.rule]):' · unchanged')+(c.position?' · item index ≡ '+c.position[1]+' mod '+c.position[0]+' (first = 0)':'')+(c.grade?' · '+c.grade+' original value':'')+(c.deadline?' · ≤ '+c.deadline+' ticks from emission':'');
}
// A shipment is an exact object with a unique identity, not merely a number.
// Routers pass its wrapper unchanged. Copies or fabricated / transformed cargo
// cannot satisfy a second customer, even when their displayed numbers match.
type FreightTag={origin:number;serial:number;original:V;tick:number};
export class FreightLedger {
  private origins=new WeakMap<V,FreightTag>();
  private freightDerived=new WeakSet<V>();
  private delivered=new WeakSet<FreightTag>();
  private serials:number[];
  lastOrigin=-1;
  lastIssue='';
  constructor(readonly spec:LogisticsSpec){this.serials=spec.sources.map(()=>0);}
  emit(lane:number,tick=0){
    const s=this.spec.sources[lane],serial=this.serials[lane]++;
    const value=num(s.values?s.values[serial%s.values.length]:s.value);
    this.origins.set(value,{origin:lane,serial,original:value,tick});this.freightDerived.add(value);return value;
  }
  trace(v:V,args:V[]){
    if(!this.spec.revision)return v;
    const tags=new Set(args.map(a=>this.origins.get(a)).filter((a):a is FreightTag=>!!a));
    // Processing may change the value, never create a second shipment or
    // conflate two unrelated shipments.
    const copy={...v} as V;
    if(args.some(a=>this.freightDerived.has(a)))this.freightDerived.add(copy);
    if(tags.size===1)this.origins.set(copy,[...tags][0]);return copy;
  }
  receive(lane:number,v:V,tick=0){
    const tag=this.origins.get(v),c=this.spec.customers[lane];
    this.lastOrigin=tag?.origin??-1;
    if(c?.product!==undefined){
      this.lastOrigin=-1;this.lastIssue=this.freightDerived.has(v)?'Numbered freight belongs to the freight customer':!eq(v,num(c.product))?'Wrong stock value':'';return !this.lastIssue;
    }
    this.lastIssue=!tag?'Not original freight':this.delivered.has(tag)?'Duplicate shipment':!c?.allowed.includes(tag.origin)?'Wrong supply station':
      c.position&&tag.serial%c.position[0]!==c.position[1]?'Wrong shipment position':
      c.grade&&(c.grade==='positive'?tag.original.v[0][0]<=0n:tag.original.v[0][0]>=0n)?'Wrong original value grade':
      c.deadline!==undefined&&tick-tag.tick>c.deadline?'Delivery deadline exceeded':
      !eq(v,c.rule==='sixth'?op('cube',op('sq',tag.original)):c.rule==='invSq'?op('inv',op('sq',tag.original)):c.rule?op(c.rule,tag.original):tag.original)?'Wrong processing result':'';
    if(this.lastIssue)return false;
    this.delivered.add(tag!);return true;
  }
}
