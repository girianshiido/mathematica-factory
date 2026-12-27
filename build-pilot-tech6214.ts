import {writeFileSync} from 'node:fs';
import {pilot6214} from './src/pilot6214';
import './src/campaign5';
import {pilotPlant} from './build-foundries';
import {ProductionTest} from './src/production';
import {pack,costOf,type Tile} from './src/plans';
import {type TechVariant} from './industrial-tech-graph';
const result:Record<number,{tech:TechVariant;cost:number;tiles:Tile[]}>={};
const world=Number(process.argv.at(-1)),indices=[[16,19,23],[48,53,55],[82,83,85],[112,115,117],[144,149,151]][world];
for(const i of indices){
 const m=pilot6214.get(i)!;
 for(const tech of ['constant','dual'] as const)try{
   const plan=pilotPlant(m,tech),price=costOf(plan.cells);
   if(price>=m.par||!plan.cells.some(c=>c.id===tech)||result[i]&&result[i].cost<=price)continue;
   const t=new ProductionTest(plan.cells,m,false,37);while(!t.done)t.step();if(!t.qualified)continue;
   result[i]={tech,cost:price,tiles:pack(plan.cells)};
   console.log(i,m.name,tech,m.par,'→',price);
 }catch(e){console.log('No cheaper route',i,tech,String(e));}
}
writeFileSync('/tmp/pilot6214-tech-'+world+'.json',JSON.stringify(result));
