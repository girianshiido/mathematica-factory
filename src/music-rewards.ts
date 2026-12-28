/** Cosmetic, non-consumable milestones, independent of research and hints. */
export const factoryTracks=[
  {id:'factory',title:'Factory Theme',threshold:0,description:'Original workshop soundtrack'},
  {id:'recurrence',title:'Recurrence',threshold:5,description:'Warm modular sequences'},
  {id:'complex-orbit',title:'Complex Orbit',threshold:15,description:'Spacious electronic atmosphere'},
  {id:'matrix-horizon',title:'Matrix Horizon',threshold:30,description:'Retro-futurist rhythms'},
] as const;
export type Song=typeof factoryTracks[number];
export type FactoryTrack=Song['id'];
export type MusicRewardSave={goldenHigh:number;selected:FactoryTrack};
export const audioAssetCount=factoryTracks.length+3; // title, ambience, effects
const validCount=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0&&n<=20000;
export function validMusicSave(value:unknown):value is MusicRewardSave{
  if(!value||typeof value!=='object'||Array.isArray(value))return false;
  const v=value as Partial<MusicRewardSave>;
  return validCount(v.goldenHigh)&&factoryTracks.some(t=>t.id===v.selected&&t.threshold<=v.goldenHigh!);
}
export function reconcileMusic(value:unknown,gold:number){
  const prior=validMusicSave(value)?value:{goldenHigh:0,selected:'factory' as const};
  const goldenHigh=Math.max(prior.goldenHigh,validCount(gold)?gold:0);
  return {state:{goldenHigh,selected:prior.selected},unlocked:factoryTracks.filter(t=>t.threshold>prior.goldenHigh&&t.threshold<=goldenHigh)};
}
export function selectSong(state:MusicRewardSave,id:string):MusicRewardSave|undefined{
  const track=factoryTracks.find(t=>t.id===id&&t.threshold<=state.goldenHigh);
  return track?{...state,selected:track.id}:undefined;
}
