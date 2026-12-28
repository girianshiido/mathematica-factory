import assert from 'node:assert/strict';
import {cargoLabel,paint} from './src/art';
import {Factory,sandbox} from './src/game';
import {num,op,str,make,q,vec} from './src/math';
export function runCargoArtTests(){
  const output=op('inv',op('cube',num(5,9)));
  assert.equal(str(output),'729/125');
  for(const zoom of [.5,.8,1,2.2]){
    const label=cargoLabel(output,zoom);
    assert.equal(label.kind,'line');
    assert.equal(label.kind==='line'&&label.text,'729/125');
    assert(label.width<=86);
    assert(label.size*zoom>=8);
  }
  // Wider exact fractions retain all their digits via a stacked layout.
  const large=make('n',q(123456789n,987654323n));
  const stacked=cargoLabel(large,1);
  assert.equal(stacked.kind,'fraction');
  if(stacked.kind==='fraction'){
    assert.equal(stacked.numerator,String(large.v[0][0]));
    assert.equal(stacked.denominator,String(large.v[0][1]));
    assert(stacked.width<=86&&stacked.size>=8);
  }
  assert.equal(cargoLabel(large,.3).kind,'badge');
  assert.equal(cargoLabel(num(-5,9),.3).kind,'line');
  assert.equal(cargoLabel(make('n',q(123456789012345678901234567890123456789n)),2.2).kind,'badge');
  assert.equal(cargoLabel(vec('c',123,-456),1).kind,'line');
  // Record actual text painted on a moving pallet, not just its format helper.
  const words:string[]=[];
  const ctx=new Proxy({fillText:(t:string)=>words.push(t)},{get:(target,key)=>key in target?Reflect.get(target,key):()=>{}}) as unknown as CanvasRenderingContext2D;
  const factory=new Factory([],sandbox,()=>{});
  factory.moves=[{v:output,x:0,y:0,d:0},{v:large,x:1,y:0,d:0}];
  paint(ctx,500,500,{x:150,y:250,s:100},factory,0,undefined,false,false,'full');
  assert(words.includes('729/125'));
  assert(words.includes(String(large.v[0][0]))&&words.includes(String(large.v[0][1])));
  assert(!words.includes('Q'),'readable fractions should not turn into a generic badge');
  console.log('Cargo art: 729/125 at four zoom levels, long stacked fractions, complex cargo, large-value fallback and actual canvas labels passed.');
}
