import {writeFileSync} from 'node:fs';
import {pilotPlant} from './build-foundries';
import {lateFoundries} from './src/late-foundries';
import {foundries,foundryIndex} from './src/foundries';
import {type TechVariant} from './industrial-tech-graph';
import {pack,type Tile} from './src/plans';
import {type Mission} from './src/game';
type Improvement={index:number;tech:TechVariant;cost:number;par:number;tiles:Tile[]};
const results:Improvement[]=[];
const targets:[number,number,TechVariant[]][]=[
 [5,2,['constant']],[5,5,['dual','constant','combined']],[5,7,['combined']],
 [6,1,['dual','constant']],[6,4,['pipeline','constant','combined']],[6,5,['pipeline','combined']],[6,7,['pipeline','combined']],
 [0,2,['pipeline','constant','combined']],[0,5,['pipeline','combined']],
 [2,3,['dual','pipeline','combined']],[4,2,['dual','constant','combined']],[4,5,['dual','pipeline','combined']],
];
for(const [d,stage,techs] of targets){
 const m:Mission=d>=5?lateFoundries[d-5][stage]:foundries[d][stage],index=foundryIndex(d,stage);
 for(const tech of techs){
  try{
   const p=pilotPlant(m,tech);
   const count=p.cells.filter(c=>tech==='combined'?['dual','constant','pipeline'].includes(c.id):c.id===tech).length;
   console.log(index,m.name,tech,p.cost,'/',m.par,count,'advanced');
   if(count&&p.cost<m.par){
    results.push({index,tech,cost:p.cost,par:m.par,tiles:pack(p.cells)});
    writeFileSync('industrial-tech-witnesses.ts',"import type {Tile} from './src/plans';\nexport const industrialTechWitnesses:{index:number;tech:string;cost:number;par:number;tiles:Tile[]}[]="+JSON.stringify(results)+';\n');
   }
  }catch(e){console.log(index,tech,String(e).slice(0,180));}
 }
}
