import assert from 'node:assert/strict';
import {FactoryStorage,profileIndex} from './src/storage';
import {decodeRecovery,encodeRecovery,recoveryDecision,recoveryJournal,recoveryPrefix,readRecoveryFiles} from './src/recovery';

class Local implements Storage{
  data=new Map<string,string>();limit=Infinity;
  get length(){return this.data.size;}key(i:number){return [...this.data.keys()][i]??null;}
  getItem(k:string){return this.data.get(k)??null;}
  setItem(k:string,v:string){if(v.length>this.limit)throw Error('QuotaExceededError');this.data.set(k,v);}
  removeItem(k:string){this.data.delete(k);}clear(){this.data.clear();}
}
/** Limited asynchronous IndexedDB test double. Requests are queued, changes
 * are isolated until oncomplete, and an abort discards the entire transaction.
 * Hold/abort controls reproduce an interrupted page without browser timings. */
class Request<T>{
  result!:T;readyState='pending';onsuccess?:()=>void;
  finish(value:T){this.result=value;this.readyState='done';this.onsuccess?.();}
}
class Transaction{
  private queue:(()=>void)[]=[];private data:Map<string,string>;
  private aborted=false;private held:boolean;
  oncomplete?:()=>void;onabort?:()=>void;onerror?:()=>void;error?:Error;
  constructor(private db:Map<string,string>,hold:boolean,private failCommit:boolean){
    this.data=new Map(db);this.held=hold;if(!hold)queueMicrotask(()=>this.run());
  }
  release(){this.held=false;queueMicrotask(()=>this.run());}
  private run(){
    if(this.held||this.aborted)return;
    while(this.queue.length&&!this.aborted)this.queue.shift()!();
    if(this.aborted)return;
    if(this.failCommit){this.abort();return;}
    this.db.clear();for(const [k,v] of this.data)this.db.set(k,v);
    this.oncomplete?.();
  }
  abort(){if(this.aborted)return;this.aborted=true;this.error=Error('Abort');queueMicrotask(()=>this.onabort?.());}
  private req<T>(read:()=>T){
    const req=new Request<T>();this.queue.push(()=>req.finish(read()));return req;
  }
  objectStore(){
    return {
      getAllKeys:()=>this.req(()=>[...this.data.keys()]),
      getAll:()=>this.req(()=>[...this.data.values()]),
      get:(k:string)=>this.req(()=>this.data.get(k)),
      put:(v:string,k:string)=>{this.queue.push(()=>{this.data.set(k,v);});},
      delete:(k:string)=>{this.queue.push(()=>{this.data.delete(k);});},
    };
  }
}
class Database{
  data:Map<string,string>;holdNext=false;failNext=false;last?:Transaction;
  constructor(data:Iterable<[string,string]>){this.data=new Map(data);}
  factory(){
    const db=this;
    return {open(){
      const req=new Request<Database>();queueMicrotask(()=>req.finish(db));return req;
    }} as unknown as IDBFactory;
  }
  transaction(){
    const tx=new Transaction(this.data,this.holdNext,this.failNext);
    this.holdNext=this.failNext=false;this.last=tx;return tx;
  }
  close(){}
}
const map='mf:save:test:map0',index=profileIndex;
const floor=(n:number)=>JSON.stringify({cells:[{id:'hub',x:0,y:0,dir:0},{id:'src',x:n,y:1,dir:0,res:'2'}],count:0});
const base=new Map([['@schema','1'],[map,floor(1)],[index,'[1]']]);
async function interrupted(){
  const local=new Local(),db=new Database(base),store=new FactoryStorage();
  await store.open(db.factory(),local);assert.equal(store.mode,'indexeddb');
  db.holdNext=true;
  store.setMany([[map,floor(2)],[index,'[2]']]);
  const held=db.last!;
  store.setMany([[map,floor(3)],[index,'[3]']]);
  assert(store.checkpoint());assert.equal(store.getItem(map),floor(3));
  assert.equal(db.data.get(map),floor(1));
  assert.equal(readRecoveryFiles(local).length,1);
  assert(!store.keys().some(k=>k.startsWith(recoveryPrefix)));
  return {local,db,store,held};
}
export async function runRecoveryTests(){
  // Before in-flight commit, after in-flight commit, and after the final
  // commit are distinct, fully specified transactional snapshots.
  for(const committed of [1,2,3]){
    const {local}=await interrupted();
    const db=new Database([['@schema','1'],[map,floor(committed)],[index,'['+committed+']']]);
    const next=new FactoryStorage();await next.open(db.factory(),local);
    assert.equal(next.getItem(map),floor(3));assert.equal(next.getItem(index),'[3]');
    assert.equal(db.data.get(map),floor(3));assert.equal(next.recovered,committed===3?0:1);
    assert.equal(readRecoveryFiles(local).length,0);
    assert.equal(next.recoveries.length,0);
  }
  for(const [a,b] of [[4,4],[1,2],[2,3]]){
    const {local}=await interrupted(),file=readRecoveryFiles(local)[0];
    const db=new Database([['@schema','1'],[map,floor(a)],[index,'['+b+']']]);
    const next=new FactoryStorage();await next.open(db.factory(),local);
    assert.equal(next.getItem(map),floor(a));assert.equal(next.getItem(index),'['+b+']');
    assert.equal(next.recovered,0);assert(next.warning);
    assert.equal(next.recoveryExport().files[0].raw,file.raw);
    assert.equal(local.getItem(file.key),file.raw);
    // Discard must not remove a record rewritten by a still-running tab.
    local.setItem(file.key,file.raw+' ');
    assert(!next.dismissRecovery(0));assert.equal(local.getItem(file.key),file.raw+' ');
    local.setItem(file.key,file.raw);assert(next.dismissRecovery(0));assert.equal(local.getItem(file.key),null);
  }
  // An aborted startup transaction must leave both the old DB and journal.
  {
    const {local}=await interrupted(),file=readRecoveryFiles(local)[0],db=new Database(base);
    db.failNext=true;
    const next=new FactoryStorage();await next.open(db.factory(),local);
    assert.equal(next.mode,'blocked');assert.equal(db.data.get(map),floor(1));
    assert.equal(local.getItem(file.key),file.raw);
    const retry=new FactoryStorage();await retry.open(db.factory(),local);
    assert.equal(retry.getItem(map),floor(3));assert.equal(readRecoveryFiles(local).length,0);
  }
  // Quota failure keeps the last successful checkpoint, rather than deleting
  // it, and does not cancel the original IndexedDB transaction.
  {
    const {local,db,store,held}=await interrupted(),file=readRecoveryFiles(local)[0];
    local.limit=file.raw.length;
    store.setMany([[map,floor(400)+' '.repeat(2000)]]);
    assert(!store.checkpoint());assert.match(store.recoveryWarning,/unavailable/);
    assert.equal(local.getItem(file.key),file.raw);
    assert.equal(await store.flushWithin(1),false);
    local.limit=Infinity;held.release();assert(await store.flushWithin(500));
    assert.equal(db.data.get(map),floor(400)+' '.repeat(2000));
    assert.equal(store.recoveryWarning,'');assert.equal(readRecoveryFiles(local).length,0);
  }
  // Ordinary saves allocate no local journal and a later successful commit
  // cleans up an explicitly captured pending transaction.
  {
    const local=new Local(),db=new Database(base),store=new FactoryStorage();
    await store.open(db.factory(),local);store.setMany([[map,floor(2)]]);
    assert(await store.flush());assert.equal(readRecoveryFiles(local).length,0);
    db.holdNext=true;store.setMany([[map,null]]);
    assert(store.checkpoint());assert.equal(readRecoveryFiles(local)[0].journal!.rows[0][3],null);
    db.last!.release();assert(await store.flush());assert(!db.data.has(map));assert.equal(readRecoveryFiles(local).length,0);
  }
  // Multiple concurrent snapshots of the same records never overwrite a
  // recovered branch with a competing one. Invalid/corrupted raw records are
  // retained without being migrated into the game's profile list.
  {
    const local=new Local(),db=new Database(base);
    const j1=recoveryJournal(base,new Map([[map,floor(7)]]),new Map(),1);
    const j2=recoveryJournal(base,new Map([[map,floor(8)]]),new Map(),2);
    local.setItem(recoveryPrefix+'one',encodeRecovery(j1));local.setItem(recoveryPrefix+'two',encodeRecovery(j2));
    local.setItem(recoveryPrefix+'corrupt','{"version":1,"created":3,"rows":[["mf:save:test:map0",null,null,"broken json"]]}');
    assert.equal(decodeRecovery(local.getItem(recoveryPrefix+'corrupt')!),undefined);
    assert.equal(recoveryDecision(base,j1),'restore');
    const next=new FactoryStorage();await next.open(db.factory(),local);
    assert.equal(next.getItem(map),floor(7));assert.equal(next.recovered,1);
    assert.equal(next.recoveries.length,2);
    assert(!next.keys().some(k=>k.startsWith(recoveryPrefix)));
    assert.equal(readRecoveryFiles(local).length,2);
  }
  // When the primary exists but cannot be initialized, never resume from
  // a stale legacy copy even without the migration flag.
  {
    const local=new Local(),db=new Database(base);local.setItem(map,floor(55));db.failNext=true;
    const store=new FactoryStorage();await store.open(db.factory(),local);
    assert.equal(store.mode,'blocked');assert.equal(db.data.get(map),floor(1));
  }
  console.log('Interrupted-save recovery: baseline/in-flight/final states, conflicts, abort/retry, quota and timeout, deletes, concurrent and malformed journals, and stale legacy protection passed.');
}
