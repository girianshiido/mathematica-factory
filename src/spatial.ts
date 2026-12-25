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
