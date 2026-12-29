/** A small, synchronous handoff journal for committed edits whose IndexedDB
 * transaction may still be in flight when a mobile browser suspends the page.
 * This is not a second save database. It is local-only, bounded and removed
 * only after its complete transaction has been durably reconciled. */
export const recoveryPrefix='mf:recovery:v1:';
export const recoveryLimit=2_000_000; // UTF-16 characters, before browser quota.
export type RecoveryValue=string|null;
export type RecoveryRow=[key:string,before:RecoveryValue,inFlight:RecoveryValue,after:RecoveryValue];
export type RecoveryJournal={version:1;created:number;rows:RecoveryRow[]};
export type RecoveryFile={key:string;raw:string;journal?:RecoveryJournal};
const validKey=(key:unknown):key is string=>typeof key==='string'&&key.startsWith('mf:')&&!key.startsWith(recoveryPrefix)&&key!=='mf:storage:v1'&&key.length<=4096;
const validValue=(value:unknown):value is RecoveryValue=>value===null||typeof value==='string';
export function recoveryJournal(baseline:ReadonlyMap<string,string>,pending:ReadonlyMap<string,RecoveryValue>,flight:ReadonlyMap<string,RecoveryValue>,created=Date.now()):RecoveryJournal{
  return {version:1,created,rows:[...pending].map(([key,after])=>{
    const before=baseline.get(key)??null;
    return [key,before,flight.has(key)?flight.get(key)!:before,after];
  })};
}
export function encodeRecovery(journal:RecoveryJournal):string{
  const raw=JSON.stringify(journal);
  if(raw.length>recoveryLimit)throw Error('Recovery journal exceeds its limit');
  return raw;
}
export function decodeRecovery(raw:string):RecoveryJournal|undefined{
  if(raw.length>recoveryLimit)return;
  try{
    const j=JSON.parse(raw);
    if(j?.version!==1||!Number.isSafeInteger(j.created)||j.created<0||!Array.isArray(j.rows)||!j.rows.length||j.rows.length>20000)return;
    const seen=new Set<string>();
    for(const row of j.rows){
      if(!Array.isArray(row)||row.length!==4||!validKey(row[0])||seen.has(row[0])||!row.slice(1).every(validValue))return;
      if(row[3]!==null)JSON.parse(row[3]); // game records are JSON strings
      seen.add(row[0]);
    }
    return j;
  }catch{return;}
}
export function readRecoveryFiles(storage:Storage|undefined):RecoveryFile[]{
  if(!storage)return [];
  const files:RecoveryFile[]=[];
  try{
    for(let i=0;i<storage.length;i++){
      const key=storage.key(i);if(!key?.startsWith(recoveryPrefix))continue;
      const raw=storage.getItem(key);if(raw!==null)files.push({key,raw,journal:decodeRecovery(raw)});
    }
  }catch{}
  return files.sort((a,b)=>(a.journal?.created??Infinity)-(b.journal?.created??Infinity)||a.key.localeCompare(b.key));
}
export type RecoveryDecision='already-saved'|'restore'|'conflict';
/** Match a whole known transactional state, rather than allowing a patchwork
 * of independently matching keys. The DB may have committed the captured
 * in-flight transaction before suspension, but nothing else is authorized. */
export function recoveryDecision(values:ReadonlyMap<string,string>,journal:RecoveryJournal):RecoveryDecision{
  const matches=(position:1|2|3)=>journal.rows.every(row=>(values.get(row[0])??null)===row[position]);
  if(matches(3))return 'already-saved';
  return matches(1)||matches(2)?'restore':'conflict';
}
export function removeRecoveryFile(storage:Storage|undefined,file:RecoveryFile):boolean{
  try{
    // A living tab could have refreshed its journal while this tab recovered.
    // Never delete a newer, unexamined revision.
    if(!storage)return false;
    const current=storage.getItem(file.key);
    if(current===null)return true;
    if(current!==file.raw)return false;
    storage.removeItem(file.key);return true;
  }catch{return false;}
}
