import {recoveryPrefix,recoveryJournal,encodeRecovery,readRecoveryFiles,recoveryDecision,removeRecoveryFile,type RecoveryFile} from './recovery';
// IndexedDB stores one JSON record per workshop, profile index or setting.
// The in-memory view keeps the game engine synchronous; commits are queued
// atomically, and a failed commit never discards the player's working data.
export const profileIndex='mf:profiles:v2';
const migrationFlag='mf:storage:v1', schema='@schema', database='mathematica-factory', table='entries';
export type Entry=[string,string|null];
export type StorageMode='loading'|'indexeddb'|'local'|'memory'|'blocked';
export class FactoryStorage {
  mode:StorageMode='loading';
  error='';
  private values=new Map<string,string>();
  private baseline=new Map<string,string>();
  private pending=new Map<string,string|null>();
  private db?:IDBDatabase;
  private fallback?:Storage;
  private flight?:Promise<boolean>;
  private flightWrites=new Map<string,string|null>();
  private recoveryKey=recoveryPrefix+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  private journaled=false;
  private checkpointProblem='';
  recovered=0;
  recoveries:RecoveryFile[]=[];
  get recoveryWarning(){return this.recoveries.length?'Interrupted save conflict · Recovery data retained':this.checkpointProblem;}
  get warning(){return !!(this.error||this.recoveryWarning||this.mode==='memory');}

  onChange=()=>{};
  get dirty(){return this.pending.size>0||!!this.flight;}
  getItem(key:string){return this.values.get(key)??null;}
  keys(){return [...this.values.keys()];}
  entries(prefix:string){return [...this.values].filter(([k])=>k.startsWith(prefix));}
  get bytes(){return [...this.values].reduce((n,[k,v])=>n+2*(k.length+v.length),0);}
  get status(){
    if(this.mode==='loading')return 'Opening save database…';
    if(this.mode==='blocked')return 'Save database unavailable';
    if(this.error)return this.error;
    if(this.mode==='memory')return 'Temporary session · Export a backup';
    if(this.recoveryWarning)return this.recoveryWarning;
    if(this.dirty)return 'Saving…';
    if(this.recovered)return 'Interrupted save recovered · Saved on this device';
    return this.mode==='indexeddb'?'Saved on this device':'Saved · limited browser storage';
  }
  async open(idb:IDBFactory|undefined,legacy:Storage|undefined) {
    this.fallback=legacy;
    const old=new Map<string,string>();
    let migrated=false,opened:IDBDatabase|undefined;
    try {
      migrated=legacy?.getItem(migrationFlag)==='1';
      if(legacy) for(let i=0;i<legacy.length;i++){
        const key=legacy.key(i);
        if(key?.startsWith('mf:')&&key!==migrationFlag&&!key.startsWith(recoveryPrefix)){
          const v=legacy.getItem(key);if(v!==null)old.set(key,v);
        }
      }
    } catch {this.fallback=undefined;}
    try {
      if(!idb)throw Error('IndexedDB unavailable');
      const db=await new Promise<IDBDatabase>((ok,fail)=>{
        const req=idb.open(database,1);
        let ended=false;
        const timer=setTimeout(()=>{ended=true;fail(Error('Database opening timed out'));},5000);
        req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(table))req.result.createObjectStore(table);};
        req.onerror=()=>{clearTimeout(timer);ended=true;fail(req.error??Error('Database blocked'));};
        req.onblocked=()=>{clearTimeout(timer);ended=true;fail(Error('Database blocked'));};
        req.onsuccess=()=>{clearTimeout(timer);if(ended)req.result.close();else ok(req.result);};
      });
      opened=db;
      const journals=readRecoveryFiles(this.fallback),resolved:RecoveryFile[]=[];
      const conflicts:RecoveryFile[]=[];
      let recovered=0;
      const values=await new Promise<Map<string,string>>((ok,fail)=>{
        let tx:IDBTransaction;
        try{tx=journals.length?db.transaction(table,'readwrite',{durability:'strict'}):db.transaction(table,'readwrite');}
        catch{tx=db.transaction(table,'readwrite');}
        const store=tx.objectStore(table);
        const keys=store.getAllKeys(), records=store.getAll();
        const timer=setTimeout(()=>{try{tx.abort();}catch{}fail(Error('Database read timed out'));},10000);
        const data=new Map<string,string>();
        records.onsuccess=()=>{
          if(keys.readyState!=='done')return;
          for(let i=0;i<keys.result.length;i++){
            const k=keys.result[i],v=records.result[i];
            if(typeof k==='string'&&typeof v==='string')data.set(k,v);
          }
          if(!data.has(schema)){
            if(migrated){tx.abort();return;}
            // Atomic one-time copy. Keep the original localStorage records
            // untouched for recovery, and never re-import them afterward.
            for(const [k,v] of old)if(!data.has(k)){store.put(v,k);data.set(k,v);}
            store.put('1',schema);data.set(schema,'1');
          }
          // Reconcile inside the same read/write transaction as the read.
          // No other tab can change the baseline between checking and applying.
          for(const file of journals){
            if(!file.journal){conflicts.push(file);continue;}
            const decision=recoveryDecision(data,file.journal);
            if(decision==='conflict'){conflicts.push(file);continue;}
            if(decision==='restore'){
              for(const [key,,,value] of file.journal.rows){
                if(value===null){store.delete(key);data.delete(key);}
                else {store.put(value,key);data.set(key,value);}
              }
              recovered++;
            }
            resolved.push(file);
          }
        };
        tx.oncomplete=()=>{clearTimeout(timer);ok(data);};
        tx.onabort=tx.onerror=()=>{clearTimeout(timer);fail(tx.error??Error('Migration failed'));};
      });
      if(!values.has(schema)){db.close();throw Error('Database initialization failed');}
      values.delete(schema);
      this.db=db;
      this.values=values;this.baseline=new Map(values);
      this.mode='indexeddb';
      this.recovered=recovered;this.recoveries=conflicts;
      for(const file of resolved)removeRecoveryFile(this.fallback,file);
      db.onversionchange=()=>{db.close();this.db=undefined;this.error='Save database changed · Export before reloading';this.onChange();};
      try{legacy?.setItem(migrationFlag,'1');}catch{}
    }catch{
      // Do not open a stale pre-migration copy and silently replace a newer
      // IndexedDB campaign if the primary database temporarily fails.
      opened?.close();
      this.recoveries=readRecoveryFiles(this.fallback);
      if(migrated||opened||this.recoveries.length){this.mode='blocked';this.error='Save database unavailable · Please retry';}
      else {
        this.values=old;this.baseline=new Map(old);
        this.mode=this.fallback?'local':'memory';
      }
    }
    this.onChange();
  }
  setMany(entries:Entry[]) {
    if(this.mode==='blocked'||this.mode==='loading')return;
    for(const [key,value] of entries){
      if(this.getItem(key)===value)continue;
      if(value===null)this.values.delete(key);else this.values.set(key,value);
      this.pending.set(key,value);
    }
    if(this.pending.size&&!this.error)void this.kick();
    if(this.journaled)this.checkpoint();
    this.onChange();
  }
  private kick():Promise<boolean>{
    if(this.flight)return this.flight;
    if(!this.pending.size)return Promise.resolve(!this.error&&this.mode!=='memory'&&this.mode!=='blocked');
    if(this.mode==='memory'||this.mode==='blocked'){
      this.error='Not saved · Export a backup';this.onChange();return Promise.resolve(false);
    }
    const writes=[...this.pending];
    this.flightWrites=new Map(writes);
    let conflict=false;
    const task=async()=>{
      try{
        if(this.mode==='indexeddb'){
          if(!this.db)throw Error('Database closed');
          await new Promise<void>((ok,fail)=>{
            const tx=this.db!.transaction(table,'readwrite'),store=tx.objectStore(table);
            // Detect stale tabs instead of overwriting their newer progress.
            let left=writes.length;
            for(const [key,value] of writes){
              const req=store.get(key);
              req.onsuccess=()=>{
                if((req.result??null)!==(this.baseline.get(key)??null)&&(req.result??null)!==value){
                  conflict=true;tx.abort();return;
                }
                if(--left===0)for(const [k,v] of writes)if(v===null)store.delete(k);else store.put(v,k);
              };
            }
            tx.oncomplete=()=>ok();
            tx.onabort=tx.onerror=()=>fail(tx.error??Error('Commit aborted'));
          });
        }else{
          const storage=this.fallback;if(!storage)throw Error('Local storage unavailable');
          for(const [k] of writes)if(storage.getItem(k)!==(this.baseline.get(k)??null)){conflict=true;throw Error('Conflict');}
          const applied:Entry[]=[];
          try{
            for(const [k,v] of writes){
              applied.push([k,storage.getItem(k)]);
              if(v===null)storage.removeItem(k);else storage.setItem(k,v);
            }
          }catch(e){
            for(const [k,v] of applied.reverse())try{if(v===null)storage.removeItem(k);else storage.setItem(k,v);}catch{}
            throw e;
          }
        }
        for(const [k,v] of writes){
          if(v===null)this.baseline.delete(k);else this.baseline.set(k,v);
          if(this.pending.get(k)===v)this.pending.delete(k);
        }
        this.error='';
        return true;
      }catch{
        this.error=conflict?'Another tab changed these saves · Export before reloading':'Save failed · Export a backup';
        return false;
      }
    };
    this.flight=task().then(ok=>{
      this.flight=undefined;this.flightWrites.clear();
      if(this.journaled||!ok)this.checkpoint();
      this.onChange();
      if(ok&&this.pending.size)void this.kick();
      return ok;
    });
    this.onChange();
    return this.flight;
  }
  /** Call synchronously before suspension/reload. Journaling failure never
   * discards the queued IndexedDB write or an older recovery checkpoint. */
  checkpoint():boolean{
    if(!this.pending.size){
      if(this.journaled){try{this.fallback?.removeItem(this.recoveryKey);}catch{}}
      this.journaled=false;this.checkpointProblem='';return true;
    }
    if(this.mode!=='indexeddb')return false;
    try{
      if(!this.fallback)throw Error('Local storage unavailable');
      const raw=encodeRecovery(recoveryJournal(this.baseline,this.pending,this.flightWrites));
      this.fallback.setItem(this.recoveryKey,raw);
      this.journaled=true;this.checkpointProblem='';
      return true;
    }catch{
      this.checkpointProblem='Recovery copy unavailable · Keep this page open until saved';
      return false;
    }
  }
  /** Read retained journals without mixing them into normal profile data. */
  recoveryExport(){
    return {format:'mathematica-factory-recovery',schema:1,created:new Date().toISOString(),
      files:this.recoveries.map(f=>({key:f.key,raw:f.raw}))};
  }
  dismissRecovery(index:number):boolean{
    const file=this.recoveries[index];
    if(!file||!removeRecoveryFile(this.fallback,file))return false;
    this.recoveries.splice(index,1);this.onChange();return true;
  }
  async flush(){
    if(this.mode==='memory'||this.mode==='blocked'||this.mode==='loading')return false;
    while(this.pending.size||this.flight){
      if(!await this.kick())return false;
    }
    return !this.error;
  }
  /** Bound UI waiting without cancelling or discarding an active write. */
  async flushWithin(ms:number):Promise<boolean>{
    let timer:ReturnType<typeof setTimeout>|undefined;
    try{return await Promise.race([this.flush(),new Promise<boolean>(resolve=>{timer=setTimeout(()=>resolve(false),ms);})]);}
    finally{if(timer!==undefined)clearTimeout(timer);}
  }
  // Old records were retained for recovery; an explicitly deleted profile
  // should not be left in the legacy store after its primary delete commits.
  removeLegacy(prefix:string) {
    if(this.mode!=='indexeddb'||!this.fallback)return;
    try{
      const keys=Array.from({length:this.fallback.length},(_,i)=>this.fallback!.key(i));
      for(const k of keys)if(k?.startsWith(prefix))this.fallback.removeItem(k);
      const old=JSON.parse(this.fallback.getItem(profileIndex)??'null');
      if(Array.isArray(old))this.fallback.setItem(profileIndex,JSON.stringify(old.filter(p=>p?.key!==prefix)));
    }catch{}
  }
}
