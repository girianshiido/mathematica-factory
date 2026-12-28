import assert from 'node:assert/strict';
import {factoryTracks,reconcileMusic,selectSong,validMusicSave,audioAssetCount} from './src/music-rewards';
import {addAwards,goldenStarTotal,frontierKey,migrateAchievements,type AchievementLedger} from './src/achievements';
import {activeOrderKey,retiredCampaignKey} from './src/campaign5';
import {campaign6213} from './src/campaign6213';
import {levels} from './src/game';
import {firstDay} from './src/daily';
import {makeBackup,parseBackup} from './src/backups';

export function runMusicRewardsTests(){
  let state=reconcileMusic(undefined,0).state;
  assert.equal(state.selected,'factory');assert.equal(selectSong(state,'recurrence'),undefined);
  assert.equal(audioAssetCount,7);
  for(const [count,expected] of [[4,[]],[5,['recurrence']],[14,[]],[15,['complex-orbit']],[29,[]],[30,['matrix-horizon']]] as const){
    const r=reconcileMusic(state,count);assert.deepEqual(r.unlocked.map(t=>t.id),expected);state=r.state;
  }
  assert.equal(state.selected,'factory','unlock does not change song');
  state=selectSong(state,'matrix-horizon')!;
  assert.equal(state.selected,'matrix-horizon');
  assert.equal(selectSong(state,'nonexistent'),undefined);
  assert.deepEqual(reconcileMusic(state,2),{state,unlocked:[]},'old awards remain permanent after score changes');
  assert.deepEqual(reconcileMusic(undefined,30).unlocked.map(t=>t.id),factoryTracks.slice(1).map(t=>t.id));
  assert(!validMusicSave({goldenHigh:2,selected:'recurrence'}));
  assert(!validMusicSave({goldenHigh:Infinity,selected:'factory'}));
  assert(!validMusicSave({goldenHigh:30,selected:'x'}));
  const ledger:AchievementLedger={};
  const index=[...campaign6213.keys()][0];
  const current=activeOrderKey(index),retired=retiredCampaignKey(index);
  assert.notEqual(current,retired);
  addAwards(ledger,current,1);assert.equal(goldenStarTotal(ledger),0);
  addAwards(ledger,current,2);addAwards(ledger,current,2);
  assert.equal(goldenStarTotal(ledger),1,'replay must not duplicate');
  addAwards(ledger,retired,3);assert.equal(goldenStarTotal(ledger),1,'replaced edition is same logical order');
  addAwards(ledger,'daily'+firstDay,3);addAwards(ledger,frontierKey(0),3);
  assert.equal(goldenStarTotal(ledger),3);
  addAwards(ledger,'build[custom]',3);addAwards(ledger,'daily2026-02-31',3);
  assert.equal(goldenStarTotal(ledger),3,'invalid dates and custom orders excluded');
  const profile={name:'Music test',active:0,legacy:0,stars:0,completed:0,last:0};
  const backup=makeBackup(profile,[['music',JSON.stringify(state)]]);
  assert.deepEqual(JSON.parse(parseBackup(JSON.stringify(backup)).entries[0][1]),state);
  backup.entries[0][1]=JSON.stringify({goldenHigh:0,selected:'matrix-horizon'});
  assert.throws(()=>parseBackup(JSON.stringify(backup)),/Invalid save entry: music/);
  console.log('Soundtrack rewards: exact milestones, persistent unlocks, distinct golden stars, locked selection and backup validation passed.');
}
