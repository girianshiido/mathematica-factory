/** Immutable spatial index. Rebuild only when the floor topology changes. */
export class SpatialIndex<T extends {x:number;y:number}> {
  private buckets=new Map<string,T[]>();
  private all:T[]=[];
  constructor(values:Iterable<T>,private size=16){
    for(const v of values){
      const k=this.key(Math.floor(v.x/size),Math.floor(v.y/size));
      let b=this.buckets.get(k);if(!b)this.buckets.set(k,b=[]);
      b.push(v);this.all.push(v);
    }
  }
  private key(x:number,y:number){return x+','+y;}
  query(x0:number,x1:number,y0:number,y1:number):T[]{
    const a=Math.floor(x0/this.size),b=Math.floor(x1/this.size),c=Math.floor(y0/this.size),d=Math.floor(y1/this.size);
    const inside=(v:T)=>v.x>=x0&&v.x<=x1&&v.y>=y0&&v.y<=y1;
    // At extreme zoom or for very sparse sites, scanning occupied tiles is cheaper.
    if((b-a+1)*(d-c+1)>this.buckets.size*2)return this.all.filter(inside);
    const out:T[]=[];
    for(let x=a;x<=b;x++)for(let y=c;y<=d;y++)for(const v of this.buckets.get(this.key(x,y))??[])if(inside(v))out.push(v);
    return out;
  }
}

export function viewportTiles(camera:{x:number;y:number;s:number},width:number,height:number){
  return {
    x0:Math.ceil(-camera.x/camera.s-.5),x1:Math.floor((width-camera.x)/camera.s+.5),
    y0:Math.ceil(-camera.y/camera.s-.5),y1:Math.floor((height-camera.y)/camera.s+.5)
  };
}
export class FloorPreview<T extends {x:number;y:number}>{
  private index:SpatialIndex<T>;
  readonly occupied:Set<string>;
  constructor(tiles:T[]){
    this.index=new SpatialIndex(tiles);
    this.occupied=new Set(tiles.map(t=>t.x+','+t.y));
  }
  visible(bounds:ReturnType<typeof viewportTiles>,offsetX=0,offsetY=0){
    return this.index.query(bounds.x0-offsetX,bounds.x1-offsetX,bounds.y0-offsetY,bounds.y1-offsetY);
  }
}
