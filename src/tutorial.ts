// Short, isolated training exercises use the real Factory, tools and cargo.
// They never create campaign records or require any research.
import {exact,type Cell,type Mission} from './game';
import {num} from './math';
export const tutorialId=-5;
type Point={x:number;y:number;focus?:boolean};
type Lesson={mission:Mission;cells:Cell[];guide:Point[];instruction:string;tool:string;exercise?:'swap'|'move'};
const c=(x:number,y:number,id:string,dir=0,res?:string):Cell=>({x,y,id,dir,res});
const lesson=(title:string,target:number,instruction:string,cells:Cell[],guide:Point[],tool:string,exercise?:Lesson['exercise']):Lesson=>({
  mission:exact(title,0,num(target),instruction,0,3),cells,guide,instruction,tool,exercise
});
export const tutorialLessons:readonly Lesson[]=[
  lesson('Connect the line',2,'Select Belt, then tap the outlined gap. The source sends 2 to the yellow depot.',
    [c(-2,0,'src',0,'2'),c(0,0,'belt'),c(1,0,'hub')],[{x:-1,y:0}],'belt'),
  lesson('Draw a corner',3,'Select Belt. Drag along the outlined tiles, then turn down and right. Green means connected; red means blocked.',
    [c(-2,-1,'src',0,'3'),c(2,1,'hub')],[{x:-1,y:-1},{x:0,y:-1},{x:1,y:-1},{x:1,y:0},{x:1,y:1}],'belt'),
  lesson('Combine two inputs',5,'Select Add (+). Place it in the outlined tile, facing right. Blue ports receive A and B; the orange port sends the result.',
    [c(-1,0,'src',0,'2'),c(0,-1,'src',1,'3'),c(1,0,'belt'),c(2,0,'hub')],[{x:0,y:0}],'add'),
  lesson('Swap the inputs',1,'Subtract computes 2 − 3 = −1. Tap the outlined machine, then choose Swap A / B to deliver 1 without moving the sources.',
    [c(-1,0,'src',0,'3'),c(0,-1,'src',1,'2'),c(0,0,'sub'),c(1,0,'belt'),c(2,0,'hub')],[{x:0,y:0,focus:true}],'pan','swap'),
  lesson('Move and rotate',2,'Select Move (hand). Drag the source onto the outlined tile. Tap it and choose Rotate until its arrow points right. Undo reverses an edit.',
    [c(-2,1,'src',3,'2'),c(-1,0,'belt'),c(0,0,'belt'),c(1,0,'hub')],[{x:-2,y:0}],'pan','move'),
];
export const tutorialTools=new Set(['src','belt','add','sub']);
export function tutorialLayout(index:number):Cell[]{return tutorialLessons[index].cells.map(c=>({...c}));}
export function tutorialTargetReady(index:number,cells:readonly Cell[]):boolean{
  // These two lessons certify the actual editing skill, not just the value.
  const exercise=tutorialLessons[index].exercise;
  if(exercise==='swap')return cells.some(c=>c.x===0&&c.y===0&&c.id==='sub'&&c.flip===true);
  if(exercise==='move')return cells.some(c=>c.x===-2&&c.y===0&&c.id==='src'&&c.res==='2'&&c.dir===0);
  return true;
}
export function tutorialInstruction(index:number,cells:readonly Cell[],shipped:number,paused:boolean):string{
  if(shipped>0)return 'Correct cargo! Keep the line running until the counter is full.';
  const exercise=tutorialLessons[index].exercise;
  if(exercise==='swap'&&tutorialTargetReady(index,cells))
    return paused?'Inputs swapped! Press Play to deliver 1.':'A is now 3 and B is 2. Watch 3 − 2 = 1 reach the depot.';
  if(exercise==='move'){
    const source=cells.find(c=>c.id==='src'&&c.x===-2&&c.y===0);
    if(source&&source.dir!==0)return 'Now tap the source and choose Rotate until its arrow points right. On desktop, hover over it and press R.';
    if(source&&source.dir===0)return paused?'Press Play to start delivery.':'The source is in place. Watch the depot receive 2.';
  }
  if(paused)return 'Press Play to run the factory. You can also build while paused. '+tutorialLessons[index].instruction;
  return tutorialLessons[index].instruction;
}
