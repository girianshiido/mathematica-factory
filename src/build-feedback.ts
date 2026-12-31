import {beltInlet,cellOutputs,cellInputSides,dx,dy,type Cell} from './game';
type Point={x:number;y:number};
type Lookup=(p:Point)=>Cell|undefined;
export const nextTile=(p:Point,d:number)=>({x:p.x+dx[d],y:p.y+dy[d]});
// A dragged path explicitly describes its turn. An open starting belt
// remains Auto; an explicitly connected segment has exactly its drawn inlet.
export function drawnBeltMode(dir:number,inlet:number|undefined){
  if(inlet===undefined||inlet===dir)return 0;
  return inlet===(dir+2)%4?1:inlet===(dir+3)%4?2:3;
}
export function previewInlets(c:Cell,find:Lookup){
  return cellInputSides(c).filter(d=>{
    const n=find(nextTile(c,d));return n&&n.id!=='tunnelIn'&&cellOutputs(n).includes((d+2)%4);
  });
}
export function previewConnection(c:Cell,find:Lookup){
  if(c.id!=='belt')return {inlets:previewInlets(c,find),blocked:false};
  const inlets=previewInlets(c,find);
  const end=find(nextTile(c,c.dir));
  const declared=beltInlet(c),upstream=declared===undefined?undefined:find(nextTile(c,declared));
  const blocked=inlets.length>1||!!upstream&&!inlets.includes(declared!)||!!end&&(end.id==='tunnelOut'||!cellInputSides(end).includes((c.dir+2)%4));
  return {inlets,blocked};
}
// Geometry is shown even before the intended receiving machine exists.
export function beltPreviewInlets(c:Cell,find:Lookup){
  const inlet=beltInlet(c);
  return inlet===undefined?previewInlets(c,find):[inlet];
}
