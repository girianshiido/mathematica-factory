import assert from 'node:assert/strict';
import { FactoryStorage,profileIndex } from './src/storage';
import { makeBackup,parseBackup } from './src/backups';
import { mapProjection,mapPoint,cameraView,cameraFromView } from './src/minimap';
import type { Cell } from './src/game';

class Local implements Storage {
  private m=new Map<string,string>();
  limit=Infinity;
  get length(){return this.m.size;}
  key(i:number){return [...this.m.keys()][i]??null;}
  getItem(k:string){return this.m.get(k)??null;}
  setItem(k:string,v:string){
    if(v.length>this.limit)throw Error('QuotaExceededError');
    this.m.set(k,v);
  }
  removeItem(k:string){this.m.delete(k);}
  clear(){this.m.clear();}
}
export async function runStorageTests(){
  const local=new Local(),key='mf:1:map0';
  const cells:Cell[]=[{id:'hub',x:200,y:-10,dir:0},{id:'src',x:199,y:-10,dir:0,res:'1'}];
  const value=JSON.stringify({cells,count:0,done:false});
  local.setItem(key,value);
  const a=new FactoryStorage();await a.open(undefined,local);
  assert.equal(a.mode,'local');assert.equal(a.getItem(key),value);
  a.setMany([[key,'{"test":1}'],[profileIndex,'[]']]);assert(await a.flush());
  assert.equal(local.getItem(key),'{"test":1}');
  const b=new FactoryStorage();await b.open(undefined,local);
  a.setMany([[key,'{"test":2}']]);assert(await a.flush());
  b.setMany([[key,'{"test":3}']]);assert(!await b.flush());
  assert.match(b.error,/Another tab/);assert.equal(local.getItem(key),'{"test":2}');assert.equal(b.getItem(key),'{"test":3}');
  local.limit=10;
  a.setMany([[key,'{"test":123456789012345}'],[profileIndex,'[1]']]);assert(!await a.flush());
  assert.equal(local.getItem(key),'{"test":2}');assert.equal(local.getItem(profileIndex),'[]');
  local.limit=Infinity;assert(await a.flush());assert.equal(local.getItem(profileIndex),'[1]');
  local.setItem('mf:storage:v1','1');
  const blocked=new FactoryStorage();await blocked.open(undefined,local);assert.equal(blocked.mode,'blocked');
  const profile={name:'Test',last:1,completed:0,active:0,legacy:0,stars:0};
  const backup=makeBackup(profile,[['map0',JSON.stringify({...JSON.parse(value),viewpoints:[{name:'Assembly',view:{x:-800,y:6,s:38}}]})],['hints','{}'],['labels','false'],['graphics','"economy"'],['compactHUD','true'],['landscapeHUD','false'],['lastCampaign','90']]);
  assert.deepEqual(parseBackup(JSON.stringify(backup)).entries,backup.entries);
  assert.throws(()=>parseBackup(JSON.stringify({...backup,entries:[['lastCampaign','224']]})));
  assert.throws(()=>parseBackup(JSON.stringify({...backup,entries:[['landscapeHUD','1']]})));
  assert.throws(()=>parseBackup(JSON.stringify({...backup,entries:[...backup.entries,backup.entries[0]]})));
  assert.throws(()=>parseBackup(JSON.stringify({...backup,entries:[['map0',JSON.stringify({cells:[...cells,cells[0]],done:false,count:0})]]})));
  assert.throws(()=>parseBackup(JSON.stringify({...backup,entries:[['contract24',value]]})));
  const p=mapProjection(cells,160,100);
  assert.deepEqual(mapPoint(p,p.left+200*p.scale,p.top-10*p.scale),{x:200,y:-10});
  const cam={x:150,y:240,s:30},view=cameraView(cam,375,667),rotated=cameraFromView(view,667,375);
  assert.deepEqual(cameraView(rotated,667,375),view);
  console.log('Save fallback, atomic rollback, stale-tab protection, blocked primary, validated backup and minimap projection tests passed.');
}
