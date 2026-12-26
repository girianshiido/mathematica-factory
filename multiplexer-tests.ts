import assert from 'node:assert/strict';
import {Factory,levels,exact,dx,dy,type Cell,type Mission} from './src/game';
import {Certification} from './src/certification';
import {costOf,pack,unpack} from './src/plans';
import {num,str} from './src/math';
import {grade} from './src/contracts';
import {goldenStar} from './src/scoring';
const cell=(id:string,x:number,y:number,dir=0,other:Partial<Cell>={}):Cell=>({id,x,y,dir,...other});
const b=(x:number,y:number,dir=0)=>cell('belt',x,y,dir);
const k=(x:number,y:number,dir:number,mode:number,res:string)=>cell('constant',x,y,dir,{mode,res});
// A controlled two-path stage. Both paths are genuinely sparse: the branch
// not selected by the command never computes or delivers a row. The same
// Boolean command orders the return path, independent of branch latencies.
function stage(x:number,y:number,collatz:boolean):Cell[]{
  const a:Cell[]=[
    cell('split',0,0),b(1,0),b(2,0),b(3,0),
    b(0,-1,3),k(0,-2,0,4,'2'),b(1,-2),b(2,-2),b(3,-2),
    cell('split',4,-2),b(4,-1,1),cell('switch',4,0),
    ...(collatz?[k(5,0,0,2,'3'),k(6,0,0,0,'1')]:[b(5,0),b(6,0)]),
    b(7,0),b(8,0),b(9,0),b(10,0,1),b(10,1,1),
    k(4,1,1,3,'2'),b(4,2),b(5,2),b(6,2),b(7,2),b(8,2),b(9,2),
    cell('multiplexer',10,2),
    ...Array.from({length:7},(_,i)=>b(5+i,-2)),b(12,-2,1),b(12,-1,1),b(12,0,1),b(12,1,1),
    b(11,2),cell('cross',12,2,0),b(12,3,2),b(11,3,2),b(10,3,3),b(13,2)
  ];
  return a.map(c=>({...c,x:c.x+x,y:c.y+y}));
}
export function selectiveFactory(count:number,collatz:boolean){
  return [cell('feed',-1,0,0,{lane:0,res:'X'}),...Array.from({length:count},(_,i)=>stage(14*i,2*i,collatz)).flat(),cell('hub',14*count,2*count,0,{lane:0})];
}
function certify(cells:Cell[],m:Mission,cadence:number){
  const c=new Certification(cells,m,cadence,31337);
  while(!c.complete&&!c.issue)c.step();
  return c;
}
export function runMultiplexerTests(){
  assert(!goldenStar(undefined,8));assert(!goldenStar(Infinity,8));assert(!goldenStar(8,8));
  assert(goldenStar(7,8));assert(goldenStar(0,1));assert(!goldenStar(0,0));assert(!goldenStar(-1,8));
  assert.equal(grade(7,8),3);assert.equal(grade(8,8),3);
  const any={...exact('Any',0,num(0),'',0),test:()=>true};
  for(let d=0;d<4;d++){
    const [a,b,c]=[(d+3)%4,(d+2)%4,(d+1)%4];
    const at=(side:number,id:string,other:Partial<Cell>={})=>cell(id,dx[side],dy[side],(side+2)%4,other);
    // Either selected branch alone can run, including all rotated orientations.
    for(const choose of [0,1]){
      const got:string[]=[];
      const f=new Factory([cell('multiplexer',0,0,d),at(choose?a:b,'src',{res:'3'}),at(c,'src',{res:String(choose)}),at(d,'hub')],any,(_,v)=>got.push(str(v[0])),1);
      // Source 0 is not a raw build-menu option, but valid mathematical
      // fixture here for the Boolean command; game construction uses a test.
      for(let j=0;j<20;j++)f.step();
      assert(got.length>10&&got.every(x=>x==='3'));
    }
    const f=new Factory([cell('multiplexer',0,0,d),at(a,'src',{res:'2'}),at(b,'src',{res:'3'}),at(c,'belt'),at(d,'hub')],any,()=>{},1);
    const n=f.at(0,0)!;
    n.input.set(a,num(5));n.input.set(b,num(7));n.input.set(c,num(1));f.step();
    assert.equal(str(n.last!),'5');assert.equal(str(n.input.get(b)!),'7');
    n.input.set(c,num(2));f.step();assert.equal(n.err,'Condition must be 0 or 1');assert.equal(str(n.input.get(b)!),'7');
    n.input.set(c,num(0));f.step();assert.equal(str(n.last!),'7');
  }
  // Independent running streams and a variable command sequence: A and B
  // advance only on demand. This is intentionally not an existing contract,
  // merely a direct semantic regression test.
  {
    const commands=[1,0,0,1,1,0,1,0,0,0,1,1];
    let one=0,zero=0;
    const expected=commands.map(c=>c?2*++one:3*++zero);
    const task={name:'Mux regression',goal:'',hint:'',par:5,outputs:['Result'],history:true,domain:[[0,0],[1,0]] as [number,number][],evaluate:(x:number,_y:number,rows:{input:number[]}[])=>[x?2*rows.filter(r=>r.input[0]===1).length:3*rows.filter(r=>r.input[0]===0).length]};
    const floor=[cell('src',0,-2,1,{res:'2'}),cell('sum',0,-1,1),cell('src',-2,0,0,{res:'3'}),cell('sum',-1,0),cell('multiplexer',0,0),cell('feed',0,1,3,{lane:0,res:'X'}),cell('hub',1,0)];
    for(const cadence of [1,2,3]){
      const got:string[]=[];
      const f=new Factory(floor,{...any,task},(ok,v)=>{assert(ok);got.push(str(v[0]));},cadence,1,commands.map(c=>[c,0]));
      for(let j=0;j<500&&!f.batch!.complete;j++)f.step();
      assert(f.batch!.complete);assert.deepEqual(got,expected.map(String));
    }
    const blocked=new Factory(floor.filter(c=>c.id!=='hub'),{...any,task},()=>assert.fail('Unconnected output delivered'),1,1,commands.map(c=>[c,0]));
    for(let j=0;j<100;j++)blocked.step();
    const n=blocked.at(0,0)!;
    assert.equal(str(n.out.get(0)!),'2');assert.equal(str(n.input.get(1)!),'0');
    // No command or cargo can be consumed again until the previous result leaves.
    const before=[...n.input].map(([d,v])=>[d,str(v)]);
    for(let j=0;j<100;j++)blocked.step();
    assert.deepEqual([...n.input].map(([d,v])=>[d,str(v)]),before);
  }
  for(const [name,count,collatz] of [['Hailstone relay',4,true],['Odd core',5,false]] as const){
    const m=levels.find(m=>m.task&&m.name===name)!;
    assert(m);
    const cells=selectiveFactory(count,collatz);
    assert.equal(new Set(cells.map(c=>c.x+','+c.y)).size,cells.length);
    assert(costOf(cells)<m.par,name+' has no machine saving: '+costOf(cells)+' vs '+m.par);
    assert.deepEqual(unpack(pack(cells)),cells);
    for(const cadence of [1,2,3]){
      const c=certify(cells,m,cadence);assert(c.complete,name+' '+cadence+' '+JSON.stringify(c.issue));
      assert.equal(c.accepted,m.task!.domain!.length);
    }
    // A selector can't recombine sparse return lines, and an unconditional
    // merger does not enforce the command order.
    const selector=certify(cells.map(c=>c.id==='multiplexer'?{...c,id:'selector'}:c),m,1);
    assert(selector.issue,name+' selector unexpectedly certified');
    const merger=certify(cells.map(c=>c.id==='multiplexer'?{...c,id:'merger'}:c),m,1);
    assert(merger.issue,name+' merger unexpectedly certified');
    console.log('Verified existing contract improvement: '+name+' '+m.par+' → '+costOf(cells)+' machines; substitution fails.');
  }
  console.log('Multiplexer rotation, selective consumption, invalid commands and certified conditional branch improvements passed.');
}
if(process.argv.includes('--mux'))runMultiplexerTests();
