import {writeFileSync} from 'node:fs';
import {campaign6213} from './src/campaign6213';
import {verifyQuality} from './build-quality';
import {plans,prove,revisedSolution} from './optimizer';
import {wire,merge,cost,node,raw,type Wire} from './wiring';
import {compact} from './compact';
import {pack,costOf} from './src/plans';
import type {Cell,Mission} from './src/game';

const paid=new Set(['constant','dual','pipeline','multiplexer']);
const ordinary=(c:Cell[])=>c.every(c=>!paid.has(c.id));
function generate(m:Mission,index:number){
 const candidates:Cell[][]=[];
 const tryPlan=(c:Cell[]|undefined)=>{
  if(!c||!ordinary(c))return;
  try{const k=verifyQuality(m,c);if(!candidates.length||k<costOf(candidates[0])||k===costOf(candidates[0])&&c.length<candidates[0].length)candidates[0]=c;}catch{}
 };
 if(!m.paired){
  try{tryPlan(revisedSolution(m));}catch(e){console.warn('Default layout:',m.name,String(e));}
 }
 const hubs=(m.lanes??[m]).map((_,lane):Cell=>({id:'hub',dir:0,x:5,y:lane*12,...(m.paired?{}:{lane})}));
 const choices=m.paired?plans(m):m.lanes
  ?[m.lanes.map(l=>plans(l)[0][0]),m.lanes.map(l=>plans(l).at(-1)![0])]
  :plans(m);
 const variants=choices.flatMap(r=>[r,merge(r),merge(r,false)]);
 // Ordinary conditional logic supplies a genuinely different and shorter
 // architecture for alternating outputs. It is unlocked long before Sequences.
 if(index===173){
  const n=node('sum',raw('1')),q=node('sq',n),parity=node('mod',n,raw('2'));
  variants.push([node('selector',n,q,parity),node('selector',q,n,parity)]);
  const u=node('sub',q,n),p=node('mul',u,parity);
  variants.push([node('sub',q,p),node('add',n,p)]);
 }
 if(index===46){
  const a=node('div',node('add',node('mul',raw('2'),raw('3')),raw('1')),node('add',raw('2'),raw('3')));
  variants.push([a,node('div',raw('2'),a)]);
 }
 if(index===78){
  const b=node('mul',node('sub',raw('1'),raw('3')),raw('i'));
  variants.push([node('div',node('add',b,raw('1')),node('sub',b,raw('1'))),b]);
 }
 if(index===105){
  const x=raw('X'),t=node('mul',raw('2'),node('sub',x,raw('1')));
  variants.push([node('sub',node('mul',node('add',node('mul',t,x),raw('3')),x),raw('1'))]);
 }
 variants.sort((a,b)=>cost(a)-cost(b));
 for(const roots of variants.slice(0,18)){
  if(candidates.length&&cost(roots)>costOf(candidates[0])+2)continue;
  if(!m.paired)try{tryPlan(compact(roots,hubs));}catch{}
  try{tryPlan(wire(roots,hubs.map((h,i)=>({...h,y:i*48})),true,!m.paired));}catch{}
 }
 if(!candidates.length)throw Error('Missing physical witness: '+m.name);
 return candidates[0];
}
function main(){
 const pars:Record<number,number>={},fixtures:Record<number,ReturnType<typeof pack>>={};
 for(const [i,m] of campaign6213){
  const best=generate(m,i);pars[i]=verifyQuality(m,best);fixtures[i]=pack(best);
  console.log(i,m.name,pars[i],best.length);
  writeFileSync('/tmp/mf6213-pars.json',JSON.stringify(pars));
  writeFileSync('/tmp/mf6213-fixtures.json',JSON.stringify(fixtures));
 }
 writeFileSync('src/campaign6213-pars.ts','// Physically validated reference layouts; not claimed mathematical minima.\nexport const campaign6213Pars:Record<number,number>='+JSON.stringify(pars)+';\n');
 writeFileSync('campaign6213-witnesses.ts',"import type {pack} from './src/plans';\nexport const campaign6213Witnesses:Record<number,ReturnType<typeof pack>>="+JSON.stringify(fixtures)+';\n');
}
if(process.argv.includes('--generate-campaign6213'))main();
