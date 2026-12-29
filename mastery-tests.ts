import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {completedAwards,recordedAwards,validMasteryEvidence,migrateAchievements} from './src/achievements';
import {makeBackup,parseBackup} from './src/backups';
import {reference} from './src/contracts';
import {num,eq} from './src/math';
import {activeOrderKey} from './src/campaign5';
import {pack,unpack} from './src/plans';
import {campaign5Floor,activeMission} from './src/campaign5';
import {levels,type Cell} from './src/game';
import {Certification} from './src/certification';
import {verifyMath} from './build-campaign5';
import {costOf} from './src/plans';
import {wire,merge,node,raw,type Wire} from './wiring';
import {compact} from './compact';
import {technologyAllowed} from './src/research';
import type {MasteryEvidence} from './src/achievements';
import {masteryChallenges,masterySatisfied} from './src/mastery';
const sourceTokens=new Set(['1','2','3','i','X','I','E11','E12','E21','E22']);
const unary=new Set(['sq','cube','inv','abs','arg','re','im','conj','trans','det','tr','diff']);
function postfix(s:string):Wire{
  const stack:Wire[]=[];
  for(const token of s.split(' ')){
    if(sourceTokens.has(token))stack.push(raw(token));
    else if(unary.has(token))stack.push(node(token,stack.pop()!));
    else {const b=stack.pop()!,a=stack.pop()!;stack.push(node(token,a,b));}
  }
  assert.equal(stack.length,1);return stack[0];
}
const alternatives:Record<number,()=>Wire[]>={
  4:()=>{const seven=node('add',node('add',raw('3'),raw('2')),raw('2'));let x=node('add',node('add',seven,seven),seven);for(let i=0;i<5;i++)x=node('add',x,x);return [node('sub',x,seven)];},
  15:()=>{const one=raw('1'),two=node('add',one,one),four=node('mul',two,two),sixteen=node('mul',four,four),thirtytwo=node('mul',sixteen,two),sixtyTwo=node('mul',node('sub',thirtytwo,one),two);return [node('mul',sixtyTwo,two),sixtyTwo];},
  42:()=>{
    const a=postfix('1 3 2 mul 1 add div'),b=postfix('1 3 3 mul 2 add div'),c=postfix('1 3 2 mul 2 mul 1 add div');
    const sum=node('add',a,b);return merge([node('add',sum,c),node('sub',sum,c),node('inv',node('add',sum,c))]);
  },
  75:()=>{const z=postfix('3 1 add 3 i mul add 3 2 add div');return [node('mul',z,postfix('3 2 mul 1 add 3 3 mul 2 add div')),node('mul',node('mul',z,raw('i')),postfix('3 3 mul 2 add 3 2 mul 1 add div'))];},
  100:()=>[postfix('X sq X add 3 3 add sub sq')],
  175:()=>{const n=node('counter',raw('1')),next=node('add',n,raw('1'));return [node('inv',node('mul',n,next)),node('div',n,next)];},
  180:()=>{const n=node('counter',raw('1')),a=node('add',raw('I'),node('mul',n,raw('E12'))),b=node('add',raw('I'),node('mul',n,raw('E21')));return [a,b,node('mul',a,b)];},
  196:()=>{const e=node('exp',node('mul',raw('2'),raw('X'))),x=node('mul',raw('2'),raw('X'));return [node('mul',node('add',x,raw('1')),e),node('mul',node('mul',raw('2'),node('add',x,raw('2'))),e)];},
  133:()=>[postfix('I 3 E12 mul add E21 mul I 3 E12 mul sub mul 2 mul')],
};
export function runMasteryTests(){
 const fixtures:Record<number,Cell[]>={};
 const rejects=(rule:string,id:string,mode:number)=>{
   const ch=masteryChallenges.find(c=>c.rule===rule)!;
   assert(!masterySatisfied(ch,[{id,mode,x:0,y:0,dir:0}]),rule+' '+id+' '+mode);
 };
 for(const [id,mode] of [['pipeline',3],['pipeline',6],['dual',2],['dual',4],['dual',7],['constant',5]] as const)rejects('no-inverse-or-assembly',id,mode);
 for(const [id,mode] of [['pipeline',0],['dual',2],['constant',2],['sum',1]] as const)rejects('no-multiply',id,mode);
 for(const [id,mode] of [['pipeline',7],['dual',6]] as const)rejects('no-modulus',id,mode);
 for(const id of ['sum','rec','register','lag','delta'])rejects('explicit-clock',id,0);
 rejects('no-calculus','pipeline',9);rejects('no-calculus','pipeline',13);rejects('no-calculus','dual',9);rejects('additive','pipeline',0);rejects('additive','sum',0);rejects('no-modulus','dual',99);
 const first=masteryChallenges.find(c=>c.index===4)!;
 const streakMission={...activeMission(4,levels[4]),count:4,target:num(1),test:(a:ReturnType<typeof num>)=>eq(a,num(1))};
 const alternating:Cell[]=[{id:'src',res:'1',x:-1,y:0,dir:0},{id:'src',res:'2',x:0,y:-1,dir:1},{id:'merger',x:0,y:0,dir:0},{id:'hub',x:1,y:0,dir:0}];
 assert(masterySatisfied(first,alternating));
 for(const cadence of [1,2,3])assert(!validMasteryEvidence(streakMission,activeOrderKey(4),{plan:{cost:costOf(alternating),tiles:pack(alternating)},cadence},true),'Intermittent correct deliveries cannot prove an uninterrupted streak');
 for(const ch of masteryChallenges){
   const m=activeMission(ch.index,levels[ch.index]);
   assert.equal(m.name,ch.name);
   if(ch.index===246){
     const c:Cell[]=[{x:-1,y:0,id:'feed',dir:0,lane:0,res:'X'}];
     const t=(x:number,y:number,id:string,dir=0,other:Partial<Cell>={})=>({x,y,id,dir,...other});
     for(let i=0;i<7;i++){const x=i*2;c.push(t(x,0,'dual',0,{flip:true,mode:0}),t(x,-1,'src',1,{res:'2'}),t(x+1,0,'belt'),t(x,1,'belt',1),i?t(x,2,'add'):t(x,2,'belt'),t(x+1,2,'belt'));}
     c.push(t(14,0,'belt',1),t(14,1,'belt',1),t(14,2,'add'),t(15,2,'hub',0,{lane:0}));
     assert(masterySatisfied(ch,c));for(const cadence of [1,3]){const cert=new Certification(c,m,cadence,31337);while(!cert.complete&&!cert.issue)cert.step();assert(cert.complete);}
     assert(completedAwards(m,{cells:c,done:true,best:costOf(c),plan:{cost:costOf(c),tiles:pack(c),certified:true}},true,activeOrderKey(ch.index))&64);
     assert.equal(completedAwards(m,{cells:c,done:true,best:costOf(c)},false,activeOrderKey(ch.index)),0);
     fixtures[ch.index]=c;console.log('Mastery certified',ch.name,costOf(c),'machines',c.length,'tiles');continue;
   }
   const roots=alternatives[ch.index](),hubs=campaign5Floor(m).filter(c=>c.id==='hub');
   let best=Infinity,chosen:ReturnType<typeof wire>|undefined;
   for(const r of [roots,merge(roots,false),merge(roots)])for(const three of [true,false]){
     try{const c=wire(r,hubs,three);if(!masterySatisfied(ch,c))continue;verifyMath(m,c);if(costOf(c)<best){best=costOf(c);chosen=c;}}catch{}
   }
   if(ch.index>=160&&ch.index<224){
     for(const r of [roots,merge(roots,false),merge(roots)]){try{const c=compact(r,hubs);if(masterySatisfied(ch,c)&&costOf(c)<=best){verifyMath(m,c);best=costOf(c);chosen=c;}}catch{}}
     assert(chosen?.every(c=>technologyAllowed(c.id,[],'standard')),'No paid research in new mastery');
     // Extend the real sequence contract far beyond the initial batch to
     // rule out a short-prefix trick. The production formulas are unchanged.
     if(m.lanes?.every(l=>l.stream))verifyMath({...m,count:64,lanes:m.lanes.map(l=>({...l,count:64,stream:reference(l.recipe!,64)}))},chosen!);
     const banned=ch.rule==='explicit-clock'?{id:'sum',mode:1}:{id:'program',program:['diff']};
     assert(!masterySatisfied(ch,[...chosen!,{x:-9000,y:-9000,dir:0,...banned}]));
   }
   assert(chosen,'No valid mastered factory for '+ch.name);
   const save:{done:boolean;best:number;cells:Cell[];plan:{cost:number;tiles:ReturnType<typeof pack>};masteryEvidence?:MasteryEvidence}={done:true,best,cells:chosen,plan:{cost:best,tiles:pack(chosen)}};
   assert(recordedAwards(m,save,activeOrderKey(ch.index))&64);
   assert(completedAwards(m,save,false,activeOrderKey(ch.index))&64);
   assert(!(completedAwards(m,save,false,'map0')&64));
   assert(save.masteryEvidence,'Preserve verified proof outside the best-score archive');
   const overwritten={...save,cells:[],plan:{cost:0,tiles:[]}};
   assert(recordedAwards(m,overwritten,activeOrderKey(ch.index))&64,'A later unrestricted record cannot erase earned mastery');
   if(ch.index>=160&&ch.index<224){
     const key=activeOrderKey(ch.index),profile={name:'Mastery',last:0,completed:0,active:ch.index,legacy:0,stars:0};
     const data=new Map([['p:'+key,JSON.stringify({...save,masteryEvidence:undefined})]]);
     let upgraded:typeof save|undefined;
     const ledger=migrateAchievements({getItem:k=>data.get(k)??null},'p:',[...data.keys()],{},'2026-12-29',(_,value)=>{upgraded=value as typeof save;});
     assert(ledger[key]&64&&upgraded?.masteryEvidence,'Recognize an existing qualifying layout retroactively');
     const archive=save.masteryEvidence!;
     assert.deepEqual(unpack(archive.plan.tiles!),unpack(pack(chosen)));
     for(const cadence of [1,2,3])assert(validMasteryEvidence(m,key,{...archive,cadence},true));
     const backup=makeBackup(profile,[[key,JSON.stringify({...save,count:m.count,view:{x:0,y:0,s:20}})],['achievements',JSON.stringify(ledger)]]);
     const imported=parseBackup(JSON.stringify(backup)),restored=JSON.parse(imported.entries[0][1]);
     assert.deepEqual(restored.masteryEvidence,JSON.parse(JSON.stringify(archive)),'Persist the independently restorable mastered layout');
     // Verify that a forged ordinary archive cannot borrow the mastery bit.
     const forged={...save,masteryEvidence:{...archive,plan:{...archive.plan,cost:0}}};
     assert.throws(()=>parseBackup(JSON.stringify(makeBackup(profile,[[key,JSON.stringify(forged)]]))));
   }
   fixtures[ch.index]=chosen;
   console.log('Mastery certified',ch.name,best,'machines',chosen.length,'tiles');
 }
 if(process.argv.includes('--fixtures'))writeFileSync('/tmp/mf55-mastery-fixtures.json',JSON.stringify(fixtures));
}
if(process.argv.includes('--mastery'))runMasteryTests();
