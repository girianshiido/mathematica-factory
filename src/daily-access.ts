import {firstDay,validDate} from './daily';
import {layout,type Cell,type Mission} from './game';
import {terminals} from './inputs';
import {revisionFloor} from './revisions';
import {recordOf,type Result} from './scoring';

export type DailySave=Result&{cells?:Cell[];count?:number;dailyAttempted?:boolean};
export type DailyStatus='available'|'started'|'solved'|'missed'|'future';
export const dailyFloor=(m:Mission)=>m.task?terminals(m.task):m.lanes?revisionFloor(m):layout(-2);
const terminalSignature=(cells:readonly Cell[])=>cells.map(c=>[c.id,c.lane??0,c.x,c.y,c.dir,c.res??'',!!c.flip].join(':')).sort().join('|');

/** A visit is not a construction attempt. For pre-6.3.12 saves, retain actual
 * equipment, moved terminals and recorded deliveries, but not pristine floors.
 * Once recorded on its own civil date, even undoing/clearing a floor preserves access. */
export function dailyWasAttempted(s?:DailySave|null,initial?:readonly Cell[]):boolean{
  if(!s)return false;
  if(recordOf(s)!==undefined||s.dailyAttempted===true)return true;
  if(s.dailyAttempted===false)return false;
  return !!((s.count??0)>0||s.cells?.some(c=>c.id!=='hub'&&c.id!=='feed')||
    (initial&&s.cells&&terminalSignature(s.cells)!==terminalSignature(initial)));
}
export function dailyStatus(date:string,today:string,s?:DailySave|null,initial?:readonly Cell[]):DailyStatus{
  if(!validDate(date)||date<firstDay||date>today)return 'future';
  if(recordOf(s??undefined)!==undefined)return 'solved';
  if(dailyWasAttempted(s,initial))return 'started';
  return date===today?'available':'missed';
}
export const dailyPlayable=(status:DailyStatus)=>status==='available'||status==='started'||status==='solved';
export function playableMonths(today:string,dates:Iterable<string>):string[]{
  return [...new Set([today.slice(0,7),...[...dates].filter(d=>validDate(d)&&d>=firstDay&&d<=today).map(d=>d.slice(0,7))])].sort();
}
