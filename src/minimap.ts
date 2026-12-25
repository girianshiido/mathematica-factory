import type {LogisticsSpec} from './logistics';
import type { Cell } from './game';
export type View={x:number;y:number;s:number};
export type MapProjection={scale:number;left:number;top:number;width:number;height:number};
export function mapProjection(cells:Cell[],width:number,height:number):MapProjection{
  let x0=cells[0]?.x??0,x1=x0,y0=cells[0]?.y??0,y1=y0;
  for(const c of cells){x0=Math.min(x0,c.x);x1=Math.max(x1,c.x);y0=Math.min(y0,c.y);y1=Math.max(y1,c.y);}
  const w=Math.max(12,x1-x0+5),h=Math.max(9,y1-y0+5),scale=Math.min(width/w,height/h);
  return {scale,left:width/2-(x0+x1)/2*scale,top:height/2-(y0+y1)/2*scale,width,height};
}
export function mapPoint(p:MapProjection,x:number,y:number){return {x:(x-p.left)/p.scale,y:(y-p.top)/p.scale};}
export function cameraView(cam:View,width:number,height:number):View{
  return {x:(width/2-cam.x)/cam.s,y:(height/2-cam.y)/cam.s,s:cam.s};
}
export function cameraFromView(view:View,width:number,height:number):View{
  return {x:width/2-view.x*view.s,y:height/2-view.y*view.s,s:view.s};
}
export function validView(v:unknown):v is View{
  const a=v as View|undefined;
  return !!a&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&Math.abs(a.x)<=1e9&&Math.abs(a.y)<=1e9&&Number.isFinite(a.s)&&a.s>=0.1&&a.s<=220;
}
export function drawMinimapBase(ctx:CanvasRenderingContext2D,p:MapProjection,cells:Cell[],site?:LogisticsSpec){
  const {scale,left,top}=p;
  ctx.clearRect(0,0,p.width,p.height);
  ctx.fillStyle='#e3e7df';ctx.fillRect(0,0,p.width,p.height);
  if(site?.bounds){
    const [x,y,z,w]=site.bounds;ctx.fillStyle='#74827d44';ctx.fillRect(0,0,p.width,p.height);ctx.fillStyle='#e3e7df';ctx.fillRect(left+(x-.5)*scale,top+(y-.5)*scale,(z-x+1)*scale,(w-y+1)*scale);
    ctx.strokeStyle='#6e8580';ctx.strokeRect(left+(x-.5)*scale,top+(y-.5)*scale,(z-x+1)*scale,(w-y+1)*scale);
    ctx.fillStyle='#c2a27d';for(const [a,b,d,e] of site.walls??[])ctx.fillRect(left+(a-.5)*scale,top+(b-.5)*scale,(d-a+1)*scale,(e-b+1)*scale);
  }
  const marker=(c:Cell)=>({x:left+c.x*scale,y:top+c.y*scale});
  const tile=Math.max(1.15,Math.min(11,scale*.86));
  for(const c of cells){
    if(c.id==='hub'||c.id==='feed')continue;
    const {x,y}=marker(c);
    ctx.fillStyle=c.id==='belt'||c.id==='cross'?'#61777b':c.id==='src'?'#248b74':'#cb7440';
    ctx.fillRect(x-tile/2,y-tile/2,tile,tile);
  }
}
export function drawMinimapOverlay(ctx:CanvasRenderingContext2D,p:MapProjection,terminals:Cell[],cam:View,width:number,height:number,focus:number,failed:Iterable<Cell>){
  const {scale,left,top}=p;
  const marker=(c:Cell)=>({x:left+c.x*scale,y:top+c.y*scale});
  const tile=Math.max(1.15,Math.min(11,scale*.86));
  ctx.fillStyle='#c44938';
  for(const c of failed){if(c.id==='hub'||c.id==='feed')continue;const {x,y}=marker(c);ctx.fillRect(x-tile/2,y-tile/2,tile,tile);}
  const v=cameraView(cam,width,height);
  const x=left+(v.x-width/(2*cam.s))*scale,y=top+(v.y-height/(2*cam.s))*scale,w=width/cam.s*scale,h=height/cam.s*scale;
  ctx.fillStyle='#fbfff838';ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#167b65';ctx.lineWidth=1.5;ctx.strokeRect(x,y,w,h);
  for(const c of terminals){
    const {x,y}=marker(c),r=Math.max(3,Math.min(6,scale*.5));
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=c.id==='hub'?'#ffc63d':'#5cc3ff';ctx.fill();
    ctx.strokeStyle=c.id==='hub'&&(c.lane??0)===focus?'#26363a':'#6d7773';
    ctx.lineWidth=c.id==='hub'&&(c.lane??0)===focus?2:1;ctx.stroke();
    if(scale>=3||terminals.every(t=>t===c||Math.hypot(t.x-c.x,t.y-c.y)*scale>=13)){
      ctx.font='700 9px Space, sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#243139';
      const text=c.id==='hub'?(c.lane===undefined?'D':'D'+(c.lane+1)):c.res??'X';
      const tx=x+r+2;
      if(tx+ctx.measureText(text).width>p.width){ctx.textAlign='right';ctx.fillText(text,x-r-2,y);}
      else ctx.fillText(text,tx,y);
    }
  }
  if(x+w<0||y+h<0||x>p.width||y>p.height){
    ctx.fillStyle='#243139';ctx.font='700 10px Space, sans-serif';ctx.textAlign='center';ctx.textBaseline='top';
    ctx.fillText('View outside map',p.width/2,4);
  }
}

export function drawMinimap(ctx:CanvasRenderingContext2D,p:MapProjection,cells:Cell[],cam:View,width:number,height:number,focus:number,failed:Set<string>){
  drawMinimapBase(ctx,p,cells);
  drawMinimapOverlay(ctx,p,cells.filter(c=>c.id==='hub'||c.id==='feed'),cam,width,height,focus,cells.filter(c=>failed.has(c.x+','+c.y)));
}
