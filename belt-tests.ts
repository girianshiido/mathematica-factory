import { strict as assert } from 'node:assert';
import { Factory, exact, beltInlet, type Cell } from './src/game';
import { num } from './src/math';
import { pack, unpack } from './src/plans';
import { rotateBlock } from './src/blueprints';

export function runBeltTests(){
  const test = exact('Three',0,num(3),'',5);
  const tile=(id:string,x:number,y:number,dir=0,mode?:number):Cell=>({id,x,y,dir,mode,...(id==='src'?{res:'3'}:{})});
  const factory=(cells:Cell[])=>new Factory(cells,test,()=>{});
  const run=(f:Factory)=>{for(let i=0;i<60;i++)f.step();};
  for(const id of ['split','distributor','overflow','dual','switch','src','feed','belt','cross','add','constant','multiplexer','priorityMerger','tunnelOut']){
    let cells=[tile('src',-1,0),tile('belt',0,0),tile('hub',1,0),tile(id,0,-1,1)];
    for(let d=0;d<4;d++){
      const belt=cells.find(c=>c.id==='belt'&&c.dir===d)!;
      const at=(f:Factory)=>f.at(belt.x,belt.y)!;
      const side=(d+3)%4, rear=(d+2)%4;
      belt.mode=0;
      assert.deepEqual(at(factory(cells)).inlets,[side,rear],id);
      for(const [mode,port] of [[1,rear],[2,side],[3,(d+1)%4]]){
        belt.mode=mode;
        assert.equal(beltInlet(belt),port);
        const sim=factory(unpack(pack(cells)));
        assert.deepEqual(at(sim).inlets,mode===3?[]:[port]);
        if(mode===1){
          run(sim);
          assert.ok([...sim.nodes.values()].find(c=>c.id==='hub')!.last,id);
          assert.deepEqual([...at(sim).receivedPorts!.keys()],[rear],id);
        }
      }
      assert.equal(beltInlet(rotateBlock([belt])[0]),(d+2)%4);
      cells=cells.map(c=>({...c,x:-c.y,y:c.x,dir:(c.dir+1)%4}));
    }
  }
  for(const id of ['split','distributor','overflow']){
    const base=[tile('src',-1,0),tile(id,0,0),tile('hub',1,0)];
    for(const neighbor of [tile('src',0,1),tile('feed',0,1),tile('belt',0,1,0,1),tile('tunnelIn',0,1)]){
      const f=factory([...base,neighbor]);
      assert.deepEqual(f.at(0,0)!.activeExits,[0],id);
      run(f);
      assert.ok(f.at(1,0)!.tick!>50,id);
    }
    assert.deepEqual(factory([...base,tile('belt',0,1)]).at(0,0)!.activeExits,[0,1]);
  }
  const both=factory([tile('src',-1,0),tile('src',0,-1,1),tile('dual',0,0),tile('hub',1,0),tile('belt',0,1,0,1)]);
  run(both);
  assert.equal(both.at(0,0)!.err,'Connect both result outlets');
  console.log('Belt inlet tests passed');
}
