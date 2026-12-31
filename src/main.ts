import {tutorialId,tutorialLessons,tutorialTools,tutorialLayout,tutorialInstruction,tutorialTargetReady} from './tutorial';
import {foundationToolAllowed,foundationUnlocks,foundationProgress,foundationLicences} from './onboarding';
import {drawnBeltMode,previewInlets,previewConnection,beltPreviewInlets,nextTile} from './build-feedback';
import {layoutDelta,replayLayout,type LayoutDelta} from './history';
import {FloorPreview,viewportTiles} from './spatial';
import {machineReading} from './machine-reading';
import {isCapacityPilot,preCapacityRegime} from './pilot-capacity637';
import {factoryTracks,reconcileMusic,selectSong,audioAssetCount,type Song,type MusicRewardSave} from './music-rewards';
import {labEntry,labEntries,labGroups,labGroupOf,labGroupEntries,labHasWork,labResume,labGroupSection,nextUnfinishedLab} from './lab-navigation';
import {dailyFloor,dailyWasAttempted,dailyStatus,dailyPlayable,playableMonths,type DailyStatus} from './daily-access';
import {inputSymbol,inputSymbols,stationSymbol} from './input-symbols';
import {FactoryAudio,audioGesture,audioDefaults,readAudioPreferences,writeAudioPreferences,localActivity,type AudioChannel,type Cue} from './sound';
import {pilot6214,pilot6214Key} from './pilot6214';
import {campaign6213,campaign6213Key} from './campaign6213';
import {foundationCampaign,foundationKey} from './foundations';
import {priorPilotCommissioned,synthesisIndex,largeFoundryIndex,commissioned,synthesisResults,grandfatherAccess,worldRequirement,phaseDemandDelta} from './campaign-path';
import {LoadTrial,loadScenarios,loadTrialName,supportsCapacityTrial,supportsLoadTrial,betterLoadTrial,loadTrialView,retiredCapacityTrial,type LoadTrialRecord} from './load-trials';
import {signalExchange} from './signal-exchange';
import {processingTicks,processingName,timingCurrent,quotaCeiling} from './timing';
import {masteryChallenge} from './mastery';
import {achievements,achievementTotals,engineeringAchievementTotals,engineeringAwardMask,validMasteryEvidence,goldenStarTotal,achievementLabel,awardCount,frontierKey,migrateAchievements,addAwards,completedAwards,type AchievementLedger,type MasteryEvidence} from './achievements';
import {dualModes,dualArity,pipelineModes,constantModes,constantFormula,constantDefault,processorConstants,processorModes,processorProblem,isProcessor} from './processors';
import {repriceWorkshop} from './plans';
import {logisticsOrders, logisticsRevisionOrders, currentLogisticsList, logisticsFloor, workshopOrders, extendWorkshop, logisticsFamilies, groupSize, regimeSpec, floorProblem, buildable, rate60, customerText} from './logistics';
import {analyzeOptimization} from './optimization-report';
import { technologies, logisticsLicences, licenceAllowed, researchRefund, researchWallet, researchBreakdown, researchEarned, researchSpent, researchBalance, researchProblem, buyResearch, researchComplete, technologyModeFor, technologyModeText, technologyAllowed, machineTechnology, arrayAllowed, type TechnologyMode, type Research } from './research';
import { growthId, growthSlot, growthOrders, growthStages, validGrowthStage, growthFloor, growSite, recordMilestone, reviewMilestone, reviewSlot, type GrowthProgress } from './growth';
import { type Blueprint, blueprintArray, blueprintCells, blueprintLimit, blueprintRestriction, createBlueprint, dimensions, normalizeBlock, pasteBlock, rotateBlock, validBlueprints } from './blueprints';
import { type FlowMetric, type FlowCause, flowRank, rankDepots, weakestDiagnosticWindow } from './diagnostics';
import { type EngineeringArchive, archiveEngineering, betterIndustrialRate, bestReserveRecord, distinctions, engineeringGoals, reserveScore, reserveQuotas, sourceCount } from './engineering';
import { controlGroups, controlIds, controlUnlocked, controlSetting, modeCount, statefulIds, comparisons, comparisonNames, comparisonMode, isComparison, comparisonChoice, comparisonUnlocked, visibleControlIds } from './control';
import { industrialProjects, industrialOrders, industrialUnlocked } from './industrial';
import { ProductionTest, quotaRate, windowTicks, windowCount, type ProductionRecord, supportsBenchmark, speedRate, minCount, speedTier, compactTarget, isBetterProduction, sampleTicks, benchmarkCadence, testedWindows, commissionVersion } from './production';
import { FactoryStorage, profileIndex, type Entry } from './storage';
import { makeBackup, parseBackup, serializeBackup, backupLimit, type Backup } from './backups';
import { mapProjection, mapPoint, drawMinimapBase, drawMinimapOverlay, cameraView, cameraFromView, validView, type View, type MapProjection } from './minimap';
import { Certification, validationVersion } from './certification';
import { archivePlan, compactSave, materialize, savedLayout, cloneCells, costOf, unpack, type SavedPlan } from './plans';
import { relocateCell, depotAt, alignLine, extendPlant, sameTile, constructionLimit, blockCells, translateBlock, deleteBlock } from './floor';
import { balance, buy, dailyWins, hintsFor, type Purchases, type Tier } from './hints';
import {freshEconomy,migrateEconomy,advanceEconomy,hintGrants,hintRates,earnedSince,type RewardProgress,type RewardEconomy} from './economy';
import { isFixed, terminals, asValue, batchValue, type BatchDiagnostic, type BatchFault } from './inputs';
import {
  firstDay,
  todayISO,
  validDate,
  position,
  dayOffset,
  monthGrid,
  shiftMonth,
} from './daily';
import { PROBES, sections, integerSectionCount, labIds, probeError, query } from './laboratory';
import {mysteryJournal,comparisonPair,compareObservations,observedTest} from './mystery-journal';
import { revised, revisionKey, revisionFloor } from './revisions';
import { campaign5, campaign5Key, campaign5Floor, activeOrderKey, activeMission, retiredCampaignKey } from './campaign5';

import {goldenStar, recordOf, currentRecordOf, campaignScores, currentScores, visibleOrder, regrade, scoreVersion, type ScoreSummary, type Result } from './scoring';
import { progressOf, grade, rating, twoStar, orderKey } from './contracts';
import { notation, arrayFrame, plot } from './notation';
import { type V, type Kind, make, q, str, eq, source as simSource } from './math';
import {
  type Cell,
  type Mission,
  Factory,
  levels,
  baseOrders,
  industrialStart,
  logisticsStart, logisticsRevisionStart, workshopStart, signalStart,
  industrialEnd,
  labSlotIndex,
  lab628Orders,
  lab629Orders,
  lab6210Orders, logistics6212Orders, logistics6320Orders, logistics6212Key,
  labSlotNumber,
  sandbox,
  daily,
  exact,
  catalog,
  cellInputSides, cellOutputs, beltInlet,
  domains,
  symbols,
  resources,
  filters,
  layout,
  key,
  dx,
  dy,
} from './game';
import { paint, drawBeltPreview, icon, clearArtCaches, useVectorArt, vectorArtActive, releaseCanvas, type Graphics } from './art';
import { startFrameLoop } from './frame-loop';
let audioStorage:Storage|undefined;
try{audioStorage=window.localStorage;}catch{}
const soundscape=new FactoryAudio(readAudioPreferences(audioStorage));
const $ = (id: string) => document.getElementById(id)!;
const world = $('world') as HTMLCanvasElement,
  ctx = world.getContext('2d')!,
  modal = $('modal') as HTMLDialogElement;
const paths: Record<string, string> = {
  trophy: 'M8 3h8v7a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4M12 14v4M8 21h8M9 18h6v3',
  star: 'm12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1z',
  target: 'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l8-8M17 4h3v3',
  link: 'M10 7l2-2a5 5 0 0 1 7 7l-4 4a5 5 0 0 1-7 0M14 17l-2 2a5 5 0 0 1-7-7l4-4a5 5 0 0 1 7 0',
  campaign: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
  down: 'M6 9l6 6 6-6',
  install: 'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',
  update: 'M20 10a8 8 0 00-14-4L3 9m0-6v6h6M4 14a8 8 0 0014 4l3-3m0 6v-6h-6',
  help: 'M22 12a10 10 0 11-20 0 10 10 0 1120 0M9 9a3 3 0 116 0c0 3-3 2-3 5m0 3v.2',
  volume: 'M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',
  muted: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  settings: 'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 11-4 0 2 2 0 114 0M17 17a2 2 0 11-4 0 2 2 0 114 0',
  pause: 'M7 5h3v14H7zM14 5h3v14h-3z',
  play: 'M6 4l13 8-13 8z',
  flag: 'M5 22V4q4-3 8-1t7 0v11q-3 2-7 0t-8 1',
  bulb: 'M9 17c0-4-4-4-4-9a7 7 0 0114 0c0 5-4 5-4 9zM10 21h4',
  speed: 'M3 18a10 10 0 1118 0H3zM12 14l5-6M13 14a1 1 0 11-2 0 1 1 0 112 0',
  machine: 'M3 21V10l7-5v6l7-5v5h1l1-8h2v18zM7 16h1m4 0h1m4 0h1',
  pan: 'M8 13V5a1.5 1.5 0 013 0v6-8a1.5 1.5 0 013 0v8-6a1.5 1.5 0 013 0v7-4a1.5 1.5 0 013 0v7q0 7-7 7-4 0-7-5l-3-5q0-3 3-1z',
  more: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17h7m-3.5-3v7',
  erase: 'M3 6h18M9 6V3h6v3m-10 0 2 15h10l2-15M10 10v7m4-7v7',
  rotate: 'M20 11a8 8 0 1 0-8 9q5 0 7-4M20 4v7h-7',
  duplicate: 'M8 8h13v13H8zM15 5V3H3v12h2',
  deleteBlock: 'M3 7V3h4M17 3h4v4M21 17v4h-4M7 21H3v-4M7 9h10M9 9l1 8h4l1-8M10 7h4',
  moveBlock: 'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',
  undo: 'M9 5l-6 6 6 6M3 11h11q7 0 7 8',
  redo: 'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  fit: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M9 9h6v6H9z',
  close: 'M5 5l14 14m0-14L5 19',
  box: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10',
  daily: 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 15l2 2 4-4',
  edit: 'M3 21l5-1 13-13-4-4L4 16zM14 6l4 4',
};
const svg = (id: string) =>
  '<svg viewBox="0 0 24 24" fill="' +
  (['pause', 'play'].includes(id) ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  paths[id] +
  '"/></svg>';
const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const btn = (a: string, html: string, t = '', cl = '') =>
  '<button class="' +
  cl +
  '" data-a="' +
  a +
  '" ' +
  (t ? 'title="' + t + '" aria-label="' + t + '"' : '') +
  '>' +
  html +
  '</button>';
const ib = (a: string, t: string) => btn(a, svg(a), t);
const iconCache = new Map<string, string>();
const img = (id: string, res = '2', dir = 0) => {
  const key = [id, res, dir].join(':');
  if (!iconCache.has(key)) {
    const data=icon(id,res,dir);
    if(data&&data!=='data:,')iconCache.set(key,data);
  }
  const image=iconCache.get(key);
  return image?'<img alt="" src="'+image+'">':'<span class="machine-icon-fallback" aria-hidden="true">'+esc(id==='src'?res:catalog[id]?.[1]??'?')+'</span>';
};
let toastId = 0;
function toast(s: string, duration=2700) {
  $('toast').hidden = false;
  $('toast').textContent = s;
  clearTimeout(toastId);
  toastId = window.setTimeout(() => ($('toast').hidden = true), duration);
}
function show(title: string, s: string) {
  soundscape.setActivity(0);
  heldPanKeys.clear();
  cancelCopy();
  cancelRelocation();
  closeInspect();
  $('toast').hidden = true;
  modal.innerHTML =
    '<div class="sectiontop"><h2>' +
    esc(title) +
    '</h2>' +
    btn('close', svg('close'), 'Close', 'close') +
    '</div>' +
    s;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function hide() {
  modal.close();
}
const version = '6.4.2';
let reviewingGrowth:number|undefined;
let prefix = 'mf:1:';
type Save = Result & {
  seed?: number;
  view?: View;
  viewpoints?: {name:string;view:View}[];
  plan?: SavedPlan;
  masteryEvidence?:MasteryEvidence;
  compactBest?: number;
  production?: ProductionRecord;
  engineering?:EngineeringArchive;
  loadTrial?:LoadTrialRecord;
  growth?:GrowthProgress;
  commissionVersion?:number;
  probes?: number[][];
  dailyAttempted?: boolean;
  cells: Cell[];
  count: number;
};
const dataStore=new FactoryStorage();
function read<T>(id:string,def:T):T{
  try{return repriceWorkshop(JSON.parse(dataStore.getItem(prefix+id)??'null'))??def;}catch{return def;}
}
function write(id:string,v:unknown){dataStore.setMany([[prefix+id,JSON.stringify(v)]]);}
function refreshStorageStatus(){
  const warning=$('storeWarning');
  warning.hidden=!dataStore.warning;
  warning.textContent=dataStore.status;
  const label=document.getElementById('storageStatus');
  if(label)label.textContent=dataStore.status;
}
dataStore.onChange=refreshStorageStatus;
const floor = (i: number) => (i===-2?dailyFloor(mission):i === growthId ? growthFloor(mission.growthStage??0) : mission.task ? terminals(mission.task) : mission.logistics ? logisticsFloor(mission.logistics) : isV5() ? campaign5Floor(mission) : isRevised() ? revisionFloor(mission) : layout(i));
const fresh = (i: number): Save => ({ cells: floor(i), count: 0, done: false });
const isV5=()=>id>=0&&(pilot6214.has(id)&&slot===pilot6214Key(id)||campaign6213.has(id)&&slot===campaign6213Key(id)||campaign5.has(id)&&slot===campaign5Key(id)||foundationCampaign.has(id)&&slot===foundationKey(id));
const isRevised=()=>isV5()||id>=0&&revised.has(id)&&slot===revisionKey(id);

let tutorialStage:number|undefined;
let tutorialReturn:{id:number;slot:string;review?:number}|undefined;
let id = 0,
  mission: Mission = levels[0],
  slot = '',
  state: Save,
  sim: Factory,
  tool = 'belt',
  dir = 0,
  res = '2',
  speed = 1,
  lastSpeed = 1,
  phase = 0;
let undo: LayoutDelta[] = [],
  redo: LayoutDelta[] = [],
  labels = false,
  hover: Cell | undefined,
  selected: Cell | undefined;
let times: number[] = [],
  lastOutput: V[] = [];
let custom: Mission,
  customCode = '';
const cam = { x: 0, y: 0, s: 80 };
const arrowDirections = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
} as const;
type PanKey = keyof typeof arrowDirections;
const heldPanKeys = new Set<PanKey>();
let panKeyStart = 0;
let mouseFloor: Point | undefined;
const base = 80;
let mapMode:'auto'|'always'|'off'|'hidden'='auto',mapOverride:boolean|undefined;
let graphics:Graphics='auto',compactHUD=false,landscapeHUD=true,previousView:View|undefined;
const shortLandscape=()=>innerWidth>innerHeight&&innerHeight<=480;
const hudCollapsed=()=>shortLandscape()?landscapeHUD:compactHUD;
let miniProjection:MapProjection|undefined,mapLast=0,viewTimer:number|undefined;
let screenSize={width:innerWidth,height:innerHeight};

let floorCost=0;
const machineCount = () => costOf(state.cells);
type Profile = ScoreSummary & {
  key: string;
  name: string;
  last: number;
  completed: number;
  active: number;
  legacy: number;
  economy?:RewardEconomy;
  campaignPath?:boolean;
  guidedTools?:boolean;
  guided?: boolean;
  lab64?: boolean;
  dailySlot?: string;
  activeClassic?: boolean;
  campaign5?:boolean;
  activeEdition?:'current'|'revision4'|'original';
};
const indexKey = profileIndex;
let profiles: Profile[] = [],
  profile: Profile | undefined,
  home = true;
let achievementLedger:AchievementLedger={},achievementsDirty=false;
let musicReward:MusicRewardSave={goldenHigh:0,selected:"factory"},retroSongUnlocks:Song[]=[];
let visibleRecords:(number|undefined)[]=[],visibleGrades:number[]=[];
let campaignSynthesis:boolean[]=[];
let records: (number | undefined)[] = [], grades:number[] = [],
  tree = progressOf([]);
let industrialTimes:number[][]=[], industrialRejected:number[]= [];
let focusLane = 0,
  laneCounts: number[] = [],
  badLane = -1;
const introCells = layout(0);
introCells.push({ x: 2, y: 0, id: 'belt', dir: 0 });
const intro = new Factory(introCells, levels[0], () => {}, 3);
for (let i = 0; i < 15; i++) intro.step();
function writeIndex(){dataStore.setMany([[indexKey,JSON.stringify(profiles)]]);}
function scanProfiles() {
  try {
    const raw = dataStore.getItem(indexKey);
    if (raw) {
      profiles = JSON.parse(raw);
      let migrated = false;
      for (const p of profiles) {
        if (p.scoreVersion === scoreVersion) continue;
        const {records:scores,grades}=campaignScores(dataStore,p.key);
        regrade(p, scores,grades);
        const current=currentScores(dataStore,p.key);
        p.completed=current.records.filter(n=>n!==undefined).length;p.stars=current.grades.reduce((a,b)=>a+b,0);
        p.lab64 = true;
        migrated = true;
      }
      if (migrated) writeIndex();
      return;
    }
    const keys = dataStore.keys();
    if (keys.some((k) => k.startsWith('mf:1:'))) {
      const old = read('active', 0),
        current = old < 0 ? old : Math.floor(old / 5) * 32 + (old % 5);
      const has = Array.from({ length: 25 }, (_, i) => read<Save | undefined>('map' + i, undefined));
      const legacy = Math.max(0, Math.floor(current / 32), ...has.map((s, i) => (s ? Math.floor(i / 5) : 0)));
      profiles = [
        {
          name: 'Original factory',
          key: prefix,
          last: Date.now(),
          completed: has.filter(x=>recordOf(x)!==undefined).length,
          active: current,
          legacy,
          stars: 0,
          lab64: true,
        },
      ];
      const scores=campaignScores(dataStore,prefix);
      regrade(profiles[0],scores.records,scores.grades);
      const visible=currentScores(dataStore,prefix);profiles[0].completed=visible.records.filter(n=>n!==undefined).length;profiles[0].stars=visible.grades.reduce((a,b)=>a+b,0);
      writeIndex();
    }
  } catch {
    toast('Some save data could not be read. Export a backup.');
  }
}
let purchases: Purchases = {},
  solvedDays = new Set<string>(),growthCredits=0;
const rewardProgress=():RewardProgress=>({orders:tree.total,stars:Math.max((profile?.starCredits??0)*10,grades.reduce((sum,n)=>sum+n,0)),
  days:solvedDays.size,growth:growthCredits,unlocks:tree.open.slice(1).filter(Boolean).length,worlds:tree.totals.filter(n=>n===32).length});
const rewardEconomy=()=>profile?.economy??freshEconomy();
const grant=()=>hintGrants(rewardEconomy());
const credits = () => balance(grant().total, purchases);
function walletButton(action = 'wallet') {
  const n = credits();
  return btn(
    action,
    svg('bulb') + '<span>' + n + (n === 1 ? ' hint credit' : ' hint credits') + '</span>',
    '',
    'wallet-link',
  );
}
function ledger() {
  const g=grant(),e=rewardEconomy(),n=earnedSince(e),spent=g.total-credits();
  const line=(reason:string,value:number)=>'<div class="row"><span>'+reason+'</span><b>'+value+'</b></div>';
  const next=(current:number,step:number)=>step-current%step;
  show('Hint credits','<div class="wallet-total">'+svg('bulb')+credits()+' available</div>'+
    '<div class="ledger">'+line('Starting credits',g.start)+(e.legacy?line('Retained earlier grants',g.retained):'')+
      line('Every 10 orders',g.orders)+line('Every 30 stars',g.medals)+line('Every 4 daily wins',g.days)+
      line('Every 2 Frontier phases',g.growth)+line('New worlds · 1 each',g.unlocks)+line('Complete worlds · 3 each',g.worlds)+
      line('Spent on hints',-spent)+'</div>'+
    '<div class="output">Next credit · '+next(n.orders,hintRates.orders)+' more orders or '+next(n.stars,hintRates.stars)+' more record stars<br>'+
      'Daily calendar · '+next(n.days,hintRates.days)+' more distinct wins<br>Frontier · '+next(n.growth,hintRates.growth)+' more phases</div>'+
    (e.legacy?'<p class="lab-note">Earlier credits and purchases are preserved. New reward milestones count progress since the 6.3.8 update.</p>':'')+
    '<p>Campaign and Lab orders count once. Improving records earns only additional stars. Daily wins count once per date. Your hint purchases never affect stars.</p>'+
    '<div class="actions">'+btn('menu','Factory map','','outline')+btn('hint','Order details','','primary')+'</div>');
}
function hintBadge() {
  if(id===-3)return btn('hint',svg('bulb'),'Order details','hint-badge');
  const count = credits();
  return btn(
    'hint',
    svg('bulb') + '<span>' + count + '</span>',
    'Order details and hints · ' + costText(count),
    'hint-badge',
  );
}
function updateBadge() {
  const badge = $('order').querySelector('.hint-badge');
  if (badge) badge.outerHTML = hintBadge();
}
const tierName = (t: Tier) => (t === 1 ? 'Hint' : 'Advanced hint');
const costText = (n: number) => (n === 1 ? '1 credit' : n + ' credits');
const priced = () => id >= 0 || id === -2 || id===growthId;
const hintKey=()=>id===growthId?'growth-phase-'+(mission.growthStage??0):slot;
function option(t: Tier, m: Mission) {
  const owned = (purchases[hintKey()] ?? 0) & t;
  const title = tierName(t);
  if (owned)
    return (
      '<section class="hint-owned" data-tier="' +
      t +
      '"><div class="row"><b>' +
      title +
      '</b><small>Unlocked</small></div><p>' +
      esc(hintsFor(m)[t - 1]) +
      '</p></section>'
    );
  const affordable = credits() >= t;
  return btn(
    'offer' + t,
    '<span>' +
      title +
      '<small>' +
      (t === 1 ? 'A mathematical lead' : 'A construction method') +
      '</small></span><b>' +
      costText(t) +
      '</b>',
    '',
    'hint-option',
  ).replace('<button', affordable ? '<button' : '<button disabled');
}
function thresholds(m: Mission) {
  return '★★★ ≤ ' + m.par + ' · ★★ ≤ ' + twoStar(m);
}
function hintPanel() {
  const current = mission.lanes?.[focusLane] ?? mission;
  const caption = mission.lanes ? 'D' + (focusLane + 1) + ' · ' + current.name : current.name;
  const objective = current.stream
    ? streamDetails(current)
    : '<div class="output">' + goalHTML(current, true) + '</div>' + (current.cycle?cycleDetails(current):plot(current.target));
  const target = id===-3 ? '<p class="target-line">Personal best · '+(state.best===undefined?'Not set':state.best+' machines')+'</p>' : mission.count
    ? '<p class="target-line">' +
      thresholds(mission) +
      '<br>Machines' +
      (mission.lanes ? ' across all depots' : '') +
      (state.best!==undefined ? ' · Best ' + state.best : '') +
      '</p>'
    : '';
  show(
    caption,
    objective +
      (mission.logistics?'<p>'+esc(mission.logistics.brief)+'</p>'+btn('industrialReport','Contract rules','','outline'):'')+
      target + masteryPanel() +
      (state.plan ? btn('bestFactory',(id===-3?'Restore best factory · ':mission.industrial&&!timingCurrent(state.production,mission)?'Previous best factory · ':'Best factory · ') + state.plan.cost,'','outline') : '') +
      (mission.task?.brief
        ? '<p>' + esc(mission.task.brief) + '</p><p class="lab-note">' + esc(mission.task.range!) + '</p>'
        : '') +
      (mission.task ? btn('batch', mission.task.box ? 'Ask the box' : 'Batch log', '', 'outline') : '') +
      (mission.lanes ? btn('depots', 'All depots', '', 'outline') : '') +
      (priced()
        ? '<div class="row hint-head"><h3>Hints</h3>' +
          walletButton() +
          '</div>' +
          option(1, mission.logistics?mission:current) +
          option(2, mission.logistics?mission:current) +
          '<p class="lab-note">' +
          ([1, 2].some((t) => !((purchases[hintKey()] ?? 0) & t) && credits() < t)
            ? 'Earn more credits to unlock more hints. '
            : '') +
          'Choose either hint independently. Purchased hints stay unlocked for this order' +
          (mission.lanes ? ', including every depot' : '') +
          '. Your stars are unaffected.</p>'
        : '<p>' + esc(current.hint) + '</p>') +
      '<div class="actions">' +
      btn('help', 'How to play', '', 'outline') +
      btn('close', 'Back to work', '', 'primary') +
      '</div>',
  );
}
function offer(t: Tier) {
  if (!priced()) return;
  if (!buy(grant().total, purchases, hintKey(), t)) {
    hintPanel();
    toast('Hint unavailable · no credits spent');
    return;
  }
  show(
    'Unlock this hint?',
    '<div class="tag">' +
      esc(mission.name) +
      '</div><h3>' +
      tierName(t) +
      '</h3>' +
      '<p>Spend ' +
      costText(t) +
      ' to unlock this hint permanently for ' +
      (mission.lanes ? 'all depots in this order' : 'this order') +
      ' in this save.</p>' +
      '<div class="wallet-total">' +
      svg('bulb') +
      credits() +
      ' → ' +
      costText(credits() - t) +
      '</div>' +
      '<div class="actions">' +
      btn('hint', 'Cancel', '', 'outline') +
      btn('buy' + t, 'Spend ' + costText(t), '', 'primary') +
      '</div>',
  );
}
function purchase(t: Tier) {
  if (!priced() || !modal.querySelector('[data-a="buy' + t + '"]')) return;
  try {
    // Re-read before committing. A second tap or a stale dialog cannot charge twice.
    const current: Purchases = JSON.parse(dataStore.getItem(prefix+'hints')??'{}');
    const next = buy(grant().total, current, hintKey(), t);
    if(next)write('hints',next);
    purchases = next ?? current;
  } catch {
    show(
      'Purchase unavailable',
      '<p>Could not save your hint. No credits were spent.</p>' + btn('hint', 'Back', '', 'outline'),
    );
    return;
  }
  updateBadge();
  hintPanel();
  modal.querySelector('[data-tier="' + t + '"]')?.scrollIntoView?.({ block: 'nearest' });
}

function selectProfile(p: Profile) {
  profile = p;
  prefix = p.key;
  labels = read('labels', false);
  mapMode=read('minimap','auto');
  graphics=read('graphics','auto');if(!['auto','full','economy'].includes(graphics))graphics='auto';
  compactHUD=read<boolean>('compactHUD',false)===true;
  landscapeHUD=read<boolean>('landscapeHUD',true)!==false;
  if(!['auto','always','off','hidden'].includes(mapMode))mapMode='auto';
  mapOverride=undefined;
  pendingBlueprint=undefined;
  try {
    ({records,grades}=campaignScores(dataStore,prefix));
  } catch {
    toast('Some save data could not be read. Export a backup.');
    records = levels.map(() => undefined); grades=levels.map(()=>0);
  }
  // Keep old campaigns playable even when their eight wins came from mixed tiers.
  for (let d = 0; d < domains.length - 1; d++)
    if (records.slice(d * 32, d * 32 + 32).filter(n=>n!==undefined).length >= 8 && !p.guided && d < 5)
      p.legacy = Math.max(p.legacy, d + 1);
  p.guided = true;
  if(!p.campaignPath){p.legacy=grandfatherAccess(records,p.legacy);p.campaignPath=true;writeIndex();}
  campaignSynthesis=synthesisResults(dataStore,prefix);
  tree = progressOf(records,p.legacy,campaignSynthesis);
  regrade(p, records,grades);
  ({records:visibleRecords,grades:visibleGrades}=currentScores(dataStore,prefix));
  p.completed=visibleRecords.filter(n=>n!==undefined).length;p.stars=visibleGrades.reduce((a,b)=>a+b,0);
  purchases = read<Purchases>('hints', {});
  let refunded=false;
  for(const i of foundationCampaign.keys()){const k=orderKey(i);if(purchases[k]){delete purchases[k];refunded=true;}}
  for(const i of [...lab628Orders.keys(),...lab629Orders.keys(),...lab6210Orders.keys(),...logistics6212Orders.keys(),labSlotIndex(107)]){const k=orderKey(i);if(purchases[k]){delete purchases[k];refunded=true;}}
  for(const i of [...campaign6213.keys(),...pilot6214.keys()])for(const k of new Set([retiredCampaignKey(i),orderKey(i),revisionKey(i),campaign5Key(i),foundationKey(i)])){if(purchases[k]){delete purchases[k];refunded=true;}}
  for(const i of logistics6320Orders.keys()){const k=logistics6212Key(i);if(purchases[k]){delete purchases[k];refunded=true;}}
  if(refunded)write('hints',purchases);
  const priorAchievements=read<unknown>('achievements',{});
  const migratedMastery:Entry[]=[];
  achievementLedger=migrateAchievements(dataStore,prefix,dataStore.keys(),priorAchievements,undefined,(key,s)=>migratedMastery.push([prefix+key,JSON.stringify(s)]));
  achievementsDirty=false;
  const rawMusic=read<unknown>('music',undefined),music=reconcileMusic(rawMusic,goldenStarTotal(achievementLedger));
  musicReward=music.state;retroSongUnlocks=music.unlocked;soundscape.setFactoryTrack(musicReward.selected);
  if(JSON.stringify(rawMusic)!==JSON.stringify(musicReward))migratedMastery.push([prefix+'music',JSON.stringify(musicReward)]);
  if(JSON.stringify(priorAchievements)!==JSON.stringify(achievementLedger))migratedMastery.push([prefix+'achievements',JSON.stringify(achievementLedger)]);
  if(migratedMastery.length)dataStore.setMany(migratedMastery);
  growthCredits=read<Save|undefined>(growthSlot,undefined)?.growth?.records.length??0;
  try {
    solvedDays = dailyWins(dataStore,prefix,dataStore.keys());
  } catch {
    solvedDays = new Set();
  }
  // Snapshot the old grant counters once, before the next order can complete.
  // Commit metadata and historical purchase prices together.
  const before=JSON.stringify(p.economy);
  p.economy=migrateEconomy(p.economy,rewardProgress());
  const rawWallet=read<unknown>('research',[]),wallet=researchWallet(rawWallet);
  const migration:Entry[]=[];
  if(JSON.stringify(wallet)!==JSON.stringify(rawWallet))migration.push([prefix+'research',JSON.stringify(wallet)]);
  if(before!==JSON.stringify(p.economy))migration.push([indexKey,JSON.stringify(profiles)]);
  if(migration.length)dataStore.setMany(migration);
}
function newKey(){return 'mf:save:'+Date.now().toString(36)+Math.random().toString(36).slice(2,9)+':';}
function newProfile(name: string) {
  if(!home)title();
  const key = newKey();
  const p:Profile = { key, name, last: Date.now(), completed: 0, stars: 0, active: 0, legacy: 0, campaign5:true,campaignPath:true,guidedTools:true,economy:freshEconomy() };
  profiles.unshift(p);
  writeIndex();
  selectProfile(p);
}
function title() {
  tutorialStage=undefined;tutorialReturn=undefined;document.body.classList.remove('training');
  heldPanKeys.clear();
  mouseFloor = undefined;
  if (!home) save();
  certification = undefined;
  clearFlowOverlay();
  cancelCopy();
  cancelRelocation();
  home = true;
  $('minimap').hidden=true;
  hide();
  closeInspect();
  slot = '';
  hover = undefined;
  phase = 0;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  document.body.classList.add('home');
  soundscape.setScene('title');
  audioHeader();
  const last = [...profiles].sort((a, b) => b.last - a.last)[0];
  $('landing').innerHTML =
    '<div class="mast"><div>PRODUCTION SYSTEM &nbsp; / &nbsp; ' +
    version +
    '</div><h1>Mathematical <em>Factory</em></h1></div><div class="title-actions">' +
    (last
      ? btn(
          'resume:' + last.key,
          '<span>Continue <small>' +
            esc(last.name) +
            ' · ' +
            last.completed +
            ' / ' +
            totalOrders +
            '</small></span>',
          '',
          'primary',
        )
      : '') +
    '<div>' +
    btn('new', 'New Game', '', last ? 'outline' : 'primary') +
    btn('saves', 'Load Game', '', 'outline') +
    '</div></div>';
}
function saveList(){
  if(!home)save();
  show('Saved games',
    '<p id="storageStatus">'+esc(dataStore.status)+'</p>'+
      (dataStore.recoveries.length?btn('recoveryReview','Review interrupted saves ('+dataStore.recoveries.length+')','','outline'):'')+
      '<p class="lab-note" id="storageInfo">'+
      (dataStore.bytes/1048576).toFixed(2)+' MB of save data · stored locally</p><p>Export a backup to move your game to another device or keep an independent copy. Import never overwrites an existing game.</p>'+
    profiles.slice().sort((a,b)=>b.last-a.last).map(p=>
      '<section class="save-entry">'+btn('resume:'+p.key,
        '<span>'+esc(p.name)+'<small>'+p.completed+' / '+totalOrders+' orders · ★ '+p.stars+' · '+new Date(p.last).toLocaleDateString('en-GB')+'</small></span>','','level')+
      '<div>'+btn('manage:'+p.key,'Manage','','outline')+'</div></section>').join('')+
    (!profiles.length?'<p>No saved games yet.</p>':'')+
    '<div class="actions">'+btn('new','New Game','','primary')+btn('importBackup','Import backup','','outline')+
      (typeof navigator.storage?.persist==='function'?btn('protectSaves','Protect local saves','','outline'):'')+'</div>');
  void navigator.storage?.persisted?.().then(yes=>{const el=document.getElementById('storageInfo');if(el&&yes)el.textContent+=' · Persistent storage granted';}).catch(()=>{});
}
function manageProfile(p:Profile){
  const entries=dataStore.entries(p.key);
  const bytes=entries.reduce((n,[k,v])=>n+new TextEncoder().encode(k+v).length,0);
  show(p.name,
    '<p>'+p.completed+' / '+totalOrders+' orders · ★ '+p.stars+'<br>'+entries.length+' saved records · '+(bytes/1024).toFixed(1)+' KB</p>'+
    '<div class="actions">'+btn('resume:'+p.key,'Resume','','primary')+btn('rename:'+p.key,'Rename','','outline')+
    btn('duplicateProfile:'+p.key,'Duplicate game','','outline')+btn('exportProfile:'+p.key,'Export backup','','outline')+
    btn('delete:'+p.key,'Delete game','','outline')+btn('saves','Back','','outline')+'</div>'+
    '<p class="lab-note">A duplicate is an independent game, including its best factories, stars, daily records and credits.</p>');
}
function profileBackup(p:Profile){
  if(!home&&profile===p)save();
  return makeBackup(p,dataStore.entries(p.key).map(([k,v])=>[k.slice(p.key.length),v]));
}
function downloadProfile(p:Profile){
  const backup=profileBackup(p);
  let file:Blob;
  try {file=new Blob([serializeBackup(backup)],{type:'application/json'});}
  catch(e){show('Cannot export backup','<p>'+esc((e as Error).message)+'</p>'+btn('saves','Saved games','','outline'));return;}
  const a=document.createElement('a'),url=URL.createObjectURL(file);
  a.href=url;
  a.download='mathematical-factory-'+p.name.replace(/[^a-zA-Z0-9_-]+/g,'-').slice(0,40)+'-'+todayISO()+'.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  toast('Backup exported');
}
// A conflicting recovery journal is never applied to the primary game.
// Recovery copies combine interrupted changes and current stored records.
function recoveryCandidates(){
  const candidates:{file:number;key:string;name:string}[]=[];
  dataStore.recoveries.forEach((file,i)=>{
    const rows=file.journal?.rows;if(!rows)return;
    const index=rows.find(r=>r[0]===indexKey);
    let interrupted:Profile[]=[];
    try{const value=JSON.parse(index?.[3]??index?.[1]??'[]');if(Array.isArray(value))interrupted=value;}catch{}
    const keys=new Set(rows.filter(r=>r[3]!==null).map(r=>r[0].match(/^(mf:1:|mf:save:[a-z0-9]+:)/)?.[0]).filter((k):k is string=>!!k));
    for(const key of keys){
      const p=interrupted.find(p=>p?.key===key)??profiles.find(p=>p.key===key);
      if(p&&typeof p.name==='string')candidates.push({file:i,key,name:p.name});
    }
  });
  return candidates;
}
function reviewRecovery(){
  const candidates=recoveryCandidates();
  show('Interrupted saves',
    '<p>Some interrupted writes conflict with the current saved data or could not be read. They have not overwritten your games.</p>'+
    '<p class="lab-note">A recovery copy uses the interrupted changes and the remaining stored records. It is validated and imported as a separate game; it may differ from either original session.</p>'+
    candidates.map(c=>btn('recoverCopy:'+c.file+':'+c.key,'Recover '+esc(c.name)+' as copy','','level')).join('')+
    (!candidates.length?'<p>No complete game metadata is available for automatic reconstruction. The original recovery data can still be exported.</p>':'')+
    '<div class="actions">'+btn('exportRecovery','Export recovery data','','outline')+btn('saves','Saved games','','primary')+'</div>'+
    '<details><summary>Manage retained recovery data</summary><p>Discard a recovery record only after recovering or exporting it.</p>'+dataStore.recoveries.map((_,i)=>btn('discardRecovery:'+i,'Discard record '+(i+1),'','outline')).join('')+'</details>');
}
async function recoverCopy(fileIndex:number,key:string){
  const file=dataStore.recoveries[fileIndex],candidate=recoveryCandidates().find(c=>c.file===fileIndex&&c.key===key);
  if(!file?.journal||!candidate)return;
  const rows=file.journal.rows,index=rows.find(r=>r[0]===indexKey);
  let interrupted:Profile[]=[];
  try{const value=JSON.parse(index?.[3]??index?.[1]??'[]');if(Array.isArray(value))interrupted=value;}catch{}
  const p=interrupted.find(p=>p?.key===key)??profiles.find(p=>p.key===key);
  if(!p)return;
  const records=new Map(dataStore.entries(key).map(([k,v])=>[k.slice(key.length),v]));
  for(const [k,,,v] of rows){
    if(!k.startsWith(key))continue;
    if(v===null)records.delete(k.slice(key.length));else records.set(k.slice(key.length),v);
  }
  try{
    const backup=parseBackup(serializeBackup(makeBackup(p,[...records])));
    await copyProfile(backup,' (recovered)');
  }catch(e){show('Recovery copy not imported','<p>'+esc((e as Error).message)+'</p><p>The interrupted data and original game have not changed.</p>'+btn('recoveryReview','Back to recovery','','outline'));}
}
function exportRecovery(){
  const blob=new Blob([JSON.stringify(dataStore.recoveryExport())],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='mathematical-factory-recovery-'+todayISO()+'.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  toast('Recovery data exported');
}
let pendingImport:Backup|undefined;
async function copyProfile(backup:Backup,suffix:string){
  if(!home)save();
  const key=newKey(),p:Profile={...backup.profile,key,name:backup.profile.name.slice(0,28-suffix.length)+suffix,last:Date.now()};
  const entries:Entry[]=backup.entries.map(([k,v])=>[key+k,v]);
  const data=new Map(backup.entries.map(([k,v])=>[key+k,v]));
  const {records:scores,grades}=campaignScores({getItem:k=>data.get(k)??null},key);
  regrade(p,scores,grades);
  const current=currentScores({getItem:k=>data.get(k)??null},key);p.completed=current.records.filter(n=>n!==undefined).length;p.stars=current.grades.reduce((a,b)=>a+b,0);
  profiles.unshift(p);
  entries.push([indexKey,JSON.stringify(profiles)]);
  dataStore.setMany(entries);
  const saved=await dataStore.flush();
  saveList();
  toast(saved?'New independent game saved':'Game imported into memory · Export a backup');
}
async function chooseBackup(file:File){
  try{
    if(file.size>backupLimit)throw Error('Backup exceeds the 64 MB import limit.');
    pendingImport=parseBackup(await file.text());
    show('Import backup?',
      '<p>'+esc(pendingImport.profile.name)+' · '+pendingImport.entries.length+' saved records.</p><p>This creates a separate game and never replaces an existing save.</p>'+
      '<div class="actions">'+btn('saves','Cancel','','outline')+btn('confirmImport','Import as new game','','primary')+'</div>');
  }catch(e){pendingImport=undefined;show('Cannot import backup','<p>'+esc((e as Error).message)+'</p>'+btn('saves','Back','','outline'));}
}
function nameForm(p?: Profile) {
  show(
    p ? 'Rename game' : 'New Game',
    '<label for="profileName">Factory name</label><input id="profileName" maxlength="28" value="' +
      esc(p?.name || 'Factory ' + (profiles.length + 1)) +
      '">' +
      '<p>' +
      (p
        ? 'Your orders and records will be kept.'
        : 'Your other games will be kept. Complete eight foundations and the first industrial certification in each world to unlock the next one.') +
      '</p><div class="actions">' +
      btn('confirmName:' + (p?.key || ''), p ? 'Save name' : 'Start campaign', '', 'primary') +
      '</div>',
  );
  const field = $('profileName') as HTMLInputElement;
  field.focus();
  field.select();
  field.onkeydown = (e) => {
    if (e.key === 'Enter') dispatch('confirmName:' + (p?.key || ''));
  };
}
function profileAction(a: string) {
  const j = a.indexOf(':'),
    action = a.slice(0, j),
    key = a.slice(j + 1),
    p = profiles.find((r) => r.key === key);
  if (action === 'confirmName') {
    const name = ($('profileName') as HTMLInputElement).value.trim();
    if (!name) {
      $('profileName').focus();
      return;
    }
    if (p) {
      p.name = name;
      writeIndex();
      title();
      saveList();
    } else {
      newProfile(name);
      start(0);
      beginTutorial();
    }
  } else if (p) {
    if (action === 'resume') {
      if(!home)title();
      selectProfile(p);
      let i=p.active;
      if(i>=logisticsStart&&i<logisticsRevisionStart)i=logisticsRevisionStart+3*Math.floor((i-logisticsStart)/8);
      else if(i>=0&&!visibleOrder(i))i=labSlotIndex(labIds[0]);
      // A retired objective never resumes as a different current objective's solution.
      const date=(p.dailySlot??('daily'+new Date(p.last).toLocaleDateString('sv-SE'))).slice(-10);
      if(i===-2&&!dailyPlayable(statusForDate(date))){
        const previous=read<number>('lastCampaign',0);
        start(available(previous)?previous:0);
        calendar(todayISO());toast('That daily order was missed · Today is available');return;
      }
      start(available(i)?i:0,i===-2?'daily'+date:undefined);
    }
    if (action === 'manage') manageProfile(p);
    if (action === 'exportProfile') downloadProfile(p);
    if (action === 'duplicateProfile') void copyProfile(profileBackup(p),' (copy)');
    if (action === 'rename') nameForm(p);
    if (action === 'delete')
      show(
        'Delete game?',
        '<p>Delete “' +
          esc(p.name) +
          '” and all its saved factories from this browser? This cannot be undone.</p><div class="actions">' +
          btn('saves', 'Cancel', '', 'outline') +
          btn('eraseProfile:' + key, 'Delete game', '', 'dark') +
          '</div>',
      );
    if(action==='eraseProfile'&&/^(mf:1:|mf:save:[a-z0-9]+:)$/.test(key)){
      if(!home&&profile!==p)save();
      const entries:Entry[]=dataStore.entries(key).map(([k])=>[k,null]);
      profiles=profiles.filter(r=>r!==p);
      if(profile===p){profile=undefined;home=true;}
      entries.push([indexKey,JSON.stringify(profiles)]);
      dataStore.setMany(entries);
      void dataStore.flush().then(ok=>{if(ok)dataStore.removeLegacy(key);});
      title();saveList();
    }
  }
}
function save(extra:Entry[]=[]){
  if (home || !slot || !profile || !state || gesture?.draft?.size) return;
  state.view=cameraView(cam,innerWidth,innerHeight);
  if(id===growthId&&reviewingGrowth===undefined)growthCredits=state.growth?.records.length??0;
  if (state.best!==undefined && id >= 0) {
    records[id] = records[id]??state.best;
    grades[id]=Math.max(grades[id]??0,rating(state.best,mission));
    if(id===synthesisIndex(mission.d)&&commissioned(state,mission))campaignSynthesis[mission.d]=true;
    tree = progressOf(records,profile.legacy,campaignSynthesis);
    profile.legacy=Math.max(profile.legacy,tree.open.lastIndexOf(true));
    if(visibleOrder(id)){visibleRecords[id]=state.best;visibleGrades[id]=rating(state.best,mission);}
  }
  profile.lab64 = true;
  profile.completed = visibleRecords.filter(n=>n!==undefined).length;
  regrade(profile, records,grades);profile.stars=visibleGrades.reduce((a,b)=>a+b,0);
  profile.economy=advanceEconomy(rewardEconomy(),rewardProgress());
  if (id !== -3) {profile.active=id;profile.activeClassic=false;profile.activeEdition='current';profile.campaign5=true;}
  if (id === -2) profile.dailySlot = slot;
  profile.last = Date.now();
  const entries:Entry[]=[[prefix+slot,JSON.stringify(compactSave(state))],[indexKey,JSON.stringify(profiles)]];
  if(labEntry(id))entries.push([prefix+'lastLab',JSON.stringify(id)]);
  if(achievementsDirty){entries.push([prefix+'achievements',JSON.stringify(achievementLedger)],[prefix+'music',JSON.stringify(musicReward)]);achievementsDirty=false;}
  dataStore.setMany([...entries,...extra]);
}
function deliver(ok: boolean, values: V[], lane: number) {
  if(tutorialStage!==undefined){
    lastOutput=values;
    if(ok)times.push(sim.time);
    if(!state.done){
      if(ok&&tutorialTargetReady(tutorialStage,state.cells))state.count++;
      else if(!ok)state.count=0;
      if(state.count>=mission.count){state.done=true;soundscape.play('success');}
      progress();
    }
    return;
  }
  if(id===-2&&!state.dailyAttempted){
    if(slot!=='daily'+todayISO())return;
    state.dailyAttempted=true;save();
  }
  lastOutput = values;
  if(mission.industrial){
    if(ok){times.push(sim.time);industrialTimes[lane].push(sim.time);}
    else industrialRejected[lane]++;
    return; // Industrial orders ONLY clear through an independent commissioning test.
  }
  if (state.done || certification) {
    if (ok) times.push(sim.time);
    return;
  }
  if (!ok) {
    if (mission.task || mission.stream || mission.lanes?.[lane]?.stream) {
      if(badLane<0)soundscape.play('warning');
      badLane = lane;
    } else if (mission.count) {
      const before = mission.lanes ? laneCounts[lane] : state.count;
      if (mission.lanes) {
        laneCounts[lane] = 0;
        state.count = Math.min(...laneCounts);
      } else state.count = 0;
      if (before) {
        save();
        soundscape.play('warning');
        toast('Rejected shipment · Streak reset');
      }
    }
    progress();
    return;
  }
  times.push(sim.time);
  if (sim.batch) state.count = sim.batch.processed;
  else if (mission.lanes) {
    if (laneCounts[lane] >= mission.count) return;
    laneCounts[lane]++;
    state.count = Math.min(...laneCounts);
  } else state.count++;
  if (mission.count && state.count >= mission.count) {
    if (mission.task) {
      beginCertification();
    } else finishOrder(false);
  } else if (!mission.lanes && !mission.stream && state.count % 5 === 0) save();
  progress();
}
let certification: Certification | undefined;
function beginCertification(){
  if(certification||state.done||!sim.batch?.complete||sim.batch.failure)return;
  fastTicks=0;
  certification=new Certification(state.cells,mission,sim.cadence,id===-2?(dayOffset(slot.slice(-10))^0x6ba7735d):randomSeed());
  phase=0;toast('Practice passed · Validating factory');
}
function dispatchProgress(){
  const b=sim.batch;
  if(!b?.task.dispatch||b.failure||state.done||certification)return;
  if(state.count!==b.processed){state.count=b.processed;progress();}
  if(b.complete){beginCertification();progress();}
}
function finishOrder(certified: boolean,extra:Entry[]=[]){
  const before = grant().total;
  if (id === -2) solvedDays.add('day' + slot.slice(-10));
  state.done = true;
  state.cleared = true;
  state.count = mission.count;
  state.finishedCost = machineCount();
  state.best = Math.min(state.best ?? Infinity, state.finishedCost);
  state.compactBest=Math.min(state.compactBest??(savedLayout(state)?.length??Infinity),state.cells.length);
  if(archivePlan(state, certified)&&certified)state.plan!.validationVersion=validationVersion;
  let earned=0,songs:Song[]=[];
  if(id>=0&&visibleOrder(id)||id===-2||id===growthId){
    const key=id===growthId?frontierKey(mission.growthStage!):slot;
    earned=addAwards(achievementLedger,key,completedAwards(mission,state,certified,key,sim.cadence));
    if(earned){
      achievementsDirty=true;
      const music=reconcileMusic(musicReward,goldenStarTotal(achievementLedger));
      musicReward=music.state;songs=music.unlocked;
    }
  }
  save(extra);
  tools();
  updateBadge();
  progress();
  soundscape.play('success');
  win(grant().total - before,earned,songs);
}
function rebuild() {
  floorIndexCells=undefined;floorCost=costOf(state.cells);
  benchmarkRun++; latestProduction=undefined;latestLoad=undefined;reportDataset='normal';
  clearFlowOverlay();
  certification = undefined;
  fastTicks = 0;
  laneCounts = mission.lanes?.map(() => (state.done ? mission.count : 0)) ?? [];
  if (
    !state.done &&
    (mission.task || mission.lanes || mission.stream ||
      state.cells.some((c) => statefulIds.includes(c.id)))
  ) state.count = 0;
  badLane = -1;
  industrialTimes=mission.industrial?mission.industrial.quotas.map(()=>[]):[];
  industrialRejected=industrialTimes.map(()=>0);
  sim = new Factory(state.cells, mission, deliver, mission.industrial?benchmarkCadence:id >= 0 ? tree.cadence : 3, state.seed);
  if (state.done && sim.batch) {
    for (const [j,row] of sim.batch.rows.entries()) {row.actual = row.expected.map((v,lane)=>sim.batch!.active(j,lane)?batchValue(v):'');if(sim.batch.task.object)row.received=row.expected.map(asValue);}
    sim.batch.restoreComplete();
  }
  phase = 0;
  times = [];
  lastOutput = [];
  hover = undefined;
  closeInspect();
  stats();
}
function campaignCommissioned(i:number){
  return commissioned(read<Save|undefined>(activeOrderKey(i),undefined),activeMission(i,levels[i]))||priorPilotCommissioned(dataStore,prefix,i);
}
function lockReason(i:number):string|undefined{
  if(i<0||!levels[i]||i>=224)return;
  const d=Math.floor(i/32),j=i%32,m=activeMission(i,levels[i]);
  if(!tree.open[d])return worldRequirement(d-1,tree.foundations[d-1]);
  // Existing construction work is never locked away by a campaign migration.
  if(read(activeOrderKey(i),null)||pilot6214.has(i)&&read(retiredCampaignKey(i),null))return;
  if(m.foundry){
    if(tree.foundations[d]<8)return 'Finish orders 1–8';
    if(m.foundry.stage===0){
      if(d<5&&!m.foundry.pilot&&!campaignSynthesis[d])return 'Commission pilot plant 1';
      return;
    }
    if(!campaignCommissioned(i-1))return 'Certify phase '+m.foundry.stage;
    return;
  }
  return tree.allowed(i)?undefined:j<8?'Complete order '+j:'Finish orders 1–8';
}
function available(i: number) {
  if(i>=0&&!visibleOrder(i))return false;
  if(i===signalStart)return tree.foundations[5]===8||!!read(activeOrderKey(i),null)||records[i]!==undefined;
  if(i>=workshopStart&&i<signalStart)return !!read(activeOrderKey(i),null)||records[i]!==undefined||(i===workshopStart?tree.foundations[0]>=2:visibleRecords[i-1]!==undefined);
  if(levels[i]?.logistics){const l=activeMission(i,levels[i]).logistics!;return l.index%groupSize(l)===0||records[i]!==undefined||records[i-1]!==undefined||!!read(activeOrderKey(i),null)||!!read(orderKey(i),null);}
  if(levels[i]?.industrial)return industrialUnlocked(i-industrialStart,tree.foundations,j=>records[industrialStart+j]!==undefined)||!!read(orderKey(i),null);
  if(i<0)return true;if(!levels[i])return false;
  if(i<224)return !lockReason(i);
  return tree.allowed(i)||!!read(orderKey(i),null);
}
function start(i: number, dailySlot?: string, replaySolved = false,review?:number) {
  if (!available(i)) return;
  const key=dailySlot??'daily'+todayISO();
  if(i===-2&&(!savedDate(key)||!dailyPlayable(statusForDate(key.slice(-10))))){
    toast('Missed daily order · Start the challenge on its own date');return;
  }
  const site=i===growthId&&review!==undefined?growthProgress():undefined;
  if(review!==undefined&&(!site||!validGrowthStage(review)||review>=site.stage||!site.records[review]?.plan.tiles))return;
  if (!home) save();
  let inheritedWorkshop:Cell[]|undefined;
  if(i>workshopStart&&levels[i]?.logistics?.workshop!==undefined&&!read(activeOrderKey(i),null)){
    const priorStage=read<Save|undefined>(activeOrderKey(i-1),undefined);
    const previous=priorStage?.done?priorStage.cells:savedLayout(priorStage);
    inheritedWorkshop=previous?extendWorkshop(previous,levels[i].logistics!):undefined;
    if(!inheritedWorkshop){toast('Free room in the previous workshop before expanding.');return;}
  }
  reviewingGrowth=i===growthId?review:undefined;
  cancelCopy();
  cancelRelocation();
  heldPanKeys.clear();
  mouseFloor = undefined;
  home = false;
  document.body.classList.remove('home');
  soundscape.setScene('factory');
  audioHeader();
  hide();
  id = i;
  if(i>=0&&i<224)write('lastCampaign',i);
  if (i !== -3 && location.hash.startsWith('#order='))
    history.replaceState(null, '', location.pathname + location.search);
  if (i === -3) history.replaceState(null, '', '#order=' + encodeURIComponent(customCode));
  slot = i === growthId ? (review===undefined?growthSlot:reviewSlot(review)) : i === -2 ? key : i === -3 ? 'build' + customCode : activeOrderKey(i);
  const prior = read<Save | undefined>(slot, undefined);
  mission =
    i === growthId
      ? growthOrders[review??(validGrowthStage(prior?.growth?.stage)?prior!.growth!.stage:0)]
      : i >= 0
      ? activeMission(i,levels[i])
      : i === -1
        ? sandbox
        : i === -2
          ? daily(key.slice(-10))
          : custom;
  state = materialize(prior ?? (review!==undefined?{cells:unpack(site!.records[review].plan.tiles!),count:0,done:false}:fresh(i)));
  if(i===-2)state.dailyAttempted=dailyWasAttempted(prior,dailyFloor(mission));
  if(inheritedWorkshop)state.cells=inheritedWorkshop;
  if(mission.logistics&&floorProblem(mission.logistics,state.cells))state.cells=floor(i);
  previousView=undefined;
  if(i===growthId&&review===undefined&&!state.growth)state.growth={stage:0,records:[],archives:[]};
  const needsCommission=!!mission.processing&&!!state.production&&!timingCurrent(state.production,mission);
  if(needsCommission){
    state.cleared=state.cleared||state.done||state.best!==undefined;
    state.done=false;state.count=0;delete state.best;delete state.finishedCost;delete state.compactBest;
  }
  const needsUpdatedTest=!!mission.industrial&&!mission.logistics&&state.done&&state.commissionVersion!==commissionVersion;
  if(needsUpdatedTest){state.cleared=true;state.done=false;state.count=0;}
  if(mission.industrial&&state.production?.windows&&!needsCommission)state.engineering=archiveEngineering(state.engineering,state.production);
  state.count=Number.isSafeInteger(state.count)&&state.count>=0?state.count:0;
  state.done=!!state.done;
  mapOverride=undefined;
  if (i >= 0 || i === -2) {
    const best = currentRecordOf(prior,mission);
    if (best === Infinity) state.cleared = true;
    else if (best!==undefined) state.best = best;
  }
  if (i === -2 && prior?.done) {
    if (replaySolved) {
      state.done = false;
      state.count = 0;
    }
  }
  if (mission.task) state.seed = i === -2 ? dayOffset(key.slice(-10)) + 1 : (state.seed ?? randomSeed());
  focusLane = mission.foundry&&!prior&&mission.foundry.stage>0?(mission.foundry.previous<mission.lanes!.length?mission.foundry.previous:Math.max(0,mission.industrial!.quotas.findIndex((q,j)=>q>activeMission(i-1,levels[i-1]).industrial!.quotas[j]))):isRevised() || i === -2 || i === 24 || mission.industrial ? 0 : (mission.lanes?.length ?? 1) - 1;
  if(!prior&&mission.foundry&&mission.foundry.stage>0){
    const previous=read<Save|undefined>(activeOrderKey(i-1),undefined);
    const carried=previous?.production&&previous.plan?savedLayout(previous):undefined;
    if(carried){
      const combined=expandCampaignFloor(carried,mission);
      if(combined)state.cells=combined;
    }
  }
  if (!prior && !isRevised() && mission.lanes && !mission.industrial && visibleOrder(i-1) && activeMission(i-1,levels[i-1]).lanes) {
    const prev = read<Save | undefined>(activeOrderKey(i - 1), undefined);
    if (prev?.best!==undefined) {
      state.cells = extendPlant(savedLayout(prev) ?? prev.cells, state.cells) ?? state.cells;
    }
  }
  undo = [];
  redo = [];
  tool = i === 0 ? 'belt' : 'pan';
  dir = 0;
  res = '2';
  $('menu').innerHTML =
    svg(i === growthId ? 'machine' : i >= 0 ? 'campaign' : i === -1 ? 'box' : i === -2 ? 'daily' : 'edit') +
    '<span>' +
    (i===growthId?(review!==undefined?'Phase review':'Frontier'):mission.foundry?'Campaign':mission.logistics?'Logistics':mission.industrial?'Industry':labEntry(i)?'Input Lab':i >= 0 ? 'Campaign' : i === -1 ? 'Sandbox' : i === -2 ? 'Daily' : 'Custom') +
    '</span>' +
    svg('down');
  $('menu').title = 'Factory map · Campaign and challenges';
  rebuild();
  order();
  tools();
  setSpeed(1);
  fit();
  if (mission.lanes && !mission.industrial && i !== 24 && i!==-2 && !isRevised()) jump(focusLane);
  if(mission.foundry&&!prior&&mission.foundry.stage>0)jump(focusLane);
  if(validView(state.view))Object.assign(cam,cameraFromView(state.view,innerWidth,innerHeight));
  scaleUI();
  if (state.cells.length === 1) toast('Choose Source to start a new line');
  if (i === 0 && !state.count) for (let k = 0; k < 12; k++) sim.step();
  save();
  if(needsCommission)toast(isCapacityPilot(mission)?'Timed machining now applies · Recommission for current ratings':'Updated industrial demand · Recommission this factory');
  else if(needsUpdatedTest)toast('Updated test · Earlier records retained. Recommission this floor.');
  else if(review!==undefined)toast('Independent phase review · Main factory unchanged');
  if (mission.task?.box && !prior) mysteryPanel();
  if(retroSongUnlocks.length){
    const songs=retroSongUnlocks;retroSongUnlocks=[];
    toast(songs.length===1?songs[0].threshold+' Golden stars · New Song unlocked · '+songs[0].title:'New Songs unlocked · '+songs.map(t=>t.title).join(' · '),6500);
  }
}


// A real, ephemeral worksite. The previous order is saved before entering;
// empty slot + special delivery path mean training cannot earn records,
// credits, research, stars or change the campaign layout.
function beginTutorial(){
  if(home||!profile||tutorialStage!==undefined)return;
  save();
  tutorialReturn={id,slot,review:reviewingGrowth};
  openTutorialLesson(0);
}
function openTutorialLesson(index:number){
  if(!tutorialLessons[index]||!tutorialReturn)return;
  hide();cancelCopy();cancelRelocation();closeInspect();
  heldPanKeys.clear();mouseFloor=undefined;replacing=undefined;
  tutorialStage=index;id=tutorialId;slot='';reviewingGrowth=undefined;
  document.body.classList.add('training');
  mission=tutorialLessons[index].mission;
  state={cells:tutorialLayout(index),count:0,done:false};
  focusLane=0;undo=[];redo=[];tool=tutorialLessons[index].tool;dir=0;res='2';
  $('menu').innerHTML=svg('campaign')+'<span>Exit tutorial</span>';
  $('menu').title='Leave the tutorial and return to your factory';
  $('menu').setAttribute('aria-label','Exit tutorial');
  oldStats='';rebuild();order();tools();setSpeed(1);fit();
  $('minimap').hidden=true;
}
function exitTutorial(){
  const previous=tutorialReturn;
  if(!previous)return;
  hide();cancelCopy();cancelRelocation();closeInspect();
  tutorialStage=undefined;tutorialReturn=undefined;document.body.classList.remove('training');
  $('menu').removeAttribute('aria-label');
  if(previous.id===-2&&!dailyPlayable(statusForDate(previous.slot.slice(-10))))start(available(read('lastCampaign',0))?read('lastCampaign',0):0);
  else start(previous.id,previous.id===-2?previous.slot:undefined,false,previous.review);
}
function tutorialOrder(){
  const n=tutorialStage!;
  const panel=$('order');panel.classList.remove('lab-order','multi-order','lane-order','compact-hud');
  panel.classList.add('tutorial-order');
  panel.innerHTML='<div class="sectiontop"><div class="tag">'+svg('flag')+'<b>Training '+(n+1)+' / '+tutorialLessons.length+'</b></div>'+btn('tutorialExit','Skip','','outline tutorial-skip')+'</div>'+
    '<h1>'+esc(mission.name)+'</h1><div class="row"><div>Deliver <span id="goal">'+goalHTML(mission,true)+'</span></div><span class="count" id="counter"></span></div>'+
    '<div class="track"><i id="bar"></i></div><p id="tutorialInstruction" aria-live="polite"></p>'+
    '<div id="done"></div><div class="tutorial-actions">'+btn('tutorialReset','Restart lesson','','outline')+btn('fit','Find floor','','outline')+'</div>';
  tutorialProgress();
}
function tutorialProgress(){
  const n=tutorialStage!,el=$('tutorialInstruction');
  if(!el||!state)return;
  $('counter').textContent=state.count+' / '+mission.count;
  $('bar').style.width=Math.min(100,state.count/mission.count*100)+'%';
  const text=state.done?(n+1===tutorialLessons.length?'Training complete. You are ready for the campaign.':'Lesson complete! Continue to the next skill.'):tutorialInstruction(n,state.cells,state.count,!speed);
  if(el.textContent!==text)el.textContent=text;
  const next=state.done?btn('tutorialNext',n+1===tutorialLessons.length?'Finish tutorial':'Next lesson','','primary'):'';
  if($('done').innerHTML!==next)$('done').innerHTML=next;
}
function tutorialHelp(){
  show('Training · '+(tutorialStage!+1)+' / '+tutorialLessons.length,
    '<p>'+esc(tutorialLessons[tutorialStage!].instruction)+'</p><p>Tap or click equipment to inspect it. Drag empty floor with the Move tool to pan, pinch or scroll to zoom, and use Undo to reverse a change. The tutorial does not award stars or spend credits.</p>'+
    '<div class="actions">'+btn('tutorialReset','Restart lesson','','outline')+btn('close','Back to training','','primary')+'</div>'+btn('tutorialExit','Leave tutorial','','outline')+btn('audioSettings','Audio','','outline'));
}
function fitTutorial(){
  const lesson=tutorialLessons[tutorialStage!],points=[...state.cells,...lesson.guide];
  const x1=Math.min(...points.map(p=>p.x)),x2=Math.max(...points.map(p=>p.x)),y1=Math.min(...points.map(p=>p.y)),y2=Math.max(...points.map(p=>p.y));
  const card=$('order').getBoundingClientRect(),dock=$('tools').getBoundingClientRect(),zoom=$('zoom').getBoundingClientRect(),stats=$('stats').getBoundingClientRect();
  const beside=innerWidth>innerHeight&&innerHeight<=530&&innerWidth-card.right>210;
  const left=beside?card.right+12:12,right=innerWidth-12;
  const top=beside?Math.max(stats.bottom+8,card.top):card.bottom+12;
  const bottom=Math.min(dock.top,zoom.top)-12;
  cam.s=Math.max(10,Math.min(96,(right-left)/(x2-x1+2.35),(bottom-top)/(y2-y1+2.25)));
  cam.x=(left+right)/2-(x1+x2)/2*cam.s;
  cam.y=(Math.min(top,bottom-40)+bottom)/2-(y1+y2)/2*cam.s;
  scaleUI();
}
function drawTutorialGuide(){
  if(state.done)return;
  const s=cam.s;
  ctx.save();ctx.strokeStyle='#d66724';ctx.fillStyle='#ff9b4126';ctx.lineWidth=Math.max(2,Math.min(4,s*.055));ctx.setLineDash([Math.max(3,s*.12),Math.max(3,s*.08)]);
  for(const p of tutorialLessons[tutorialStage!].guide){
    if(find(p)&&!p.focus)continue;
    const r=p.focus ? .51 : .45,x=cam.x+(p.x-r)*s,y=cam.y+(p.y-r)*s;
    if(!p.focus)ctx.fillRect(x,y,2*r*s,2*r*s);
    ctx.strokeRect(x,y,2*r*s,2*r*s);
  }
  ctx.restore();
}

function goalHTML(m: Mission, expand = false) {
  if (m.stream?.[0].k === 'm')
    return (
      m.stream
        .slice(0, 2)
        .map((v) => notation(v))
        .join(' , ') + ' …'
    );
  return m.target ? notation(m.target, expand) : esc(m.goal)+(m.cycle?' · period '+m.cycle.length:'');
}
// Viewport changes only affect presentation. Keep the existing goal, counter,
// batch controls and live progress instead of rebuilding their DOM on resize.
function syncOrderPresentation() {
  const panel=$('order'),collapsed=hudCollapsed(),title=panel.querySelector<HTMLButtonElement>('.order-title');
  if(!title)return;
  if(panel.classList.contains('compact-hud')!==collapsed){
    panel.classList.toggle('compact-hud',collapsed);
    panel.scrollTop=0;
  }
  title.setAttribute('aria-expanded',String(!collapsed));
  title.title=collapsed?'Expand order':'Collapse order';
  title.querySelector('i')!.textContent=collapsed?'▾':'▴';
}
// A persistent contract board: no focus-lane selector is needed to read the
// products. Selecting Dn only navigates to that depot (and focuses its hint).
function depotBoard(){
  const lanes=mission.lanes??[],outputs=mission.task?.outputs??[];
  const length=lanes.length||outputs.length;
  if(!lanes.length&&length<2)return '';
  const short=lanes.length?lanes.every(m=>!m.stream&&m.target?.k!=='m'&&m.target?.k!=='row'&&m.goal.length<=22):outputs.every(s=>s.length<=22);
  return '<div class="depot-board" data-dense="'+(length>=4)+'" data-short="'+short+'" aria-label="All delivery objectives">'+
    Array.from({length},(_,i)=>{
      const m=lanes[i];
      const label=m?.name??outputs[i];
      return '<div class="depot-contract'+(focusLane===i?' focused':'')+'" id="depot-contract-'+i+'">'+
        btn('jump'+i,'D'+(i+1),'Locate depot '+(i+1),'depot-locate')+
        '<div class="depot-product"><span class="depot-product-label" title="'+esc(label)+'">'+esc(label)+'</span>'+
        (m?'<span class="depot-goal" id="depot-goal-'+i+'">'+(m.stream?'Next term':goalHTML(m,true))+'</span>':'')+
        '</div><div class="depot-measure"><b id="depot-count-'+i+'"></b><span class="depot-progress" aria-hidden="true"><i id="depot-bar-'+i+'"></i></span></div></div>';
    }).join('')+'</div>';
}
function setDepotProgress(i:number,count:number,need:number,rate=false,bad=false){
  const card=document.getElementById('depot-contract-'+i),counter=document.getElementById('depot-count-'+i),bar=document.getElementById('depot-bar-'+i);
  if(!card||!counter||!bar)return;
  const label=rate?quotaRate(count)+' / '+quotaRate(need)+'/min':count+' / '+need;
  if(counter.textContent!==label)counter.textContent=label;
  const width=100*Math.min(1,need?count/need:1)+'%';
  if(bar.style.width!==width)bar.style.width=width;
  card.classList.toggle('met',count>=need&&!bad);
  card.classList.toggle('depot-fault',bad);
}
function refreshLaneBoard(){
  if(!mission.lanes)return;
  mission.lanes.forEach((m,i)=>{
    const count=laneCounts[i]??0,need=m.count||mission.count;
    setDepotProgress(i,count,need,false,badLane===i);
    if(m.stream){
      const target=document.getElementById('depot-goal-'+i);
      const html=count>=need?'Complete':'#'+(count+1)+' · '+notation(m.stream[count],true);
      if(target&&target.innerHTML!==html)target.innerHTML=html;
    }
  });
}
function refreshBatchBoard(){
  const batch=sim.batch;
  if(!batch||batch.task.outputs.length<2)return;
  for(let i=0;i<batch.task.outputs.length;i++){
    let need=0,done=0;
    for(let row=0;row<batch.rows.length;row++)if(batch.active(row,i)){need++;if(row<batch.next[i])done++;}
    setDepotProgress(i,done,need,false,batch.failure?.lane===i);
  }
}
function order() {
  if(tutorialStage!==undefined){tutorialOrder();return;}
  $('order').classList.remove('tutorial-order');
  const current = mission.lanes?.[focusLane] ?? mission;
  const header =
    id === -2
      ? dayLabel(slot.slice(-10), 'short')
      : id===growthId?(reviewingGrowth!==undefined?'Review ':'Phase ')+(mission.growthStage!+1)+'/'+growthStages.length
      : mission.foundry?(mission.foundry.pilot?'Pilot ':'Foundry ')+(mission.foundry.stage+1)+'/8'
      : mission.logistics?.workshop!==undefined?'Workshop '+(mission.logistics.workshop+1)+'/3'
      : mission.logistics?'Logistics '+String(mission.logistics.index+1).padStart(2,'0')
      : mission.industrial?'Contract '+String(mission.industrial.index+1).padStart(2,'0')
      : mission.task
        ? labNumber()
          ? 'Lab ' + String(labNumber()).padStart(2, '0')
          : 'Lab'
        : id >= 0
          ? 'Order ' + String((id % 32) + 1).padStart(2, '0')
          : id === -1
            ? 'Sandbox'
            : 'Custom';
  $('order').classList.toggle('lab-order', !!mission.task);
  $('order').classList.toggle('multi-order', !!mission.lanes||(mission.task?.outputs.length??0)>1);
  $('order').classList.toggle('lane-order', !!mission.lanes);
  const board=depotBoard();
  const collapsed=hudCollapsed();
  $('order').classList.toggle('compact-hud',collapsed);
  $('order').innerHTML =
    '<div class="sectiontop"><div class="tag">' +
    svg('flag') +
    '<b>' +
    header +
    '</b> · ' +
    (id === -1 ? 'All tools' : id === -2 ? domainLabel(mission) : mission.logistics?.workshop!==undefined?'Integers':mission.logistics?logisticsFamilies[Math.floor(mission.logistics.index/groupSize(mission.logistics))]:domains[mission.d]) +
    '</div>' +
    hintBadge() +
    '</div><div class="order-main"><h1><button data-a="toggleHUD" class="order-title" aria-expanded="'+!collapsed+'" title="'+(collapsed?'Expand order':'Collapse order')+'"><span>' +
    esc(mission.name) +
    '</span><i>'+(collapsed?'▾':'▴')+'</i></button></h1><div class="row"><div class="' +
    (current.target?.k === 'm' ? 'matrix-target' : '') +
    '">' +
    (current.target ? 'Deliver ' : '') +
    '<span id="goal">' +
    (current.stream ? 'Next term' : goalHTML(current, true)) +
    '</span></div><span class="count" id="counter"></span></div></div>' +board+
    (mission.count ? '<div class="track"><i id="bar"></i></div>' : '') +
    '<div id="extra"></div><div id="done"></div>';
  if (mission.task) return progress();
  if (mission.industrial) {
    $('extra').innerHTML=btn('industrialReport','Commission','','primary');
    return progress();
  }
  if (mission.lanes)
    $('extra').innerHTML =
      btn('reuse','Reuse → D'+(focusLane+1),'','outline')+btn('depots','Line tools','','outline');
  else if(mission.paired)$('extra').innerHTML='<small class="lab-note">Send A and B to the same depot. Inspect its inputs.</small>';
  else if (current.stream) $('extra').innerHTML = btn('hint', 'View sequence', '', 'outline');
  else if (id >= 0 && id % 32 >= 3 && !state.done)
    $('extra').innerHTML = btn('reuse', 'Reuse a line', '', 'outline');

  if (id === -2) $('extra').innerHTML += dailyButton();
  progress();
}
function progress() {
  if(tutorialStage!==undefined){tutorialProgress();return;}
  const current = mission.lanes?.[focusLane] ?? mission;
  const count = laneCounts[focusLane] ?? state.count;
  if(mission.industrial){
    const quotas=mission.industrial.quotas,counts=industrialLiveCounts();
    const ready=counts.filter((n,i)=>n>=quotas[i]).length;
    $('counter').textContent=ready+' / '+quotas.length+' depots';
    counts.forEach((n,i)=>setDepotProgress(i,n,quotas[i],true,industrialRejected[i]>0));
    $('bar').style.width=Math.min(...counts.map((n,i)=>Math.min(1,n/quotas[i])))*100+'%';
    $('bar').style.background=ready===quotas.length?'':'#c37a36';
    const html=state.done?btn('win',id===growthId?'✓ Phase certified · Review':mission.foundry?(mission.foundry.pilot?'✓ Pilot certified · Review':'✓ Foundry certified · Review'):'✓ Contract certified · Review','','dark'):'<small class="industry-status">'+ready+' / '+quotas.length+' depots at target · '+(sim.time<windowTicks?'Warming up':mission.logistics?'Live rates · commission to check origins':'Live rate')+'</small>';
    if($('done').dataset.industry!==html){$('done').dataset.industry=html;$('done').innerHTML=html;}
    return;
  }
  if (sim.batch) {
    refreshBatchBoard();
    const failure = sim.batch.failure;
    const c = certification;
    const testing = c && !c.issue && !state.done;
    const invalid = !!failure || !!c?.issue;
    const warning=!!sim.batch.firstFault&&!invalid&&!testing&&!state.done&&!sim.batch.complete;
    const label = c?.issue
      ? 'Validation failed'
      : testing
        ? c.checkingTail?'Checking final shipments…':'Validating…'
        : mission.task?.box
          ? failure ? 'Test failed' : warning?'Check input error':'Ask the box'
          : failure ? 'Error #' + (sim.batch!.task.routing?Math.floor(failure.row/sim.batch!.task.routing.period)+1:failure.row+1) + ' · D' + (failure.lane + 1) : warning?'Input warning':'Batch log';
    const extra = $('extra');
    if (extra.dataset.label !== label) {
      extra.dataset.label = label;
      extra.innerHTML =
        btn('batch', label, '', invalid||warning ? 'wrong' : 'outline') +
        (invalid ? btn('rerun', 'Retry', '', 'outline') : testing ? '' : id === -2 ? dailyButton() : btn('lab', 'Input Lab', '', 'outline'));
    }
    const showTest=c && !state.done;
    $('counter').textContent = showTest
      ? c.processed + ' / ' + c.suite.total
      : state.count + ' / ' + mission.count;
    $('bar').style.width = (showTest ? 100 * c.processed / c.suite.total : 100 * state.count / mission.count) + '%';
    $('bar').style.background = c?.issue ? '#aa3e2d' : '';
    $('done').innerHTML = state.done ? btn('win','✓ Order complete · Review','','dark') : '';
    return;
  }
  refreshLaneBoard();
  if (current.stream&&!mission.lanes)
    $('goal').innerHTML =
      count === mission.count
        ? 'Complete'
        : '#' + (count + 1) + ' · ' + notation(current.stream[count], true);
  $('counter').textContent = mission.lanes?laneCounts.filter((n,i)=>n>=mission.lanes![i].count).length+' / '+mission.lanes.length+' depots':String(count) + (mission.count ? ' / ' + mission.count : ' sent');
  if ($('bar')) $('bar').style.width = (100 * (mission.lanes?Math.min(...laneCounts):count)) / mission.count + '%';
  if (badLane >= 0)
    $('extra').innerHTML =
      btn('retryStream', 'Restart · line ' + (badLane + 1), '', 'outline') +
      (mission.lanes ? btn('depots', 'Depots', '', 'outline') : '');
  if(id===-3){
    const text='Personal best · '+(state.best===undefined?'Not set':state.best+' machines');
    if($('extra').textContent!==text)$('extra').innerHTML='<small class="lab-note">'+text+'</small>';
  }
  else if (state.done && !mission.lanes) $('extra').innerHTML = id === -2 ? dailyButton() : '';
  const done=state.done ? btn('win', '✓ Order complete · Review', '', 'dark') : '';
  if($('done').innerHTML!==done)$('done').innerHTML=done;
}
let oldStats = '';
function stats() {
  times = times.filter((t) => sim.time - t < 30);
  const statKey = times.length + '|' + floorCost + '|' + slot;
  if (statKey === oldStats) return;
  oldStats = statKey;
  $('stats').innerHTML =
    '<button data-a="production" class="stat-button" aria-label="Factory report" title="Factory report · accepted shipments per simulated minute"><span id="rate">' +
    svg('speed') +
    Math.round((times.length * 60000) / (350 * 30)) +
    '/min</span><span title="Machines including sources, excluding belts, crossings, tunnel endpoints and fixed stations">' +
    svg('machine') +
    floorCost +
    '</span></button>';
}
type ReportTab='production'|'diagnostics'|'records';
let latestProduction: {slot:string;test:ProductionTest}|undefined;
let latestLoad: {slot:string;trial:LoadTrial}|undefined;
let reportDataset='normal';
let benchmarkRun=0;
const normalMeasurement=()=>latestProduction?.slot===slot?latestProduction.test:undefined;
const loadMeasurement=()=>latestLoad?.slot===slot?latestLoad.trial:undefined;
function reportOptions(){
  return [{id:'normal',name:'Normal operation'},...(mission.logistics?.regimes??[]).map((r,i)=>({id:'regime-'+i,name:r.name})),
    ...(supportsLoadTrial(mission)?[{id:'load',name:loadTrialName(mission)}]:[])];
}
function reportOption(){
  return reportOptions().find(r=>r.id===reportDataset)??reportOptions()[0];
}
function reportTest(){
  const normal=normalMeasurement();
  return reportDataset==='load'?loadMeasurement()?.tests[0]:reportDataset.startsWith('regime-')?normal?.regimeTests[Number(reportDataset.slice(7))]:normal;
}
function reportQuotas(){
  const t=reportTest();if(t?.mission.industrial)return t.mission.industrial.quotas;
  if(reportDataset==='load')return loadScenarios(mission)[0]?.industrial?.quotas??mission.industrial?.quotas??[];
  const r=reportDataset.startsWith('regime-')?mission.logistics?.regimes?.[Number(reportDataset.slice(7))]:undefined;
  return r?regimeSpec(mission.logistics!,r).customers.map(c=>c.quota):mission.industrial?.quotas??[];
}
function originShortfalls(t?:ProductionTest){
  return (t?.mission.logistics?.customers??[]).map((c,i)=>Object.entries(c.minimum??{}).reduce((sum,[o,n])=>sum+Math.max(0,n-Math.min(...t!.origins.map(w=>w[i][+o]))),0));
}
function reportDepots(t=reportTest()){
  return rankDepots(reportQuotas(),t&&!t.layoutError?t.allWindows:undefined,t?.rejectedByLane,reportDataset==='normal'?industrialLiveCounts():undefined,t?.layoutError?[]:originShortfalls(t),reportDataset==='normal'?industrialRejected:[]);
}
function datasetSelector(){
  const options=reportOptions();
  return options.length>1?'<div class="report-picker"><label for="reportDataset">Condition</label><select id="reportDataset">'+options.map(r=>'<option value="'+r.id+'" '+(r.id===reportDataset?'selected':'')+'>'+esc(r.name)+'</option>').join('')+'</select></div>':'';
}
function reportShell(tab:ReportTab,content:string){
  const tabs=(['production','diagnostics','records'] as const).map(t=>'<button data-a="report-'+t+'" class="report-tab '+(t===tab?'active':'')+'" aria-pressed="'+(t===tab)+'">'+({production:'Production',diagnostics:'Diagnostics',records:'Records'}[t])+'</button>').join('');
  show('Factory report','<nav class="factory-report-tabs" aria-label="Factory report">'+tabs+'</nav><div class="report-body report-'+tab+'">'+content+'</div>');
  const picker=document.getElementById('reportDataset') as HTMLSelectElement|null;
  if(picker)picker.onchange=()=>{
    if(!reportOptions().some(r=>r.id===picker.value))return;
    reportDataset=picker.value;clearFlowOverlay();flowLane=reportDepots().find(r=>r.priority===0)?.lane??-1;
    if(tab==='diagnostics')flowReport();else productionReport();
  };
}
function productionReport(test?:ProductionTest) {
  if(mission.industrial){industrialReport();return;}
  test??=normalMeasurement();
  const continuous=id!==-3&&supportsBenchmark(mission);
  const rate=(c:number)=>speedRate(c)+'/min';
  const tiers=['Unranked','Bronze','Silver','Gold'];
  const goal=id===-2?Math.min(3,Math.max(1,Math.ceil((mission.difficulty??1)*3/5))):
    id>=0?(id%32>=29?3:id%32>=16?2:1):1;
  const currentRate=Math.round(times.length*60000/(350*30));
  reportShell('production',
    '<div class="metric-cards"><div><small>Live accepted output</small><b>'+currentRate+'/min</b></div><div><small>Machines</small><b>'+machineCount()+'</b></div></div>'+
    (continuous?'<h3>Speed &amp; reliability</h3>'+
      (test?'<div class="output '+(test.qualified?'':'industry-fail')+'"><b>Latest benchmark · '+(test.qualified?'Passed · '+tiers[speedTier(test.counts)]:'Not qualified')+'</b><br>Slowest depot · '+rate(minCount(test.counts))+' · '+test.rejected+' rejected</div>'+
        (test.counts.length>1?'<div class="report-depots">'+test.counts.map((n,i)=>'<div class="reading"><span>D'+(i+1)+'</span><b>'+rate(n)+'</b>'+btn('diagnoseLane'+i,'Diagnose','','outline')+'</div>').join('')+'</div>':''):
        '<p>No measurement of the current floor. Run a benchmark to measure each line.</p>')+
      '<div class="actions benchmark-actions">'+btn('benchmark','Run benchmark','','primary')+'</div>'+
      '<p class="lab-note">Speed target · '+tiers[goal]+' · '+rate(goal*60)+' per depot.</p>'+
      '<details class="benchmark-info"><summary>Benchmark rules</summary><p>Each source emits once every three ticks, independent of campaign upgrades. After warm-up, an independent simulation measures 180 ticks. Each depot must deliver a full batch, with zero rejections. Bronze ≥ '+rate(60)+' · Silver ≥ '+rate(120)+' · Gold ≥ '+rate(180)+' per depot.</p></details>':
      mission.task?'<h3>Reliability</h3><p>Input Lab requires independent validation rather than a continuous throughput test.'+(state.plan?.certified?' Your archived factory is certified.':'')+'</p>':
      id===-3?'<p>Custom orders keep your personal machine-count record.</p>':'<p>Continuous speed tests are available for fixed production orders, not finite sequences or free build.</p>'));
}
function optimizationMarkup(){
  const report=analyzeOptimization(state.cells,mission);
  const locate=(c:Cell)=>btn('optAt'+c.x+','+c.y,img(c.id==='src'?'src':c.id,c.res??'2',c.dir)+'<span>'+esc(c.id==='src'?'Source '+c.res:catalog[c.id][0])+'<small>'+c.x+', '+c.y+'</small></span>','','level optimization-tile');
  const disconnected=report.disconnected;
  return '<div class="optimization-counts"><div><b>'+report.sources+'</b><small>Sources</small></div><div><b>'+(report.machines-report.sources-report.logistics)+'</b><small>Processors</small></div><div><b>'+report.logistics+'</b><small>Logistics</small></div><div><b>'+report.belts+'</b><small>Free transport tiles</small></div>'+
    '</div><h3>Disconnected equipment · '+disconnected.length+'</h3>'+
    (disconnected.length?'<p>These machines have no directed connection to any depot. Inspect before removing or reconnecting.</p>'+disconnected.slice(0,30).map(locate).join('')+(disconnected.length>30?'<p class="lab-note">First 30 machines shown.</p>':''):'<p>Every counted machine has a potential path to a depot.</p>')+
    (report.constant?'<h3>Repeated constant streams · '+report.repetitions.length+'</h3>'+
      (report.repetitions.length?'<p>These connected processors or sources produce identical static values. Sharing may save machines, but can reduce throughput. A Splitter itself counts as a machine.</p>'+report.repetitions.slice(0,15).map(g=>'<details class="optimization-group"><summary>'+esc(str(g.value))+' · '+g.cells.length+' machines</summary>'+g.cells.slice(0,20).map(locate).join('')+(g.cells.length>20?'<p>First 20 shown.</p>':'')+'</details>').join(''):'<p>No repeated constant output detected in the acyclic part of the floor.</p>'):
      '<p class="lab-note">Input Lab and sequences depend on row identity and history. Equal-looking cargo is not treated as interchangeable.</p>');
}
function optimizationReport(){flowReport();}
function runBenchmark(){
  if(!supportsBenchmark(mission))return;
  clearFlowOverlay();
  const serial=++benchmarkRun,test=new ProductionTest(cloneCells(state.cells),mission,true),key=slot;
  show(mission.industrial?'Commissioning factory':'Benchmark running','<p>Testing an independent copy. '+(mission.industrial?'Every depot must meet its required rate throughout '+(mission.logistics?'3 consecutive windows in each operating regime':'12 consecutive measurement windows, extended when no exact repeating state is established')+'.':'Your current floor and score will not change.')+'</p>'+
    '<progress id="benchProgress" max="1" value="0"></progress><p id="benchText" role="status">Warming up…</p>'+
    '<div class="actions">'+btn('production','Cancel','','outline')+'</div>');
  const work=()=>{
    if(serial!==benchmarkRun||slot!==key||!modal.open||!$('benchProgress'))return;
    const stop=performance.now()+14;
    do{test.step();}while(!test.done&&performance.now()<stop);
    ($('benchProgress') as HTMLProgressElement).value=test.progress;
    const active=test.currentTest;
    $('benchText').textContent=(test.regimeTests.length?test.phaseName+' · ':'')+(active.factory.time<=active.warmup?'Warming up · '+active.factory.time+' / '+active.warmup:'Measuring · '+Math.min(active.measurementTicks,active.factory.time-active.warmup)+' / '+active.measurementTicks);
    if(!test.done){setTimeout(work,0);return;}
    latestProduction={slot:key,test};
    if(mission.industrial){
      if(reportDataset==='load')reportDataset='normal';
      if(!test.operationQualified)reportDataset='normal';
      else if(!test.qualified){const failure=test.regimeTests.findIndex(r=>!r.operationQualified);if(failure>=0)reportDataset='regime-'+failure;}
      flowLane=reportDepots().find(r=>r.priority===0)?.lane??-1;
    }
    const record=test.record();
    if(record){
      const extra:Entry[]=[];
      if(mission.industrial){
        state.commissionVersion=commissionVersion;
        if(!timingCurrent(state.production,mission)){delete state.plan;delete state.best;delete state.finishedCost;delete state.compactBest;state.engineering=undefined;}
        state.engineering=archiveEngineering(state.engineering,record);
        if(betterIndustrialRate(record,state.production,mission))state.production=record;
        if(id===growthId&&state.growth)state.growth=recordMilestone(state.growth,record,state.production!,state.engineering);
        else if(id===growthId&&reviewingGrowth!==undefined){
          const main=read<Save|undefined>(growthSlot,undefined);
          if(main?.growth&&reviewingGrowth<main.growth.stage){
            main.growth=reviewMilestone(main.growth,reviewingGrowth,record);
            extra.push([prefix+growthSlot,JSON.stringify(compactSave(main))]);
          }
        }
      }else if(isBetterProduction(record,state.production))state.production=record;
      state.compactBest=Math.min(state.compactBest??(savedLayout(state)?.length??Infinity),record.footprint);
      if(mission.industrial){finishOrder(false,extra);return;}
      save();
    }
    productionReport(test);
  };
  setTimeout(work,0);
}
function setSpeed(n: number) {
  speed = n;
  if(!n)soundscape.setActivity(0);
  if (n) lastSpeed = n;
  $('speed').innerHTML =
    btn('pause', svg(n ? 'pause' : 'play'), n ? 'Pause (Space)' : 'Resume (Space)', !n ? 'active' : '') +
    [1, 2, 4].map((v) => btn('speed' + v, v + '×', '', n === v ? 'active' : '')).join('');
  if(tutorialStage!==undefined)tutorialProgress();
}
const toolIDs = ['pan', 'belt', 'src', 'add', 'mul', 'more', 'rotate', 'erase'];
const names: Record<string, string> = { pan: 'Move', more: 'Machines', rotate: 'Rotate', erase: 'Remove' };
const name = (t: string) => names[t] || catalog[t][0];
function tools() {
  $('tools').innerHTML = toolIDs
    .map((v, i) => {
      if(catalog[v]&&!canBuild(v))return '';
      const t = v === 'more' && !toolIDs.includes(tool) ? tool : v;
      return (
        ([1, 6].includes(i) ? '<div class="sep"></div>' : '') +
        btn(
          v,
          '<span class="key">' +
            ['V', 'B', 'S', 'A', 'M', 'E', 'R', 'X'][i] +
            '</span>' +
            (catalog[t] ? img(t, res, t === tool ? dir : 0) : svg(t)) +
            '<span>' +
            name(t) +
            '</span>',
          v === 'more' ? 'Machine library' : name(t),
          tool === t ? 'selected' : '',
        )
      );
    })
    .join('');
  $('edits').innerHTML =
    ib('undo', 'Undo (Ctrl+Z)') +
    ib('redo', 'Redo (Ctrl+Shift+Z)') +
    btn('duplicate', svg('duplicate'), 'Copy block (C)', copyMode && !movingBlock && !deletingBlock && !quickSelection ? 'dark' : '') +
    btn('moveBlock', svg('moveBlock'), 'Move block (T)', copyMode && movingBlock ? 'dark' : '') +
    btn('deleteBlock', svg('deleteBlock'), 'Delete block (D)', copyMode && deletingBlock ? 'delete-active' : '');
  ($('edits').children[0] as HTMLButtonElement).disabled = !undo.length;
  ($('edits').children[1] as HTMLButtonElement).disabled = !redo.length;
  world.style.cursor = relocating || copyMode || tool !== 'pan' ? 'crosshair' : 'grab';
}
function choose(t: string) {
  if(catalog[t]&&!canBuild(t)){toast(name(t)+' · Not unlocked yet');return;}
  const cursor=!copyMode&&!relocating&&!gesture?hover:undefined;
  cancelCopy();
  cancelRelocation();
  hide();
  closeInspect();
  tool = t;
  hover = cursor?{...cursor,id:tool,dir,res}:undefined;
  tools();
  if (t === 'pan') toast('Drag equipment to move · Drag empty floor to pan');
  else if (t === 'belt') toast('Drag to draw belts · Green connects · Red blocked');
  else if (t === 'cross')
    toast(
      'Crossing · ' + ['right + down', 'down + left', 'left + up', 'up + right'][dir] + ' · Rotate to turn',
    );
  else if (t === 'erase') toast('Tap or drag across machines to remove them');
  else toast(name(t) + ' · Output ' + ['right', 'down', 'left', 'up'][dir]);
}
const goldMark='<i class="gold-star" title="Golden star · Beat the three-star reference" aria-label="Golden star">★</i>';
function medals(n:number,best?:number,par=0){return n?'★'.repeat(n)+'☆'.repeat(3-n)+(goldenStar(best,par)?goldMark:''):'';}
function stars(i:number){return medals(visibleGrades[i]??0,visibleRecords[i],activeMission(i,levels[i]).par);}

function siteChoice(d:number,index:number,expandAction:string,worldAction:string){
  const delta=phaseDemandDelta(activeMission(index,levels[index]),activeMission(index+1,levels[index+1]));
  const details=[delta.added.length?delta.added.length+' new customer'+(delta.added.length===1?'':'s'):'',
    ...delta.raised.map(q=>'D'+q.lane+': '+quotaRate(q.from)+' → '+quotaRate(q.to)+'/min')].filter(Boolean).join(' · ');
  return '<div class="site-choices">'+
    btn(expandAction,'<strong>Expand this site</strong><small>'+esc(details||'Continue industrial production')+' · '+quotaRate(delta.nextTotal)+'/min total</small>','','outline')+
    btn(worldAction,'<strong>Discover '+esc(domains[d+1])+'</strong><small>Start the next mathematical world. Return here anytime.</small>','','outline')+'</div>';
}
function win(reward = 0,earned=0,songs:Song[]=[]) {
  if(id===growthId){growthWin(reward,earned,songs);return;}
  if(id===-3){
    show('Order complete','<div class="tag">'+svg('flag')+'Custom order</div><p>'+mission.count+' items delivered.</p>'+
      '<div class="output">Machines '+(state.finishedCost??'—')+'<br>Personal best · '+(state.best??'—')+' machines</div>'+
      (state.plan?btn('bestFactory','Restore best factory','','outline'):'')+
      '<div class="actions">'+btn('close','Keep building','','outline')+btn('optimize','Optimize','','outline')+'</div>');
    return;
  }
  const total = state.finishedCost ?? state.best,
    d = mission.d;
  const next =
    id === -2
      ? false
      : mission.logistics?mission.logistics.index%groupSize(mission.logistics)<groupSize(mission.logistics)-1&&available(id+1)
      : mission.industrial&&!mission.foundry?false
      : mission.task
        ? labNumber() > 0 && labNumber() < labIds.length
        : id >= 0 && id % 32 !== 31 && available(id + 1);
  const campaign=id>=0&&id<224;
  const foundationsDone=campaign&&id%32===7&&tree.foundations[d]===8;
  const firstSite=campaign&&id===synthesisIndex(d);
  const unlock=campaign&&d<domains.length-1&&tree.open[d+1]&&(firstSite||foundationsDone&&campaignSynthesis[d]);
  const siteFork=firstSite&&unlock&&next;
  const mainNext=foundationsDone&&!campaignSynthesis[d]?'load'+synthesisIndex(d):
    firstSite&&unlock&&!siteFork?'branch'+(d+1):null;
  const mainNextLabel=foundationsDone&&!campaignSynthesis[d]?(d<5?'Commission pilot':'Commission foundry'):
    firstSite&&unlock&&!siteFork?'Continue to '+domains[d+1]:null;
  show(
    mission.foundry?(mission.foundry.pilot?'Pilot phase certified':'Foundry certified'):mission.industrial?'Contract certified':'Order complete',
    '<div class="tag">' +
      svg('flag') +
      esc(mission.name) +
      '</div>' +
      (id >= 0 || id === -2
        ? '<div class="medals">' + (id === -2 ? dayStars(recordOf(state), mission.par) : medals(rating(recordOf(state),mission),recordOf(state),mission.par)) + '</div>'+
          (state.best!==undefined&&total!==undefined&&total>state.best?'<p class="lab-note score-caption">Stars shown for your personal best.</p>':'')
        : '') +
      (reward
        ? '<div class="hint-earned">' +
          svg('bulb') +
          '+' +
          reward +
          ' hint credit' +
          (reward === 1 ? '' : 's') +
          ' · ' +
          credits() +
          ' available</div>'
        : '') +
      (mission.industrial?'<p>All '+mission.lanes!.length+' depots met their quotas in all '+(latestProduction?.slot===slot?latestProduction.test.allWindows.length:testedWindows(state.production??{}).length||3)+' consecutive windows. Zero rejected shipments. ':'<p>' +
      mission.count +
      (mission.task
        ? ' rows'
        : mission.lanes
          ? ' per depot'
          : mission.paired
            ? ' pairs'
            : mission.stream
              ? ' terms'
              : ' items') +
      (mission.task?.dispatch
        ? ' processed. '+(mission.task.outputs.length===1&&sim.batch?sim.batch.shipments+' solutions delivered. ':'')+(certification?.complete?'Independent validation passed. ':'')
        : mission.task && certification?.complete ? ' delivered. Independent validation passed. ' : ' delivered. ')) +
      (total===undefined
        ? 'Replay to set a machine record.'
        : goldenStar(total,mission.par)?'This factory beats the reference.'
        : total <= mission.par
          ? 'Efficiency target reached.'
          : state.best!==undefined && state.best <= mission.par
            ? 'Your three-star record stands.'
            : 'Use fewer machines to improve your score.') +
      '</p>' +
      (guidedTools()&&id===foundationWins()-1&&foundationUnlocks(foundationWins()).length?'<div class="hint-earned">'+svg('machine')+' New equipment · '+esc(foundationUnlocks(foundationWins()).map(k=>name(k)).join(', '))+'</div>':'')+
      '<div class="output">This factory · ' +
      (total ?? '—') + ' machines' +
      (state.best!==undefined ? ' · Best ' + state.best : '') +
      '<br>' +
      thresholds(mission) +
      '</div>' + musicUnlockPanel(songs)+newAchievementPanel(earned)+masteryPanel() +
      (id === -2
        ? '<p>' + dayLabel(slot.slice(-10)) + ' · ' + domainLabel(mission) + '</p>'
        : mission.foundry?'<p>'+esc(domains[d])+' · '+(mission.foundry.pilot?'Pilot ':'Foundry ')+(mission.foundry.stage+1)+' / 8 certified.</p>' : mission.logistics?.workshop!==undefined?'<p>Tooling workshop · '+completedWorkshop()+' / 3 phases certified.</p>': mission.logistics?'<p>Logistics Lab · '+completedLogistics()+' / '+logisticsCount+' certified.</p>': mission.industrial?'<p>Industrial Contracts · '+completedIndustrial()+' / '+(industrialOrders.length+1)+' certified.</p>'
        : mission.task
          ? '<p>Input Lab · ' + completedLab() + ' / ' + labIds.length + ' complete.</p>'
          : id >= 0
            ? '<p>' +
              domains[d] +
              ' · ' +
              visibleRecords.slice(d*32,d*32+32).filter(n=>n!==undefined).length +
              ' / 32 complete. ' +
              (!tree.open[d + 1] && d < domains.length - 1
                ? (tree.foundations[d]<8?(8-tree.foundations[d])+' foundations, then the first industrial contract':'Commission '+(d<5?'pilot plant 1':'foundry 1'))+' to unlock '+domains[d+1]+'.'
                : '') +
              '</p>'
            : '') +
      (id >= 0 && !mission.industrial && [8, 24].includes(tree.total)
        ? '<p>Source upgrade active from your next line. One item every ' + tree.cadence + ' tick(s).</p>'
        : '') +
      (id>=0&&!mission.task&&!mission.industrial&&[4,8,16,24,32].includes(engineeringWins())?
        '<p>Engineering milestone · '+({4:guidedTools()&&foundationWins()<6?'Merger':'Comparator modes and Merger',8:'Selector and Switch',16:'Buffer, Delay and Counter',24:'16-slot Buffer',32:'32-slot Buffer'}[engineeringWins()]??'')+'</p>':'')+
      '<div class="actions">' + btn('scores','Technology · '+researchStatus(),'','outline') + btn('production','Factory report','','outline')+'</div>' +
      (id===1&&available(workshopStart)&&!completedWorkshop()?'<div class="actions">'+btn('workshopMenu','Logistics Lab · Tooling workshop','','primary')+'</div>':'')+
      (state.plan ? '<div class="actions">' + btn('bestFactory', 'Best factory · ' + state.plan.cost + ' machines', '', 'outline') + '</div>' : '') +
      (siteFork?siteChoice(d,id,'foundryExpand','branch'+(d+1)):'')+
      (supportsCapacityTrial(mission)?'<div class="actions">'+btn('loadTrial','Capacity trial · optional','','outline')+'</div>':'')+
      '<div class="actions order-actions">' +
      btn('close', 'Keep building', '', 'outline') +
      btn('optimize', 'Optimize', '', 'outline') +
      (firstSite&&d<5&&campaignSynthesis[d]?btn('load'+largeFoundryIndex(d),'Open large foundry','','outline'):'')+
      (foundationsDone?btn('branch'+d+'-1','More mathematical orders','','outline'):'')+
      (unlock&&!mainNext&&!siteFork ? btn('branch' + (d + 1), domains[d + 1], '', 'dark') : '') +
      (siteFork?'':btn(
        mainNext??(id === -2 ? 'calendar' : mission.foundry?(next?(mission.foundry.stage<7?'foundryExpand':'branch'+d):'branch'+d):mission.logistics?.workshop!==undefined?(next?'workshopExpand':'workshopMenu'):mission.logistics?(next?'next':'logistics'):mission.industrial?'industry':next ? 'next' : mission.task ? 'lab' : 'menu'),
        mainNextLabel??(id === -2 ? 'Calendar' : mission.foundry?(next?(mission.foundry.stage<7?'Accept next phase':'World map'):'World map'):mission.logistics?.workshop!==undefined?(next?'Expand workshop':'Workshop roadmap'):mission.logistics?(next?'Next contract':'Logistics Lab'):mission.industrial?'Contracts':next ? 'Next order' : mission.task ? 'Input Lab' : 'Factory map'),
        '',
        'primary',
      )) +
      '</div>',
  );
}
const randomSeed = () => Math.floor(Math.random() * 4294967296);
const labIndex = labSlotIndex;
function currentLab() {
  return mission.task&&id>=0?labSlotNumber(id):0;
}
function labNumber() {
  return labIds.indexOf(currentLab()) + 1;
}
function completedLab() {
  return labIds.filter((i) => visibleRecords[labIndex(i)]!==undefined).length;
}
const completedIndustrial=()=>visibleRecords.slice(industrialStart,industrialEnd).filter(n=>n!==undefined).length+Number(visibleRecords[signalStart]!==undefined);
const logisticsCount=currentLogisticsList.length+workshopOrders.length;
const completedLogistics=()=>visibleRecords.slice(logisticsRevisionStart,workshopStart+workshopOrders.length).filter(n=>n!==undefined).length;
const completedClassicLogistics=()=>records.slice(logisticsStart,logisticsRevisionStart).filter(n=>n!==undefined).length;
const completedAllLogistics=()=>records.slice(logisticsRevisionStart,logisticsRevisionStart+logisticsRevisionOrders.length).filter(n=>n!==undefined).length+completedClassicLogistics();
const completedWorkshop=()=>visibleRecords.slice(workshopStart,workshopStart+workshopOrders.length).filter(n=>n!==undefined).length;
const totalOrders = baseOrders.length + labIds.length + industrialOrders.length+logisticsRevisionOrders.length+workshopOrders.length+1;
function workshopLink(){
  return btn('workshopMenu',svg('machine')+'<span>Logistics Lab · Tooling workshop<small>'+(available(workshopStart)?'Three evolving contracts':'Complete integer orders 1–2')+'</small></span><em>'+completedWorkshop()+' / 3</em>','','calendar-link');
}
function workshopMenu(){logisticsMenu(4);}
function workshopExpansion(){
  if(mission.logistics?.workshop===undefined||!state.done||!available(id+1)||mission.logistics.workshop>=2)return;
  const m=levels[id+1],s=m.logistics!;
  show('Expand tooling workshop','<h3>'+esc(m.name)+'</h3><p>'+esc(s.brief)+'</p><p>Your equipment and existing terminal positions carry forward. The earlier factory remains saved as a separate checkpoint.</p>'+
    '<div class="actions">'+btn('win','Not yet','','outline')+btn('load'+(id+1),read(activeOrderKey(id+1),null)?'Resume next phase':'Accept contracts','','primary')+'</div>');
}
let logisticsTab=0;
function logisticsLink(){
  return btn('logistics',svg('machine')+'<span>Logistics Lab<small>Adaptive factories · processing · express freight</small></span><em>'+completedLogistics()+' / '+logisticsCount+'</em>','','calendar-link '+(mission.logistics?'chosen':''));
}
function logisticsMenu(tab?:number){
  const n=3,start=logisticsRevisionStart;
  logisticsTab=tab??(mission.logistics?(mission.logistics.workshop!==undefined?4:Math.floor(mission.logistics.index/n)):logisticsTab);
  const workshop=logisticsTab===4;
  const items=workshop?workshopOrders:currentLogisticsList.slice(logisticsTab*n,logisticsTab*n+n);
  const families=[...logisticsFamilies,'Tooling workshop'];
  show('Logistics Lab','<div class="row">'+btn('menu','Factory map','','outline')+'<b>'+completedLogistics()+' / '+logisticsCount+'</b></div>'+
    '<div class="lab-groups">'+families.map((f,i)=>btn('logisticsTab'+i,f+'<small>'+visibleRecords.slice(start+i*n,start+i*n+n).filter(n=>n!==undefined).length+' / '+n+'</small>','','outline '+(i===logisticsTab?'chosen':''))).join('')+'</div>'+
    (workshop?'<p>Build one evolving factory. Earlier phases remain available as checkpoints; existing equipment carries forward when new contracts arrive.</p>':'<p>Fixed sites, numbered freight, processing, changing schedules and deadlines. Tunnels and belts cost no machines. Logistics equipment is available without research.</p>')+
    items.map((m,j)=>{const index=workshop?workshopStart+j:start+logisticsTab*n+j,open=available(index),label=workshop?'Phase '+(j+1):String(index-start+1).padStart(2,'0');return btn('load'+index,'<b>'+label+'</b><span>'+esc(m.name)+'<small>'+esc(open?m.logistics!.brief:workshop?(j?'Certify the preceding phase':'Complete integer orders 1–2'):'Certify the preceding contract')+' · ★★★ ≤ '+m.par+'</small></span><em>'+(open?stars(index):'Locked')+'</em>','','level '+(id===index?'chosen':'')).replace('<button',open?'<button':'<button disabled');}).join(''));
}
function labLink() {
  return btn(
    'lab',
    '<b>↦</b><span>Input Lab<small>Integers · Objects · Routing & congruences</small></span><em>' +
      completedLab() +
      ' / ' +
      labIds.length +
      '</em>',
    '',
    'lab-link ' + (mission.task && id >= 0 ? 'chosen' : ''),
  );
}
const labSolved=(index:number)=>visibleRecords[index]!==undefined;
function resumeLab(preferredSection?:number){
  return labResume(!home?id:undefined,read<number|undefined>('lastLab',undefined),labSolved,index=>{
    const saved=read<Save|undefined>(activeOrderKey(index),undefined);
    return !!saved&&labHasWork(saved,terminals(activeMission(index,levels[index]).task!));
  },preferredSection);
}
function labMenu(tab?: number) {
  const preferred=tab!==undefined&&Number.isInteger(tab)&&tab>=0&&tab<sections.length?tab:undefined;
  const resume=resumeLab(preferred),section=preferred??resume.section,group=labGroupOf(section),part=sections[section];
  const entry=labEntry(resume.index)!,m=activeMission(resume.index,levels[resume.index]);
  const complete=labSolved(resume.index),current=resume.source==='current';
  const label=current?'Current contract':resume.source==='recent'?(complete?'Review last contract':'Resume last contract'):
    resume.source==='existing'?'Resume unfinished factory':complete?'Review contract':'Recommended next contract';
  const next=complete?nextUnfinishedLab(resume.index,labSolved):undefined;
  const count=(entries:typeof labEntries)=>entries.filter(({index})=>labSolved(index)).length;
  const action=(index:number)=>!home&&id===index?'close':'load'+index;
  const resumeCard='<div class="map-resume lab-resume">'+btn(action(resume.index),'<span><small>'+label+' · '+esc(sections[entry.section].name)+'</small><strong>'+esc(m.name)+'</strong></span><span class="resume-arrow">→</span>','','primary')+
    (next!==undefined?btn(action(next),'Next unfinished →','','outline'):'')+'</div>';
  show('Input Lab',
    '<div class="lab-menu"><div class="row lab-menu-head">'+btn('menu','← Factory map','','outline')+'<b>'+completedLab()+' / '+labIds.length+'</b></div>'+
    resumeCard+
    '<div class="lab-family-tabs" role="group" aria-label="Lab family">'+labGroups.map((g,i)=>{
      const entries=labGroupEntries(i);
      return btn('labGroup'+i,'<span>'+g.short+'</span><small>'+count(entries)+' / '+entries.length+'</small>',g.name+' · '+count(entries)+' of '+entries.length+' complete','outline '+(group===i?'chosen':'')).replace('<button','<button aria-pressed="'+(group===i)+'"');
    }).join('')+'</div>'+
    '<label class="lab-section-select" for="labSection"><span>Section</span><select id="labSection" aria-label="Lab section">'+labGroups[group].sections.map(i=>{
      const entries=labEntries.filter(e=>e.section===i);
      return '<option value="'+i+'"'+(section===i?' selected':'')+'>'+esc(sections[i].name)+' · '+count(entries)+'/'+entries.length+'</option>';
    }).join('')+'</select></label>'+
    '<div class="lab-orders">'+labEntries.filter(e=>e.section===section).map(({index,slot})=>{
      const m=activeMission(index,levels[index]),n=labIds.indexOf(slot)+1,active=!home&&id===index;
      return btn(action(index),'<b>'+String(n).padStart(2,'0')+'</b><span>'+esc(m.name)+'<small>'+esc(m.goal)+
        ' · <span class="par-tag">★★★ ≤ '+m.par+'</span></small></span><em>'+stars(index)+'</em>','','level lab-order '+(active?'chosen':'')).replace('<button',active?'<button aria-current="true"':'<button');
    }).join('')+'</div>'+
    '<details class="map-details lab-section-info"><summary>About '+esc(part.name)+'</summary><p>'+esc(part.intro)+'</p></details></div>');
  const selector=$('labSection') as HTMLSelectElement;
  selector.onchange=()=>{
    const chosen=Number(selector.value);
    if(labGroups[group].sections.includes(chosen)){
      labMenu(chosen);($('labSection') as HTMLSelectElement).focus({preventScroll:true});
    }
  };
}

// Show the actual failure category rather than an equality that can be true
// while the cargo belongs to the wrong input row. Machine errors are observed
// evidence, not a claim that the first error was the unique cause.
function faultMarkup(f:BatchFault,related=false){
  return '<div class="batch-fault"><b>'+(related?'Operation error on related input':'Observed operation error')+'</b><br>'+
    esc(catalog[f.machine]?.[0]??f.machine)+' · '+esc(f.reason)+
    (f.rows.length?'<br>Input '+(f.rows.length===1?'row ':'rows ')+f.rows.map(r=>r+1).join(', '):'')+
    (f.args.length?'<br>Operands: '+esc(f.args.join(' · ')):'')+
    '<p class="lab-note">This operation consumed its inputs without a result. A missing item can shift subsequent rows out of alignment.</p>'+
    btn('batchFaultAt'+f.x+','+f.y,'Locate machine','','outline')+'</div>';
}
function provenanceMarkup(reason:string,row:number,d?:BatchDiagnostic){
  if(!d)return '';
  const mismatch=reason==='Input rows out of order.'||reason==='Wrong input positions or block.';
  const source=mismatch&&d.rows.length?'<br>Expected '+(reason==='Wrong input positions or block.'?'the prescribed input positions':'input row '+(row+1))+'. Received cargo from '+(d.rows.length===1?'row ':'rows ')+d.rows.map(r=>r+1).join(', ')+'.'+
    (d.rows.length>1&&reason==='Input rows out of order.'?' Different input rows were combined.':''):'';
  return source+(d.fault?faultMarkup(d.fault,d.related):'');
}
function shipmentValues(reason:string,actual:string|undefined,expected:string|undefined,secret=false){
  if(reason==='Wrong value.'||reason.startsWith('Extra shipment'))
    return (secret||expected===undefined?'':'<br>Need: '+esc(expected))+(actual!==undefined?' · Got: '+esc(actual):'');
  return actual!==undefined?'<br>Received value: '+esc(actual):'';
}
function pendingBatchFault(){
  const b=sim.batch;
  return b?.firstFault&&!b.failure&&!b.complete&&!state.done&&!certification?
    '<div class="output batch-warning"><b>Some cargo was not produced</b>'+faultMarkup(b.firstFault)+'</div>':'';
}
function validationPanel() {
  const c=certification, task=mission.task;
  if(!task) return '';
  if(state.done) return certification?.complete||state.plan?.certified&&state.plan.validationVersion===validationVersion
    ? '<p class="lab-note">✓ Independent validation passed. '+(task.history?'Finite independent histories; not an exhaustive proof of all histories.':task.pair&&!task.domain&&!task.euclid?'Boundary and sampled inputs; not an exhaustive proof of all pairs.':'Full input domain tested in the prescribed batches.')+'</p>'
    : '<p class="lab-note">Historical result saved. Your stars are retained. Optimize and replay to verify the factory under the current validation protocol.</p>';
  if(c?.issue) {
    const e=c.issue,period=task.routing?.period??1;
    const position=task.routing?' · block '+(Math.floor((e.row-1)/period)+1)+' · item '+((e.row-1)%period+1):' · row '+e.row;
    const input=task.routing&&e.prefix?e.prefix.slice(Math.floor((e.row-1)/period)*period).map(r=>r.join(', ')).join(' · '):e.objects?.map((v,i)=>inputSymbol(task,i)+' = '+v).join(' · ')??e.input.map((v,i)=>inputSymbol(task,i)+' = '+v).join(' · ');
    return '<div class="error output"><b>Independent validation failed</b><br>Test ' + e.test +
      position + ' · D' + e.lane + '<br>' + esc(e.reason) +
      '<br>'+(task.routing?'Block input: ':'Input: ') + esc(input) +
      shipmentValues(e.reason,e.actual,String(e.expected),!!task.box) +
      provenanceMarkup(e.reason,e.row-1,e.diagnostic) +
      (e.prefix ? '<br>History: ' + esc(e.prefix.map(r=>r.join(',')).join(' / ')) : '') +
      '</div><p>Edit the factory or retry. This attempt earns no new stars.</p>';
  }
  if(c) return '<div class="output">'+(c.checkingTail?'Checking for surplus shipments · ':'Validating · ') + c.processed + ' / ' + c.suite.total +
    '<br>' + esc(c.suite.description) + '</div><p>Close this panel to continue testing.</p>' +
    (task.box ? '' : btn('runBatch','Continue validation','','primary'));
  return '<p class="lab-note">Complete this practice batch to start independent validation. ' +
    (task.history ? 'Several fresh histories, including repeats and extremes, must pass.'
     : task.domain || task.euclid || !task.pair ? 'Every value in the supported finite input domain must pass.'
     : '320 additional boundary and sampled input pairs must pass.') +
    ' Stars are awarded only after validation.</p>';
}
function mysteryPanel() {
  const t = mission.task!,
    b = sim.batch!;
  if (!t.box) return;
  const probes = state.probes ?? [],
    left = Math.max(0,PROBES - probes.length), journal=mysteryJournal(t,probes);
  const reading = (values: number[]) =>
    '<div class="sample"><span>' +
    values.join(t.history ? '  ' : ', ') +
    '</span><i>→</i><b>' +
    query(t, values).join('  ') +
    '</b></div>';
  const error = b.failure;
  const options=journal.map((o,i)=>'<option value="'+i+'">'+esc(o.id+' · '+o.input.join(t.history?' ':', '))+'</option>').join('');
  const comparison=t.history&&journal.length>1?
    '<details id="probeCompare" class="probe-compare"><summary>Compare experiments</summary>'+
    '<div class="probe-choices"><label>A<select id="probeA" aria-label="Experiment A">'+options+'</select></label>'+
    '<label>B<select id="probeB" aria-label="Experiment B">'+options+'</select></label></div>'+
    '<div id="probeDifference" aria-live="polite"></div>'+
    (left?'<div class="probe-copy"><button type="button" class="outline" id="probeCopyA">Reuse input A</button><button type="button" class="outline" id="probeCopyB">Reuse input B</button></div><p class="lab-note">Edit an observed sequence to change one input while preserving the others.</p>':'')+
    '</details>':'';
  const diagnostics='<div class="probe-diagnostic"><button type="button" id="probeCheck" class="outline">Check observed cases ('+journal.length+')</button>'+
    '<p class="lab-note">Test a copy of your factory on the examples and your probes. No probe, hint credit or star is spent.</p>'+
    '<div id="probeCheckResult" role="status" aria-live="polite"></div></div>';
  const result = error
    ? '<div class="error output">Test ' +
      (error.row + 1) +
      ' · ' +
      esc(error.reason) +
      ' Input ' +
      b.rows[error.row].input.join(', ') +
      shipmentValues(error.reason,error.actual ?? b.rows[error.row].actual[error.lane],undefined,true) +
      provenanceMarkup(error.reason,error.row,error.diagnostic) +
      '</div>'
    : '';
  const field = (k: string, lane:number) =>
    '<label>' +
    esc(inputSymbol(t,lane)) +
    '<input autocomplete="off" inputmode="numeric" id="probe' +
    k +
    '" maxlength="5" placeholder="?"></label>';
  show(
    mission.name,
    '<div class="oracle"><div class="row"><strong>' +
      (t.history ? 'Sequence '+esc(inputSymbol(t,0)) : esc(inputSymbols(t).join(', '))) +
      ' → Output</strong><small>' +
      esc(t.range!) +
      '</small></div>' +
      '<div class="samples ' +
      (t.history ? 'series' : '') +
      '">' +
      t.box.map(reading).join('') +
      '</div></div>' +
      '<div class="row probe-head"><b>Ask the box</b><span>' +
      left +
      ' / 5 left</span></div>' +
      (left
        ? '<form id="probeForm">' +
          (t.history
            ? '<label>Sequence '+esc(inputSymbol(t,0))+'<input id="probeX" type="text" autocomplete="off" placeholder="4 7 2 8" maxlength="35"></label>'
            : field('X',0) + (t.pair ? field('Y',1) : '')) +
          '<button type="submit" class="primary">Probe</button></form>'
        : '') +
      '<div class="probe-message" role="status" id="probeMessage">' +
      (left
        ? t.history
          ? 'Enter 1–6 digits separated by spaces. Each probe starts fresh.'
          : 'Five free probes per box. Your tests stay in this save.'
        : 'All probes used. Your notes stay available.') +
      '</div>' +
      (probes.length
        ? '<div class="notes">' + journal.filter(o=>!o.example).slice().reverse().map(o=>reading(o.input)).join('') + '</div>'
        : '') +
      comparison + diagnostics +
      '<p class="lab-intro">' +
      esc(t.brief!) +
      '</p>' +
      result + pendingBatchFault() +
      validationPanel() +
      '<div class="actions">' +
      btn('hint', 'Hints', '', 'outline') +
      (state.done
        ? btn('win', 'Review', '', 'dark')
        : btn('runBatch', error || certification?.issue ? 'Retry hidden test' : certification ? 'Continue validation' : 'Test hidden batch', '', 'dark')) +
      btn('close', 'Build', '', 'primary') +
      '</div>',
  );
  const form = document.getElementById('probeForm');
  if (form)
    form.onsubmit = (e) => {
      e.preventDefault();
      const raw = (k: string) => ($('probe' + k) as HTMLInputElement).value.trim();
      const xs = t.history ? raw('X').split(/[\s,]+/) : t.pair ? [raw('X'), raw('Y')] : [raw('X')];
      const values = xs.map((v) => (/^-?\d+$/.test(v) ? Number(v) : NaN));
      const problem = probeError(t, probes, values);
      if (problem) {
        $('probeMessage').textContent = problem;
        $('probeMessage').classList.add('error');
        return;
      }
      state.probes = [...probes, values];
      save();
      mysteryPanel();
      const details=modal.querySelector<HTMLDetailsElement>('#probeCompare');
      if(details){details.open=true;details.scrollIntoView({block:'nearest'});}
      else modal.querySelector<HTMLElement>('.notes .sample')?.scrollIntoView?.({ block: 'nearest' });
    };
  const dropdownA=document.getElementById('probeA') as HTMLSelectElement|null,
    dropdownB=document.getElementById('probeB') as HTMLSelectElement|null;
  if(dropdownA&&dropdownB){
    const [a,b]=comparisonPair(journal);
    dropdownA.value=String(a);dropdownB.value=String(b);
    const render=()=>{
      const a=journal[Number(dropdownA.value)],b=journal[Number(dropdownB.value)];
      const c=compareObservations(a,b),value=(n:number|undefined)=>n===undefined?'—':String(n);
      const note=(c.prefix?'Shared prefix: '+c.prefix+' input'+(c.prefix===1?'':'s')+'. ':'No shared input prefix. ')+
        (c.firstInput?'First different input: '+c.firstInput+'. ':c.ends?'One sequence ends after the shared prefix. ':'Inputs are identical. ')+
        (c.firstOutput?'First different output: '+c.firstOutput+'.':'Outputs agree at every compared step.');
      const rows=c.rows.map(r=>'<tr><th scope="row">'+r.position+'</th><td class="'+(r.position===c.firstInput?'probe-change':'')+'">'+value(r.aInput)+'</td><td class="'+(r.position===c.firstInput?'probe-change':'')+'">'+value(r.bInput)+'</td><td class="'+(r.position===c.firstOutput?'probe-change':'')+'">'+value(r.aOutput)+'</td><td class="'+(r.position===c.firstOutput?'probe-change':'')+'">'+value(r.bOutput)+'</td></tr>').join('');
      $('probeDifference').innerHTML='<p class="lab-note">'+esc(note)+'</p><table class="probe-table"><thead><tr><th rowspan="2" scope="col">Step</th><th colspan="2" scope="colgroup">Input</th><th colspan="2" scope="colgroup">Output</th></tr><tr><th scope="col">A</th><th scope="col">B</th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody>'+rows+'</tbody></table>';
    };
    dropdownA.onchange=dropdownB.onchange=render;render();
    for(const [suffix,control] of [['A',dropdownA],['B',dropdownB]] as const){
      const copy=document.getElementById('probeCopy'+suffix);
      if(copy)copy.onclick=()=>{
        const field=$('probeX') as HTMLInputElement;field.value=journal[Number(control.value)].input.join(' ');
        field.focus();field.scrollIntoView({block:'nearest'});
      };
    }
  }
  const check=$('probeCheck') as HTMLButtonElement,resultBox=$('probeCheckResult');
  let running=false,cancelled=false;
  check.onclick=()=>{
    if(running){cancelled=true;return;}
    running=true;cancelled=false;check.textContent='Cancel observed test';
    const {observations,test}=observedTest(state.cells,mission,sim.cadence,probes);
    const frame=()=>{
      if(!check.isConnected||!modal.open)return;
      if(cancelled){running=false;check.textContent='Check observed cases ('+journal.length+')';resultBox.textContent='Observed test cancelled.';return;}
      const start=performance.now();
      do{test.step();}while(!test.complete&&!test.issue&&performance.now()-start<7);
      if(!test.complete&&!test.issue){
        resultBox.textContent='Checking '+observations[Math.min(test.index,observations.length-1)].id+' · '+test.index+' / '+observations.length;
        requestAnimationFrame(frame);return;
      }
      running=false;check.textContent='Check observed cases ('+journal.length+')';
      if(test.issue){
        const issue=test.issue,o=observations[issue.test-1];
        resultBox.innerHTML='<div class="output error"><b>Observed test did not pass</b><br>'+esc(o.id)+' · '+(t.history?'step '+issue.row+' · ':'')+esc(issue.reason)+
          '<br>Input: '+esc(o.input.join(t.history?' ':', '))+'<br>Observed output: '+esc(o.output.join(' '))+
          (issue.actual!==undefined?'<br>Factory delivered: '+esc(issue.actual):'')+provenanceMarkup(issue.reason,issue.row-1,issue.diagnostic)+'</div><p class="lab-note">Check your construction against the known observation. This is not a hidden validation result.</p>';
      }else resultBox.innerHTML='<div class="output valid">✓ All '+observations.length+' observed experiments passed.</div><p class="lab-note">These are known cases, not a certificate. Your hypothesis must still pass the independent hidden tests.</p>';
    };
    requestAnimationFrame(frame);
  };
}
// Fast-forward uses real simulation steps, yielding between frames on large maps.
let fastTicks = 0;
function objectBatchPanel(){
  const b=sim.batch!,task=b.task,spec=task.object!,fail=b.failure;
  const value=(v:V)=>notation(v,true);
  const outputs=b.rows.map((r,j)=>{
    const incoming=r.objects!.map((v,i)=>'<div class="object-cell"><small>'+esc(inputSymbol(task,i))+' input</small><span>'+value(v)+'</span></div>').join('');
    const outgoing=r.expected.map((v,i)=>{
      const got=r.received?.[i],accepted=r.actual[i]!==undefined&&!(fail?.row===j&&fail.lane===i);
      return '<div class="object-depot"><small>D'+(i+1)+' · '+esc(task.outputs[i])+'</small><div class="object-cell"><small>Need</small><span>'+value(asValue(v))+'</span></div>'+
        '<div class="object-cell '+(accepted?'valid':got?'error':'')+'"><small>Got</small><span>'+(got?value(got):'—')+(accepted?' ✓':'')+'</span></div></div>';
    }).join('');
    return '<div class="object-row"><div class="row"><b>Row '+(j+1)+'</b>'+(fail?.row===j?'<span class="error">Rejected</span>':r.actual.filter(v=>v!==undefined).length===task.outputs.length?'<span class="valid">✓ Delivered</span>':'')+'</div>'+
      '<div class="object-inputs">'+incoming+'</div><div class="object-outputs">'+outgoing+'</div></div>';
  }).join('');
  show(mission.name,'<div class="tag">'+domains[spec.d]+' · '+b.rows.length+' rows</div><p>'+esc(task.brief!)+'</p><p class="lab-note">'+esc(task.range!)+'</p>'+
    (fail?'<div class="error output">Row '+(fail.row+1)+' · D'+(fail.lane+1)+' · '+esc(fail.reason)+shipmentValues(fail.reason,fail.actual,batchValue(b.rows[fail.row].expected[fail.lane]))+provenanceMarkup(fail.reason,fail.row,fail.diagnostic)+'</div>':'')+pendingBatchFault()+
    validationPanel()+
    (!fail&&!b.complete?btn('runBatch','Fast-forward batch','','dark fast-forward'):'')+
    btn('hint','★★★ ≤ '+mission.par+' · Hints '+svg('bulb')+credits(),'','batch-hints')+
    '<div class="actions">'+btn('rerun','Retry','','outline')+btn('reroll','New batch','','outline')+btn('close','Back to work','','primary')+'</div>'+
    '<details class="object-domain"><summary>Input banks · '+task.domain!.length+' admissible cases</summary><p class="lab-note">The domain is finite. Paired orders may restrict allowed combinations as described above.</p>'+
      spec.banks.map((bank,i)=>'<h4>'+esc(inputSymbol(task,i))+' · '+bank!.length+' values</h4><div class="object-bank">'+bank!.map(v=>'<span>'+value(v)+'</span>').join('')+'</div>').join('')+'</details>'+
    '<div class="object-log">'+outputs+'</div>');
}
function showBatch() {
  const b = sim.batch;
  if (!b) return;
  if (b.task.object) return objectBatchPanel();
  if (b.task.box) return mysteryPanel();
  const task = b.task,
    fail = b.failure,
    pair = task.pair;
  const inputs = inputSymbols(task).join(' and ');
  const period=task.routing?.period??1;
  const blocks=Array.from({length:Math.ceil(b.rows.length/period)},(_,k)=>b.rows.slice(k*period,(k+1)*period).map((r,j)=>({r,j:k*period+j})));
  const blockLabel=period===2?'Pair':period===3?'Triple':period===4?'Packet':'Block';
  const label=(row:number)=>task.routing?blockLabel+' '+(Math.floor(row/period)+1)+' · item '+(row%period+1):'Row '+(row+1);

  const explain = fail
    ? '<div class="error output">' +
      label(fail.row) +
      ' · D' +
      (fail.lane + 1) +
      ' · ' +
      esc(fail.reason) +
      shipmentValues(fail.reason,fail.actual??b.rows[fail.row].actual[fail.lane],
        (fail.reason.startsWith('Extra shipment')||!b.active(fail.row,fail.lane))?'no shipment':batchValue(b.rows[fail.row].expected[fail.lane])) +
      provenanceMarkup(fail.reason,fail.row,fail.diagnostic)+'</div>'
    : '';
  show(
    mission.name,
    '<div class="tag">' +
      (id === -2 ? 'Daily' : task.fixed ? 'Fixed' : 'Random') +
      ' batch · '+(task.routing?blocks.length+' '+blockLabel.toLowerCase()+'s · '+b.rows.length+' items':b.rows.length+' rows')+'</div>' +
      (task.dispatch&&task.outputs.length===1?'<p class="lab-note"><b>Solutions · '+b.shipments+' / '+b.rows.filter((_,i)=>b.active(i,0)).length+'</b></p>':'')+
      (task.brief
        ? '<p>' + esc(task.brief) + '</p><p class="lab-note">' + esc(task.range!) + '</p>'
        : '<p>Connect ' +
          inputs +
          ' on the left. ' +
          task.outputs.map((name, i) => 'D' + (i + 1) + ' needs ' + name.toLowerCase() + '.').join(' ') +
          (task.euclid ? ' Inputs satisfy 1 ≤ '+esc(inputSymbol(task,1))+' ≤ '+esc(inputSymbol(task,0))+' ≤ 12.' : '') +
          '</p>') +
      (task.dispatch?'<p class="lab-note">'+(task.outputs.length===1?'Only matching inputs may reach D1. A dash means discard this input. Preserve the order of the solutions.':'Each row must reach exactly one depot. A dash means no shipment is due. Keep every item, including nonmatching inputs, and preserve order within each destination.')+'</p>':'')+
      (task.routing?'<p class="lab-note">Each line shows '+period+' consecutive items from '+esc(inputSymbol(task,0))+', in their original order. Outputs are grouped by block; the simulator still validates the original input positions.</p>':'')+
      explain + pendingBatchFault() +
      validationPanel() +
      (!fail && !b.complete
        ? btn('runBatch', 'Fast-forward batch', '', 'dark fast-forward')
        : '') +
      btn('hint', '★★★ ≤ ' + mission.par + ' · Hints ' + svg('bulb') + credits(), '', 'batch-hints') +
      '<table class="batch'+(task.routing?' grouped-batch':'')+'"><thead><tr><th>#</th><th>'+(esc(inputSymbol(task,0))+(task.routing?' · '+blockLabel:''))+'</th>' +
      (pair ? '<th>'+esc(inputSymbol(task,1))+'</th>' : '') +
      task.outputs.map((_, i) => '<th colspan="2">D' + (i + 1) + '</th>').join('') +
      '</tr><tr><td colspan="' +
      (pair ? 3 : 2) +
      '"></td>' +
      task.outputs.map(() => '<th>Need</th><th>Got</th>').join('') +
      '</tr></thead><tbody>' +
      blocks.map((block,k)=>{
        const incoming=task.routing?'<td class="inlet tuple"><span class="tuple-values">'+block.map(({r},i)=>'<span title="Item '+(i+1)+'">'+esc(String(r.input[0]))+'</span>').join('')+'</span></td>':
          block[0].r.input.map(x=>'<td class="inlet">'+esc(String(x))+'</td>').join('');
        const outputs=task.outputs.map((_,i)=>{
          const due=block.filter(({j})=>b.active(j,i));
          if(!due.length)return '<td colspan="2" class="routing-inactive">—</td>';
          const got=due.map(({r,j})=>'<span class="'+(r.actual[i]===undefined?'empty':fail?.row===j&&fail.lane===i?'error':'valid')+'">'+esc(r.actual[i]??'·')+'</span>').join('');
          return '<td>'+due.map(({r})=>'<span>'+esc(batchValue(r.expected[i]))+'</span>').join('')+'</td><td>'+got+'</td>';
        }).join('');
        return '<tr><td>'+ (k+1)+'</td>'+incoming+outputs+'</tr>';
      }).join('')+
      '</tbody></table><div class="actions">' +
      btn('rerun', 'Retry', '', 'outline') +
      (task.fixed || id === -2 ? '' : btn('reroll', 'New batch', '', 'outline')) +
      btn('close', 'Back to work', '', 'primary') +
      '</div>' +
      '<p class="lab-note">Retry keeps the practice numbers. Validation uses independent test inputs. Required stations, crossings, tunnel endpoints and belts are free. Your best score is saved.</p>',
  );
}

const dayLabel = (date: string, style: 'short' | 'long' | 'month' = 'long') =>
  new Date(date).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    month: style === 'month' ? 'long' : 'short',
    day: style === 'month' ? undefined : 'numeric',
    year: style === 'short' ? undefined : 'numeric',
  });
const domainLabel = (m: Mission) => (m.task ? 'Input Lab' : domains[m.d]);

const dailyButton = () =>
  btn(
    'calendar',
    svg('daily') + 'Calendar',
    'Daily calendar',
    'outline',
  );
function dayStars(best: number | undefined, par: number) {
  const n = grade(best, par);
  return medals(n,best,par);
}
function savedDate(key:string){
  const date=key.slice(-10);return validDate(date)&&date>=firstDay&&date<=todayISO()&&key==='daily'+date;
}
let pickedDay='',highlight=-1;
const calendarDomains=[...domains,'Input Lab'];
const dayDomain=(iso:string)=>position(iso).domain;
const daySave=(iso:string)=>slot==='daily'+iso&&!home?state:read<Save|undefined>('daily'+iso,undefined);
const currentDaySolved=(iso:string)=>recordOf(daySave(iso))!==undefined;
const currentDailyWins=()=>[...solvedDays].filter(k=>currentDaySolved(k.slice(-10))).length;
function statusForDate(iso:string,today=todayISO()):DailyStatus{
  if(!validDate(iso)||iso<firstDay||iso>today)return 'future';
  const saved=daySave(iso);
  // Inspect the original terminal layout only for ambiguous legacy saves.
  const initial=saved&&saved.dailyAttempted===undefined&&!dailyWasAttempted(saved)&&saved.cells?dailyFloor(daily(iso)):undefined;
  return dailyStatus(iso,today,saved,initial);
}
function availableDailyDates(today=todayISO()){
  const dates=dataStore.keys().filter(k=>k.startsWith(prefix+'daily')).map(k=>k.slice(-10)).filter(d=>validDate(d)&&d>=firstDay&&d<=today);
  return [...new Set([...dates,today])].filter(d=>dailyPlayable(statusForDate(d,today))).sort();
}
function dailyMapLink(){
  const status=statusForDate(todayISO());
  const complete=status==='solved';
  const label=complete?'Today complete':status==='started'?'Today in progress':'Today available';
  return btn('calendar',svg('daily')+'<span><strong>Daily calendar</strong><small>'+label+' · '+currentDailyWins()+' complete</small></span><i class="daily-signal '+(complete?'complete':'pending')+'" aria-hidden="true">'+(complete?'✓':'')+'</i>','Daily calendar · '+label,'daily-map-link '+(complete?'complete':'pending'));
}
function highlightDays() {
  const select = $('highlightDomain') as HTMLSelectElement;
  select.value = String(highlight);
  for (const button of modal.querySelectorAll<HTMLButtonElement>('.date-grid button[data-a]')) {
    const date = button.dataset.a!.slice(7);
    button.classList.toggle('match', highlight >= 0 && dayDomain(date) === highlight);
  }
}
function calendar(date = todayISO()) {
  const today = todayISO();
  if(!dailyPlayable(statusForDate(date,today)))date=today;
  const month=date.slice(0,7),{start,days}=monthGrid(date);
  const playable=availableDailyDates(today),months=playableMonths(today,playable),monthIndex=months.indexOf(month);
  pickedDay=date;
  const m=daily(date),status=statusForDate(date,today),best=recordOf(daySave(date)),solved=status==='solved';
  const count=playable.filter(iso=>iso.slice(0,7)===month&&currentDaySolved(iso)).length;
  const nav=(action:string,text:string,title:string,enabled:boolean)=>
    enabled?btn(action,text,title,'outline'):'<button class="outline" aria-label="'+title+'" disabled>'+text+'</button>';
  let grid='<div class="date-grid">'+['Mo','Tu','We','Th','Fr','Sa','Su'].map(w=>'<small>'+w+'</small>').join('')+'<i></i>'.repeat(start);
  for(let day=1;day<=days;day++){
    const iso=month+'-'+String(day).padStart(2,'0'),status=statusForDate(iso,today);
    if(!dailyPlayable(status)){
      grid+='<button disabled class="'+(status==='missed'?'missed':'future')+'" aria-label="'+esc(dayLabel(iso)+' · '+(status==='missed'?'Missed · Not available':'Not yet available'))+'">'+day+'</button>';
      continue;
    }
    const done=status==='solved',started=status==='started';
    grid+=btn('pickDay'+iso,String(day)+(done?'<i>✓</i>':started?'<i>•</i>':''),
      dayLabel(iso)+' · '+calendarDomains[dayDomain(iso)]+' · '+(done?'Solved':started?'Started':'Available today'),
      [done?'solved':started?'started':'',iso===today?'today':'',iso===date?'picked':''].join(' '));
  }
  grid+='</div>';
  const preview='<section class="date-card"><div class="row"><small>'+dayLabel(date)+' · '+domainLabel(m)+'</small><b>'+
    (solved?'Complete':status==='started'?'In progress':'Available today')+'</b></div><h3>'+esc(m.name)+'</h3><div class="date-goal">'+
    (m.lanes?m.lanes.map((l,i)=>'<div class="daily-shipment"><b>D'+(i+1)+' · '+esc(l.name)+'</b><small>'+goalHTML(l)+'</small></div>').join(''):goalHTML(m))+
    '</div><div class="date-record"><span>'+thresholds(m)+'</span><b>'+
    (best!==undefined?dayStars(best,m.par)+(Number.isFinite(best)?' Best '+best:' Solved'):'')+
    '</b></div><div class="date-actions">'+btn('playDate',solved?'Replay':status==='started'?'Resume':'Play today','','primary')+'</div></section>';
  show('Daily calendar','<div class="calendar-body"><div class="calendar-month"><div class="date-nav">'+
    nav('prevMonth','‹','Previous active month',monthIndex>0)+'<b>'+dayLabel(date,'month')+'</b>'+
    nav('nextMonth','›','Next active month',monthIndex<months.length-1)+btn('today','Today','','dark')+'</div>'+grid+
    '<div class="date-key"><b>✓ '+count+' solved</b><span>• Started</span><select id="highlightDomain" aria-label="Highlight dates by domain"><option value="-1">All domains</option>'+
    calendarDomains.map((d,i)=>'<option value="'+i+'">'+d+'</option>').join('')+'</select></div></div><div>'+preview+
    '<p class="date-note">Start an order on its date by making a construction edit. Started orders remain available to finish or improve; missed dates are locked.</p>'+
    '<p class="date-note">One hint credit every four distinct daily wins; one research point every ten. Replays keep your layout and best score.</p></div></div>');
  const selector=$('highlightDomain') as HTMLSelectElement;
  selector.onchange=()=>{highlight=Number(selector.value);highlightDays();};
  highlightDays();
  modal.querySelector('.picked')?.setAttribute('aria-pressed','true');
  modal.querySelector('.today')?.setAttribute('aria-current','date');
}
function navigateDaily(action:string){
  if(action==='calendar'||action==='today'){highlight=-1;calendar(todayISO());return true;}
  if(action==='prevMonth'||action==='nextMonth'){
    const today=todayISO(),dates=availableDailyDates(today),months=playableMonths(today,dates);
    const dest=months[months.indexOf(pickedDay.slice(0,7))+(action==='prevMonth'?-1:1)];
    const date=dates.filter(d=>d.startsWith(dest??'!')).at(-1);
    if(date)calendar(date);
    return true;
  }
  if(action.startsWith('pickDay')){
    const date=action.slice(7);
    if(dailyPlayable(statusForDate(date)))calendar(date);
    return true;
  }
  if(action==='playDate'){
    const key='daily'+pickedDay;
    if(savedDate(key)&&dailyPlayable(statusForDate(pickedDay)))start(-2,key,true);
    else{calendar(todayISO());toast('That daily order has expired');}
    return true;
  }
  return false;
}
// A factory opened but left untouched across local midnight cannot be started
// retrospectively. Already attempted factories keep running normally.
function expireDailyIfNeeded(){
  if(home||id!==-2||state.dailyAttempted||slot==='daily'+todayISO()||gesture||pinching)return false;
  const previous=read<number>('lastCampaign',0);
  start(available(previous)?previous:0);
  calendar(todayISO());toast('Missed daily order · Today is available');return true;
}

function industrialLiveCounts(){
  const start=sim.time-windowTicks;
  for(const row of industrialTimes)while(row.length&&row[0]<=start)row.shift();
  return industrialTimes.map(row=>row.length);
}
function growthProgress():GrowthProgress{
  return id===growthId&&!home&&state.growth?state.growth:read<Save|undefined>(growthSlot,undefined)?.growth??{stage:0,records:[],archives:[]};
}
const growthStars=(g:GrowthProgress)=>g.records.reduce((n,r,i)=>n+(timingCurrent(r,growthOrders[i])?rating(r.plan.cost,growthOrders[i]):1),0);
function growthLink(){
  const g=growthProgress();
  return btn('growthMenu',svg('machine')+'<span>Industrial Frontier<small>One factory · progressive contracts</small></span><em>'+g.records.length+' / '+growthStages.length+'</em>','','calendar-link growth-link');
}
function growthMenu(){
  const g=growthProgress(),current=id===growthId&&!home&&reviewingGrowth===undefined;
  show('Industrial Frontier',
    '<div class="row"><b>'+g.records.length+' / '+growthStages.length+' phases certified</b>'+btn('menu','Factory map','','outline')+'</div>'+
    '<p>One persistent site, twenty customers at its peak. New contracts and higher quotas unlock only after commissioning.</p>'+
    (reviewingGrowth!==undefined&&!home?'<div class="output">Reviewing phase '+(reviewingGrowth+1)+' · Main factory is still at phase '+(g.stage+1)+'.</div>':'')+
    '<div class="actions">'+btn(current?'close':'load'+growthId,current?'Return to factory':g.records.length||read(growthSlot,null)?'Continue factory':'Start factory','','primary')+
    (current&&state.done&&g.stage+1<growthStages.length?btn('growthExpand','Expand factory','','primary'):'')+'</div>'+
    '<div class="metric-cards"><div><small>Active contracts</small><b>'+growthOrders[g.stage].lanes!.length+'</b></div><div><small>Frontier stars</small><b>'+growthStars(g)+' / '+(growthStages.length*3)+'</b></div></div>'+
    growthStages.map((s,i)=>{
      const record=g.records[i],active=i===g.stage,done=!!record,arch=g.archives[i],current=timingCurrent(record,growthOrders[i]);
      const badges=arch?Object.values(distinctions(arch.engineering,arch.production,growthOrders[i])).filter(Boolean).length:0;
      return '<section class="growth-phase '+(active?'active':'')+'">'+
        '<div class="row"><span class="growth-phase-number">'+String(i+1).padStart(2,'0')+'</span><b>'+esc(s.name)+'</b><span class="growth-phase-state '+(done?'good':'')+'">'+(done?(current?(record.commissionVersion===commissionVersion?'Certified':'Prior test'):'Previous rules'):active?'Active':'Locked')+'</span></div>'+
        '<small>'+esc(domains[s.domain])+' · '+growthOrders[i].lanes!.length+' depots'+(s.raised.length?' · Higher rates':'')+'</small>'+
        (active?'<p>'+esc(s.brief)+'</p>':'')+
        (record?'<div class="row"><span class="growth-stars">'+medals(current?rating(record.plan.cost,growthOrders[i]):1,current?record.plan.cost:undefined,growthOrders[i].par)+'</span><span class="growth-record">'+record.plan.cost+' machines · '+badges+'/3 badges</span>'+btn('growthCheckpoint'+i,'Checkpoint','','outline')+(i<g.stage?btn('growthReview'+i,reviewingGrowth===i?'Current review':read(reviewSlot(i),null)?'Resume review':'Review phase','','outline'):'')+'</div>':'')+'</section>';
    }).join(''));
}
function growthWin(reward=0,earned=0,songs:Song[]=[]){
  if(reviewingGrowth!==undefined){
    const g=growthProgress(),i=reviewingGrowth,rec=g.records[i];
    show('Phase review certified','<div class="tag">'+svg('flag')+esc(mission.name)+'</div><div class="medals">'+medals(rating(rec?.plan.cost,mission),rec?.plan.cost,mission.par)+'</div>'+
      musicUnlockPanel(songs)+newAchievementPanel(earned)+'<p>Phase '+(i+1)+' records updated. Your main factory and later contracts are unchanged.</p>'+
      '<div class="output">Best '+rec.plan.cost+' machines · '+growthStars(g)+' Frontier stars</div><div class="actions">'+btn('load'+growthId,'Return to main factory','','primary')+btn('close','Keep optimizing','','outline')+btn('growthMenu','Roadmap','','outline')+'</div>');
    return;
  }
  const g=state.growth!,stage=g.stage,rec=g.records[stage],last=stage===growthStages.length-1,grade=rating(rec?.plan.cost,mission);
  show(last?'Frontier complete':'Phase certified',
    '<div class="tag">'+svg('flag')+esc(mission.name)+'</div><div class="medals">'+medals(grade,rec?.plan.cost,mission.par)+'</div>'+
    (reward?'<div class="hint-earned">'+svg('bulb')+'+'+reward+' hint credit'+(reward===1?'':'s')+' · '+credits()+' available</div>':'')+
    musicUnlockPanel(songs)+newAchievementPanel(earned)+
    '<p>All '+mission.lanes!.length+' depots passed commissioning. Zero rejections.</p>'+
    '<div class="output">Best '+(rec?.plan.cost??machineCount())+' machines · '+thresholds(mission)+'</div>'+
    '<p>'+g.records.length+' / '+growthStages.length+' phases certified · '+growthStars(g)+' Frontier stars</p>'+
    (last?'<p>All twenty customers are under contract. Keep optimizing your metropolis.</p>':
      '<p>Next: two new customers'+(growthStages[stage+1].raised.length?' and higher quotas':'')+'. Your factory stays in place.</p>')+
    '<div class="actions">'+btn(last?'close':'growthExpand',last?'Keep building':'Expand factory','','primary')+'</div>'+
    '<div class="actions order-actions">'+(!last?btn('close','Keep building','','outline'):'')+btn('growthMenu','Roadmap','','outline')+'</div>'+
    '<div class="actions">'+btn('scores','Technology · '+researchStatus(),'','outline')+btn('production','Factory report','','outline')+'</div>');
}
function growthExpansion(){
  if(id!==growthId||!state.growth)return;
  const g=state.growth,next=g.stage+1;
  if(next>=growthStages.length){growthWin();return;}
  if(!state.done||!g.records[g.stage]){
    show('Commission this phase first','<p>Expansion requires a currently certified factory. Retest the working layout or restore its verified checkpoint before expanding.</p><div class="actions">'+btn('industrialReport','Production lines','','primary')+
      (g.records[g.stage]?btn('growthCheckpoint'+g.stage,'Checkpoint','','outline'):'')+'</div>');return;
  }
  const m=growthOrders[next],previous=mission.industrial!.quotas,quota=m.industrial!.quotas,raised=previous.map((n,i)=>n<quota[i]?i:-1).filter(i=>i>=0);
  show('Accept new contracts','<div class="tag">Phase '+(next+1)+' · '+esc(m.name)+'</div>'+
    (m.d>mission.d?'<div class="output">New tools unlocked · '+esc(domains[m.d])+'</div>':'')+
    '<h3>New customers</h3>'+m.lanes!.slice(-2).map((l,j)=>'<div class="growth-contract"><div class="row"><b>D'+(previous.length+j+1)+' · '+esc(l.name)+'</b><span>'+quotaRate(quota[previous.length+j])+'/min</span></div><div class="output">'+goalHTML(l,true)+'</div></div>').join('')+
    (raised.length?'<h3>Increased quotas</h3>'+raised.map(i=>'<div class="reading"><span>D'+(i+1)+'</span><b>'+quotaRate(previous[i])+' → '+quotaRate(quota[i])+'/min</b></div>').join(''):'')+
    '<p>All existing equipment and depot positions stay. Undo history restarts at expansion; checkpoints remain accessible.</p>'+
    '<div class="actions">'+btn('win','Not yet','','outline')+btn('growthExpandYes','Accept contracts','','primary')+'</div>');
}
function advanceGrowth(){
  if(id!==growthId||!state.growth||!state.done)return;
  const g=state.growth,next=g.stage+1;
  if(next>=growthStages.length||!g.records[g.stage])return;
  const cells=growSite(state.cells,next);
  if(!cells){show('No room for new depots','<p>Free at least two occupied tiles before commissioning and expanding again. Your factory has not changed.</p>'+btn('close','Back to floor','','primary'));return;}
  // Stage progress and the expanded floor are persisted in the same record.
  mission=growthOrders[next];
  state={cells,count:0,done:false,growth:{stage:next,records:[...g.records],archives:[...g.archives]}};
  undo=[];redo=[];mapOverride=undefined;cancelCopy();cancelRelocation();closeInspect();hide();
  tool='pan';dir=0;res='2';rebuild();focusLane=mission.lanes!.length-2;order();tools();fit();save();
  jump(focusLane);save();toast('Two new contracts · Existing factory retained');
}
function growthCheckpoint(i:number){
  const g=growthProgress(),record=g.records[i],arch=g.archives[i];if(!record)return;
  const awards=arch?distinctions(arch.engineering,arch.production,growthOrders[i]):undefined;
  const restore=(kind:string,label:string)=>id===growthId&&reviewingGrowth===undefined?btn('growthRestore'+i+'-'+kind,label,'','outline'):'';
  show('Phase '+(i+1)+' checkpoint',
    '<h3>'+esc(growthStages[i].name)+'</h3><div class="metric-cards"><div><small>Machines</small><b>'+record.plan.cost+'</b></div><div><small>Occupied tiles</small><b>'+record.footprint+'</b></div></div>'+
    '<p>'+(timingCurrent(record,growthOrders[i])?(record.commissionVersion===commissionVersion?'Verified layout from this phase.':'Checkpoint from the previous commissioning test.'):'Saved checkpoint under previous industrial rules. Recommission with the current quotas.')+' All '+growthOrders[i].lanes!.length+' then-active depots passed commissioning.</p>'+
    (id===growthId&&reviewingGrowth===undefined?'<p>Restore this factory as a construction base for the current phase. Any later mandatory depots will be added to the archived floor; newer production equipment will be replaced. Progress and records stay intact. Undo restores the current floor.</p>':'')+
    (i<g.stage?'<p>Review this phase independently with its original depots and current rules. Changes and newly certified records never replace the main factory.</p>':'')+
    '<div class="actions">'+btn('growthMenu','Roadmap','','outline')+(i<g.stage?btn('growthReview'+i,'Review phase','','primary'):'')+restore('best','Restore best machines')+'</div>'+
    (arch?'<h3>Independent engineering records</h3>'+
      '<div class="growth-archive"><div class="reading"><span>Compact '+(awards?.compact?'✓':'')+'</span><b>'+arch.engineering.compact?.footprint+' tiles</b></div>'+restore('compact','Restore compact')+'</div>'+
      '<div class="growth-archive"><div class="reading"><span>Supply efficiency '+(awards?.supply?'✓':'')+'</span><b>'+(arch.engineering.supply?sourceCount(arch.engineering.supply):'—')+' sources</b></div>'+restore('supply','Restore supply')+'</div>'+
      '<div class="growth-archive"><div class="reading"><span>Reserve capacity '+(awards?.reserve?'✓':'')+'</span><b>'+Math.round(reserveScore(arch.production,growthOrders[i])*100)+'%</b></div>'+restore('rate','Restore best benchmark')+'</div>':''));
}
function handleGrowth(a:string){
  if(a==='growthMenu'){growthMenu();return true;}
  const review=/^growthReview(\d+)$/.exec(a);
  if(review){const i=Number(review[1]);if(!home&&reviewingGrowth===i){hide();return true;}start(growthId,undefined,false,i);return true;}
  if(a==='growthExpand'){growthExpansion();return true;}
  if(a==='growthExpandYes'){advanceGrowth();return true;}
  const match=/^growth(Checkpoint|Restore)(\d+)(?:-(best|compact|supply|rate))?$/.exec(a);
  if(!match)return false;
  const i=Number(match[2]);if(!validGrowthStage(i))return true;
  if(match[1]==='Checkpoint'){growthCheckpoint(i);return true;}
  if(id!==growthId||!state.growth)return true;
  const arch=state.growth.archives[i],kind=match[3];
  const r=kind==='rate'?arch?.production:kind==='compact'?arch?.engineering.compact:kind==='supply'?arch?.engineering.supply:state.growth.records[i];
  if(!r?.plan.tiles)return true;
  const cells=growSite(unpack(r.plan.tiles),state.growth.stage);
  if(!cells){toast('Checkpoint does not fit the active contracts');return true;}
  const before=snapshot();state.cells=cells;hide();updateMap(before);fit();save();toast('Checkpoint restored · Current phase retained');return true;
}

function industrialLink(d?:number){
  const all=d===undefined,indices=all?industrialOrders.map((_,i)=>i):[d*2,d*2+1],complete=indices.filter(i=>visibleRecords[industrialStart+i]!==undefined).length+(all?Number(visibleRecords[signalStart]!==undefined):0);
  return btn('industry',svg('machine')+'<span>Industrial Contracts<small>'+(all?'Multi-depot throughput & megafactories':'Continuous production projects')+'</small></span><em>'+complete+' / '+(indices.length+(all?1:0))+'</em>','','calendar-link industry-link');
}
function industrialMenu(){
  show('Industrial Contracts',
    '<div class="row">'+btn('menu','Factory map','','outline')+'<b>'+completedIndustrial()+' / '+(industrialOrders.length+1)+'</b></div>'+
    '<p>Build large factories that supply every customer at the same time. Each depot has its own minimum production rate. Commissioning verifies twelve consecutive windows, or up to twenty-four if an exact cycle is not established without a single rejected shipment. Fewer machines earn more stars; belts, crossings and tunnels remain free.</p>'+
    industrialOrders.map((m,i)=>{
      const p=industrialProjects[i],open=available(industrialStart+i);
      const quota=m.industrial!.quotas;
      const prior=read<Save|undefined>(orderKey(industrialStart+i),undefined);
      const earned=prior?Object.values(distinctions(prior.engineering,prior.production,m)).filter(Boolean).length:0;
      const req=p.stage===2?'Certify the first contract in each of the five domains':p.stage===0?'Complete 8 '+domains[p.d]+' foundations':'Certify '+industrialProjects[i-1].name;
      return (p.stage!==1?'<h3>'+(p.stage===2?'Interdisciplinary':domains[p.d])+'</h3>':'')+
        btn('load'+(industrialStart+i),'<b>'+String(i+1).padStart(2,'0')+'</b><span>'+esc(m.name)+'<small>'+
          (open?quota.length+' depots · '+quotaRate(Math.min(...quota))+'–'+quotaRate(Math.max(...quota))+'/min · ★★★ ≤ '+m.par+(earned?' · '+earned+'/3 badges':''):esc(req))+
          '</small></span><em>'+(open?stars(industrialStart+i):'Locked')+'</em>','','level '+(id===industrialStart+i?'chosen':'')).replace('<button',open?'<button':'<button disabled');
    }).join('')+'<h3>Ordered production</h3>'+btn('load'+signalStart,'<b>12</b><span>'+esc(signalExchange.name)+'<small>'+(available(signalStart)?'6 depots · ordered 2:1 export · ★★★ ≤ '+signalExchange.par:'Complete 8 Sequences foundations')+'</small></span><em>'+(available(signalStart)?stars(signalStart):'Locked')+'</em>','','level '+(id===signalStart?'chosen':'')).replace('<button',available(signalStart)?'<button':'<button disabled'));
}
function loadTrialRecord(){return loadTrialView(state.loadTrial,mission);}
function hasLoadReport(){return supportsLoadTrial(mission)||!!loadTrialRecord();}
function observationLabel(t:ProductionTest){
  return t.periodicWindows?'Exact repeating state · period '+t.periodicWindows*windowTicks+' ticks. Continuous operation proven for this unchanged floor and schedule at the measured window phase.':
    'Finite observation · continued operation is not proven.'
}
function collectionRules(){
  const quota=mission.industrial!.quotas,scenarios=loadScenarios(mission);
  if(supportsCapacityTrial(mission)){
    const demand=scenarios[0].industrial!.quotas;
    return '<details class="benchmark-info" open><summary>Capacity trial · machining &amp; demand</summary><p>Sources deliver one object every three ticks. Multiply, Quotient and Remainder take two ticks per job; Add and Subtract take one. All customers are supplied simultaneously. This is a separate test of the same floor, with no change to standard certification or stars.</p>'+
      demand.map((q,i)=>'<div class="reading"><span>D'+(i+1)+' · '+esc(mission.lanes![i].name)+'</span><b>'+quota[i]+' → '+q+' / 60 ticks</b></div>').join('')+
      '<p>Every measured window must meet the trial quotas. Machine cycles are applied in the trial, not in normal operation.</p></details>';
  }
  const ranges=(pattern:string)=>{const runs:string[]=[];let start=-1;for(let i=0;i<=pattern.length;i++){if(pattern[i]==='1'&&start<0)start=i;else if(pattern[i]!=='1'&&start>=0){runs.push((start+1)+'–'+i);start=-1;}}return runs.join(', ');};
  return '<details class="benchmark-info"><summary>Batch collection schedule · ticks 1–60</summary><p>Customers collect in batches; closed depots accept nothing. The unchanged floor must pass 12 consecutive windows. This trial is optional and does not affect the stars or standard commissioning.</p>'+
    scenarios.map(m=>m.depotService!.map((p,i)=>'<div class="reading"><span>D'+(i+1)+' · '+quota[i]+' required</span><b>'+ranges(p)+'</b></div>').join('')).join('')+'<p>The schedule repeats every 60 ticks. The displayed intervals are inclusive.</p></details>';
}
function loadTrialReport(){
  if(supportsLoadTrial(mission)){if(reportDataset!=='load')clearFlowOverlay();reportDataset='load';industrialReport();}
  else recordsReport();
}
function runLoadTrial(){
  if(!supportsLoadTrial(mission))return;
  clearFlowOverlay();reportDataset='load';
  const serial=++benchmarkRun,key=slot,trial=new LoadTrial(state.cells,mission,true);
  show(loadTrialName(mission)+' running','<p>Testing an independent copy of the factory. The working layout and its commissioning records will not change.</p>'+
    '<progress id="loadProgress" max="1" value="0"></progress><p id="loadText" role="status">Warming up…</p><div class="actions">'+btn('loadTrial','Cancel','','outline')+'</div>');
  const work=()=>{
    if(serial!==benchmarkRun||slot!==key||!modal.open||!$('loadProgress'))return;
    const stop=performance.now()+14;do{trial.step();}while(!trial.done&&performance.now()<stop);
    ($('loadProgress') as HTMLProgressElement).value=trial.progress;
    const t=trial.active;
    $('loadText').textContent=loadTrialName(mission)+' · '+(t.factory.time<=t.warmup?'Warming up · '+t.factory.time+' / '+t.warmup:'Measuring · '+Math.min(t.measurementTicks,t.factory.time-t.warmup)+' / '+t.measurementTicks);
    if(!trial.done){setTimeout(work,0);return;}
    const r=trial.record();if(r&&betterLoadTrial(r,loadTrialRecord())){state.loadTrial=r;save();}
    latestLoad={slot:key,trial};flowLane=reportDepots().find(r=>r.priority===0)?.lane??-1;loadTrialReport();
  };setTimeout(work,0);
}
function handleLoadTrial(a:string){
  if(a==='loadTrial'){benchmarkRun++;loadTrialReport();return true;}
  if(a==='loadTrialRun'){runLoadTrial();return true;}
  if(a.startsWith('loadAt')){
    const [x,y]=a.slice(6).split(',').map(Number),c=find({x,y});if(!c)return true;
    hide();closeInspect();cam.s=Math.min(75,Math.max(45,innerWidth/10));
    const top=$('order').getBoundingClientRect().bottom+10,bottom=$('zoom').getBoundingClientRect().top-10;
    cam.x=innerWidth*.58-x*cam.s;cam.y=(bottom>top?(top+bottom)/2:innerHeight*.53)-y*cam.s;
    inspect(c);scaleUI();return true;
  }
  if(a==='restoreLoadAsk'&&loadTrialRecord()){
    show('Restore load-tested factory?','<p>Replace the working floor with the archived load-tested layout. Undo restores the previous floor. Stars and other records are retained.</p><div class="actions">'+btn('report-records','Cancel','','outline')+btn('restoreLoad','Restore','','primary')+'</div>');
    return true;
  }
  if(a==='restoreLoad'&&loadTrialRecord()?.plan.tiles){
    const before=snapshot();state.cells=unpack(loadTrialRecord()!.plan.tiles!);hide();updateMap(before);fit();toast('Load-tested factory restored');return true;
  }
  return false;
}
function engineeringRecord(kind:'Compact'|'Supply'|'Reserve'){
  const valid=(r:ProductionRecord|undefined)=>r&&timingCurrent(r,mission)?r:undefined;
  const record=valid(state.production),archive={compact:valid(state.engineering?.compact),supply:valid(state.engineering?.supply)};
  if(kind==='Reserve')return bestReserveRecord(archive,record,mission);
  const candidates=[record,archive.compact,archive.supply].filter((r):r is ProductionRecord=>!!r);
  return candidates.sort((a,b)=>(kind==='Compact'?a.footprint-b.footprint:sourceCount(a)-sourceCount(b))||a.plan.cost-b.plan.cost)[0];
}
function engineeringMarkup(){
  if(!mission.industrial||mission.logistics)return '';
  const goals=engineeringGoals(mission),record=state.production,archive=state.engineering;
  const awards=distinctions(archive,record,mission);
  const reserve=reserveQuotas(mission),hasReserveTarget=reserve.some((n,i)=>n>mission.industrial!.quotas[i]);
  const c=engineeringRecord('Compact'),s=engineeringRecord('Supply'),r=engineeringRecord('Reserve');
  const metrics=(p:ProductionRecord)=>{
    const tiles=p.plan.tiles??[];
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for(const [x,y] of tiles){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
    const envelope=tiles.length?(maxX-minX+1)*(maxY-minY+1):undefined;
    return '<small>'+p.plan.cost+' machines · '+sourceCount(p)+' sources · '+p.footprint+' occupied tiles'+(envelope?' · '+envelope+' tile envelope':'')+'</small>';
  };
  const card=(title:string,value:string,target:string,earned:boolean,plan:ProductionRecord|undefined,restore:string,description:string)=>'<section class="engineering-card">'+
    '<div class="row"><b>'+title+'</b><span class="engineering-medal '+(earned?'earned':'')+'">'+(earned?'✓ Earned':'Not earned')+'</span></div>'+
    '<strong>'+value+'</strong><small>'+target+'</small><p>'+description+'</p>'+
    (plan?metrics(plan)+btn(restore,'Restore this factory','','outline'):'')+'</section>';
  return '<h3>Engineering distinctions · '+Object.values(awards).filter(Boolean).length+' / '+(hasReserveTarget?3:2)+'</h3>'+
    '<p>Optional achievements, independent of stars. Every record must pass commissioning. Compare the trade-offs between independently archived layouts. The tile envelope is informational, not scored.</p>'+
    card('Compact',c?c.footprint+' tiles':'—','Target ≤ '+(goals?.compact??'—')+' occupied tiles',awards.compact,c,'restoreEngineeringCompact','Reduce occupied tiles, including belts, crossings, tunnel endpoints and depots.')+
    card('Supply efficiency',s?sourceCount(s)+' sources':'—','Target ≤ '+(goals?.sources??'—')+' raw sources',awards.supply,s,'restoreEngineeringSupply','Meet every quota with fewer physical raw generators.')+
    (hasReserveTarget?card('Reserve capacity',r?Math.round(100*reserveScore(r,mission))+'% of reserve':'—','Target · additional output at selected depots',awards.reserve,r,'restoreEngineeringReserve','Reach reserve quotas in every window without sacrificing any other customer.')+
    '<details class="benchmark-info"><summary>Reserve quotas by depot</summary>'+reserve.map((n,i)=>'<div class="reading"><span>D'+(i+1)+'</span><b>'+quotaRate(mission.industrial!.quotas[i])+' → '+quotaRate(n)+'/min</b></div>').join('')+'</details>':'');
}
function recordsReport(){
  if(id===-3){
    reportShell('records','<div class="metric-cards"><div><small>Current machines</small><b>'+machineCount()+'</b></div><div><small>Personal best</small><b>'+(state.best??'—')+'</b></div></div>'+
      '<p>'+(state.best===undefined?'Complete the order to set your first record.':'Your lowest successful machine count is kept when you edit or retry the order.')+'</p>'+
      '<div class="actions">'+(state.plan?btn('bestFactory','Restore best factory','','outline'):'')+(state.done?btn('opt','Retry for a better record','','outline'):'')+'</div>');
    return;
  }
  const target=mission.count?mission.par:undefined,best=state.best;
  const gap=target===undefined?'':best===undefined?'No verified machine record yet.':best<target?'Personal record beats the reference by '+(target-best)+' machines.':best===target?'Personal record matches the reference.':'Personal record: '+(best-target)+' above the three-star target.';
  const record=mission.industrial?(timingCurrent(state.production,mission)?state.production:undefined):state.production?.cadence===benchmarkCadence?state.production:undefined;
  const archived=state.production&&!record;
  const oldProtocol=!!(mission.industrial&&record&&record.commissionVersion!==commissionVersion);
  const compact=state.compactBest??savedLayout(state)?.length;
  const load=hasLoadReport()?loadTrialRecord():undefined;
  const benchmark=record?'<section class="engineering-card"><b>'+(mission.industrial?'Best commissioned throughput':'Best benchmark · '+['Unranked','Bronze','Silver','Gold'][speedTier(record.counts)])+'</b><strong>'+speedRate(minCount(record.counts))+'/min</strong><small>Slowest depot · '+record.plan.cost+' machines · '+record.footprint+' tiles</small>'+
    (record.windows?'<details class="benchmark-info"><summary>Archived validated windows</summary><p>'+testedWindows(record).length+' windows. Continued operation is not established by this archived record.</p>'+record.counts.map((n,i)=>'<div class="reading"><span>D'+(i+1)+'</span><b>'+Math.min(...testedWindows(record).map(w=>w[i]))+' / '+mission.industrial!.quotas[i]+'</b></div>').join('')+
      (record.freightRegimes??[]).map(r=>'<h3>'+esc(r.name)+'</h3>'+r.windows[0].map((_,i)=>'<div class="reading"><span>D'+(i+1)+'</span><b>'+Math.min(...r.windows.map(w=>w[i]))+' / window</b></div>').join('')).join('')+'</details>':'')+btn('restoreProductionAsk','Restore this factory','','outline')+'</section>':'';
  reportShell('records','<div class="metric-cards optimization-metrics"><div><small>Current</small><b>'+machineCount()+'</b></div><div><small>Best result</small><b>'+(best??'—')+'</b></div><div><small>3-star reference</small><b>'+(target??'—')+'</b></div></div>'+
    (target===undefined?'':'<p>'+esc(gap)+'</p><p class="lab-note">The reference is verified, not a proven minimum. A cheaper floor still has to pass the order.</p>')+
    '<div class="actions">'+(state.plan?btn('bestFactory',archived?'Restore previous best factory':'Restore best factory','','outline'):'')+(mission.count&&state.done?btn('opt','Retry for a better record','','outline'):'')+'</div>'+
    (benchmark||archived?'<h3>Archived throughput</h3>'+benchmark+(oldProtocol?'<p class="lab-note">Archived under the previous commissioning protocol. Re-test to verify the current floor.</p>':'')+(archived?'<p class="lab-note">Previous benchmark retained. Its conditions differ from the current test.</p>'+btn('restoreProductionAsk','Restore previous benchmark','','outline'):''):'')+
    (!mission.industrial&&mission.count?'<h3>Compactness</h3><div class="output">Best verified footprint · '+(compact??'—')+' tiles<br>Compact target · ≤ '+compactTarget(mission,state.cells.filter(isFixed).length)+' tiles'+(compact!==undefined&&compact<=compactTarget(mission,state.cells.filter(isFixed).length)?' · ✓ Earned':'')+'</div>':'')+
    masteryPanel()+engineeringMarkup()+
    (load?'<section class="engineering-card"><b>✓ '+(retiredCapacityTrial(mission)?'Archived capacity trial':esc(loadTrialName(mission))+' passed')+'</b><strong>'+load.plan.cost+' machines</strong><small>'+load.plan.tiles!.length+' tiles · archived layout</small><details class="benchmark-info"><summary>Archived lowest output per window</summary>'+load.windows.map((w,j)=>(loadScenarios(preCapacityRegime(mission),load.version)[j]?.industrial?.quotas??mission.industrial!.quotas).map((q,i)=>'<div class="reading"><span>D'+(i+1)+'</span><b>'+Math.min(...w.map(row=>row[i]))+' / '+q+'</b></div>').join('')).join('')+'</details>'+btn('restoreLoadAsk','Restore load-tested factory','','outline')+'</section>':'')+
    (supportsLoadTrial(mission)&&!load?'<h3>'+esc(loadTrialName(mission))+'</h3><p>No qualified trial yet.</p>'+btn('loadTrial','View trial','','outline'):'')+
    (mission.foundry&&mission.foundry.stage>0&&read<Save|undefined>(activeOrderKey(id-1),undefined)?.plan?btn('foundryRestore','Previous checkpoint','','outline'):''));
}
function engineeringPanel(){recordsReport();}
function handleEngineering(a:string){
  if(a==='engineering'){engineeringPanel();return true;}
  const match=/^(restoreEngineering|confirmEngineering)(Compact|Supply|Reserve)$/.exec(a);
  if(!match)return false;
  if(!mission.industrial)return true;
  const record=engineeringRecord(match[2] as 'Compact'|'Supply'|'Reserve');
  if(!record?.plan.tiles)return true;
  if(match[1]==='restoreEngineering'){
    show('Restore archived factory?','<p>Restore the independently commissioned '+match[2].toLowerCase()+' record. The current floor is replaced; Undo restores it. All stars and engineering records stay intact.</p><div class="actions">'+btn('engineering','Cancel','','outline')+btn('confirmEngineering'+match[2],'Restore','','primary')+'</div>');
  }else{
    const before=snapshot();state.cells=unpack(record.plan.tiles);hide();updateMap(before);fit();toast('Archived factory restored');
  }
  return true;
}
// Diagnostics are transient and refer to an immutable benchmark snapshot.
// Any edit or new order invalidates them, never painting obsolete metrics.
let flowPage=0,flowRawOpen=false,flowHighlights:FlowCause[]=[];
let flowWindowChoice:'auto'|'all'|number='auto';
let flowMode=false,flowLane=-1,flowFilter:'issues'|'all'|'conveyors'='issues';
const flowLabels={fault:'Error',missing:'Missing input',blocked:'Back-pressure',idle:'No output',running:'Transferring'};
const flowColors={fault:'#b52a25',missing:'#6e459d',blocked:'#e48828',idle:'#53697b',running:'#23866c'};
function clearFlowOverlay(){flowMode=false;flowLane=-1;flowWindowChoice='auto';flowPage=0;flowRawOpen=false;flowHighlights=[];$('flowHint').hidden=true;}
function windowOriginDeficit(t:ProductionTest,window:number,lane:number){
  const min=t.mission.logistics?.customers[lane]?.minimum;
  return Object.entries(min??{}).reduce((sum,[o,n])=>sum+Math.max(0,n-(t.origins[window]?.[lane]?.[+o]??0)),0);
}
function automaticFlowWindow(t:ProductionTest){
  if(flowLane<0||!t.mission.industrial)return;
  const lane=flowLane,windows=t.allWindows;
  return weakestDiagnosticWindow(windows.map(w=>w[lane]),t.mission.industrial.quotas[lane],
    windows.map((_,i)=>t.rejectedInWindow(i,lane)),windows.map((_,i)=>windowOriginDeficit(t,i,lane)));
}
function activeFlowWindow(t=reportTest()){
  if(!t?.diagnostics?.windowCount||flowWindowChoice==='all')return;
  const n=flowWindowChoice==='auto'?automaticFlowWindow(t):flowWindowChoice;
  if(n!==undefined&&n>=0&&n<t.diagnostics.windowCount)return n;
}
function flowData(t=reportTest()){
  const index=activeFlowWindow(t);
  return index===undefined?t?.diagnostics:t?.diagnostics?.windowAt(index);
}
function flowOverlayLabel(){
  const index=activeFlowWindow();
  return (flowLane>=0?'D'+(flowLane+1)+' · ':'')+(index!==undefined?'W'+(index+1)+' · ':'')+'Flow overlay · Hide';
}
function flowWindowSelector(t?:ProductionTest){
  const d=t?.diagnostics;if(!t||!d?.windowCount)return '';
  const automatic=automaticFlowWindow(t);
  const windows=t.allWindows.slice(0,d.windowCount);
  return '<div class="report-picker"><label for="flowWindow">Measurement</label><select id="flowWindow">'+
    '<option value="auto" '+(flowWindowChoice==='auto'?'selected':'')+'>Auto · '+(automatic===undefined?'all windows':'window '+(automatic+1))+'</option>'+
    '<option value="all" '+(flowWindowChoice==='all'?'selected':'')+'>All '+windows.length+' windows</option>'+
    windows.map((w,i)=>'<option value="'+i+'" '+(flowWindowChoice===i?'selected':'')+'>Window '+(i+1)+(flowLane>=0?' · '+w[flowLane]+(t.mission.industrial?' / '+t.mission.industrial.quotas[flowLane]:''):'')+'</option>').join('')+'</select></div>';
}
function flowReport(){
  const t=reportTest();
  if(!mission.lanes)flowLane=-1;else if(flowLane>=mission.lanes.length)flowLane=-1;
  const window=activeFlowWindow(t),d=flowData(t);
  const selectedLane=mission.lanes?flowLane:0,scope=flowLane>=0&&d?d.scope(flowLane):undefined;
  const rows=mission.industrial?reportDepots(t):[];
  const row=rows.find(r=>r.lane===selectedLane);
  const deficient=row?window!==undefined&&t?
    t.allWindows[window][row.lane]<row.quota||!!t.rejectedInWindow(window,row.lane)||!!windowOriginDeficit(t,window,row.lane):
    row.priority===0:!!t&&(selectedLane<0?!t.operationQualified:(t.counts[selectedLane]<mission.count||!!t.rejectedByLane[selectedLane]));
  const status=(m:FlowMetric)=>d!.status(m,flowLane);
  const all=d&&d.ticks?[...d.metrics.values()].filter(m=>!scope||scope.has(key(m.x,m.y))):[];
  const candidates=all.filter(m=>flowFilter==='all'||(flowFilter==='conveyors'?['belt','cross','tunnelIn','tunnelOut'].includes(m.id):!['belt','cross'].includes(m.id)&&status(m)!=='running'))
    .sort((a,b)=>flowRank[status(a)]-flowRank[status(b)]||b.faults-a.faults||b.blocked-a.blocked||a.sent-b.sent);
  const pageSize=14,pages=Math.max(1,Math.ceil(candidates.length/pageSize));flowPage=Math.max(0,Math.min(pages-1,flowPage));
  const locate=(x:number,y:number,id:string)=>img(id,id==='src'?sim.at(x,y)?.res??'2':'2',sim.at(x,y)?.dir??0);
  const metricRow=(m:FlowMetric)=>{
    const flag=status(m),{sent,blocked}=d!.scopedCounts(m,flowLane),out=Math.round(sent*60000/(350*d!.ticks)),held=Math.round(100*blocked/d!.ticks);
    return btn('flowAt'+m.x+','+m.y,locate(m.x,m.y,m.id)+'<span>'+esc(catalog[m.id][0])+' · '+m.x+', '+m.y+'<small>'+esc(m.error??(m.missing?m.missing+' input(s) missing':out+'/min out · '+held+'% held'+(m.busy?' · '+Math.round(100*m.busy/d!.ticks)+'% processing':'')))+'</small></span><em style="color:'+flowColors[flag]+'">'+flowLabels[flag]+'</em>','','level flow-row');
  };
  const causes=(deficient||window!==undefined)&&d?.ticks&&(!mission.lanes||flowLane>=0)?d.causes(selectedLane):[];
  const uniqueCauses=causes.filter((c,i)=>i===0||!(c.kind==='supply'&&causes.slice(0,i).filter(v=>v.kind==='supply').length>=3)).slice(0,8);
  flowHighlights=uniqueCauses;
  const causeRow=(c:FlowCause)=>btn('flowAt'+c.x+','+c.y,locate(c.x,c.y,c.id)+'<span><b>'+esc(c.title)+'</b><small>'+esc(catalog[c.id][0])+' · '+c.x+', '+c.y+'</small><small>'+esc(c.detail)+'</small></span><em class="'+(c.observed?'cause-observed':'cause-possible')+'">'+(c.observed?'Observed':'Possible')+'</em>','','level flow-row cause-row');
  const rejection=t&&selectedLane>=0?t.rejectedByLane[selectedLane]??0:0;
  const warmupRejections=rejection?t!.allWindows.reduce((n,_,i)=>n-t!.rejectedInWindow(i,selectedLane),rejection):0;
  const rejected=rejection?'<div class="output industry-fail"><b>D'+(selectedLane+1)+' · '+rejection+' rejected shipments in test</b><br>'+esc(t!.rejectionReason[selectedLane])+'. Warm-up: '+warmupRejections+' · Measured: '+(rejection-warmupRejections)+'.'+(window!==undefined?' Selected window: '+t!.rejectedInWindow(window,selectedLane)+' rejected.':'')+'</div>':'';
  const summary=row?'<div class="diagnostic-focus '+(row.priority===0?'industry-fail':'')+'"><b>D'+(row.lane+1)+' · '+esc(mission.lanes![row.lane].name)+'</b>'+
    (row.worst!==undefined?'<small>Worst window '+(row.worstWindow!+1)+' · '+row.worst+' / '+row.quota+' required'+(row.deficit?' · deficit '+row.deficit:'')+'</small>':'<small>No measured window for this condition.</small>')+
    btn('jump'+row.lane,'Locate depot','','outline')+'</div>':'';
  const testAction=reportDataset==='load'?'loadTrialRun':'benchmark';
  const measured=!!d?.ticks;
  const shared=measured&&t?.qualified&&mission.industrial&&!mission.logistics&&mission.lanes&&mission.lanes.length>1?t.diagnostics!.sharedProduction():undefined;
  reportShell('diagnostics',datasetSelector()+
    (mission.lanes?'<div class="report-picker"><label for="flowScope">Trace to depot</label><select id="flowScope"><option value="-1">Entire factory</option>'+mission.lanes.map((m,i)=>'<option value="'+i+'" '+(flowLane===i?'selected':'')+'>D'+(i+1)+' · '+esc(m.name)+'</option>').join('')+'</select></div>':'')+
    flowWindowSelector(t)+summary+rejected+
    (d?.ticks?'<p class="lab-note" id="flowSample">'+(window===undefined?'All measured windows · '+d.ticks+' ticks.': 'Window '+(window+1)+' · measured ticks '+(t!.warmup+window*windowTicks+1)+'–'+(t!.warmup+(window+1)*windowTicks)+'.'+(row?' D'+(row.lane+1)+' delivered '+t!.allWindows[window][row.lane]+' / '+row.quota+'.':''))+' Warm-up is excluded.</p>':'')+
    (shared?'<details class="benchmark-info"><summary>Shared production · '+shared.processors+' math machines (all windows)</summary><div class="reading"><span>Shared mathematical processors</span><b>'+shared.processors+'</b></div><div class="reading"><span>Depots connected to shared processors</span><b>'+shared.depots+' / '+mission.lanes!.length+'</b></div><div class="reading"><span>Shared raw sources</span><b>'+shared.sources+'</b></div><p>Measured paths carrying cargo to more than one depot. Each machine is counted once; crossings and logistics devices do not count as mathematical processors. This describes the tested floor, not a target or a proof of optimality.</p></details>':'')+
    (t?.layoutError?'<div class="output industry-fail">'+esc(t.layoutError)+'</div>':'')+
    (row?.origin?'<div class="output industry-fail">Origin-specific quota failed for this depot. Check its incoming freight streams and required origin mix.</div>':'')+
    (measured?'<h3>'+(deficient?'Likely causes':'Flow observations')+'</h3>'+
      (mission.lanes&&flowLane<0?'<p>Choose an affected depot to trace the exact incoming line and any blocked shared branch.</p>':
        uniqueCauses.length?(!deficient?'<p class="lab-note">This measurement meets the quota. Held output or idle equipment may be intentional.</p>':'<p class="lab-note">Observed evidence does not establish a unique cause. Possible findings need investigation.</p>')+uniqueCauses.map(causeRow).join(''):
        !deficient?'<p>No measured quota failure for this depot in this selection. Held output or idle equipment may be intentional.</p>':
        '<p>No single equipment fault was established. Check the delivered values, required origins, schedules and the measured flow below.</p>')+
      '<div class="actions">'+btn('flowOverlay',flowMode?'Hide overlay':'Show on floor','','primary')+'</div>'+
      '<details class="benchmark-info report-raw" id="rawFlow" '+(flowPage>0||flowFilter!=='issues'?'open':'')+'><summary>Detailed tile measurements · '+all.length+' tiles</summary><p class="lab-note">'+d!.ticks+' measured ticks. Crossing channels are scoped independently. Held cargo is an observation, not necessarily a fault.</p>'+
      '<div class="actions flow-tabs">'+(['issues','conveyors','all'] as const).map(f=>btn('flowFilter-'+f,{issues:'Machine issues',conveyors:'Belts',all:'All tiles'}[f],'','outline '+(flowFilter===f?'chosen':''))).join('')+'</div>'+
      '<div class="flow-summary">'+(['fault','missing','blocked','idle','running'] as const).map(flag=>'<span style="color:'+flowColors[flag]+'">'+flowLabels[flag]+' '+all.filter(m=>status(m)===flag).length+'</span>').join('')+'</div>'+
      (candidates.length?candidates.slice(flowPage*pageSize,(flowPage+1)*pageSize).map(metricRow).join(''):'<p>No matching tiles.</p>')+
      (pages>1?'<div class="actions">'+(flowPage>0?btn('flowPrev','Previous','','outline'):'')+'<span>Page '+(flowPage+1)+' / '+pages+'</span>'+(flowPage+1<pages?btn('flowNext','Next','','outline'):'')+'</div>':'')+'</details>':
      (supportsBenchmark(mission)?'<p>No flow measurements for this unchanged floor and operating condition. Run '+(reportDataset==='load'?'the load trial':mission.industrial?'commissioning':'a benchmark')+' to trace actual delivery deficits.</p>':'<p>This order has no continuous production benchmark. Inspect the layout below'+(mission.task?' or open the batch log':'')+'.</p>')+
      (supportsBenchmark(mission)?btn(testAction,reportDataset==='load'?'Run '+loadTrialName(mission).toLowerCase():mission.industrial?'Commission factory':'Run benchmark','','primary'):''))+
    '<details class="benchmark-info report-raw" '+(!measured?'open':'')+'><summary>Layout optimization</summary>'+optimizationMarkup()+'</details>');
  const raw=document.getElementById('rawFlow') as HTMLDetailsElement|null;if(raw&&flowRawOpen)raw.open=true;
  const picker=document.getElementById('flowScope') as HTMLSelectElement|null;
  if(picker)picker.onchange=()=>{flowLane=Number(picker.value);flowWindowChoice='auto';flowPage=0;flowRawOpen=false;flowReport();};
  const windowPicker=document.getElementById('flowWindow') as HTMLSelectElement|null;
  if(windowPicker)windowPicker.onchange=()=>{const v=windowPicker.value;flowWindowChoice=v==='all'||v==='auto'?v:Number(v);flowPage=0;flowRawOpen=false;flowReport();};
  if(flowMode)$('flowHint').textContent=flowOverlayLabel();
}
function handleFlow(a:string){
  if(a.startsWith('report-condition-')){
    const next=a.slice(17);if(reportOptions().some(r=>r.id===next)){reportDataset=next;clearFlowOverlay();flowLane=reportDepots().find(r=>r.priority===0)?.lane??-1;productionReport();}return true;
  }
  if(a==='report-production'){benchmarkRun++;productionReport();return true;}
  if(a==='report-records'){benchmarkRun++;recordsReport();return true;}
  if(a==='report-diagnostics'||a==='flowReport'){benchmarkRun++;if(flowLane<0&&mission.industrial)flowLane=reportDepots().find(r=>r.priority===0)?.lane??-1;flowReport();return true;}
  const laneAction=/^diagnoseLane(\d+)$/.exec(a);
  if(laneAction){flowLane=Number(laneAction[1]);flowWindowChoice='auto';flowPage=0;flowRawOpen=false;flowReport();return true;}
  const windowAction=/^diagnoseWindow(\d+)-(\d+)$/.exec(a);
  if(windowAction){flowLane=Number(windowAction[1]);flowWindowChoice=Number(windowAction[2]);flowPage=0;flowRawOpen=false;flowReport();return true;}
  if(a==='flowPrev'||a==='flowNext'){flowPage+=a==='flowNext'?1:-1;flowRawOpen=true;flowReport();return true;}
  if(a.startsWith('flowFilter-')){const f=a.slice(11);if(f==='issues'||f==='all'||f==='conveyors')flowFilter=f;flowPage=0;flowRawOpen=true;flowReport();return true;}
  if(a==='flowOff'){flowMode=false;$('flowHint').hidden=true;return true;}
  if(a==='flowOverlay'){
    if(!flowData())return true;
    if(flowMode){flowMode=false;$('flowHint').hidden=true;flowReport();}else{flowMode=true;hide();$('flowHint').hidden=false;$('flowHint').textContent=flowOverlayLabel();}
    return true;
  }
  if(a.startsWith('flowAt')){
    const [x,y]=a.slice(6).split(',').map(Number),metric=flowData()?.metrics.get(key(x,y)),c=find({x,y});
    if(!metric||!c)return true;
    flowMode=true;$('flowHint').hidden=false;$('flowHint').textContent=flowOverlayLabel();
    hide();closeInspect();cam.s=Math.min(75,Math.max(45,innerWidth/10));
    const top=$('order').getBoundingClientRect().bottom+10,bottom=$('zoom').getBoundingClientRect().top-10;
    cam.x=innerWidth*.58-x*cam.s;cam.y=(bottom>top?(top+bottom)/2:innerHeight*.53)-y*cam.s;
    inspect(c);scaleUI();return true;
  }
  return false;
}
function flowOverlay(){
  if(!flowMode)return;
  const d=flowData();if(!d)return;
  const scope=flowLane>=0?d.scope(flowLane):undefined;
  for(const [k,m] of d.metrics){
    if(scope&&!scope.has(k))continue;
    const flag=d.status(m,flowLane);if(flag==='running')continue;
    const x=cam.x+m.x*cam.s,y=cam.y+m.y*cam.s;
    if(x<-cam.s||y<-cam.s||x>innerWidth+cam.s||y>innerHeight+cam.s)continue;
    const s=cam.s;
    ctx.fillStyle=flowColors[flag]+'55';ctx.strokeStyle=flowColors[flag];ctx.lineWidth=Math.min(3,Math.max(1,s*.065));
    ctx.fillRect(x-s*.49,y-s*.49,s*.98,s*.98);ctx.strokeRect(x-s*.47,y-s*.47,s*.94,s*.94);
  }
  ctx.save();
  for(const c of flowHighlights){
    const x=cam.x+c.x*cam.s,y=cam.y+c.y*cam.s,s=cam.s;
    if(x<-s||y<-s||x>innerWidth+s||y>innerHeight+s)continue;
    ctx.strokeStyle=c.observed?'#a73524':'#a3752a';
    ctx.lineWidth=Math.max(2,Math.min(4,s*.08));
    ctx.setLineDash(c.observed?[]:[Math.max(3,s*.12),Math.max(2,s*.06)]);
    ctx.strokeRect(x-s*.52,y-s*.52,s*1.04,s*1.04);
  }
  ctx.restore();
}
function expandCampaignFloor(previous:Cell[],m:Mission){
  const old=previous.filter(c=>c.id==='hub').sort((a,b)=>(a.lane??0)-(b.lane??0)),floor=revisionFloor(m);
  if(m.foundry?.pilot&&old.length===floor.length&&old.every((h,i)=>(h.lane??0)===i))return cloneCells(previous);
  return extendPlant(previous,floor,false);
}
function foundryExpansion(){
  if(!mission.foundry||!state.done||!state.production||mission.foundry.stage>=7)return;
  const m=activeMission(id+1,levels[id+1]),previous=mission.industrial!.quotas,quota=m.industrial!.quotas;
  const raised=previous.map((n,i)=>n<quota[i]?i:-1).filter(i=>i>=0);
  const existing=read<Save|undefined>(activeOrderKey(id+1),undefined);
  if(!existing&&!expandCampaignFloor(savedLayout(state)??state.cells,m)){
    show('No room for new depots','<p>Free enough space to add '+(quota.length-previous.length)+' depots, commission again and then expand. This factory has not changed.</p>'+btn('close','Back to floor','','primary'));return;
  }
  show(m.foundry!.pilot?'Expand pilot plant':'Expand foundry','<div class="tag">'+(m.foundry!.pilot?'Pilot ':'Foundry ')+(m.foundry!.stage+1)+' / 8 · '+esc(m.name)+'</div><p>'+esc(m.foundry!.brief)+'</p>'+
    (quota.length>previous.length?'<h3>New products</h3>':'<p>No additional depots. Increase capacity on the existing floor.</p>')+m.lanes!.slice(previous.length).map((l,j)=>'<div class="growth-contract"><div class="row"><b>D'+(previous.length+j+1)+' · '+esc(l.name)+'</b><span>'+quotaRate(quota[previous.length+j])+'/min</span></div><div class="output">'+goalHTML(l,true)+'</div></div>').join('')+
    (raised.length?'<h3>Increased quotas</h3>'+raised.map(i=>'<div class="reading"><span>D'+(i+1)+' · '+esc(m.lanes![i].name)+'</span><b>'+quotaRate(previous[i])+' → '+quotaRate(quota[i])+'/min</b></div>').join(''):'')+
    '<p>'+(existing?'This stage already has a saved factory. Resume it without replacing your work.':'Your certified equipment and depot positions carry forward. The earlier factory remains saved as a separate checkpoint.')+'</p>'+
    '<div class="actions">'+btn('win','Not yet','','outline')+btn('foundryExpandYes',existing?'Resume foundry':'Accept contracts','','primary')+'</div>');
}
function foundryCheckpoint(){
  if(!mission.foundry||!mission.foundry.stage)return;
  const previous=read<Save|undefined>(activeOrderKey(id-1),undefined);
  if(!previous?.production||!previous.plan)return;
  show('Restore earlier factory','<p>Use the best certified factory from the previous foundry as a construction base. New depots are kept as mandatory customers, but current production machinery will be replaced. Your score and archives are retained. The change can be undone.</p>'+
    '<div class="actions">'+btn('industrialReport','Cancel','','outline')+btn('foundryRestoreYes','Restore checkpoint','','primary')+'</div>');
}
function restoreFoundryCheckpoint(){
  if(!mission.foundry||!mission.foundry.stage)return;
  const previous=read<Save|undefined>(activeOrderKey(id-1),undefined);
  const base=previous?.production?savedLayout(previous):undefined;
  const combined=base?expandCampaignFloor(base,mission):undefined;
  if(!combined){toast('Cannot fit the previous factory');return;}
  const before=snapshot();state.cells=combined;updateMap(before);hide();fit();scaleUI();save();
}
function handleFoundry(a:string){
  if(a==='foundryExpand'){foundryExpansion();return true;}
  if(a==='foundryExpandYes'){if(mission.foundry&&state.done&&mission.foundry.stage<7)start(id+1);return true;}
  if(a==='foundryRestore'){foundryCheckpoint();return true;}
  if(a==='foundryRestoreYes'){restoreFoundryCheckpoint();return true;}
  return false;
}
function supplySchedule(pattern:string){
  return pattern.length<=12?pattern:(pattern.match(/(.)\1*/g)??[]).map(run=>(run[0]==='1'?'ON':'OFF')+' × '+run.length).join(' → ');
}
function freightRegimeRules(){
  const s=mission.logistics;if(!s?.revision)return '';
  const variants=[{name:'Normal operation',spec:s},...(s.regimes??[]).map(r=>({name:r.name,spec:regimeSpec(s,r)}))];
  return '<h3>Operating conditions</h3>'+variants.map(({name,spec})=>'<details class="benchmark-info" '+(variants.length===1?'open':'')+'><summary>'+esc(name)+'</summary>'+
    (spec.cycle?'<p>Every arithmetic processor can process one item per '+spec.cycle+' ticks.</p>':'')+
    spec.sources.map((v,i)=>'<div class="reading"><span>S'+(i+1)+' · '+supplySchedule(v.pattern)+'</span><b>'+rate60(v.pattern)+'/60 ticks</b></div>'+(v.values?'<p>Repeating values: '+esc(v.values.join(', '))+'</p>':'')).join('')+
    spec.customers.map((v,i)=>'<p>D'+(i+1)+' · '+esc(customerText(v))+'</p>').join('')+'</details>').join('')+
    (variants.length>1?'<p>All regimes are tested independently using the same unchanged factory.</p>':'');
}
function pilotPlanning(){
  if(!isCapacityPilot(mission)||mission.foundry!.stage>=7)return '';
  const next=activeMission(id+1,levels[id+1]),delta=phaseDemandDelta(mission,next);
  const items=delta.raised.map(q=>'<div class="reading"><span>D'+q.lane+' · '+esc(next.lanes![q.lane-1].name)+'</span><b>'+quotaRate(q.from)+' → '+quotaRate(q.to)+'/min</b></div>').join('')+
    delta.added.map(q=>'<div class="growth-contract"><div class="row"><b>D'+q.lane+' · '+esc(next.lanes![q.lane-1].name)+'</b><span>'+quotaRate(q.to)+'/min</span></div><div class="output">'+goalHTML(next.lanes![q.lane-1],true)+'</div></div>').join('');
  return '<details class="benchmark-info"><summary>Next phase · '+esc(next.name)+'</summary><p>Existing customers stay active. '+(delta.added.length?'New orders appear after commissioning.':'No new depot; the same plant must supply higher rates.')+'</p>'+items+
    '<div class="reading"><span>Total demand</span><b>'+quotaRate(delta.previousTotal)+' → '+quotaRate(delta.nextTotal)+'/min</b></div></details>';
}
function industrialReport(){
  const option=reportOption();reportDataset=option.id;
  const t=reportTest(),normal=normalMeasurement(),quota=reportQuotas(),live=reportDataset==='normal'?industrialLiveCounts():undefined;
  const rows=reportDepots(t),critical=rows.filter(r=>r.priority<2),rest=rows.filter(r=>r.priority===2);
  const ready=live?live.filter((n,i)=>n>=quota[i]).length:rows.filter(r=>r.worst!==undefined&&r.priority===2).length;
  const totalRate=t?.mission.logistics?.minTotal??(reportDataset.startsWith('regime-')?regimeSpec(mission.logistics!,mission.logistics!.regimes![Number(reportDataset.slice(7))]).minTotal:mission.logistics?.minTotal)??quota.reduce((a,b)=>a+b,0);
  const tested=!!t&&!t.layoutError;
  const overall=normal?'<div class="report-overall '+(normal.qualified?'pass':'fail')+'"><b>'+(normal.qualified?'✓ Commissioning passed':'Commissioning failed')+'</b><small>'+normal.allWindows.length+' normal windows'+(normal.regimeTests.length?' · '+normal.regimeTests.length+' additional regimes':'')+' · '+(normal.rejected+normal.regimeTests.reduce((n,r)=>n+r.rejected,0))+' rejected</small>'+
    (normal.logisticsIssue?'<small>'+esc(normal.logisticsIssue)+'</small>':'')+'</div>':'';
  const measured=t?'<div class="report-measured '+(t.operationQualified?'pass':'fail')+'"><b>'+esc(option.name)+' · '+(t.operationQualified?'Passed':'Failed')+'</b><small>'+(t.layoutError?esc(t.layoutError):t.allWindows.length+' measured windows · '+t.rejected+' rejected')+'</small>'+
      (!t.layoutError?'<small>'+esc(t.periodicWindows?'Exact repetition · '+t.periodicWindows*windowTicks+' ticks · continuous operation proven.':'Finite observation · no continuity proof.')+'</small>':'')+
      (t.operationIssue&&!t.layoutError?'<small>'+esc(t.operationIssue)+'</small>':'')+'</div>':
    '<p class="lab-note">No independent measurement of the current floor for this condition. '+(live?'Live rates are indicative only.':'Select the corresponding test to measure it.')+'</p>';
  const regimeSummary=normal?.regimeTests.length?'<div class="condition-results">'+[{name:'Normal operation',test:normal,id:'normal'},...normal.regimeTests.map((test,i)=>({name:mission.logistics!.regimes![i].name,test,id:'regime-'+i}))].map(r=>btn('report-condition-'+r.id,'<span>'+esc(r.name)+'</span><b class="'+(r.test.operationQualified?'good':'bad')+'">'+(r.test.operationQualified?'Passed':'Failed')+'</b>','','outline '+(reportDataset===r.id?'chosen':''))).join('')+'</div>':'';
  const depotRow=(r:ReturnType<typeof rankDepots>[number])=>{
    const i=r.lane,m=mission.lanes![i],good=r.live!==undefined&&r.live>=r.quota;
    const change=mission.foundry&&mission.foundry.stage>0?(i>=mission.foundry.previous?' · New':mission.industrial!.quotas[i]>activeMission(id-1,levels[id-1]).industrial!.quotas[i]?' · Higher quota':''):'';
    const limits=t?.mission.logistics?.customers[i]?.minimum;
    const originResults=limits&&tested?Object.entries(limits).map(([k,n])=>{
      const worst=Math.min(...t!.origins.map(w=>w[i][+k]));return '<small class="industry-window '+(worst>=n?'good':'bad')+'">S'+(+k+1)+': lowest '+worst+' / '+n+'</small>';
    }).join(''):'';
    const result=r.worst!==undefined?'<small class="industry-window '+(r.deficit||r.rejection||r.origin?'bad':'good')+'">Lowest: '+r.worst+' / '+r.quota+' · window '+(r.worstWindow!+1)+(r.deficit?' · deficit '+r.deficit:'')+(r.rejection?' · '+r.rejection+' rejected':'')+'</small>':'';
    const liveMetric=r.worst!==undefined?quotaRate(r.worst)+' / '+quotaRate(r.quota):r.live!==undefined?quotaRate(r.live)+' / '+quotaRate(r.quota):'— / '+quotaRate(r.quota);
    return '<section class="report-depot '+(r.priority===0?'deficit':r.priority===1?'live-deficit':'')+'" data-lane="'+i+'" data-priority="'+r.priority+'">'+
      btn('jump'+i,'<b>D'+(i+1)+'</b><span>'+esc(m.name)+esc(change)+'<small>'+goalHTML(m)+'</small>'+
        (r.live!==undefined?'<span class="industry-rate-track"><i style="width:'+Math.min(100,100*r.live/Math.max(1,r.quota))+'%"></i></span><small class="industry-window '+(good?'good':'bad')+'">Live: '+quotaRate(r.live)+'/min'+(r.liveRejection?' · '+r.liveRejection+' rejected':'')+'</small>':'')+result+originResults+
        '</span><em class="'+(r.worst!==undefined?(r.priority===0?'bad':'good'):r.live!==undefined?(good?'good':'bad'):'')+'">'+liveMetric+'<small>/min · '+(r.worst!==undefined?'worst':r.live!==undefined?'live':'target')+'</small></em>','','level industry-lane '+(focusLane===i?'chosen':''))+
      ((r.priority<2||t)?'<div class="depot-actions">'+(r.priority===0?'<span class="bad">Measured issue</span>':r.priority===1?'<span class="bad">'+(r.liveRejection?'Live rejections':'Live below quota')+'</span>':'<span class="good">At target</span>')+btn('diagnoseLane'+i,'Diagnose D'+(i+1),'','outline')+'</div>':'')+(r.worst!==undefined?'<details class="depot-windows"><summary>All measured windows</summary><div>'+t!.allWindows.map((w,j)=>btn('diagnoseWindow'+i+'-'+j,(j+1)+': '+w[i],'Inspect D'+(i+1)+' · window '+(j+1),'window-chip '+(w[i]<r.quota?'bad':'good'))).join('')+'</div></details>':'')+'</section>';
  };
  const brief=(mission.logistics?'<p>'+esc(mission.logistics.brief)+'</p><div class="output">Total target: '+totalRate+' / 60 ticks. '+(mission.logistics.bounds?'Protected areas and site borders are fixed.':'')+'</div>'+
    (mission.logistics.sources.length?'<details class="benchmark-info"><summary>Supply schedules</summary>'+mission.logistics.sources.map((s,i)=>'<div class="reading"><span>S'+(i+1)+' · '+supplySchedule(s.pattern)+'</span><b>'+rate60(s.pattern)+'/60 ticks</b></div>').join('')+'<p>1 = active, 0 = paused. Each shipment may be delivered only once. Unchanged or correctly processed cargo must retain its origin.</p></details>':'')+freightRegimeRules():mission.foundry?'<p>'+esc(mission.foundry.brief)+'</p>':'')+
    (mission.signalExchange?'<p>Two independent phase clocks supply their own telemetry contracts. Export two consecutive A terms, then one B term, without resetting either cursor. The checksum follows the assembled export.</p>':'')+
    (mission.lanes?.some(l=>l.cycle)?'<p>Every depot starts at term n = 1 after a reset. Deliver the exact next term and repeat indefinitely. A skipped, duplicated or incorrect term fails commissioning, even during warm-up. At least 12 consecutive windows are tested.</p>':'')+
    '<p>'+(mission.logistics?'Supply and service follow the displayed schedules. Origin, processing, deadline and quota rules must be satisfied in every window and regime. ':'Standard source speed: 1 item / 3 ticks. ')+(mission.processing?processingName(mission)+' · Machine cycles depend on the operation. See the machine library and inspector. ':'')+'Live rates reflect the last 60 ticks. Commissioning checks 12 consecutive 60-tick windows on non-freight factories, extended to 24 if a passing factory has no proven cycle (standard commissioning). Freight checks 3 windows in each operating regime. Zero rejections are allowed, even during warm-up. A pass establishes performance over the measured windows; continuous operation is proven only when the exact deterministic state repeats with all quotas met. Changes require a new test.</p>';
  reportShell('production',
    '<div class="report-contract"><b>'+esc(mission.name)+'</b>'+(id===growthId?'<small>'+(reviewingGrowth!==undefined?'Review ':'Phase ')+(mission.growthStage!+1)+' / '+growthStages.length+'</small>'+btn('growthMenu','Roadmap','','outline'):'')+'</div>'+
    datasetSelector()+
    '<div class="metric-cards report-rate-cards"><div><small>'+(live?'Live at quota':'Measured at quota')+'</small><b>'+(live||tested?ready+' / '+quota.length:'— / '+quota.length)+'</b></div><div><small>Required output</small><b>'+quotaRate(totalRate)+'/min</b></div></div>'+
    '<div class="actions benchmark-actions">'+btn(reportDataset==='load'?'loadTrialRun':'benchmark',reportDataset==='load'?'Run '+loadTrialName(mission).toLowerCase():'Commission factory','','primary')+btn('seeAll','Show all depots','','outline')+'</div>'+
    (reportDataset==='normal'&&normal?.regimeTests.length?overall:'')+measured+regimeSummary+
    (reportDataset==='load'?'<p class="lab-note">Optional '+esc(loadTrialName(mission).toLowerCase())+'. No effect on standard certification, stars or unlocks.</p>':'')+
    (reportDataset==='load'?collectionRules():'')+
    (reportDataset==='normal'&&isCapacityPilot(mission)?'<p class="lab-note"><b>Industrial machining</b> · Sources emit every 3 ticks. Machine cycle times apply to normal production and commissioning. All depots must meet their own quotas.</p>'+pilotPlanning():'')+
    (critical.length?'<h3>Needs attention · '+critical.length+'</h3><div class="industry-lanes">'+critical.map(depotRow).join('')+'</div>':'')+
    (rest.length?'<details class="benchmark-info healthy-depots" '+(!critical.length?'open':'')+'><summary>'+(t?'Other depots':'Other live depots')+' · '+rest.length+'</summary><div class="industry-lanes">'+rest.map(depotRow).join('')+'</div></details>':'')+
    (id===growthId&&reviewingGrowth===undefined&&state.done&&mission.growthStage!+1<growthStages.length?'<div class="actions">'+btn('growthExpand','Expand factory','','primary')+'</div>':'')+
    (mission.logistics?.workshop!==undefined&&state.done&&mission.logistics.workshop<2?'<div class="actions">'+btn('workshopExpand','Expand workshop','','primary')+'</div>':'')+
    (mission.foundry?.pilot&&state.done&&campaignSynthesis[mission.d]?'<div class="actions">'+btn('load'+largeFoundryIndex(mission.d),'Open large foundry','','outline')+'</div>':'')+
    (mission.foundry&&state.done&&mission.foundry.stage<7?'<div class="actions">'+btn('foundryExpand',mission.foundry?.pilot?'Expand pilot':'Expand foundry','','primary')+'</div>':'')+
    (reviewingGrowth!==undefined?'<div class="actions">'+btn('load'+growthId,'Return to main factory','','outline')+'</div>':'')+
    
    '<details class="benchmark-info"><summary>Contract &amp; commissioning rules</summary>'+brief+'</details>'+
    '<div class="actions">'+(!mission.logistics?btn('reuse','Reuse a line','','outline'):'')+btn('scores','Technology','','outline')+btn('hint','Current hint','','outline')+'</div>');
}
function masteryPanel(){
  if(id<0||recordOf(state)===undefined)return '';
  const c=masteryChallenge(slot,mission.name);if(!c)return '';
  const achieved=!!((achievementLedger[slot]??0)&64);
  return '<section class="mastery-challenge '+(achieved?'earned':'')+'"><div class="mastery-title">'+svg('trophy')+'<b>Mastery challenge'+(achieved?' · ✓ Earned':'')+'</b></div>'+
    '<h3>'+esc(c.title)+'</h3><p>'+esc(c.description)+(c.budget!==undefined?' Maximum '+c.budget+' machines.':'')+'</p>'+
    (!achieved?'<small>Optional · Complete the same order again under these rules.</small>':
      state.masteryEvidence&&validMasteryEvidence(mission,slot,state.masteryEvidence)?
        '<small>Best mastered factory · '+state.masteryEvidence.plan.cost+' machines</small>'+btn('masteryFactory','Restore mastered factory','','outline'):'')+'</section>';
}
function musicUnlockPanel(songs:Song[]){
  if(!songs.length)return '';
  return songs.map(t=>'<section class="song-unlock" role="status"><div>'+svg('star')+' '+t.threshold+' Golden stars</div><small>New Song unlocked</small><strong>'+esc(t.title)+'</strong><span>Choose your song in Settings → Audio.</span></section>').join('');
}
function newAchievementPanel(mask:number){
  mask=engineeringAwardMask(mask); // stars and gold are already visible in the score
  if(!mask)return '';
  return '<section class="achievement-earned"><div class="row"><b>'+svg('trophy')+' '+(awardCount(mask)===1?'Achievement unlocked':'Achievements unlocked')+'</b>'+
    btn('achievements','View all','','outline')+'</div><div class="achievement-names">'+achievements.filter(a=>!!(mask&a.bit)).map(a=>esc(a.title)).join(' · ')+'</div></section>';
}
function achievementMenu(){
  const stats=achievementTotals(achievementLedger),engineering=engineeringAchievementTotals(achievementLedger);
  show('Achievements','<div class="metric-cards achievement-metrics"><div><small>Optional distinctions</small><b>'+engineering.total+'</b></div><div><small>Contracts decorated</small><b>'+engineering.contracts+'</b></div></div>'+
    '<p>Earn each optional distinction once per contract, daily date or Frontier phase. Different successful layouts can unlock different distinctions.</p>'+
    '<div class="achievement-list">'+achievements.slice(2).map((a,j)=>{const i=j+2;return '<section class="achievement-card '+(stats.counts[i]?'earned':'')+'"><div class="achievement-card-top"><div class="achievement-icon">'+svg(a.icon)+'</div><div><h3>'+esc(a.title)+'</h3><span>'+esc(a.description)+'</span></div><strong>×'+stats.counts[i]+'</strong></div>'+
      (stats.counts[i]?btn('achievementDetail'+i+'-0','Earned contracts','','outline'):'')+'</section>';}).join('')+'</div>'+
    '<h3>Score milestones</h3><div class="achievement-score-list">'+
    achievements.slice(0,2).map((a,i)=>btn('achievementDetail'+i+'-0','<span>'+esc(i===0?'Three-star results':'Below-reference results')+'</span><b>'+stats.counts[i]+'</b>','','outline')).join('')+
    '</div><p class="lab-note">'+goldenStarTotal(achievementLedger)+' distinct golden-star contracts · Golden stars unlock music.</p>'+
    '<p class="lab-note">Achievements do not change stars, research points or hint credits. Sandbox and custom orders are excluded.</p>'+
    '<div class="actions">'+btn('menu','Factory map','','outline')+btn('close','Back to floor','','dark')+'</div>');
}
function achievementDetail(i:number,page=0){
  const a=achievements[i];if(!a)return;
  const entries=Object.entries(achievementLedger).filter(([,mask])=>mask&a.bit).flatMap(([key])=>{const label=achievementLabel(key);return label?[{...label,kind:a.id==='mastery'?(masteryChallenge(key,label.title)?.title??label.kind):label.kind}]:[]});
  const size=40,pages=Math.max(1,Math.ceil(entries.length/size));page=Math.max(0,Math.min(pages-1,page));
  show(a.title,'<p>'+esc(a.description)+'</p><div class="row"><b>'+entries.length+' distinct contract'+(entries.length===1?'':'s')+'</b>'+btn('achievements','All achievements','','outline')+'</div>'+
    entries.slice(page*size,(page+1)*size).map(e=>'<div class="achievement-record"><span>'+esc(e.title)+'<small>'+esc(e.kind)+'</small></span><b>✓</b></div>').join('')+
    (pages>1?'<div class="actions">'+(page?btn('achievementDetail'+i+'-'+(page-1),'Previous','','outline'):'')+'<span>Page '+(page+1)+' / '+pages+'</span>'+(page+1<pages?btn('achievementDetail'+i+'-'+(page+1),'Next','','outline'):'')+'</div>':''));
}
function campaignResume():number{
  const saved=id>=0&&id<224?id:read<number>('lastCampaign',-1);
  if(Number.isInteger(saved)&&saved>=0&&saved<224&&available(saved))return saved;
  // Old saves visited a side mode before this preference existed. Resume the
  // first uncompleted available order in their furthest unlocked domain.
  for(let d=domains.length-1;d>=0;d--)if(tree.open[d]){
    for(let i=d*32;i<(d+1)*32;i++)if(available(i)&&visibleRecords[i]===undefined)return i;
  }
  return 0;
}
function campaignPhase(d:number):number{
  if(id>=d*32&&id<(d+1)*32)return Math.floor((id%32)/8);
  const recent=read<number>('lastCampaign',-1);
  if(recent>=d*32&&recent<(d+1)*32)return Math.floor((recent%32)/8);
  for(let n=0;n<32;n++)if(available(d*32+n)&&visibleRecords[d*32+n]===undefined)return Math.floor(n/8);
  return 0;
}
function menu() {
  const resume=campaignResume(),current=resume===id,orderName=activeMission(resume,levels[resume]).name;
  const d=Math.floor(resume/32);
  const jumpToSite=resume%32===7&&!campaignSynthesis[d]&&tree.foundations[d]===8;
  const nextWorld=resume===synthesisIndex(d)&&campaignSynthesis[d]&&d<6&&tree.open[d+1];
  const siteFork=nextWorld&&available(resume+1)&&visibleRecords[resume]!==undefined;
  const next=siteFork?undefined:jumpToSite&&available(synthesisIndex(d))?synthesisIndex(d):nextWorld?(d+1)*32:resume%32!==31&&available(resume+1)&&visibleRecords[resume]!==undefined?resume+1:undefined;
  const worlds=domains.map((name,d)=>{
    const open=tree.open[d],n=visibleRecords.slice(d*32,d*32+32).filter(v=>v!==undefined).length;
    return btn('branch'+d,'<b class="world-symbol">'+symbols[d]+'</b><span><strong>'+name+'</strong><small>'+
      (open?n+' / 32 complete':worldRequirement(d-1,tree.foundations[d-1]))+
      '</small></span><em>'+(open?'★ '+visibleGrades.slice(d*32,d*32+32).reduce((a,b)=>a+b,0):'Locked')+'</em>',
      '', 'campaign-world '+(Math.floor(resume/32)===d?'chosen':'')).replace('<button','<button '+(!open?'disabled':''));
  });
  const challenge=(action:string,icon:string,label:string,sub:string)=>btn(action,svg(icon)+'<span>'+label+'<small>'+sub+'</small></span>','','map-secondary');
  show('Factory map',
    '<div class="map-campaign"><div class="map-section-heading"><h3>Campaign</h3><span>'+visibleRecords.slice(0,224).filter(v=>v!==undefined).length+' / 224 · ★ '+visibleGrades.slice(0,224).reduce((a,b)=>a+b,0)+'</span></div>'+
    '<div class="map-resume">'+btn(current?'close':'load'+resume,'<span><small>'+(current?'Current contract':'Resume campaign')+' · '+domains[Math.floor(resume/32)]+' '+(resume%32+1)+'</small><strong>'+esc(orderName)+'</strong></span><span class="resume-arrow">→</span>','','primary')+
    (next!==undefined?btn('load'+next,nextWorld?'Next world →':jumpToSite?'Industrial checkpoint →':'Next order →','','outline'):'')+'</div>'+
    (siteFork?siteChoice(d,resume,'load'+(resume+1),'load'+((d+1)*32)):'')+
    dailyMapLink()+
    '<div class="campaign-worlds">'+worlds.slice(0,5).join('')+'</div>'+
    '<div class="map-section-heading optional-heading"><h3>Advanced mathematics</h3><span>Optional</span></div>'+
    '<div class="campaign-worlds">'+worlds.slice(5).join('')+'</div></div>'+
    '<div class="map-section-heading"><h3>Challenges</h3></div><div class="map-challenges">'+
    challenge('lab','campaign','Input Lab',completedLab()+' / '+labIds.length)+
    challenge('growthMenu','machine','Industrial Frontier',growthProgress().records.length+' / '+growthStages.length)+
    challenge('industry','machine','Industrial Contracts',completedIndustrial()+' / '+(industrialOrders.length+1))+
    challenge('logistics','machine','Logistics Lab',completedLogistics()+' / '+logisticsCount)+
    '</div><div class="map-section-heading"><h3>Workshop &amp; progress</h3></div>'+
    '<div class="map-challenges">'+
    challenge('scores','speed','Technology',researchStatus())+
    challenge('blueprints','duplicate','Blueprints','Saved modules')+
    challenge('achievements','trophy','Achievements',engineeringAchievementTotals(achievementLedger).total+' optional distinctions')+
    challenge('wallet','bulb','Hint credits',credits()+' available')+
    challenge('load-1','box','Sandbox','All tools')+
    challenge('editor','edit','Order editor','Custom contracts')+
    challenge('reuse','duplicate','Reuse a line','Copy a verified layout')+
    '</div><div class="map-section-heading"><h3>Saved game</h3><span>'+esc(profile!.name)+'</span></div>'+
    '<div class="map-challenges">'+btn('saves','Saved games','','outline')+btn('settings','Settings','','outline')+
    btn('title','Save & quit','','outline')+'</div>'+
    '<p class="map-footer">'+profile!.completed+' / '+totalOrders+' orders · ★ '+profile!.stars+' · Puzzle sources every '+tree.cadence+' tick(s)</p>');
}
function branch(d:number,phase=campaignPhase(d)) {
  if(!tree.open[d])return;
  phase=Math.max(0,Math.min(3,phase));
  const names=d<5?['Foundations','Mastery','Pilot plant','Large foundry']:['Foundations','Techniques','Mastery','Foundry'];
  const ranges=d<5?['1–8','9–16','17–24','25–32']:['1–8','9–16','17–24','25–32'];
  const count=visibleRecords.slice(d*32,d*32+32).filter(n=>n!==undefined).length;
  show(domains[d],
    '<div class="branch-toolbar">'+btn('menu','← Campaign','','outline')+'<b>'+count+' / 32 complete</b></div>'+
    '<div class="branch-tabs">'+names.map((label,j)=>btn('branch'+d+'-'+j,
      '<span>'+label+'</span><small>'+ranges[j]+' · '+visibleRecords.slice(d*32+j*8,d*32+j*8+8).filter(n=>n!==undefined).length+'/8</small>','','outline '+(j===phase?'chosen':''))).join('')+'</div>'+
    (tree.foundations[d]===8&&!campaignSynthesis[d]&&phase!==Math.floor(synthesisIndex(d)%32/8)?'<div class="map-resume">'+btn('load'+synthesisIndex(d),'<span><small>Industrial checkpoint</small><strong>Commission '+(d<5?'pilot plant 1':'foundry 1')+'</strong></span> →','','primary')+'</div>':'')+
    '<div class="map-section-heading"><h3>'+names[phase]+'</h3><span>Orders '+ranges[phase]+'</span></div>'+
    levels.slice(d*32+phase*8,d*32+phase*8+8).map((old,k)=>{
      const j=phase*8+k,i=d*32+j,m=activeMission(i,old),locked=!available(i);
      return btn('load'+i,'<b>'+String(j+1).padStart(2,'0')+'</b><span>'+esc(m.name)+'<small>'+
        (locked?esc(lockReason(i)??'Earlier orders required'):(m.foundry?m.lanes!.length+' depots · '+quotaRate(m.industrial!.quotas.reduce((a,b)=>a+b,0))+'/min'+(isCapacityPilot(m)?' · Timed':''):goalHTML(m))+' · ★★★ ≤ '+m.par)+
        '</small></span><em>'+(locked?'Locked':stars(i))+'</em>','','level branch-order '+(i===id?'chosen':'')).replace('<button',locked?'<button disabled':'<button');
    }).join('')+
    '<details class="map-details"><summary>World progression</summary><p>'+
      (tree.foundations[d]<8?'Finish the first eight orders in sequence, then commission the industrial checkpoint.':
      d<5?'The first certified pilot unlocks the next world and the large foundry. Timed machining applies to all eight pilot phases. Mastery orders and the remaining pilot phases are optional. Both industrial sites expand independently; save and reuse blueprint modules between them.':
      'Commission foundry 1 to complete the industrial checkpoint. Techniques and mastery orders are optional; later foundry phases preserve and expand the same site.')+'</p></details>'+
    (d<5?'<details class="map-details"><summary>Related challenges</summary>'+
      (d===0?workshopLink()+labLink():btn('labTab'+(integerSectionCount+d-1),'<b>'+(['n','q','z','P','A','u','f'][d])+'</b><span>'+domains[d]+' Lab<small>Eight variable-input challenges</small></span><em>'+sections[integerSectionCount+d-1].ids.filter(s=>visibleRecords[labIndex(s)]!==undefined).length+' / 8</em>','','lab-link'))+
      industrialLink(d)+'</details>':''));
}
function upgrades(){
  const w=currentResearchWallet(),research=w.owned,p=researchProgress(),earned=researchEarned(p,researchDailyBase()),spent=researchSpent(w),balance=researchBalance(p,w,researchDailyBase()),complete=researchComplete(research),points=researchBreakdown(p,researchDailyBase());
  const licence=(title:string,description:string,unlocked:boolean)=>'<div class="tech-licence"><span><b>'+esc(title)+'</b><small>'+esc(description)+'</small></span><strong class="'+(unlocked?'tech-good':'tech-muted')+'">'+(unlocked?'Unlocked':'Locked')+'</strong></div>';
  const card=(t:typeof technologies[number])=>{
    const owned=research.includes(t.id),problem=researchProblem(t.id,p,w,researchDailyBase()),parents=t.requires.map(r=>technologies.find(x=>x.id===r)!.title);
    return '<article class="tech-node '+(owned?'researched':problem?'locked':'ready')+'"><div class="tech-node-top"><div class="tech-machine-icons">'+t.machines.map(k=>img(k)).join('')+'</div><div><b>'+esc(t.title)+'</b><small>'+t.wins+' campaign wins'+(parents.length?' · '+esc(parents.join(', ')):'')+'</small></div></div><p>'+esc(t.description)+'</p>'+
      (owned?'<div class="tech-status tech-good">✓ Researched · '+w.paid[t.id]+' RP paid</div>':
        problem?'<div class="tech-status tech-muted">'+esc(problem)+' · Price '+t.cost+' RP</div>':btn('research-'+t.id,'Research · '+t.cost+' RP','','primary'))+'</article>';
  };
  const acquired=technologies.filter(t=>research.includes(t.id));
  const pending=technologies.filter(t=>!research.includes(t.id));
  const automatic=logisticsLicences.map(t=>licence(t.title,t.wins+' campaign wins · '+t.description,licenceAllowed(t.id,research,'research',p.campaign)&&t.machines.every(k=>foundationToolAllowed(k,profile?.guidedTools===true,foundationWins())))).join('');
  const foundations=Object.entries(foundationLicences).map(([k,n])=>licence(name(k),'Complete integer order '+n,!profile?.guidedTools||foundationWins()>=n)).join('');
  const controls=controlGroups.map(g=>licence(g.title,g.wins+' campaign wins · '+g.ids.map(k=>k==='compare'?'Five additional Comparator modes':catalog[k][0]).join(', '),p.campaign>=g.wins)).join('')+
    licence('Buffer expansion II','24 campaign wins · 16 slots',p.campaign>=24)+licence('Buffer expansion III','32 campaign wins · 32 slots',p.campaign>=32);
  show('Technology tree',
    (complete?'<div class="output tech-good">✓ Research complete · All four processors unlocked</div>':'<div class="tech-wallet"><div><small>Research points</small><b>'+balance+' RP</b></div><div><small>Research completed</small><b>'+acquired.length+' / '+technologies.length+'</b></div></div>')+
    '<p class="lab-note">'+esc(technologyModeText[technologyMode()])+'</p>'+
    (pending.length?'<div class="tech-branch">'+pending.map(card).join('')+'</div>':'')+
    (acquired.length?'<details class="benchmark-info"><summary>Researched · '+acquired.length+' / '+technologies.length+'</summary><div class="tech-branch">'+acquired.map(card).join('')+'</div></details>':'')+
    '<details class="benchmark-info"><summary>Research account · '+(complete?'history':balance+' RP available')+'</summary>'+
    '<p>Earn points for distinct results, not replays. Every four campaign wins, eight Input Lab or fixed Logistics Lab wins, every standalone industrial or Tooling Workshop phase, every Frontier phase and ten daily wins contribute one point per completed group. Historical points and purchase prices are preserved.</p>'+
    [['Campaign',points.campaign],['Input & fixed logistics labs',points.lab],['Industrial & tooling',points.industrial],['Frontier',points.frontier],['Daily calendar',points.daily]].map(([label,n])=>'<div class="reading"><span>'+label+'</span><b>'+n+' RP</b></div>').join('')+
    '<div class="tech-account">Earned '+earned+' · Spent '+spent+' · Available '+balance+'</div>'+
    (researchRefund(research)?'<p class="lab-note">'+researchRefund(research)+' RP returned from former paid logistics licences.</p>':'')+
    (rewardEconomy().legacy?'<p class="lab-note">Earlier research payments and daily rewards are retained. The new calendar rate applies only to wins earned since the update.</p>':'')+'</details>'+
    '<details class="benchmark-info"><summary>Automatic logistics licences · '+logisticsLicences.filter(t=>licenceAllowed(t.id,research,'research',p.campaign)&&t.machines.every(k=>foundationToolAllowed(k,profile?.guidedTools===true,foundationWins()))).length+'/'+logisticsLicences.length+'</summary><p>Free in laboratories, sandbox and custom orders; campaign and industrial sites unlock by campaign wins.</p>'+automatic+'</details>'+
    '<details class="benchmark-info"><summary>Foundation equipment</summary>'+foundations+'</details>'+
    '<details class="benchmark-info"><summary>Source &amp; control upgrades</summary><p>Puzzle sources use the upgrade from all completed orders. Industrial sources use one item every three ticks. Control upgrades below use campaign wins; industrial sites and laboratories already provide the ordinary control tools.</p>'+
    licence('Source speed II','8 completed orders · Puzzle sources every two ticks',tree.cadence<=2)+
    licence('Source speed III','24 completed orders · Puzzle sources every tick',tree.cadence===1)+controls+'</details>'+
    '<details class="benchmark-info"><summary>Availability by game mode</summary><p>'+esc(technologyModeText.research)+'</p><p>'+esc(technologyModeText.lab)+'</p><p>Sandbox, custom orders and fixed Logistics Lab grant all technologies. Daily challenges use a fixed roster; routing daily challenges include Distributor only among advanced technologies.</p></details>'+
    '<details class="benchmark-info"><summary>Stars and mastery</summary><p>★ Complete. ★★ Meet the two-star limit. ★★★ Match the tested reference. A golden star marks a strictly better result; it adds no progression or research points. Belts, crossings, tunnels, fixed inputs and depots are free.</p></details>'+
    '<div class="actions">'+btn('menu','Factory map','','outline')+btn('backLibrary','Machine library','','outline')+btn('close','Back to floor','','dark')+'</div>');
}
function handleResearch(a:string){
  const match=/^research(-yes)?-([a-zA-Z]+)$/.exec(a);
  if(!match)return false;
  const t=technologies.find(t=>t.id===match[2]);if(!t)return true;
  const p=researchProgress(),w=currentResearchWallet(),problem=researchProblem(t.id,p,w,researchDailyBase()),balance=researchBalance(p,w,researchDailyBase());
  if(problem){toast(problem);upgrades();return true;}
  if(!match[1]){
    show('Research '+t.title+'?','<p>'+esc(t.description)+'</p><div class="output">Research points · '+balance+' → '+(balance-t.cost)+'</div><p>Research is permanent and applies to this saved game.</p><div class="actions">'+btn('scores','Cancel','','outline')+btn('research-yes-'+t.id,'Unlock · '+t.cost+' RP','','primary')+'</div>');
  }else{
    const next=buyResearch(t.id,p,w,researchDailyBase());
    if(next){write('research',next);toast(t.title+' researched');}
    upgrades();
  }
  return true;
}
function currentDepot(lane = focusLane) {
  return depotAt(state.cells, lane) ?? depotAt(state.cells) ?? { x: 5, y: 0 };
}
function jump(lane: number) {
  rememberView();
  focusLane = lane;
  hide();
  closeInspect();
  cancelRelocation();
  const hub = currentDepot(lane);
  cam.s = Math.min(88, Math.max(40, innerWidth / 14));
  cam.x = innerWidth * 0.77 - hub.x * cam.s;
  cam.y = innerHeight * 0.56 - hub.y * cam.s;
  order();
  scaleUI();
}
function carry() {
  if (isRevised() || !mission.lanes || mission.industrial || !visibleOrder(id-1) || !activeMission(id-1,levels[id-1]).lanes) return;
  const prev = read<Save | undefined>(activeOrderKey(id - 1), undefined);
  if(prev?.best===undefined)return;
  const combined = extendPlant(savedLayout(prev) ?? prev.cells, state.cells, false);
  if (!combined) {
    show(
      'No free space',
      '<p>Some tiles overlap, or the combined plant exceeds the construction limit. Clear the destination first or import individual lines.</p>' +
        btn('depots', 'Back to depots', '', 'outline'),
    );
    return;
  }
  const before = snapshot();
  state.cells = combined;
  updateMap(before);
  jump(focusLane);
}
function depots() {
  if(mission.industrial){industrialReport();return;}
  show(
    'Production lines',
    '<p>Each depot needs ' +
      mission.count +
      ' deliveries on this same floor. Select a depot to locate it. Tap its machine, then Move, to relocate it. Editing restarts every counter.</p>' +
      mission
        .lanes!.map((m, i) =>
          btn(
            'jump' + i,
            '<b>D' +
              (i + 1) +
              '</b><span>' +
              m.name +
              '<small>' +
              goalHTML(m) +
              '</small></span><em>' +
              laneCounts[i] +
              '/' +
              mission.count +
              '</em>',
            '',
            'level ' + (focusLane === i ? 'chosen' : ''),
          ),
        )
        .join('') +
      '<div class="actions">' +
      btn('seeAll', 'Show all depots', '', 'dark') +
      btn('reuse', 'Reuse a line', '', 'outline') +
      btn('hint', 'Current hint', '', 'outline') +
      (!isRevised() && visibleOrder(id-1) && activeMission(id-1,levels[id-1]).lanes && visibleRecords[id-1]!==undefined
        ? btn('importPrevious', 'Copy previous plant', '', 'outline')
        : '') +
      '</div>',
  );
}
function reuse() {
  if(mission.logistics){industrialReport();return;}
  const options=levels.map((m,i)=>({m:activeMission(i,m),i})).filter(({i})=>visibleOrder(i));
  const choices=options.map(({m,i})=>{
      const prior=read<Save|undefined>(activeOrderKey(i),undefined);
      if (m.task || m.lanes || m.paired || m.d > mission.d || recordOf(prior)===undefined || i === id) return '';
      return btn('import'+i, '<span>' + m.name + '<small>' + goalHTML(m) +
        ' · ' + (prior?.plan ? 'Best factory · ' + prior.plan.cost : 'Legacy layout · unverified') + '</small></span>', '', 'level');
    })
    .join('');
  show(
    'Reuse a line',
    '<p>Copy the archived best successful layout to ' +
      (mission.lanes ? 'D' + (focusLane + 1) : 'this floor') +
      '. Existing machines stay in place. Legacy saves without an archived plan use their last layout. You can undo the copy.</p>' +
      (choices || '<p>Complete a compatible single-depot order first.</p>'),
  );
}
function importLine(i:number){
  if(!visibleOrder(i))return;
  const m=activeMission(i,levels[i]),source=read<Save|undefined>(activeOrderKey(i),undefined);
  if (!source || !m || m.task || m.d > mission.d || m.lanes || m.paired) return;
  const add = alignLine(savedLayout(source) ?? source.cells, currentDepot());
  const locked=add.find(c=>!canBuild(c.id)||processorProblem(c,mission.d));
  if(locked){toast(catalog[locked.id][0]+' is unavailable in this order');return;}
  if (!add.length || add.some((c) => find(c)) || state.cells.length + add.length > constructionLimit) {
    show(
      'Cannot copy line',
      '<p>Choose a nonempty layout that fits. Clear the destination area or choose another depot.</p>' +
        btn('reuse', 'Other lines', '', 'outline'),
    );
    return;
  }
  const before = snapshot();
  state.cells.push(...add);
  updateMap(before);
  hide();
  if (mission.lanes) jump(focusLane);
  else fit();
}
function cycleDetails(m:Mission){
  const cycle=m.cycle!,n=Math.min(cycle.length,12);
  return '<p class="lab-note">Starts at n = 1 · repeats every '+cycle.length+' terms. Deliver each term in order, continuously.</p><details class="benchmark-info"><summary>'+ (n===cycle.length?'One complete cycle':'First '+n+' terms')+'</summary><div class="terms">'+cycle.slice(0,n).map((v,i)=>'<div><small>'+(i+1)+'</small>'+notation(v,true)+'</div>').join('')+'</div></details>';
}
function streamDetails(m: Mission) {
  return (
    (campaign6213.has(id)&&slot===campaign6213Key(id)?'<p class="lab-note">'+esc(m.goal)+'</p>':'') +
    '<div class="terms">' +
    m.stream!.map((v, i) => '<div><small>' + (i + 1) + '</small>' + notation(v) + '</div>').join('') +
    '</div>'
  );
}

const engineeringWins = () => tree.total - tree.extra;
const researchProgress=()=>({campaign:engineeringWins(),lab:labIds.filter(i=>records[labIndex(i)]!==undefined).length+Number(records[labIndex(107)]!==undefined)+completedAllLogistics(),industrial:records.slice(industrialStart,industrialEnd).filter(n=>n!==undefined).length+records.slice(workshopStart).filter(n=>n!==undefined).length,frontier:growthCredits,daily:Math.max(solvedDays.size,rewardEconomy().peak.days)});
const researchDailyBase=()=>rewardEconomy().base.days;
const currentResearchWallet=()=>researchWallet(read<unknown>('research',[]));
function currentResearch():Research{return currentResearchWallet().owned;}
const technologyMode=():TechnologyMode=>technologyModeFor(id,mission);
const researchPoints=()=>{const w=currentResearchWallet();return researchBalance(researchProgress(),w,researchDailyBase());};
const researchStatus=()=>researchComplete(currentResearch())?'Research complete':researchPoints()+' RP available';
const canArray=()=>arrayAllowed(currentResearch(),technologyMode(),engineeringWins());

const allControl = () => id<0||!!mission.task||!!mission.industrial;
const guidedTools=()=>profile?.guidedTools===true&&id>=0&&id<32&&!mission.industrial&&!mission.task;
const foundationWins=()=>foundationProgress(records);
const canBuildControl = (k:string) => tutorialStage!==undefined?tutorialTools.has(k):foundationToolAllowed(k,guidedTools(),foundationWins())&&(machineTechnology(k)?technologyAllowed(k,currentResearch(),technologyMode(),engineeringWins()):controlUnlocked(k,engineeringWins(),allControl()));
const canBuild=(k:string)=>Object.hasOwn(catalog,k)&&catalog[k][3]<=mission.d&&canBuildControl(k);
// A single catalogue drives both engineering menus. New machine technologies
// automatically gain a shortcut once they are usable in the current mode.
const cycleText=(id:string)=>!mission.processing?'':(['constant','dual','pipeline','program'].includes(id)?'Cycle depends on configuration · ':id==='inv'&&mission.processing===2?'3 ticks (matrix: 4) · ':processingTicks({id},mission)+' tick'+(processingTicks({id},mission)===1?'':'s')+' · ');
const advancedCards = (availableOnly:boolean,logistics=false) => (logistics?logisticsLicences:technologies).flatMap(t=>t.machines.map(k=>{
  const available=canBuildControl(k)&&catalog[k][3]<=mission.d;
  if(availableOnly&&!available)return '';
  const reason=available?'':(technologyMode()==='standard'||technologyMode()==='daily-routing')?'Unavailable in daily challenges · ':!canBuildControl(k)?(logistics?'Automatic licence: ':'Requires research: ')+t.title+' · ':'Locked in this domain · ';
  return btn('pick-'+k,img(k)+'<span>'+esc(catalog[k][0])+'<small>'+esc(reason+cycleText(k)+catalog[k][4])+'</small></span>').replace('<button','<button '+(!available?'disabled':''));
})).join('');
const libraryCore=['add','sub','mul','div','quo','mod','sq','inv','cube','split','cross','test'] as const;
const shortFormula:Record<string,string>={add:'A + B',sub:'A − B',mul:'A × B',div:'A ÷ B',quo:'A div B',mod:'A mod B',sq:'a²',inv:'1/a',cube:'a³',split:'Copy',cross:'Cross',test:'A = B → 0/1'};
const ordinaryMachine=(k:string)=>!['feed','src','hub','belt',...controlIds].includes(k)&&(k!=='lag'||mission.task?.history||id===-1);
const libraryCard=(k:string,compact=false)=>{
  const v=catalog[k],available=v[3]<=mission.d&&canBuildControl(k);
  return btn('pick-'+k,img(k)+'<span>'+esc(v[0])+'<small>'+esc(compact?shortFormula[k]??v[1]:v[2]+' in · '+cycleText(k)+v[4])+'</small></span>',
    esc(v[0]+' · '+cycleText(k)+v[4]),compact?'common-machine':'').replace('<button','<button '+(!available?'disabled':''));
};
const librarySectionTitle=(label:string)=>'<div class="map-section-heading"><h3>'+label+'</h3></div>';
type LibraryTab='math'|'research'|'logistics';
const librarySections=new Set<number>();
function library(replace?:Cell,tab:LibraryTab='math'){
  // Keep the build tools at the top even with every technology unlocked.
  const core=libraryCore.filter(canBuild);
  const hasLogistics=['cross','split',...logisticsLicences.flatMap(t=>t.machines),...controlGroups.flatMap(g=>visibleControlIds(g.ids))].some(canBuild);
  const hasResearch=technologies.some(t=>t.machines.some(canBuild));
  const effectiveTab=tab==='research'&&!hasResearch||tab==='logistics'&&!hasLogistics?'math':tab;
  const tabs=(!hasResearch&&!hasLogistics?'':'<div class="library-tabs">'+
    ([['math','Mathematics'],['research','Research'],['logistics','Logistics & control']] as const).filter(([v])=>v==='math'||v==='research'&&hasResearch||v==='logistics'&&hasLogistics).map(([v,label])=>
      btn('library-'+v,label,'','outline '+(v===effectiveTab?'chosen':''))).join('')+'</div>');
  const entries=(i:number)=>Object.entries(catalog).filter(([k,v])=>v[3]===i&&canBuild(k)&&ordinaryMachine(k)&&!(libraryCore as readonly string[]).includes(k)).map(([k])=>k);
  // Current mathematical family is expanded; older domains are one tap away.
  const math=tabs+librarySectionTitle('Common machines')+'<div class="common-machines">'+core.map(k=>libraryCard(k,true)).join('')+'</div>'+
    (mission.processing?'<p class="library-context">'+processingName(mission)+' · Machine cycle times apply</p>':supportsCapacityTrial(mission)?'<p class="library-context">Normal operation. Capacity trial: Multiply, Quotient and Remainder take two ticks.</p>':'')+
    (entries(mission.d).length?librarySectionTitle(domains[mission.d])+'<div class="grid library-grid">'+entries(mission.d).map(k=>libraryCard(k)).join('')+'</div>':'')+
    domains.map((d,i)=>({d,i,keys:entries(i)})).filter(({i,keys})=>i!==mission.d&&keys.length>0).sort((a,b)=>Number(a.i>mission.d)-Number(b.i>mission.d)||(a.i>mission.d?a.i-b.i:b.i-a.i))
      .map(({d,i,keys})=>'<details class="map-details library-domain" data-domain="'+i+'" '+(librarySections.has(i)&&i<=mission.d?'open':'')+'><summary>'+d+'<small>'+(i>mission.d?'Locked':keys.length+' machines')+'</small></summary><div class="grid library-grid">'+keys.map(k=>libraryCard(k)).join('')+'</div></details>').join('');
  const research=tabs+librarySectionTitle('Mathematical research')+
    '<p class="lab-note">'+esc(technologyModeText[technologyMode()])+'</p>'+
    '<div class="grid library-grid">'+advancedCards(true)+'</div>'+btn('scores','Technology · '+researchStatus(),'','outline');
  const logistic=tabs+librarySectionTitle('Routing & licences')+
    '<div class="grid library-grid">'+['cross','split'].filter(canBuild).map(k=>libraryCard(k)).join('')+advancedCards(true,true)+'</div>'+
    controlGroups.map(g=>({title:g.title,ids:visibleControlIds(g.ids).filter(canBuild)})).filter(g=>g.ids.length).map(g=>librarySectionTitle(g.title)+
      '<div class="grid library-grid">'+g.ids.map(k=>libraryCard(k)).join('')+'</div>').join('');
  show(replace?'Replace machine':'Machine library','<div class="machine-library">'+
    (effectiveTab==='math'?math:effectiveTab==='research'?research:logistic)+
    (!replace?'<div class="library-footer">'+(tutorialStage===undefined?btn('blueprints','Blueprints','','outline')+btn('scores','Technology tree','','outline'):'')+btn('close','Back to floor','','outline')+'</div>':'')+
    '</div>');
  replacing=replace;
  modal.querySelectorAll<HTMLDetailsElement>('.library-domain').forEach(el=>el.addEventListener('toggle',()=>{
    const i=Number(el.dataset.domain);if(el.open&&i<=mission.d)librarySections.add(i);else librarySections.delete(i);
  }));
}
let replacing: Cell | undefined;
function sources(c?: Cell) {
  show(
    c?.id === 'register' ? 'Choose a seed' : 'Choose a source',
    '<p>' +
      (c?.id === 'register'
        ? 'The seed is sent once each time the line starts.'
        : 'Place a source, then drag a belt from its outlet. Tap a placed source to change its value.') +
      '</p><div class="grid sources">' +
      resources(mission.d)
        .map((r) =>
          btn(
            'raw-' + r,
            img('src', r) +
              (r.startsWith('E') || r === 'I' ? notation(simSource(r)) : '<span>' + r + '</span>'),
            r === 'I' || r.startsWith('E') ? r : '',
            (r.startsWith('E') || r === 'I' ? 'basis ' : '') + (r === (c?.res ?? res) ? 'chosen' : ''),
          ),
        )
        .join('') +
      '</div>',
  );
  replacing = c;
}

function closeInspect() {
  selected = undefined;
  $('inspect').hidden = true;
}
function live() {
  if (!selected) return;
  const n = sim.at(selected.x, selected.y),current=$('current');
  if (!n||!current){closeInspect();return;}
  const a = sim.ports(n),
    l = sim.arity(n);
  if (n.id === 'cross') {
    const sides = ['right', 'bottom', 'left', 'top'];
    current.innerHTML = sim
      .outputs(n)
      .map((d) => {
        const back = (d + 2) % 4;
        const item = n.out.get(d) ?? n.input.get(back) ?? n.receivedPorts?.get(back);
        return (
          '<div class="reading"><span>' +
          sides[back] +
          ' → ' +
          sides[d] +
          '</span><b>' +
          (item ? notation(item, true) : '…') +
          '</b></div>'
        );
      })
      .join('');
    return;
  }
  const sides=['right','bottom','left','top'];
  const onSwitch=n.id==='switch',onSelector=n.id==='selector'||n.id==='multiplexer',mux=n.id==='multiplexer';
  const dual=n.id==='dual';
  const dualPorts=dualArity(n)===1?[(n.dir+2)%4]:[(n.dir+3)%4,(n.dir+2)%4];if(n.flip)dualPorts.reverse();
  const displayPorts=dual?dualPorts:onSwitch?[(n.dir+2)%4,(n.dir+3)%4]:onSelector?[(n.dir+3)%4,(n.dir+2)%4,(n.dir+1)%4]:a;
  const reading=machineReading(n,displayPorts),{inputs,waiting,result,outputs}=reading;
  const queued=n.id==='buffer'||n.id==='delay';
  const pipeline=n.id==='pipeline';
  const arrayMode = [...inputs,...waiting,result,...(n.received??[]),...(outputs?.values()??[])].some(v=>v?.k==='m'||v?.k==='row');
  const line = (caption: string, value: string, result = false) =>
    '<div class="reading' +
    (result ? ' result' : '') +
    '"><span>' +
    caption +
    '</span><span class="reading-value">' +
    value +
    '</span></div>';
  const portLabel=(i:number)=>(onSwitch?(i===0?'Data':'C'):String.fromCharCode(65+i))+' · '+sides[displayPorts[i]];
  const rows=(values:(V|undefined)[])=>values.map((v,i)=>line(portLabel(i),v?notation(v,true):'—')).join('');
  const heading=(label:string)=>'<div class="inspect-reading-heading">'+label+'</div>';
  const ports=rows(inputs);
  const allSame=waiting.length>0&&waiting.every((v,i)=>!!v&&!!inputs[i]&&eq(v,inputs[i]!));
  const nextInputs=waiting.some(v=>!!v)?'<div class="inspect-waiting">'+heading(allSame?'Waiting inputs · same values':'Waiting inputs · next operation')+(allSame?'':rows(waiting))+'</div>':'';
  const noResult=reading.error||reading.note?'No output':'—';
  const outputValue=result?notation(result,true):noResult;
  const summary =
    mux&&!a.includes((n.dir+1)%4)?'Connect condition C':mux&&!a.some(d=>d===(n.dir+3)%4||d===(n.dir+2)%4)?'Connect input A or B':!mux&&l > a.length
      ? 'Connect ' + (l - a.length) + ' more input(s)'
      : n.id === 'hub'
        ? n.received
            ?.map((v, i) =>
              line('Received' + (l > 1 ? ' ' + String.fromCharCode(65 + i) : ''), notation(v, true), true),
            )
            .join('') || 'Waiting for delivery'
        : dual?dualModes[n.mode??0].marks.map((mark,i)=>{
          const d=(n.dir+i)%4,v=outputs?.get(d);
          return line(mark+' → '+sides[d],v?notation(v,true):noResult,true);
        }).join(''):line(pipeline?'Calculated result':queued?'Last released':'Output',outputValue,true);
  const extra = isComparison(n.id)?line('Relation',esc(controlSetting('compare',comparisonMode(n)))):mux?line('Selection','C=1 → A · C=0 → B'):n.id==='constant'?line('Formula',esc(constantFormula(n))):onSwitch ? line('C=1 → '+sides[n.dir]+' · C=0 → '+sides[(n.dir+1)%4], '') :
    n.id==='pipeline'?line('Machining slots',((n.queue?.length??0)+n.out.size)+' / 2')+line('Operation',pipelineModes[n.mode??0].name)+(n.queue?.length?line('Next result',Math.max(0,n.queue[0].ready-sim.time)+' tick(s)'):''):n.id==='buffer'||n.id==='delay'?line('Queued',String(n.queue?.length??0)):
    n.id==='counter'?line('Items counted',String(n.sent??0)):
    ['tunnelIn','tunnelOut'].includes(n.id)?line('Partner',sim.tunnelPartner(n)?'('+sim.tunnelPartner(n)!.x+', '+sim.tunnelPartner(n)!.y+')':'Not connected'):
    n.id==='distributor'?line('Routing','Strict round-robin')+((n.activeExits?.length??0)?n.activeExits!.map((d,i)=>line('Outlet '+(i+1),sides[d])).join(''):line('Outlets','Not connected')):
    n.id==='overflow'?line('Routing','Forward first'):
    n.id==='priorityMerger'?line('Routing','Rear input first'):'';
  const ordered=n.id==='hub'?mission.lanes?.[n.lane??0]?.cycle:undefined;
  const next=ordered?line('Next term · n = '+((n.sent??0)+1),notation(ordered[(n.sent??0)%ordered.length],true)):'';
  const busy=n.readyAt!==undefined&&sim.time<n.readyAt;
  const cycle=processingTicks(n,mission,(reading.attempted?inputs:waiting).filter((v):v is V=>!!v));
  const status = (n.err===reading.error?undefined:n.err) || (!n.err&&busy?'Processing · '+(n.readyAt!-sim.time)+' tick(s) remaining':!n.err&&n.out.size ? 'Output blocked' : '');
  const html =
    (displayPorts.length?heading(queued?'Last accepted input':pipeline?'Last calculation':n.id==='hub'?'Last delivery':'Last operation'):'')+
    (n.id === 'hub' && arrayMode && n.received && l === a.length ? '' : ports) +
    summary+
    (reading.note?'<div class="reading-status">'+esc(reading.note)+'</div>':'')+
    (reading.error?'<div class="reading-status error">'+esc(reading.error)+'</div>':'')+
    nextInputs+extra + next + (mission.processing&&!['src','hub','feed','belt','cross','tunnelIn','tunnelOut'].includes(n.id)?line('Cycle',cycle+' tick'+(cycle===1?'':'s')):'') +
    (n.id==='hub'&&mission.lanes?.[n.lane??0]&&!mission.task?line('D'+((n.lane??0)+1)+' needs',goalHTML(mission.lanes[n.lane??0],true)): '')+
    plot(result) +
    (status ? '<div class="reading-status' + (n.err ? ' error' : '') + '">' + esc(status) + '</div>' : '');
  // Do not replace a button under a finger as the next delivery comes in.
  if (current.dataset.last !== html) {
    current.innerHTML = html;
    current.dataset.last = html;
  }
  current.classList.toggle('arrays', arrayMode);
}
function beltControls(c:Cell){
  const sides=['right','bottom','left','top'];
  const options=['Auto','Straight','From '+sides[(c.dir+3)%4],'From '+sides[(c.dir+1)%4]];
  return '<div class="belt-shape" role="group" aria-label="Belt input">'+options.map((label,i)=>
    '<button class="outline" data-a="beltInput'+i+'" aria-pressed="'+((c.mode??0)===i)+'">'+label+'</button>').join('')+'</div>';
}
function inspect(c: Cell) {
  selected = c;
  const n = sim.at(c.x, c.y)!,
    k = c.id;
  const teachSwap=tutorialStage!==undefined&&tutorialLessons[tutorialStage].exercise==='swap'&&k==='sub'&&c.x===0&&c.y===0&&!c.flip;
  const act = (a: string, t: string) => btn(a, t, '', a==='swap'&&teachSwap?'primary':'outline');
  const panel=$('inspect');
  panel.dataset.kind=k;
  panel.innerHTML =
    '<div class="sectiontop"><h2>' +
    (k === 'hub' && c.lane !== undefined
      ? 'Depot D' + (c.lane + 1)
      : k === 'feed'
        ? 'Input ' + esc(stationSymbol(mission.task,c))
        : name(k)) +
    '</h2>' +
    btn('dismiss', svg('close'), 'Close') +
    '</div><div class="inspect-body"><p>' +
    (k==='belt'?'Auto connects nearby outputs. Straight accepts only from behind. A turn accepts only from the chosen side.'
      : k === 'split'
      ? 'Feed from the ' +
        ['left', 'top', 'right', 'bottom'][c.dir] +
        '. Each connected output receives a copy.'
      : k==='feed'&&mission.logistics?(mission.logistics.workshop!==undefined?'Freight station · ':'Fixed freight station · ')+rate60(mission.logistics.sources[c.lane!].pattern)+' crates / 60 ticks · availability '+supplySchedule(mission.logistics.sources[c.lane!].pattern)+' (1 = active).': k==='hub'&&mission.industrial?'Meet this depot’s continuous rate quota, then commission the whole factory.':k==='switch'?'Route Data to the front outlet when C=1, or its clockwise side when C=0. The selected exit must be connected.'
      : k==='selector'?'Select A if C=1, B if C=0. Each operation consumes A, B and C.'
      : catalog[k][4]) +
    '</p><div class="output" id="current"></div>'+
    (k==='buffer'&&!allControl()&&engineeringWins()<32?'<p class="lab-note">Capacity upgrades: 16 slots at 24 campaign wins; 32 at 32.</p>':'')+
    '</div><div class="inspect-controls">'+(k==='belt'?beltControls(c):'')+'<div class="row inspect-actions">' +
    (k === 'src'
      ? act('change', 'Change value')
      : k === 'register'
        ? act('change', 'Seed · ' + (c.res || '1'))
        : isProcessor(k)
        ? act('configureProcessor',k==='constant'?esc(constantFormula(c)):k==='pipeline'?pipelineModes[c.mode??0].name:dualModes[c.mode??0].name)+act('replace','Replace')
      : k === 'program'
          ? act('program', 'Edit · ' + (c.program || ['sq']).map((t) => catalog[t][1]).join(' › '))
          : isComparison(k)
            ? act('configureComparison','Relation · '+esc(controlSetting('compare',comparisonMode(c))))+act('replace','Replace')
            : k!=='belt' && modeCount(k)
            ? act('mode',controlSetting(k,c.mode??0))+act('replace','Replace')
          : k === 'filter'
            ? act('mode', filters[c.mode || 0])
            : k === 'sum'
              ? act('mode', c.mode ? 'Product' : 'Sum') + act('resetAcc', mission.count ? 'Restart batch' : 'Reset')
              : k === 'hub'
                ? tutorialStage!==undefined?'':act(mission.industrial?'industrialReport':mission.task ? 'batch' : 'editor', mission.industrial?'Production lines':mission.task ? 'Batch log' : 'Create order')
                : k === 'feed'
                  ? act(mission.logistics?'industrialReport':'batch', mission.logistics?'Contract rules':'Batch log')
                  : act('replace', 'Replace')) +
    (['tunnelIn','tunnelOut'].includes(k)&&sim.tunnelPartner(c)?act('tunnelPartner','Go to partner'):'')+
    (!mission.logistics||mission.logistics.workshop!==undefined||!isFixed(c)?act('relocate', 'Move'):'') +
    (k !== 'hub' && (!mission.logistics||mission.logistics.workshop!==undefined||!isFixed(c)) ? act('turn', 'Rotate') : '') +
    (!isFixed(c) ? act('remove', 'Remove') : '') +
    (!['cross','switch'].includes(k) && sim.arity(n) === 2 ? act('swap', 'Swap A / B') : '') +
    '</div></div>';
  panel.hidden = false;
  live();
}
function configureComparison(c:Cell){
  const current=comparisonMode(c),unrestricted=allControl(),wins=engineeringWins();
  show('Comparator',
    '<p>Both inputs are consumed. The machine returns 1 when the selected relation is true, or 0 otherwise.</p>'+
    '<div class="comparison-modes">'+comparisons.map((symbol,i)=>{
      const allowed=comparisonUnlocked(i,wins,unrestricted);
      return btn('comparisonMode-'+i,'<b>A '+esc(symbol)+' B</b><small>'+comparisonNames[i]+(!allowed?' · 4 wins':'')+'</small>','','outline '+(i===current?'chosen':'')).replace('<button','<button aria-pressed="'+(i===current)+'" '+(!allowed&&i!==current?'disabled ':''));
    }).join('')+'</div>'+
    '<p class="lab-note">Equality and inequality work with every mathematical object. Ordered relations require rational scalars.'+
    (!comparisonUnlocked(1,wins,unrestricted)?' The five additional relations unlock after 4 campaign wins.':'')+'</p>'+
    btn('cancelComparison','Back to machine','','outline'));
  replacing=c;
}
function configureProcessor(c:Cell){
  const dual=c.id==='dual',pipeline=c.id==='pipeline',modes=processorModes(c.id);
  const sides=['right','bottom','left','top'],a=sides[(c.dir+(c.flip?2:3))%4],b=sides[(c.dir+(c.flip?3:2))%4];
  show(dual?'Dual Processor':pipeline?'Pipeline Processor':'Constant Processor',
    (dual?'<p>Unary modes receive one object from '+sides[(c.dir+2)%4]+'. Binary modes: A · '+a+' · B · '+b+'. Connect both outlets. First result → '+sides[c.dir]+'; second → '+sides[(c.dir+1)%4]+'.</p>':pipeline?'<p>Two internal slots overlap machining. Unary input from '+sides[(c.dir+2)%4]+'. Binary inputs: A · '+a+' · B · '+b+'. FIFO output toward '+sides[c.dir]+'. Processing time per item is unchanged; with steady input, ideal capacity is up to two items per cycle (at most one per tick).</p>':'<p>Choose an unlocked raw resource. The variable input is x; the built-in constant is c. No separate source is needed.</p>')+
    '<label for="processorMode">Operation</label><select id="processorMode">'+modes.map((m,i)=>'<option value="'+i+'" '+(m.domain>mission.d?'disabled ':'')+((c.mode??0)===i?'selected':'')+'>'+m.name+(dual?' · '+('arity' in m?m.arity:2)+' in':pipeline?' · '+('arity' in m?m.arity:1)+' in'+(mission.processing?' · '+(m.name==='Inverse'&&mission.processing===2?'3 ticks (matrix 4)':processingTicks({id:'pipeline',mode:i,program:undefined},mission)+' ticks'):''):'')+'</option>').join('')+'</select>'+
    (!dual&&!pipeline?'<label for="processorConstant">Raw constant</label><select id="processorConstant">'+processorConstants(mission.d).map(r=>'<option value="'+r+'" '+((c.res??constantDefault)===r?'selected':'')+'>'+r+'</option>').join('')+'</select>'+
    '<label for="processorOrder">Operand order</label><select id="processorOrder"><option value="0" '+(!c.flip?'selected':'')+'>x then c</option><option value="1" '+(c.flip?'selected':'')+'>c then x</option></select>':'')+
    '<div class="actions">'+btn('close','Cancel','','outline')+btn('applyProcessor','Apply','','primary')+'</div>');
  replacing=c;
}
function program(c: Cell) {
  const options = Object.keys(catalog).filter(
    (k) =>
      catalog[k][2] === 1 &&
      catalog[k][3] <= mission.d &&
      !['program', 'belt', 'split', 'lag', 'sum', 'filter', 'register', 'delta', 'hub', ...controlIds].includes(k),
  );
  const steps = c.program || ['sq'];
  show(
    'Program machine',
    '<p>Operations run from top to bottom. Empty stages pass the item through.</p>' +
      [0, 1, 2, 3]
        .map(
          (i) =>
            '<label for="stage' +
            i +
            '">Stage ' +
            (i + 1) +
            '</label><select id="stage' +
            i +
            '"><option value="">Pass through</option>' +
            options
              .map(
                (k) =>
                  '<option value="' +
                  k +
                  '" ' +
                  (steps[i] === k ? 'selected' : '') +
                  '>' +
                  catalog[k][0] +
                  '</option>',
              )
              .join('') +
            '</select>',
        )
        .join('') +
      '<div class="actions">' +
      btn('close', 'Cancel', '', 'outline') +
      btn('applyProgram', 'Apply program', '', 'primary') +
      '</div>',
  );
  replacing = c;
}
function snapshot() {
  return cloneCells(state.cells);
}
function updateMap(before: Cell[],cue?:Cue) {
  if(mission.logistics){const issue=floorProblem(mission.logistics,state.cells);if(issue){state.cells=before;sim.cells=before;floorIndexCells=undefined;soundscape.play('warning');toast(issue);return;}}
  const delta=layoutDelta(before,state.cells);
  if (!delta) return;
  if(id===-2&&!home&&!state.dailyAttempted){
    if(slot!=='daily'+todayISO()){
      state.cells=before;sim.cells=before;floorIndexCells=undefined;
      toast('This daily order has expired');return;
    }
    state.dailyAttempted=true;
  }
  // One cue per committed edit (including a long conveyor stroke or block).
  const editCue=cue??(state.cells.length<before.length?'remove':'build');
  undo.push(delta);
  if (undo.length > 60) undo.shift();
  redo = [];
  changed();
  soundscape.play(editCue);
}
function changed() {
  if (state.done) state.cleared = true;
  state.done = false;
  if (mission.count && state.count) {
    state.count = 0;
    toast('Line changed · New batch started');
  }
  rebuild();
  order();
  save();
  tools();
}
function replay(from: LayoutDelta[], to: LayoutDelta[]) {
  cancelRelocation();
  cancelCopy();
  if (!from.length) return;
  state.done = false;
  state.count = 0;
  const delta=from.pop()!;
  const restored=replayLayout(state.cells,delta);
  state.cells=restored.cells;
  to.push(restored.inverse);
  changed();
  soundscape.play('click');
}
function edit(c: Cell, props?: Partial<Cell>, again = false) {
  if(mission.logistics&&mission.logistics.workshop===undefined&&isFixed(c)){toast('Fixed freight terminal');return;}
  if (isFixed(c) && (!props || Object.keys(props).some((k) => k !== 'dir' && k !== 'flip'))) return;
  const index=state.cells.indexOf(c);
  // A stale inspector/reference must never turn splice(-1,1) into a
  // deletion of a completely unrelated tile at the end of the layout.
  if(index<0){floorIndexCells=undefined;closeInspect();hide();return;}
  const before = snapshot();
  if (props) Object.assign(c, props);
  else state.cells.splice(index, 1);
  updateMap(before,props?(props.dir!==undefined?'rotate':'build'):'remove');
  hide();
  if (again){const current=find(c);if(current&&sim.at(current.x,current.y))inspect(current);}
}
function resize() {
  const view=!home?cameraView(cam,screenSize.width,screenSize.height):undefined;
  const r=Math.min(devicePixelRatio,2.25);
  world.width=Math.round(innerWidth*r);world.height=Math.round(innerHeight*r);
  ctx.setTransform(r,0,0,r,0,0);
  screenSize={width:innerWidth,height:innerHeight};
  if(tutorialStage!==undefined){fit();return;}
  if(!home)syncOrderPresentation();
  if(view&&validView(view)){Object.assign(cam,cameraFromView(view,innerWidth,innerHeight));scaleUI();}
  else fit();
}
function mapExpanded(){
  if(mapMode==='hidden')return false;
  if(mapOverride!==undefined)return mapOverride;
  if(mapMode==='always')return true;
  if(mapMode==='off')return false;
  return innerHeight>=490&&(innerWidth>=900||!!mission.lanes||state.cells.length>=65);
}
let miniCache:{factory:Factory;w:number;h:number;r:number;base?:HTMLCanvasElement;projection:MapProjection;terminals:Cell[];errors:Cell[];time:number;viewKey?:string}|undefined;
function refreshMinimap(){
  const panel=$('minimap'),canvas=$('miniCanvas') as HTMLCanvasElement;
  panel.hidden=home||tutorialStage!==undefined||mapMode==='hidden';
  if(panel.hidden){miniProjection=undefined;if(miniCache?.base)releaseCanvas(miniCache.base);miniCache=undefined;return;}
  // Keep the overview above the zoom controls on narrow displays.
  const top=$('zoom').getBoundingClientRect().top;
  panel.style.bottom=Math.max(8,innerHeight-top+7)+'px';
  const open=mapExpanded(),toggle=$('toggleMinimap');
  if(toggle.getAttribute('aria-expanded')!==String(open)||!toggle.innerHTML){
    toggle.setAttribute('aria-expanded',String(open));
    toggle.innerHTML=svg('campaign')+'<span>Minimap</span>'+svg('down');
  }
  canvas.hidden=!open;$('miniLegend').hidden=!open;
  panel.classList.toggle('expanded',open);
  if(!open){miniProjection=undefined;if(miniCache?.base)releaseCanvas(miniCache.base);miniCache=undefined;return;}
  const rect=canvas.getBoundingClientRect(),width=Math.round(rect.width),height=Math.round(rect.height);
  if(width<1||height<1)return;
  const r=Math.min(devicePixelRatio,2);
  if(canvas.width!==Math.round(width*r)||canvas.height!==Math.round(height*r)){
    canvas.width=Math.round(width*r);canvas.height=Math.round(height*r);
    if(miniCache)miniCache.viewKey=undefined;
  }
  const con=canvas.getContext('2d');if(!con||con.isContextLost?.()){miniProjection=undefined;if(miniCache)miniCache.viewKey=undefined;return;}
  con.setTransform(r,0,0,r,0,0);
  if(!miniCache||miniCache.factory!==sim||miniCache.w!==width||miniCache.h!==height||miniCache.r!==r){
    if(miniCache?.base)releaseCanvas(miniCache.base);
    const cells=[...sim.nodes.values()],b=mission.logistics?.bounds,
      projection=mapProjection(b?[...cells,{id:'belt',dir:0,x:b[0],y:b[1]},{id:'belt',dir:0,x:b[2],y:b[3]}]:cells,width,height);
    let base:HTMLCanvasElement|undefined;
    if(!vectorArtActive())try{
      base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height;
      const background=base.getContext('2d');
      if(!background||background.isContextLost?.())throw Error('Minimap cache unavailable');
      background.setTransform(r,0,0,r,0,0);
      drawMinimapBase(background,projection,cells,mission.logistics);
    }catch{if(base)releaseCanvas(base);base=undefined;useVectorArt();}
    miniCache={factory:sim,w:width,h:height,r,base,projection,terminals:cells.filter(c=>c.id==='hub'||c.id==='feed').map(c=>c.id==='feed'?{...c,res:stationSymbol(mission.task,c)}:c),errors:[],time:-1};
  }
  miniProjection=miniCache.projection;
  if(miniCache.time!==sim.time){miniCache.time=sim.time;miniCache.errors=[...sim.nodes.values()].filter(n=>!!n.err);}
  const viewKey=[sim.time,cam.x,cam.y,cam.s,innerWidth,innerHeight,focusLane].join('/');
  if(miniCache.viewKey===viewKey)return;
  if(miniCache.base){
    try{con.drawImage(miniCache.base,0,0,width,height);}
    catch{releaseCanvas(miniCache.base);miniCache.base=undefined;useVectorArt();}
  }
  if(!miniCache.base)drawMinimapBase(con,miniProjection,[...sim.nodes.values()],mission.logistics);
  drawMinimapOverlay(con,miniProjection,miniCache.terminals,cam,innerWidth,innerHeight,focusLane,miniCache.errors);
  miniCache.viewKey=viewKey;
}
function mapNavigate(e:PointerEvent,selectDepot=false){
  if(home||mapMode==='hidden'||!miniProjection)return;
  const rect=$('miniCanvas').getBoundingClientRect(),p=mapPoint(miniProjection,e.clientX-rect.left,e.clientY-rect.top);
  if(selectDepot&&mission.lanes){
    const hub=state.cells.filter(c=>c.id==='hub').sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
    if(hub&&Math.hypot(hub.x-p.x,hub.y-p.y)*miniProjection.scale<=7){
      focusLane=hub.lane??0;order();
    }
  }
  const orderRect=$('order').getBoundingClientRect(),zoomTop=$('zoom').getBoundingClientRect().top;
  const wide=innerWidth>innerHeight&&orderRect.right<innerWidth*.65;
  const x=wide?(orderRect.right+innerWidth)/2:innerWidth*.5;
  const top=wide?$('menu').getBoundingClientRect().bottom+12:orderRect.bottom+10;
  const y=zoomTop>top?(zoomTop+top)/2:innerHeight*.54;
  cam.x=x-p.x*cam.s;cam.y=y-p.y*cam.s;scaleUI();
}
const miniCanvas=$('miniCanvas') as HTMLCanvasElement;
miniCanvas.onpointerdown=e=>{e.preventDefault();miniCanvas.setPointerCapture(e.pointerId);mapNavigate(e,true);};
miniCanvas.onpointermove=e=>{if(miniCanvas.hasPointerCapture(e.pointerId))mapNavigate(e);};
miniCanvas.oncontextmenu=e=>e.preventDefault();
function scheduleView(){
  if(home||!slot)return;
  if(viewTimer!==undefined)clearTimeout(viewTimer);
  const key=prefix+slot;
  viewTimer=window.setTimeout(()=>{viewTimer=undefined;if(!home&&prefix+slot===key&&!gesture?.drag&&!relocating)save();},450);
}
function scaleUI() {
  if (home) return;
  $('percent').textContent = Math.round((cam.s / base) * 100) + '%';
  scheduleView();
  const guide = $('guide');
  const x = cam.x + 2 * cam.s,
    y = cam.y - 0.74 * cam.s;
  guide.hidden = !(
    gap() &&
    x > 70 &&
    x < innerWidth - 70 &&
    y > 110 &&
    y < innerHeight - 60 &&
    !selected &&
    !relocating
  );
  guide.style.left = x + 'px';
  guide.style.top = y + 'px';
  guide.textContent = 'Place a belt here';
}
function gap() {
  return id === 0 && !state.count && !sim.at(2, 0) && !!sim.at(1, 0) && !!sim.at(3, 0);
}
function zoom(f: number, x = innerWidth / 2, y = innerHeight / 2) {
  const s = Math.max(Math.min(cam.s, 8), Math.min(220, cam.s * f));
  cam.x = x + ((cam.x - x) * s) / cam.s;
  cam.y = y + ((cam.y - y) * s) / cam.s;
  cam.s = s;
  scaleUI();
}
function fit() {
  if (home) return;
  if(tutorialStage!==undefined){fitTutorial();return;}
  const anchor = state.cells[0] ?? { x: 0, y: 0 };
  let x1 = anchor.x,
    x2 = anchor.x,
    y1 = anchor.y,
    y2 = anchor.y;
  for (const c of state.cells) {
    x1 = Math.min(x1, c.x);
    x2 = Math.max(x2, c.x);
    y1 = Math.min(y1, c.y);
    y2 = Math.max(y2, c.y);
  }
  if(mission.logistics?.bounds){const b=mission.logistics.bounds;x1=Math.min(x1,b[0]);y1=Math.min(y1,b[1]);x2=Math.max(x2,b[2]);y2=Math.max(y2,b[3]);}
  // Fit around the actual relocated floor, while keeping enough open room
  // to build when a player has only the required terminals.
  const padX = Math.max(0, (10 - (x2 - x1)) / 2),
    padY = Math.max(0, (4 - (y2 - y1)) / 2);
  x1 -= padX;
  x2 += padX;
  y1 -= padY;
  y2 += padY;
  const card = $('order').getBoundingClientRect();
  const top = card.bottom + 10;
  const toolbar = $('tools').getBoundingClientRect().top;
  const bottom = (mission.lanes ? Math.min(toolbar, $('zoom').getBoundingClientRect().top) : toolbar) - 12;
  const mid = (top + bottom) / 2;
  cam.s = Math.max(0.1, Math.min(98, innerWidth / (x2 - x1 + 2.9), (bottom - top) / (y2 - y1 + 1.65)));
  cam.x = innerWidth / 2 - ((x2 + x1) / 2) * cam.s;
  cam.y = mid - ((y1 + y2) / 2) * cam.s - 0.09 * cam.s;
  // A short landscape screen can fit a bigger factory beside the order card.
  if (innerHeight < 480 && (mission.task || mission.lanes)) {
    const lower = $('zoom').getBoundingClientRect().top - (mission.lanes ? 12 : 4);
    const upper = mission.lanes ? card.top + 10 : $('stats').getBoundingClientRect().bottom + 4;
    const width = (mission.lanes ? $('stats').getBoundingClientRect().left - 10 : innerWidth) - card.right;
    const scale = Math.min(98, width / (x2 - x1 + 1.6), (lower - upper) / (y2 - y1 + 1.4));
    if (scale > cam.s) {
      cam.s = scale;
      cam.x = card.right + width / 2 - ((x1 + x2) * scale) / 2;
      cam.y = (upper + lower) / 2 - ((y1 + y2) * scale) / 2;
    }
  }
  scaleUI();
}
type Point = { x: number; y: number };
const grid = ({ x, y }: Point) => ({
  x: Math.round((x - cam.x) / cam.s),
  y: Math.round((y - cam.y) / cam.s),
});
const points = new Map<number, Point>();
let gesture:
  | {
      start: Point;
      prev: Point;
      last: Point;
      drag: boolean;
      pan: boolean;
      del: boolean;
      before?: Cell[];
      draft?: Map<string,Point>;
      holding?: boolean;
      directMove?: Cell;
      pathInlet?: number;
      draftIssue?: string;
      quickBlock?: boolean;
    }
  | undefined;
let pinching = false;
let holdTimer: number | undefined;
function cancelHold() {
  if (holdTimer !== undefined) window.clearTimeout(holdTimer);
  holdTimer = undefined;
}
let floorIndexCells:Cell[]|undefined,floorIndex=new Map<string,Cell>();
const find=(p:Point)=>{
  if(floorIndexCells!==state.cells){floorIndexCells=state.cells;floorIndex=new Map(state.cells.map(c=>[key(c.x,c.y),c]));}
  return floorIndex.get(key(p.x,p.y));
};
function draftTile(p:Point){gesture?.draft?.set(key(p.x,p.y),p);}
function drawDraft(){
  if(!gesture?.draft?.size)return;
  ctx.save();
  const affected=new Map(gesture.draft);
  for(const p of gesture.draft.values())for(let d=0;d<4;d++){
    const q=nextTile(p,d);if(!affected.has(key(q.x,q.y))&&find(q)?.id==='belt')affected.set(key(q.x,q.y),q);
  }
  for(const p of affected.values()){
    const x=cam.x+p.x*cam.s,y=cam.y+p.y*cam.s,r=cam.s*.48;
    if(x+r<0||x-r>innerWidth||y+r<0||y-r>innerHeight)continue;
    const c=find(p),changed=gesture.draft.has(key(p.x,p.y));
    if(c?.id==='belt'){
      const {blocked}=previewConnection(c,find);
      drawBeltPreview(ctx,cam,c,beltPreviewInlets(c,find),blocked,changed);
      continue;
    }
    if(!changed)continue;
    ctx.fillStyle=c?'#b8e3d655':'#e7e9e1eb';ctx.strokeStyle=c?'#16836c':'#bd4837';
    ctx.lineWidth=Math.max(1,cam.s*.035);ctx.fillRect(x-r,y-r,2*r,2*r);ctx.strokeRect(x-r,y-r,2*r,2*r);
    if(c){drawPortFeedback(c);continue;}
    ctx.beginPath();ctx.moveTo(x-r*.5,y-r*.5);ctx.lineTo(x+r*.5,y+r*.5);ctx.moveTo(x+r*.5,y-r*.5);ctx.lineTo(x-r*.5,y+r*.5);ctx.stroke();
  }
  ctx.restore();
}
function place(p: Point, t: string, d = dir) {
  if(t!=='erase'&&!canBuild(t))return;
  if(mission.logistics&&t!=='erase'&&!buildable(mission.logistics,p.x,p.y))return;
  const old = find(p);
  if (t === 'erase') {
    if (old && !isFixed(old)){
      const index=state.cells.indexOf(old);
      if(index<0){floorIndexCells=undefined;return;}
      state.cells.splice(index,1);floorIndex.delete(key(p.x,p.y));draftTile(p);
    }
    return;
  }
  if (old) {
    if (old.id === 'belt' && t === 'belt'&&old.dir!==d){old.dir=d;draftTile(p);}
    return;
  }
  if (state.cells.length >= constructionLimit) {
    toast('Construction limit reached');
    return;
  }
  const newCell={ ...p, id:t,dir:d,res:t==='src'?res:t==='constant'?constantDefault:undefined };
  state.cells.push(newCell);floorIndex.set(key(p.x,p.y),newCell);draftTile(p);
}
let relocating: Point | undefined, previousTool: string | undefined;
function cancelRelocation() {
  if (!relocating) return;
  relocating = undefined;
  $('moveHint').hidden = true;
  tool = previousTool ?? 'pan';
  previousTool = undefined;
  tools();
}
function beginRelocation(c: Cell, held = false) {
  if(mission.logistics&&mission.logistics.workshop===undefined&&isFixed(c)){toast('Fixed freight terminal');return;}
  if (!c || relocating) return;
  cancelCopy();
  closeInspect();
  previousTool = tool;
  tool = 'pan';
  relocating = { x: c.x, y: c.y };
  hover = undefined;
  const title =
    c.id === 'hub' && c.lane !== undefined
      ? 'D' + (c.lane + 1)
      : c.id === 'feed'
        ? 'Input ' + stationSymbol(mission.task,c)
        : name(c.id);
  $('moveHint').textContent =
    'Move ' + title + (held ? ' · Drag and release' : ' · Tap a free tile') + ' · Cancel';
  $('moveHint').hidden = false;
  tools();
  scaleUI();
}
function finishRelocation(p: Point) {
  if (!relocating) return;
  if (sameTile(relocating, p)) {
    cancelRelocation();
    scaleUI();
    return;
  }
  const next = relocateCell(state.cells, relocating, p);
  if (!next) {
    toast('Choose an empty tile');
    return;
  }
  if(mission.logistics&&floorProblem(mission.logistics,next)){toast(floorProblem(mission.logistics,next)!);return;}
  const before = snapshot();
  state.cells = next;
  state.done = false;
  state.count = 0;
  cancelRelocation();
  updateMap(before);
  toast('Moved · Batch restarted');
  scaleUI();
}
function relocationOverlay() {
  if (!relocating) return;
  const draw = (p: Point, bad = false) => {
    ctx.fillStyle = bad ? '#d64c4144' : '#13896545';
    ctx.strokeStyle = bad ? '#b3322b' : '#087b60';
    ctx.lineWidth = 2;
    ctx.fillRect(cam.x + (p.x - 0.5) * cam.s, cam.y + (p.y - 0.5) * cam.s, cam.s, cam.s);
    ctx.strokeRect(cam.x + (p.x - 0.5) * cam.s, cam.y + (p.y - 0.5) * cam.s, cam.s, cam.s);
  };
  draw(relocating);
  if (hover && !sameTile(relocating, hover)) draw(hover, !!find(hover));
}
let copyMode = false,
  movingBlock = false,
  deletingBlock = false,
  deletionArea: {a:Point;b:Point}|undefined,
  quickSelection = false,
  quickArea: {a:Point;b:Point}|undefined,
  corner: Point | undefined,
  blockOrigin: Point | undefined,
  blockSelection: Cell[] = [],
  clipboard: Cell[] = [];
function cancelCopy() {
  copyMode = false;
  movingBlock = false;
  deletingBlock = false;
  deletionArea = undefined;
  quickSelection = false;
  quickArea = undefined;
  corner = undefined;
  blockOrigin = undefined;
  blockSelection = [];
  clipboard = [];
  $('copyHint').hidden = true;
  $('copyHint').classList.remove('delete-prompt');
  for(const a of ['duplicate','moveBlock','deleteBlock']) $('edits').querySelector('[data-a='+a+']')?.classList.remove('dark','delete-active');
}
// Profile-specific reusable production templates, carried across floors and backups.
let pendingBlueprint:{cells?:Cell[];id?:string;name:string}|undefined;
function blueprints():Blueprint[]{
  const saved=read<unknown>('blueprints',[]);
  return validBlueprints(saved)?saved:[];
}
function buildPermissions(){
  return {domain:mission.d,wins:engineeringWins(),allControl:allControl(),history:!!mission.task?.history||id===-1,guidedTools:guidedTools(),foundationWins:foundationWins(),research:currentResearch(),technologyMode:technologyMode()};
}
function blueprintMenu(){
  const list=blueprints();
  show('Blueprint library','<div class="row"><b>'+list.length+' / '+blueprintLimit+'</b>'+btn('captureBlueprint','Capture block','','primary')+'</div>'+
    '<p>Select machinery and belts to save a reusable module. Depots and input stations are excluded; their connections must be rebuilt. Plans belong to this saved game.</p>'+
    (list.length?list.map(b=>{
      const cells=blueprintCells(b),d=dimensions(cells),restriction=blueprintRestriction(cells,buildPermissions());
      return btn('bpView-'+b.id,svg('duplicate')+'<span>'+esc(b.name)+'<small>'+costOf(cells)+' machines · '+d.width+' × '+d.height+' · '+cells.length+' tiles'+(restriction?' · Locked here':'')+'</small></span>','','level blueprint-row');
    }).join(''):'<p class="lab-note">No blueprints yet. Capture your first block or use Copy block and Save blueprint.</p>')+
    '<div class="actions">'+btn('menu','Factory map','','outline')+btn('close','Back to floor','','outline')+'</div>');
}
function blueprintDetail(b:Blueprint){
  const cells=blueprintCells(b),d=dimensions(cells),restriction=blueprintRestriction(cells,buildPermissions());
  show(b.name,'<canvas id="blueprintPreview" width="480" height="230" aria-label="Blueprint layout preview"></canvas>'+
    '<div class="metric-cards"><div><small>Machines</small><b>'+costOf(cells)+'</b></div><div><small>Footprint</small><b>'+d.width+' × '+d.height+'</b></div></div>'+
    '<p>'+cells.length+' occupied tiles · '+cells.filter(c=>c.id==='src').length+' sources</p>'+
    (restriction?'<p class="output industry-fail">'+esc(restriction)+'</p>':'<p class="lab-note">Place any number of copies. Existing machines are never overwritten.</p>')+
    '<div class="actions">'+btn('bpPlace-'+b.id,'Place blueprint','','primary').replace('<button',restriction?'<button disabled':'<button')+
    (canArray()?btn('bpArray-'+b.id,'Place array','','outline').replace('<button',restriction?'<button disabled':'<button'):'')+btn('bpRename-'+b.id,'Rename','','outline')+btn('bpRemove-'+b.id,'Delete','','outline')+btn('blueprints','Library','','outline')+'</div>');
  const canvas=$('blueprintPreview') as HTMLCanvasElement,c=canvas.getContext('2d')!,scale=Math.min(34,448/d.width,202/d.height),left=(canvas.width-d.width*scale)/2,top=(canvas.height-d.height*scale)/2;
  c.fillStyle='#e2e8de';c.fillRect(0,0,canvas.width,canvas.height);
  for(const cell of cells){
    const x=left+cell.x*scale,y=top+cell.y*scale;
    c.fillStyle=cell.id==='belt'||cell.id==='cross'?'#84929a':cell.id==='src'?'#16836f':(isComparison(cell.id)||controlIds.includes(cell.id))?'#637dab':'#ee8548';
    c.fillRect(x+.4,y+.4,Math.max(.5,scale-.8),Math.max(.5,scale-.8));
    if(scale>=8){c.strokeStyle='#21313a';c.lineWidth=Math.max(.7,scale*.065);c.beginPath();c.moveTo(x+scale*.5,y+scale*.5);c.lineTo(x+scale*(.5+.35*dx[cell.dir]),y+scale*(.5+.35*dy[cell.dir]));c.stroke();}
  }
}
function blueprintArrayForm(b:Blueprint){
  if(!canArray())return;
  const cells=blueprintCells(b),d=dimensions(cells),restriction=blueprintRestriction(cells,buildPermissions());
  if(restriction){toast(restriction);return;}
  show('Module array · '+b.name,'<p>Stamp multiple identical, independently configurable modules. Choose a free top-left tile; the entire array is placed or nothing is changed.</p>'+
    '<div class="tech-array-fields"><label>Columns<input id="arrayCols" type="number" min="1" max="8" value="2"></label><label>Rows<input id="arrayRows" type="number" min="1" max="8" value="2"></label><label>Gap (tiles)<input id="arrayGap" type="number" min="0" max="12" value="1"></label></div>'+
    '<div id="arrayReadout" class="output"></div><div class="actions">'+btn('bpView-'+b.id,'Cancel','','outline')+btn('bpStamp-'+b.id,'Choose position','','primary')+'</div>');
  const update=()=>{
    const array=readArray(cells);
    const button=modal.querySelector<HTMLButtonElement>('[data-a="bpStamp-'+b.id+'"]')!;
    button.disabled=!array||state.cells.length+(array?.length??0)>constructionLimit;
    $('arrayReadout').textContent=array?dimensions(array).width+' × '+dimensions(array).height+' · '+costOf(array)+' machines · '+array.length+' tiles'+(button.disabled?' · Floor limit exceeded':''):'Enter 1–8 rows and columns, and a 0–12 tile gap (within the construction limit).';
  };
  for(const name of ['arrayCols','arrayRows','arrayGap'])$(name).addEventListener('input',update);update();
}
function readArray(cells:Cell[]){
  const values=['arrayCols','arrayRows','arrayGap'].map(id=>document.getElementById(id) as HTMLInputElement|null);
  if(values.some(v=>!v||!v.value.trim()))return;
  return blueprintArray(cells,...values.map(v=>Number(v!.value)) as [number,number,number]);
}
function blueprintNameForm(name:string,cells?:Cell[],id?:string){
  pendingBlueprint={cells:cells?cloneCells(cells):undefined,id,name};
  show(id?'Rename blueprint':'Save blueprint',
    '<label for="blueprintName">Blueprint name</label><input id="blueprintName" maxlength="60" value="'+esc(name)+'">'+
    (cells?'<p>'+costOf(cells)+' machines · '+cells.length+' tiles. This saves the selected configuration, not its temporary cargo.</p>':'')+
    '<div class="actions">'+btn('blueprints','Cancel','','outline')+btn('confirmBlueprint','Save','','primary')+'</div>');
  const input=$('blueprintName') as HTMLInputElement;input.focus();input.select();
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();handleBlueprint('confirmBlueprint');}};
}
function rotateClipboard(){
  if(!copyMode||movingBlock||deletingBlock||!clipboard.length)return;
  clipboard=rotateBlock(normalizeBlock(clipboard));
  copyPrompt('Tap to paste · '+clipboard.length+' tiles',true);
  tools();
}
function handleBlueprint(a:string){
  if(a==='blueprints'){pendingBlueprint=undefined;blueprintMenu();return true;}
  if(a==='captureBlueprint'){hide();cancelCopy();dispatch('duplicate');return true;}
  if(a==='rotateBlock'){soundscape.play('rotate');rotateClipboard();return true;}
  if(a==='saveBlueprint'){
    if(!clipboard.length||movingBlock||deletingBlock)return true;
    if(blueprints().length>=blueprintLimit){toast('Blueprint library is full');return true;}
    const captured=normalizeBlock(clipboard);
    blueprintNameForm('Module '+(blueprints().length+1),captured);return true;
  }
  if(a==='confirmBlueprint'){
    const pending=pendingBlueprint,input=$('blueprintName') as HTMLInputElement|null;
    if(!pending||!input)return true;
    const name=input.value.trim();if(!name){input.focus();return true;}
    const list=blueprints();
    try{
      if(pending.id){const b=list.find(b=>b.id===pending.id);if(!b)throw Error('Blueprint no longer exists');b.name=name;}
      else if(pending.cells&&list.length<blueprintLimit)list.push(createBlueprint(Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),name,pending.cells));
      else throw Error('Blueprint library is full');
      if(!validBlueprints(list))throw Error('Blueprint could not be saved');
      write('blueprints',list);pendingBlueprint=undefined;blueprintMenu();
    }catch(e){toast((e as Error).message);}
    return true;
  }
  const action=/^bp(View|Place|Array|Stamp|Rename|Remove|Delete)-([a-z0-9-]+)$/.exec(a);
  if(!action)return false;
  const list=blueprints(),b=list.find(b=>b.id===action[2]);
  if(!b){blueprintMenu();return true;}
  switch(action[1]){
    case 'View':blueprintDetail(b);break;
    case 'Array':blueprintArrayForm(b);break;
    case 'Stamp':{
      if(!canArray())break;
      const cells=readArray(blueprintCells(b)),restriction=cells&&blueprintRestriction(cells,buildPermissions());
      if(!cells||restriction||state.cells.length+cells.length>constructionLimit){toast(restriction||'Array exceeds the construction limit');break;}
      hide();cancelCopy();cancelRelocation();clearFlowOverlay();closeInspect();tool='pan';copyMode=true;clipboard=cells;
      copyPrompt('Tap to stamp array · '+cells.length+' tiles',true);tools();break;
    }
    case 'Rename':blueprintNameForm(b.name,undefined,b.id);break;
    case 'Remove':show('Delete blueprint?','<p>Delete “'+esc(b.name)+'” from this library? Already placed copies stay on their floors.</p><div class="actions">'+btn('bpView-'+b.id,'Cancel','','outline')+btn('bpDelete-'+b.id,'Delete','','dark')+'</div>');break;
    case 'Delete':write('blueprints',list.filter(x=>x.id!==b.id));blueprintMenu();break;
    case 'Place':{
      const cells=blueprintCells(b),restriction=blueprintRestriction(cells,buildPermissions());
      if(restriction){toast(restriction);break;}
      hide();cancelCopy();cancelRelocation();clearFlowOverlay();closeInspect();tool='pan';copyMode=true;clipboard=cells;
      copyPrompt('Tap to paste · '+cells.length+' tiles',true);tools();break;
    }
  }
  return true;
}
function selectQuickArea(a:Point,b:Point){
  quickArea={a,b};corner=undefined;
  const count=blockCells(state.cells,a,b,true).length;
  const removable=blockCells(state.cells,a,b,false).length;
  if(!count){cancelCopy();tools();toast('Empty area');return;}
  copyPrompt(count+' selected tile'+(count===1?'':'s')+
    (removable<count?' · '+(count-removable)+' protected from deletion':'') ,true);
}
function removeSelectedArea(a:Point,b:Point){
  const result=deleteBlock(state.cells,a,b);
  if(!result.removed.length){toast('No removable tiles');return;}
  if(mission.logistics&&floorProblem(mission.logistics,result.cells)){toast(floorProblem(mission.logistics,result.cells)!);return;}
  const before=snapshot();
  state.cells=result.cells;
  cancelCopy();
  updateMap(before,'remove');
  toast(result.removed.length+' tile'+(result.removed.length===1?'':'s')+' removed · Undo available');
  scaleUI();
}
function useQuickArea(action:string){
  if(!quickSelection||!quickArea)return;
  const {a,b}=quickArea;
  if(action==='deleteBlock'){removeSelectedArea(a,b);return;}
  const move=action==='moveBlock',x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);
  const cells=blockCells(state.cells,a,b,move&&(!mission.logistics||mission.logistics.workshop!==undefined));
  if(!cells.length){toast('No eligible tiles');return;}
  quickSelection=false;quickArea=undefined;corner=undefined;
  movingBlock=move;deletingBlock=false;
  blockOrigin={x,y};blockSelection=cells;
  clipboard=cloneCells(cells).map(c=>({...c,x:c.x-x,y:c.y-y}));
  copyPrompt((move?'Click new top-left · ':'Click to paste · ')+clipboard.length+' tiles',true);
  tools();
}
function copyPrompt(message:string,ready=false){
  $('copyHint').classList.toggle('delete-prompt',deletingBlock);
  if(quickSelection){
    $('copyHint').innerHTML='<span>'+esc(message)+'</span><div class="block-prompt-buttons">'+
      (ready?btn('duplicate','Copy (C)','','outline')+btn('moveBlock','Move (T)','','outline')+btn('deleteBlock','Delete (Del)','','delete-confirm'):'')+
      btn('cancelBlock','Cancel','','outline')+'</div>';
    $('copyHint').hidden=false;
    return;
  }
  if(deletingBlock){
    $('copyHint').innerHTML='<span>'+esc(message)+'</span><div class="block-prompt-buttons">'+
      (ready?btn('confirmDeleteBlock','Remove '+blockSelection.length+' tile'+(blockSelection.length===1?'':'s'),'','delete-confirm')+btn('reselectBlock','Reselect','','outline'):'')+
      btn('cancelBlock','Cancel','','outline')+'</div>';
    $('copyHint').hidden=false;
    return;
  }
  $('copyHint').innerHTML='<span>'+esc(message)+'</span><div class="block-prompt-buttons">'+
    (ready&&!movingBlock?btn('rotateBlock','Rotate','','outline')+btn('saveBlueprint','Save blueprint','','outline'):'')+
    (!ready&&!movingBlock?btn('blueprints','Blueprints','','outline'):'')+btn('cancelBlock','Cancel','','outline')+'</div>';
  $('copyHint').hidden=false;
}
function copyAction(p: Point) {
  if(quickSelection)return;
  if(deletingBlock){
    if(deletionArea)return; // Selection locked until confirmation or reselection.
    if(!corner){corner=p;copyPrompt('Tap the opposite corner');return;}
    const a=corner,b=p;
    corner=undefined;
    blockSelection=blockCells(state.cells,a,b,false);
    if(!blockSelection.length){copyPrompt('No removable tiles · Choose a new corner');return;}
    deletionArea={a,b};
    const protectedCount=blockCells(state.cells,a,b,true).length-blockSelection.length;
    copyPrompt(blockSelection.length+' selected tile'+(blockSelection.length===1?'':'s')+
      (protectedCount?' · '+protectedCount+' protected terminal'+(protectedCount===1?'':'s')+' kept':''),true);
    return;
  }
  if (clipboard.length) {
    const before = snapshot();
    if (movingBlock) {
      const offset = {x:p.x-blockOrigin!.x,y:p.y-blockOrigin!.y};
      const next = translateBlock(state.cells,blockSelection,offset);
      if (!next) { hover={...p,id:'pan',dir:0}; toast('Block collides with another tile'); return; }
      if(mission.logistics&&floorProblem(mission.logistics,next)){toast(floorProblem(mission.logistics,next)!);return;}
      state.cells = next;
      cancelCopy();
      updateMap(before);
      tools();
      toast('Block moved · Batch restarted');
      scaleUI();
      return;
    }
    const restriction=blueprintRestriction(clipboard,buildPermissions());
    if(restriction){toast(restriction);return;}
    const next = pasteBlock(state.cells,clipboard,p);
    if (!next) {
      toast('Block does not fit. Choose a free area.');
      return;
    }
    if(mission.logistics&&floorProblem(mission.logistics,next)){toast(floorProblem(mission.logistics,next)!);return;}
    state.cells=next;
    updateMap(before);
    return;
  }
  if (!corner) {
    corner = p;
    copyPrompt('Tap the opposite corner');
    return;
  }
  const x = Math.min(p.x,corner.x),y=Math.min(p.y,corner.y);
  blockOrigin = {x,y};
  blockSelection = blockCells(state.cells,corner,p,movingBlock&&(!mission.logistics||mission.logistics.workshop!==undefined));
  clipboard = cloneCells(blockSelection).map(c=>({...c,x:c.x-x,y:c.y-y}));
  corner = undefined;
  copyPrompt(clipboard.length?(movingBlock?'Tap new top-left · ':'Tap to paste · ')+clipboard.length+' tiles':'Empty area · Choose a new corner',!!clipboard.length);
}
const previewIndexes=new WeakMap<Cell[],FloorPreview<Cell>>();
function previewIndex(cells:Cell[]){
  let index=previewIndexes.get(cells);
  if(!index){index=new FloorPreview(cells);previewIndexes.set(cells,index);}
  return index;
}
function copyOverlay() {
  if (!copyMode) return;
  const p = hover ?? corner;
  const s = cam.s,bounds=viewportTiles(cam,innerWidth,innerHeight);
  const draw = (x:number,y:number,w:number,h:number,bad=false,outline=false) => {
    const left=cam.x+(x-0.5)*s,top=cam.y+(y-0.5)*s;
    if(left>innerWidth||top>innerHeight||left+w*s<0||top+h*s<0)return;
    ctx.fillStyle=bad?'#d64c4144':'#13896545';
    ctx.strokeStyle=bad?'#b3322b':'#087b60';
    ctx.lineWidth=2;
    if(!outline)ctx.fillRect(left,top,w*s,h*s);
    ctx.strokeRect(left,top,w*s,h*s);
  };
  if(quickSelection){
    const area=quickArea??(corner?{a:corner,b:p??corner}:undefined);
    if(area){const {a,b}=area;draw(Math.min(a.x,b.x),Math.min(a.y,b.y),1+Math.abs(a.x-b.x),1+Math.abs(a.y-b.y));}
    return;
  }
  if(deletingBlock){
    if(deletionArea){
      const {a,b}=deletionArea;
      for(const c of previewIndex(blockSelection).visible(bounds))draw(c.x,c.y,1,1,true);
      draw(Math.min(a.x,b.x),Math.min(a.y,b.y),1+Math.abs(a.x-b.x),1+Math.abs(a.y-b.y),true,true);
    }else if(p){
      if(corner)draw(Math.min(p.x,corner.x),Math.min(p.y,corner.y),1+Math.abs(p.x-corner.x),1+Math.abs(p.y-corner.y),true);
      else draw(p.x,p.y,1,1,true);
    }
    return;
  }
  if(movingBlock && blockSelection.length)
    for(const c of previewIndex(blockSelection).visible(bounds)) draw(c.x,c.y,1,1);
  if (!p) return;
  if(corner) draw(Math.min(p.x,corner.x),Math.min(p.y,corner.y),1+Math.abs(p.x-corner.x),1+Math.abs(p.y-corner.y));
  else if(clipboard.length) {
    const allowed = movingBlock ? previewIndex(blockSelection).occupied : undefined;
    for(const c of previewIndex(clipboard).visible(bounds,p.x,p.y)) {
      const x=c.x+p.x,y=c.y+p.y;
      draw(x,y,1,1,!!sim.at(x,y)&&!allowed?.has(key(x,y)));
    }
  } else draw(p.x,p.y,1,1);
}
function tap(p: Point) {
  if (relocating) {
    finishRelocation(p);
    return;
  }
  if (copyMode) {
    copyAction(p);
    return;
  }
  const c = find(p);
  if (c?.id === 'hub' && mission.lanes) {
    focusLane = c.lane ?? 0;
    order();
  }
  if (c && tool !== 'erase') {
    inspect(c);
    scaleUI();
    return;
  }
  closeInspect();
  if (tool === 'pan') return;
  const before = snapshot();
  place(p, tool);
  updateMap(before);
  scaleUI();
}
function stroke(from: Point, to: Point, del: boolean, start: Point) {
  let { x, y } = from;
  while (x !== to.x || y !== to.y) {
    const d = Math.abs(to.x - x) >= Math.abs(to.y - y) ? (to.x > x ? 0 : 2) : to.y > y ? 1 : 3;
    const p = { x, y },
      old = find(p);
    // A belt can leave a multi-output router sideways without moving its inlet.
    if (
      old &&
      !['feed', 'hub', 'belt', 'split', 'distributor', 'cross', 'switch', 'overflow', 'dual'].includes(old.id) &&
      !del &&
      p.x === start.x &&
      p.y === start.y
    )
      {old.dir = d;draftTile(p);}
    const inlet=gesture?.pathInlet??(old?.id==='belt'?beltInlet(old):undefined);
    place(p, del ? 'erase' : 'belt', d);
    const here=find(p);
    if(!del&&here?.id==='belt'&&inlet!==undefined&&inlet!==d){
      const mode=drawnBeltMode(d,inlet);if(here.mode!==mode){here.mode=mode;draftTile(p);}
    }
    x += dx[d]; y += dy[d];
    const end={x,y};
    place(end, del ? 'erase' : 'belt', d);
    if(!del&&gesture){
      gesture.pathInlet=(d+2)%4;
      const belt=find(end);
      if(belt?.id==='belt'&&belt.mode!==1){belt.mode=1;draftTile(end);}
    }
  }
}
world.oncontextmenu = (e) => e.preventDefault();
world.onpointerdown = (e) => {
  heldPanKeys.clear();
  fastTicks = 0;
  e.preventDefault();
  world.setPointerCapture(e.pointerId);
  const p = { x: e.clientX, y: e.clientY };
  points.set(e.pointerId, p);
  hover = !home&&e.button===0&&!copyMode&&!relocating&&tool!=='pan'?{...grid(p),id:tool,dir,res}:undefined;
  if(e.pointerType==='mouse')mouseFloor=p;
  if (points.size > 1) {
    cancelHold();
    if(gesture?.holding)cancelRelocation();
    if(gesture?.quickBlock){cancelCopy();tools();}
    if (gesture?.draft&&gesture.before&&gesture.draft.size) {
      state.cells = gesture.before;sim.cells=state.cells;floorIndexCells=undefined;
    }
    gesture = undefined;
    hover=undefined;
    pinching = true;
    return;
  }
  if(e.pointerType==='mouse'&&e.button===0&&(e.ctrlKey||e.metaKey)){
    cancelRelocation();cancelCopy();closeInspect();clearFlowOverlay();
    copyMode=true;quickSelection=true;corner=grid(p);
    hover={...corner,id:'pan',dir:0};
    gesture={start:p,prev:p,last:corner,pan:false,del:false,drag:false,quickBlock:true};
    copyPrompt('Select block · Drag to opposite corner');tools();
    return;
  }
  const del = !relocating && (e.button === 2 || tool === 'erase');
  gesture = {
    start: p,
    prev: p,
    last: grid(p),
    pan: !del && (tool === 'pan' || e.button === 1 || e.shiftKey),
    del,
    drag: false,
  };
  if(!del&&!relocating&&!copyMode&&tool==='pan'&&e.button===0&&!e.shiftKey){
    const c=find(gesture.last);if(c&&!(mission.logistics&&mission.logistics.workshop===undefined&&isFixed(c)))gesture.directMove=c;
  }
  if (!del && !relocating && !copyMode && e.button === 0 && !e.shiftKey) {
    const chosen = find(gesture.last),
      g = gesture;
    if (chosen&&!gesture.directMove)
      holdTimer = window.setTimeout(() => {
        holdTimer = undefined;
        if (gesture !== g || g.drag || points.size !== 1 || modal.open) return;
        g.holding = true;
        beginRelocation(chosen, true);
        hover = { ...chosen };
      }, 450);
  }
};
world.onpointermove = (e) => {
  if (e.pointerType === 'mouse') mouseFloor = { x: e.clientX, y: e.clientY };
  const p = { x: e.clientX, y: e.clientY },
    g = gesture,
    cell = grid(p);
  if (!points.has(e.pointerId)) {
    if (e.pointerType === 'mouse') hover = { ...cell, id: tool, dir, res };
    return;
  }
  const old = [...points.values()];
  points.set(e.pointerId, p);
  if (pinching) {
    if (points.size === 2) {
      const [a, b] = old,
        [l, r] = [...points.values()],
        dist = (u: Point, v: Point) => Math.hypot(u.x - v.x, u.y - v.y);
      const x = (a.x + b.x) / 2,
        y = (a.y + b.y) / 2;
      zoom(dist(l, r) / Math.max(1, dist(a, b)), x, y);
      cam.x += (l.x + r.x) / 2 - x;
      cam.y += (l.y + r.y) / 2 - y;
      scaleUI();
    }
    return;
  }
  if (!g) return;
  if(g.quickBlock){
    if(quickSelection){hover={...cell,id:'pan',dir:0};g.prev=p;}
    return;
  }
  if (g.holding && relocating) {
    hover = { ...cell, id: 'pan', dir: 0 };
    g.prev = p;
    return;
  }
  if (Math.hypot(p.x - g.start.x, p.y - g.start.y) > 6) {
    g.drag = true;
    cancelHold();
    if(g.directMove&&!relocating){
      beginRelocation(g.directMove,true);
      if(relocating){g.holding=true;hover={...cell,id:'pan',dir:0};g.prev=p;return;}
    }
  }
  if (g.drag) {
    closeInspect();
    if (copyMode && !quickSelection && !clipboard.length && !deletionArea && !e.shiftKey && !g.del) {
      if (!corner) corner = grid(g.start);
      hover = { ...cell, id: 'pan', dir: 0 };
    } else if (copyMode || g.pan || (!g.del && tool !== 'belt')) {
      cam.x += p.x - g.prev.x;
      cam.y += p.y - g.prev.y;
      scaleUI();
    } else if (g.last.x !== cell.x || g.last.y !== cell.y) {
      g.before??=snapshot();g.draft??=new Map();
      stroke(g.last,cell,g.del,grid(g.start));
      g.last=cell;
    }
  }
  g.prev = p;
};
world.onpointerleave = () => { hover = undefined; mouseFloor = undefined; };
world.onpointerup = (e) => {
  cancelHold();
  const g = gesture;
  points.delete(e.pointerId);
  if (!points.size) pinching = false;
  gesture = undefined;
  if (!g) return;
  if(g.quickBlock){
    if(quickSelection&&corner)selectQuickArea(corner,grid({x:e.clientX,y:e.clientY}));
    return;
  }
  if (g.holding && relocating) {
    const p = grid({ x: e.clientX, y: e.clientY });
    if (!sameTile(relocating, p)) finishRelocation(p);
    if (relocating){if(g.directMove){cancelRelocation();scaleUI();}else $('moveHint').textContent = 'Tap a free tile · Cancel';}
    return;
  }
  if (copyMode) {
    if (e.button === 2) {
      dispatch('cancelBlock');
      return;
    }
    if (!g.drag || (!clipboard.length && !deletionArea && !e.shiftKey)) copyAction(grid({ x: e.clientX, y: e.clientY }));
    return;
  }
  if (g.drag) {
    if(g.before&&g.draft?.size){
      const blocked=!g.del&&[...g.draft.values()].some(p=>{const c=find(p);return c?.id==='belt'&&previewConnection(c,find).blocked;});
      updateMap(g.before);
      if(blocked)toast('Belt connection blocked · Check red ports or change the inlet');
    }else scheduleView();
    if(e.pointerType!=='mouse')hover=undefined;
    return;
  }
  if (e.button === 2 && relocating) {
    cancelRelocation();
    scaleUI();
    return;
  }
  if (e.button === 2) {
    const before=snapshot();place(g.last, 'erase');
    updateMap(before);
  } else tap(g.last);
  if(e.pointerType!=='mouse'&&!relocating&&!copyMode)hover=undefined;
};
function interruptFloorGesture(pointerId?:number){
  if(pointerId!==undefined&&!points.has(pointerId))return;
  cancelHold();
  if(gesture?.holding)cancelRelocation();
  if(pointerId===undefined)points.clear();else points.delete(pointerId);
  if(!points.size)pinching=false;
  const g=gesture;gesture=undefined;
  if(g?.quickBlock){cancelCopy();tools();return;}
  if(g?.before&&g.draft?.size)updateMap(g.before);
  else if(g)scheduleView();
}
world.onpointercancel=e=>interruptFloorGesture(e.pointerId);
world.onlostpointercapture=e=>interruptFloorGesture(e.pointerId);
world.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.009 : e.deltaMode ? 0.08 : 0.0015)), e.clientX, e.clientY);
  },
  { passive: false },
);
// Block native page enlargement, not the factory camera. Safari can dispatch
// browser gestures separately from Pointer Events. The world's handlers below
// still receive their events and control the floor's own zoom.
const preventNativeZoom = (e: Event) => {
  if (e.cancelable) e.preventDefault();
};
for (const type of ['gesturestart', 'gesturechange', 'gestureend'])
  document.addEventListener(type, preventNativeZoom, { passive: false });
const preventUIPinch = (e: TouchEvent) => {
  if (e.touches.length > 1 &&
      (home || Array.from(e.touches).some(t => t.target !== world)))
    preventNativeZoom(e);
};
document.addEventListener('touchstart', preventUIPinch, { passive: false });
document.addEventListener('touchmove', preventUIPinch, { passive: false });
document.addEventListener('wheel', (e) => {
  if (e.ctrlKey) preventNativeZoom(e);
}, { passive: false });
let macScale = 1;
for (const type of ['gesturestart', 'gesturechange', 'gestureend'])
  world.addEventListener(
    type,
    (e) => {
      e.preventDefault();
      const ev = e as Event & { scale: number; clientX: number; clientY: number };
      if (type === 'gesturestart') macScale = 1;
      if (type === 'gesturechange' && !pinching && ev.scale > 0) {
        zoom(ev.scale / macScale, ev.clientX || innerWidth / 2, ev.clientY || innerHeight / 2);
        macScale = ev.scale;
      }
    },
    { passive: false },
  );
function editor() {
  const v = lastOutput[0];
  show(
    'Order editor',
    '<p>Capture a depot delivery as an exact target or enter coefficients below. Share the resulting link with another builder.</p><label for="type">Target type</label><select id="type">' +
      [
        'Integer',
        'Rational',
        'Complex · real, imaginary',
        'Polynomial · constant first',
        'Matrix · row by row',
      ]
        .map((s, i) => '<option value="' + i + '">' + s + '</option>')
        .join('') +
      (v && v.k !== 'row' && v.k !== 'f'
        ? '<option selected value="5">Capture · ' +
          (v.k === 'm' ? 'Delivered matrix' : esc(str(v))) +
          '</option>'
        : '') +
      '</select><div id="plain-values"><label for="values">Values separated by commas · fractions allowed</label><input id="values" value="11" maxlength="160"></div><div id="matrix-fields" hidden></div><div id="matrix-preview" hidden></div><label for="copies">Batch size · 1 to 99</label><input id="copies" type="number" min="1" max="99" value="8"><p class="lab-note">Improve your personal machine-count record. Your best successful factory is saved automatically.</p><p id="validation" class="error"></p><div class="actions">' +
      btn('share', 'Create link', '', 'outline') +
      btn('build', 'Play order', '', 'primary') +
      '</div><div id="link"></div>',
  );
  const select = $('type') as HTMLSelectElement,
    box = $('values') as HTMLInputElement;
  const fields = $('matrix-fields'),
    preview = $('matrix-preview');
  fields.innerHTML =
    '<label>Matrix entries · fractions allowed</label>' +
    arrayFrame(
      ['1', '2', '0', '1']
        .map(
          (value, i) =>
            '<input aria-label="Row ' +
            (1 + (i >> 1)) +
            ', column ' +
            (1 + (i % 2)) +
            '" maxlength="98" value="' +
            value +
            '" autocomplete="off" spellcheck="false">',
        )
        .join(''),
    );
  const updateEntries = () => {
    const raw = Array.from(fields.querySelectorAll('input'), (el) => el.value.trim().replaceAll('−', '-'));
    box.value = raw.join(',');
    $('link').innerHTML = '';
    try {
      const coeffs = raw.map((text) => {
        if (!/^[-+]?\d{1,48}(\/\d{1,48})?$/.test(text)) throw Error();
        const [n, d = '1'] = text.split('/');
        return q(BigInt(n), BigInt(d));
      });
      preview.innerHTML = notation(make('m', ...coeffs));
    } catch {
      preview.textContent = 'Enter four integers or fractions with nonzero denominators.';
    }
  };
  fields.oninput = updateEntries;
  const refresh = () => {
    const manual = select.value === '4',
      captured = select.value === '5' && v?.k === 'm';
    $('plain-values').hidden = manual || captured;
    fields.hidden = !manual;
    preview.hidden = !manual && !captured;
    $('link').innerHTML = '';
    $('validation').textContent = '';
    box.disabled = select.value === '5';
    box.value = ['11', '7/5', '3, -2', '4, 10, 6', '1, 2, 0, 1', v ? str(v) : ''][+select.value];
    if (manual) updateEntries();
    if (captured) preview.innerHTML = notation(v);
  };
  select.onchange = refresh;
  refresh();
}
function parseCode(data: string) {
  if (data.length > 1800) throw Error();
  const [d, k, raw, count, par] = JSON.parse(data);
  if (
    !Number.isInteger(d) ||
    d < 0 ||
    d > 4 ||
    !Array.isArray(raw) ||
    !['n', 'c', 'p', 'm', 'sqrt', 'rad', 'angle'].includes(k) ||
    ![count, par].every((x) => Number.isInteger(x) && x >= 1 && x <= 99)
  )
    throw Error();
  if (
    k === 'p'
      ? raw.length < 2 || raw.length > 17
      : raw.length !== ({ n: 1, c: 2, m: 4, sqrt: 1, rad: 3, angle: 2 } as Record<string, number>)[k]
  )
    throw Error();
  const v = make(
    k,
    ...raw.map((x) => {
      if (typeof x !== 'string' || !/^[-+]?\d{1,48}(\/\d{1,48})?$/.test(x.trim())) throw Error();
      const [a, b = '1'] = x.trim().split('/');
      return q(BigInt(a), BigInt(b));
    }),
  );
  if (!d && v.v[0][1] !== 1n) throw Error();
  if (d < ({ n: 0, c: 2, p: 3, m: 4, sqrt: 2, rad: 2, angle: 2 } as Record<string, number>)[k]) throw Error();
  custom = exact(
    'Custom order',
    d,
    v,
    'Combine raw sources to match the exact target. Improve your personal machine-count record.',
    par,
    count,
  );
  customCode = data;
}
function createShare(play: boolean) {
  try {
    const val = (id: string) => ($(id) as HTMLInputElement).value;
    let d = +val('type'),
      k = ['n', 'n', 'c', 'p', 'm'][d],
      raw = val('values').split(',');
    if (d === 5) {
      const v = lastOutput[0];
      k = v.k;
      d = Math.min(4, mission.d);
      raw = v.v.map(([x, y]) => x + '/' + y);
    }
    // Keep the legacy five-field share code so existing links and save keys still work.
    parseCode(JSON.stringify([d, k, raw, +val('copies'), 5]));
    if (play) {
      start(-3);
      return;
    }
    $('validation').textContent = '';
    $('link').innerHTML =
      '<label for="url">Share this order</label><input readonly id="url"><div class="actions">' +
      btn('copy', 'Copy link', '', 'dark') +
      '</div>';
    ($('url') as HTMLInputElement).value =
      location.href.split('#')[0] + '#order=' + encodeURIComponent(customCode);
  } catch {
    $('validation').textContent = 'Check the number of coefficients, denominators and batch size.';
  }
}
function help() {
  if(tutorialStage!==undefined){tutorialHelp();return;}
  show(
    'How to play',
    '<div class="tutorial-entry">'+btn('tutorialStart','Interactive tutorial','','primary')+'<p>Practise construction and controls on a separate training floor. Your saved factory is kept; unfinished batches restart when you return.</p></div>'+
    '<p>Build a line that repeatedly delivers the target to the yellow depot. Wrong shipments reset the delivery streak. A change to the layout or a manual machine reset restarts the batch.</p><h3>1 · Supply</h3><p>Choose Source, select a raw item and tap a free tile. The small triangle marks the outlet. Tap any machine to inspect it, rotate it or change its settings.</p><h3>2 · Connect</h3><p>Select Belt. Drag from a source to a machine, then from the machine to the depot. The drawn preview shows exact corners and travel direction. Dragged segments use the inlet you drew; red marks a blocked connection. Leave at least one tile for each machine. Tap a belt to select Straight or a single side input, or to replace it with a processor. Mint arrows mark fixed inputs. Choose Auto to reconnect nearby outputs.</p><h3>3 · Process</h3><p>Feed different sides for A and B. Facing right, the input order is top, left, bottom. Inspect to swap. Each belt accepts one stream. Place a Crossing where two straight belts meet. Rotate it to align the arrows. Crossings are free. Splitters copy the rear input to connected outputs.</p><h3>4 · Optimize</h3><p>Puzzle sources start at one item per three ticks. Eight completed orders increase their speed, and 24 unlock full speed. Industrial sites use fixed rates for comparable commissioning. An idle line may be waiting for input or backed up. Inspect a red warning to find the cause. The rate measures accepted deliveries over 30 ticks.</p><h3>Control & logistics</h3><p>Merger combines independent streams fairly. Comparator sends 1 if its relation is true, 0 otherwise. In a new campaign equality unlocks after integer order 6; other relations require four campaign wins (all are available in the Input Lab). Equality and inequality accept all mathematical objects; ordered comparisons require rational scalars. Selector consumes A, B and condition C, returning A if C=1 and B if C=0. Multiplexer selects the next item from A or B and consumes only that item and C; an empty inactive input does not block it. Switch routes data to its front outlet for 1, or its clockwise side for 0. Buffer queues items in order; Delay adds ticks; Counter numbers incoming items. Tap the production statistics to benchmark a fixed order independently of its machine-count stars. The Factory report combines Production, Diagnostics and Records. Production prioritizes failing depots and separates measured conditions from live rates. Diagnostics traces actual measured faults and held branches to likely causes; Layout optimization locates disconnected equipment and repeated constant streams. Records preserves verified layouts, machine-count scores and independent engineering distinctions. No report changes your construction or solves the order. Speed is measured on the slowest depot, with separate reliability and compactness distinctions. Choose Diagnose beside a depot after a test to trace missing connections, errors, held outlets and potential capacity limits. Findings that are not established by measurement are explicitly marked Possible. Industrial Contracts also award separate Compact, Supply efficiency and Reserve capacity distinctions.</p><h3>Technology</h3><p>Open the Technology tree from the Factory map. Earn research points by completing distinct campaign, Lab, daily and industrial contracts and Frontier phases. Research mathematical processors permanently in each saved game. Logistics licences unlock automatically without research points. A Constant Processor combines its variable input with one selected raw resource, not an arbitrary number; switch operand order for noncommutative operations. A Dual Processor calculates two results from one object or a pair of objects in one tile, releasing them forward and clockwise. Unary configurations include powers, complex components, matrix transforms and calculus. Pipelined machining unlocks a Pipeline Processor with two internal slots for costly mathematical operations. The two jobs overlap but retain their original machining time and output order; keep the input supplied for a throughput gain. Connect both outlets; a blocked branch eventually stalls the pair. Distributor divides a stream equally, Priority merger favors its rear input, Overflow valve supplies the front first and diverts to its clockwise outlet. Pair a free aligned Tunnel entrance and exit within 12 tiles; inspect either endpoint to see and jump to its partner. Modular construction stamps rectangular arrays of blueprints. The Machine library only shows available tools. Future equipment is listed in the Technology tree. New campaigns progressively unlock basic equipment. Common mathematical machines appear first; Logistics &amp; control has a separate tab. Daily uses a fixed roster independent of research, including Distributor for serial-routing challenges; Input Lab grants free logistics and all researched equipment. Sandbox grants all technologies.</p><h3>Logistics Lab</h3><p>Open Factory map → Logistics Lab. Fixed supply stations emit real freight on availability schedules. Customers have rate, origin, processing, service and sometimes deadline limits. Processed cargo must retain its identity; duplicate copies and manufactured substitutes do not count. Certain contracts commission the same factory under multiple regimes. Commission all customers in three consecutive windows; the four groups unlock in sequence within each group. All advanced logistics machines are available in these trials. Protected sites forbid surface equipment on shaded land and beyond the site boundary. Tunnel endpoints are free in the machine score, but count as occupied tiles.</p><h3>Functions</h3><p>Use X and Exponential to generate exp(kX) for integer rates from −32 to 32. Add or multiply by polynomials. Derivative and Integral act on the whole expression. Integral starts at zero. Compose accepts kX as the inner function of an exponential sum. Differential orders check the identity everywhere and all initial conditions.</p><h3>Achievements</h3><p>Open Achievements from the Factory map. Each distinction can be earned once per current order, daily date or Frontier phase. Complete verified layouts to earn them; achievements do not spend or grant stars, research points or hint credits. Mastery restrictions apply to every configured operation inside advanced processors and Programs. A separate mastered layout is kept even if you later set a cheaper unrestricted record. Restore it from the mastery panel in Factory report → Records. Three-star and below-reference milestones are listed separately from optional distinctions.</p><h3>Hint credits</h3><p>Open the light bulb to check the goal, machine target or balance for free. A hint costs one credit and an advanced hint costs two. Pick either one. Confirm a purchase to keep it permanently in this save. You can still earn all three stars.</p><h3>Daily calendar</h3><p>Open Factory map → Daily calendar. An amber light marks today’s unfinished challenge; a green check marks completion. Start the daily order on its local calendar date by editing the factory or making a shipment. Started orders can be finished or improved later, but dates missed without an attempt are locked. Every four distinct daily wins earn one hint credit; every ten earn one research point. Only the current challenge for each date is playable.</p><h3>Input Lab</h3><p>Open Factory map → Input Lab. Resume your most recent Lab contract at the top, then choose a family and section to browse other challenges. Blue stations send one value per row. Object Lab stations send exact rational, complex, polynomial or matrix objects; use Batch log to inspect the full values. In Mystery Lab, open Ask the box for five free probes. A probe in Mystery Streams accepts a whole sequence. Compare experiments to find the first different input and output, or reuse an input as the starting point for another probe. Check observed cases runs a separate copy of the factory on the public examples and your own probes; it never replaces independent validation. Lag supplies the previous value, starting at zero. Process each row in order and deliver its result to the required depots. Routing Lab groups consecutive items or sends alternate positions to distinct depots; a dash in the batch log means no shipment is due. Tap a station and choose Batch log. Editing restarts the same batch. A new batch keeps your machines and best score. In Streams, each result uses the current and previous rows. Passing the visible batch begins independent certification with exhaustive finite domains or sampled histories and large paired domains. Stars require certification. The light bulb shows the full rules for free.</p><h3>Feedback loops</h3><p>Connect a Register to Add and feed 1 into its other side. Send the sum to a Splitter. Loop one output back to the Register and send the other to the depot. The register supplies the starting value. Any layout change restarts the simulation.</p><h3>Controls</h3><p>Pinch or scroll to zoom the floor. Drag with the hand tool, Shift-drag, or use the arrow keys to pan. Hold an arrow key for continuous movement; combine two directions to move diagonally. Tap or drag on the Minimap (N) to navigate without changing zoom. Its green rectangle shows the current camera view. In Settings → Minimap, select Off to hide the map and its button entirely. With Move selected, drag a machine, belt, depot or input directly to an empty tile; drag empty floor to pan. Tap an item to inspect it. Hold for half a second with other build tools, or use Move (G) in the inspector. You can pan or zoom while choosing the destination, and Undo restores the original position. Copy block (C), Move block (T) and Delete block (D) let you drag a rectangle or tap two opposite corners. For copies and moves, tap the new top-left tile to place the block. Moves can overlap the original area, include depots and inputs, and can be undone. Copies exclude depots and inputs. Delete block highlights the selected tiles in red; choose Remove to confirm the entire edit, or Reselect to choose a different rectangle. Depots and input stations are protected. Undo restores the whole block. Save blueprint names a copied module for reuse across orders. Open Blueprints (P) in the Factory map or the machine library; rotate the selected module with R before pasting. On desktop, hover over a machine or belt (teal outline) and press R to rotate it or Delete / Backspace to remove it. With an empty tile under the mouse, R rotates the build preview. Ctrl-drag (or ⌘-drag) selects a rectangle without changing the build tool. Press Delete / Backspace to remove the selected equipment, C or Ctrl/⌘+C to copy, T or Ctrl/⌘+X to move, or Escape to cancel. Right-click removes a machine; V selects the hand tool, B selects Belt and Space pauses. The order card automatically starts compact in phone landscape; tap the title to expand it. Undo with Ctrl or ⌘ + Z.</p><p>Each game saves its working layouts, camera view and best successful factory in the local database. Use Saved games to rename, duplicate, export or import a game. Restore a verified plan from Settings or the order details. Only current orders appear in progression. Previously earned research and hint credits are retained. Sequence orders, industrial batches and unfinished factories using stateful machines restart on load. Use Factory map to switch games. In foundries, certify all continuous customer quotas, then accept the next contracts to carry your certified floor into the next stage. Earlier depots remain active and selected quotas increase. Sequence clockworks require indefinitely repeated indexed streams, starting at n = 1 independently at each depot. Inspect a depot to see its next required term; a wrong term fails commissioning. Foundries use standard source speed, regardless of campaign upgrades. Industrial machining assigns one or two ticks per mathematical operation; precision machining introduces three-tick division and composition and four-tick matrix inversion. Machine cycles are shown in the library and inspector. Programs add operation times; Dual processors use the slower operation. Ordinary puzzles and Input Lab do not use industrial machining delays. Pilot plants use timed industrial machining in normal production and commissioning. Before expanding, inspect Next phase in the Factory report to see upcoming customers and quota increases. Ordinary machines can meet every contract; research is optional. Earlier industrial layouts are retained but must be recommissioned for current optimization records. In Industrial Frontier, expand one persistent site through ten phases. Each phase keeps every existing depot, adds two new customers and may increase older quotas. Commission all active contracts before expanding. New mathematical tool families unlock with phases. The roadmap preserves checkpoints. Review earlier phases on independent floors, then return to the main factory. In Sandbox all tools are available. The editor can capture an item from the depot. Custom orders have no stars or preset machine target; they keep your personal best successful factory.</p>',
  );
}
function rememberView(){previousView=cameraView(cam,innerWidth,innerHeight);}
function navigateView(view:View){
  rememberView();hide();closeInspect();Object.assign(cam,cameraFromView(view,innerWidth,innerHeight));scaleUI();
}
function navigateTile(x:number,y:number){
  rememberView();hide();closeInspect();
  const orderRect=$('order').getBoundingClientRect(),bottom=$('zoom').getBoundingClientRect().top-10;
  const wide=innerWidth>innerHeight&&orderRect.right<innerWidth*.7;
  const top=wide?$('menu').getBoundingClientRect().bottom+10:orderRect.bottom+10;
  cam.s=Math.max(36,Math.min(76,innerWidth/8));cam.x=(wide?(orderRect.right+innerWidth)/2:innerWidth/2)-x*cam.s;
  cam.y=(bottom>top?(top+bottom)/2:innerHeight*.54)-y*cam.s;
  scaleUI();
}
function factoryNavigator(){
  const view=cameraView(cam,innerWidth,innerHeight),marks=state.viewpoints??[];
  const terminals=state.cells.filter(c=>c.id==='hub'||c.id==='feed').sort((a,b)=>a.id.localeCompare(b.id)||(a.lane??0)-(b.lane??0));
  show('Factory navigator','<div class="actions">'+btn('navOverview','Overview','','outline')+btn('navBuild','Build view','','outline')+
    (previousView?btn('navBack','Previous view','','outline'):'')+'</div><h3>Saved views</h3>'+
    '<div class="nav-input"><input id="viewName" maxlength="24" placeholder="View name" aria-label="View name" value="View '+(marks.length+1)+'">'+btn('navSave','Save view','','primary')+'</div>'+
    (marks.length?marks.map((m,i)=>'<div class="nav-entry">'+btn('navView'+i,'<span>'+esc(m.name)+'</span><small>'+Math.round(m.view.x)+', '+Math.round(m.view.y)+' · '+Math.round(m.view.s/base*100)+'%</small>','','outline')+btn('navDelete'+i,svg('erase'),'Remove saved view','outline')+'</div>').join(''):'<p>No saved views yet.</p>')+
    '<h3>Depots &amp; inputs</h3><div class="nav-terminals">'+terminals.map(c=>btn('navAt'+c.x+','+c.y,'<span>'+(c.id==='hub'?'D'+((c.lane??0)+1):'Input '+esc(stationSymbol(mission.task,c)))+'</span><small>'+c.x+', '+c.y+'</small>','','outline')).join('')+'</div>'+
    '<h3>Go to coordinates</h3><div class="nav-input"><input id="navX" type="number" step="1" value="'+Math.round(view.x)+'" aria-label="Horizontal coordinate"><input id="navY" type="number" step="1" value="'+Math.round(view.y)+'" aria-label="Vertical coordinate">'+btn('navGo','Go','','primary')+'</div>');
}
function handleNavigator(a:string){
  if(a==='navigator'){factoryNavigator();return true;}
  if(a==='navOverview'){rememberView();hide();fit();return true;}
  if(a==='navBuild'){const view=cameraView(cam,innerWidth,innerHeight);navigateTile(Math.round(view.x),Math.round(view.y));return true;}
  if(a==='navBack'){if(previousView)navigateView(previousView);return true;}
  if(a==='navSave'){
    const marks=state.viewpoints??=[],name=($('viewName') as HTMLInputElement).value.trim();
    if(!name||marks.length>=12){toast(!name?'Enter a view name':'Maximum 12 saved views');return true;}
    state.viewpoints=[...marks,{name,view:cameraView(cam,innerWidth,innerHeight)}];save();factoryNavigator();return true;
  }
  if(a==='navGo'||/^navAt-?\d+,-?\d+$/.test(a)){
    const [x,y]=a==='navGo'?['navX','navY'].map(id=>Number(($(id) as HTMLInputElement).value)):a.slice(5).split(',').map(Number);
    if([x,y].every(n=>Number.isSafeInteger(n)&&Math.abs(n)<=1e9)){
      const term=find({x,y});if(term?.id==='hub'){focusLane=term.lane??0;order();}
      navigateTile(x,y);
    }else toast('Enter valid coordinates');
    return true;
  }
  const m=/^nav(View|Delete)(\d+)$/.exec(a);
  if(m){const i=+m[2],marks=state.viewpoints??[];if(marks[i]){if(m[1]==='View')navigateView(marks[i].view);else{state.viewpoints=marks.filter((_,j)=>i!==j);save();factoryNavigator();}}return true;}
  return false;
}
function audioHeader(){
  const b=$('settings');
  b.innerHTML=svg(home?(soundscape.preferences.muted?'muted':'volume'):'settings')+(home?'<span class="audio-header-text">Audio</span>':'');
  b.setAttribute('aria-label',home?'Audio settings':'Settings');
  b.title=home?'Audio settings':'Settings';
}
function factoryMusicPanel(){
  if(home)return '<p class="lab-note">Load a saved game to select its factory soundtrack. The title theme is unchanged.</p>';
  const total=musicReward.goldenHigh,next=factoryTracks.find(t=>t.threshold>total);
  return '<section class="factory-music"><div class="row"><h3>Factory soundtrack</h3><span class="music-gold">'+svg('star')+' '+total+' Golden stars</span></div>'+
    '<p class="lab-note">'+(next?(next.threshold-total)+' more to unlock '+esc(next.title)+'.':'All factory songs unlocked.')+' Earn one golden star per distinct contract by beating its three-star reference.</p>'+
    '<div class="music-tracks">'+factoryTracks.map(t=>{
      const locked=t.threshold>total,selected=t.id===musicReward.selected;
      return '<button type="button" class="music-track '+(selected?'chosen':'')+'" data-a="musicTrack-'+t.id+'" aria-pressed="'+selected+'"'+(locked?' disabled':'')+'><span class="music-track-name"><b>'+esc(t.title)+'</b><small>'+esc(t.description)+'</small></span><span class="music-track-status">'+(locked?svg('star')+' '+t.threshold:selected?'✓ Selected':'Select')+'</span></button>';
    }).join('')+'</div></section>';
}
function renderAudioDiagnostics(){
  const output=document.getElementById('audioEngineStatus');
  if(!output)return;
  const status=soundscape.status;
  const engine:Record<string,string>={muted:'Sound disabled',hidden:'Paused in background',unavailable:'Audio engine unavailable',
    waiting:'Waiting for a tap',suspended:'Suspended · Tap Test or Restart audio',interrupted:'Interrupted · Tap Restart audio',
    closed:'Closed · Tap Restart audio',running:'Running'};
  const names:Record<string,string>={off:'Off',scheduled:'Playback scheduled',ready:'Ready',loading:'Loading…',unavailable:'Unavailable',waiting:'Waiting'};
  const text='Engine: '+(engine[status.engine]??status.engine)+' · Music: '+names[status.soundtrack]+' · Effects: '+names[status.effects];
  if(output.textContent!==text)output.textContent=text;
  const test=document.getElementById('audioTestStatus');
  if(test&&test.textContent!==status.test){test.textContent=status.test;test.hidden=!status.test;}
}
function audioSettings(){
  const p=soundscape.preferences;
  const labels:Record<AudioChannel,string>={music:'Music',effects:'Sound effects',ambience:'Factory ambience'};
  const sliders=(['music','effects','ambience'] as AudioChannel[]).map(k=>
    '<label class="audio-control"><span><b>'+labels[k]+'</b><output id="audio-value-'+k+'">'+p[k]+'%</output></span>'+
    '<input aria-label="'+labels[k]+'" type="range" min="0" max="100" step="1" value="'+p[k]+'" data-audio="'+k+'"></label>').join('');
  show('Audio settings',
    '<div class="audio-master">'+btn('audioMute',svg(p.muted?'muted':'volume')+'<span>Sound · '+(p.muted?'Off':'On')+'</span>','','outline '+(p.muted?'':'chosen'))+'</div>'+
    factoryMusicPanel()+
    '<div class="audio-mixer">'+sliders+'</div>'+
    '<div class="actions audio-preview">'+btn('audioPreviewEffects','Test effects','','outline')+
    btn('audioPreviewAmbience','Test ambience','','outline')+'</div>'+
    '<p class="lab-note">Sound starts after your first interaction. Ambience follows visible production and quiets when paused. Volume and mute settings apply to all saved games on this device. Song selection and unlocks belong to each saved game.</p>'+
    '<section class="audio-diagnostics"><h3>Audio status</h3><p id="audioEngineStatus" role="status"></p><p id="audioTestStatus" role="status" hidden></p>'+
    btn('audioRestart','Restart audio','','outline')+'</section>'+
    '<section class="offline-audio"><h3>Offline audio</h3><p id="offlineAudioStatus" role="status"></p>'+
    btn('audioDownload','Download missing audio','','outline')+'</section>'+
    '<div class="actions">'+btn('audioReset','Reset audio defaults','','outline')+btn(home?'close':'settings',home?'Done':'Back to settings','','primary')+'</div>');
  renderAudioDiagnostics();renderOfflineAudio();
  void checkOfflineAudio(false);
}
function setAudio(patch:Partial<typeof soundscape.preferences>){
  soundscape.update({...soundscape.preferences,...patch});
  writeAudioPreferences(audioStorage,soundscape.preferences);
  soundscape.activate();
  audioHeader();renderAudioDiagnostics();
}
function settings() {
  if(home){audioSettings();return;}
  show(
    'Workshop settings',
    '<p>Version ' +
      version +
      ' · ' +
      '<span id="storageStatus">'+esc(dataStore.status)+'</span>' +
      '</p><div class="actions">' +
      btn('audioSettings', 'Audio · '+(soundscape.preferences.muted?'Off':'On'), '', 'outline') +
      btn('labels', 'Labels · ' + (labels ? 'On' : 'Off'), '', 'outline') +
      btn('graphicsSettings','Graphics · '+({auto:'Auto',full:'Full',economy:'Economy'}[graphics]),'','outline') +
      btn('navigator','Factory navigator','','outline') +
      btn('minimapSettings','Minimap · '+({auto:'Auto',always:'Expanded',off:'Collapsed',hidden:'Off'}[mapMode]??'Auto'),'','outline') +
      btn('manual', 'Save now', '', 'outline') +
      btn('saves','Saved games','','outline') +
      btn('exportCurrent','Export backup','','outline') +
      '</div><h3>Best factory</h3>' +
      (state.plan ? '<p>'+(mission.industrial&&!timingCurrent(state.production,mission)?'Previous regime · recommission required · ':'Saved successful layout · ') + state.plan.cost + ' machines' +
        (state.plan.certified ? ' · Lab certified' : '') + '.</p>' +
        btn('bestFactory','Restore best factory','','outline') :
        '<p>' + (state.best!==undefined ? 'Your historical score is preserved. Complete the order again to archive a verified factory.' : 'Complete this order to save its best factory automatically.') + '</p>') +
      '<h3>Production</h3>'+btn('production','Factory report','','outline')+btn('scores','Technology tree','','outline')+btn('blueprints','Blueprints','','outline')+(id===growthId?btn('growthMenu','Frontier roadmap','','outline'):'')+
      '<h3>Current floor</h3><p>Reset restores the original layout and terminal positions. Clear removes production equipment and keeps inputs and depots where you placed them. Both keep your best score.</p><div class="actions">' +
      btn('reset', 'Reset layout', '', 'outline') +
      btn('clear', 'Clear floor', '', 'outline') +
      '</div><div class="actions">' +
      btn('menu', 'Game modes', '', 'dark') +
      btn('help', 'How to play', '', 'outline') +
      '</div>',
  );
}
function dispatch(a: string) {
  if(a==='tutorialStart'){beginTutorial();return;}
  if(tutorialStage!==undefined){
    if(a==='tutorialReset'){openTutorialLesson(tutorialStage);return;}
    if(a==='tutorialNext'){if(state.done){if(tutorialStage+1<tutorialLessons.length)openTutorialLesson(tutorialStage+1);else exitTutorial();}return;}
    if(a==='tutorialExit'||a==='menu'||a==='title'){exitTutorial();return;}
    if(a==='help'||a==='settings'||a==='production'||a==='hint'||a==='navigator'){tutorialHelp();return;}
    // Training is deliberately isolated from all save, research, hint, blueprint,
    // order and profile actions. Construction and view controls remain real.
    if(!/^(?:speed[124]|raw-[123]|pick-(?:add|sub|belt|src)|beltInput[0-3]|audio.*)$/.test(a)&&
       !['close','dismiss','pan','belt','src','add','sub','more','rotate','erase','change','replace','turn','remove','relocate','cancelRelocation','swap','undo','redo','pause','plus','minus','fit','seeAll','install','update'].includes(a))return;
  }
  if(expireDailyIfNeeded())return;
  if(/^discardRecovery:\d+$/.test(a)){
    const i=+a.split(':')[1];if(!dataStore.recoveries[i])return;
    show('Discard recovery record?','<p>This permanently removes the retained interrupted data from this device. Your saved games remain unchanged.</p><div class="actions">'+btn('recoveryReview','Cancel','','outline')+btn('confirmDiscardRecovery:'+i,'Discard','','dark')+'</div>');return;
  }
  if(/^confirmDiscardRecovery:\d+$/.test(a)){
    const i=+a.split(':')[1];
    if(!dataStore.dismissRecovery(i)){toast('Recovery record changed · Reload to review');return;}
    reviewRecovery();return;
  }
  if(a.startsWith('recoverCopy:')){
    const match=/^recoverCopy:(\d+):(mf:1:|mf:save:[a-z0-9]+:)$/.exec(a);
    if(match)void recoverCopy(+match[1],match[2]);return;
  }
  if(a==='audioSettings'){audioSettings();return;}
  if(a.startsWith('musicTrack-')){
    if(!home){const choice=selectSong(musicReward,a.slice(11));if(choice){musicReward=choice;write('music',musicReward);soundscape.setFactoryTrack(choice.selected);soundscape.activate();}}
    audioSettings();return;
  }
  if(a==='audioDownload'){void checkOfflineAudio(true);return;}
  if(a==='audioMute'){setAudio({muted:!soundscape.preferences.muted});audioSettings();return;}
  if(a==='audioReset'){setAudio({...audioDefaults});audioSettings();return;}
  if(a==='audioRestart'){soundscape.restart();renderAudioDiagnostics();return;}
  if(a==='audioPreviewEffects'){soundscape.test('effects');renderAudioDiagnostics();return;}
  if(a==='audioPreviewAmbience'){soundscape.test('ambience');renderAudioDiagnostics();return;}
  if(a==='achievements'){achievementMenu();return;}
  const awardPage=/^achievementDetail(\d+)-(\d+)$/.exec(a);
  if(awardPage){achievementDetail(Number(awardPage[1]),Number(awardPage[2]));return;}
  if(handleNavigator(a))return;
  if(a==='toggleHUD'){if(shortLandscape()){landscapeHUD=!landscapeHUD;write('landscapeHUD',landscapeHUD);}else{compactHUD=!compactHUD;write('compactHUD',compactHUD);}syncOrderPresentation();scaleUI();return;}
  if(/^graphics-(auto|full|economy)$/.test(a)){graphics=a.slice(9) as Graphics;write('graphics',graphics);settings();return;}
  if(a==='graphicsSettings'){
    show('Graphics','<p>Rendering options only. Production speed and exact mathematics are unchanged.</p><div class="minimap-options">'+
      ([['auto','Auto','Cached machine art and adaptive detail on broad views'],['full','Full','Original vector rendering at all normal zoom levels'],['economy','Economy','30 fps and simpler distant views']] as const).map(([m,title,desc])=>btn('graphics-'+m,'<span><b>'+title+'</b><small>'+desc+'</small></span><em>'+(graphics===m?'✓':'')+'</em>','','level '+(graphics===m?'chosen':''))).join('')+'</div>'+btn('settings','Back to settings','','outline'));return;
  }
  fastTicks = 0;
  const c = selected!;
  if(a.startsWith('optAt')||a.startsWith('batchFaultAt')){
    const [x,y]=a.slice(a.startsWith('optAt')?5:12).split(',').map(Number),cell=find({x,y});if(!cell)return;
    hide();closeInspect();cam.s=Math.min(75,Math.max(45,innerWidth/10));
    const top=$('order').getBoundingClientRect().bottom+10,bottom=$('zoom').getBoundingClientRect().top-10;
    cam.x=innerWidth*.58-x*cam.s;cam.y=(bottom>top?(top+bottom)/2:innerHeight*.53)-y*cam.s;
    inspect(cell);scaleUI();return;
  }
  if (a === 'guide' && copyMode) {
    cancelCopy();
    tools();
  }
  if (a === 'importPrevious') {
    carry();
    return;
  }
  if (navigateDaily(a)) return;
  if(/^minimap-(auto|always|off|hidden)$/.test(a)){mapMode=a.slice(8) as typeof mapMode;mapOverride=undefined;write('minimap',mapMode);refreshMinimap();settings();return;}
  if(handleResearch(a)||handleFoundry(a)||handleGrowth(a)||handleBlueprint(a)||handleEngineering(a)||handleLoadTrial(a)||handleFlow(a))return;
  if (a.includes(':')) {
    profileAction(a);
    return;
  }
  if(/^labGroup[0-2]$/.test(a)){const group=Number(a.slice(8)),section=labGroupSection(group,resumeLab(),labSolved);if(section!==undefined)labMenu(section);return;}
  if(/^labTab\d+$/.test(a)){labMenu(Number(a.slice(6)));return;}
  const branchAction=/^branch(\d+)(?:-([0-3]))?$/.exec(a);
  if(branchAction){branch(Number(branchAction[1]),branchAction[2]===undefined?undefined:Number(branchAction[2]));return;}
  if (a.startsWith('jump')) {
    jump(+a.slice(4));
    return;
  }
  if (a.startsWith('import')) {
    importLine(+a.slice(6));
    return;
  }
  if(/^logisticsTab[0-4]$/.test(a)){logisticsMenu(Number(a.slice(-1)));return;}
  if (a.startsWith('load')) {
    start(+a.slice(4));
    return;
  }
  if (a.startsWith('speed')) {
    setSpeed(+a.slice(5));
    return;
  }
  if(a.startsWith('comparisonMode-')){
    const item=replacing,mode=Number(a.slice('comparisonMode-'.length));
    if(!item||!isComparison(item.id)||find(item)!==item)return;
    const current=comparisonMode(item);
    if(mode!==current&&!comparisonUnlocked(mode,engineeringWins(),allControl()))return;
    replacing=undefined;
    if(mode===current){hide();inspect(item);}else edit(item,comparisonChoice(mode),true);
    return;
  }
  if (a.startsWith('pick-') || a.startsWith('raw-')) {
    const raw = a.startsWith('raw-'),
      v = a.split('-')[1];
    if(!raw&&(!Object.hasOwn(catalog,v)||catalog[v][3]>mission.d||!canBuildControl(v)))return;
    if(raw&&!resources(mission.d).includes(v))return;
    if (replacing)
      edit(replacing, raw ? { res: v } : { id: v, mode: 0, flip: false, program: undefined, res: v==='constant'?constantDefault:undefined });
    else {
      if (raw) res = v;
      choose(raw ? 'src' : v);
    }
    replacing = undefined;
    return;
  }
  switch (a) {
    case 'title':
      title();
      return;
    case 'new':
      nameForm();
      return;
    case 'saves':
      saveList();
      return;
    case 'reuse':
      reuse();
      return;
    case 'seeAll':
      hide();
      fit();
      return;
    case 'depots':
      depots();
      return;
    case 'logistics':
      logisticsMenu();return;
    case 'industry':
      industrialMenu();
      return;
    case 'industrialReport':
      industrialReport();
      return;
    case 'lab':
      labMenu();
      return;
    case 'runBatch':
      if (certification?.issue || (sim.batch?.failure && mission.task?.box)) rebuild();
      if (certification && !certification.issue && !state.done) {
        hide();
        if (!speed) setSpeed(lastSpeed);
        return;
      }
      if (!sim.batch || sim.batch.complete || sim.batch.failure) return;
      hide();
      fastTicks = state.cells.length * 2 + Math.max(120, mission.count * 6);
      toast('Fast-forward · Tap pause to stop');
      if (!speed) setSpeed(lastSpeed);
      return;
    case 'batch':
      showBatch();
      return;
    case 'reroll':
    case 'rerun':
      if (!mission.task) return;
      if (a === 'reroll' && id !== -2) state.seed = randomSeed();
      dispatch('opt');
      return;
    case 'retryStream':
      rebuild();
      order();
      return;
    case 'relocate':
      beginRelocation(c);
      break;
    case 'cancelRelocation':
      cancelRelocation();
      break;
    case 'cancelBlock':
      cancelCopy();
      tools();
      break;
    case 'reselectBlock':
      if(deletingBlock){deletionArea=undefined;blockSelection=[];corner=undefined;hover=undefined;copyPrompt('Delete block · Drag or tap corners');}
      break;
    case 'confirmDeleteBlock': {
      if(!copyMode||!deletingBlock||!deletionArea)return;
      removeSelectedArea(deletionArea.a,deletionArea.b);
      break;
    }
    case 'deleteBlock':
    case 'moveBlock':
    case 'duplicate': {
      if(quickSelection){useQuickArea(a);return;}
      cancelRelocation();
      const move = a === 'moveBlock', del=a==='deleteBlock', active=copyMode && movingBlock===move && deletingBlock===del;
      cancelCopy();
      if (!active) {
        closeInspect();
        tool = 'pan';
        copyMode = true;
        movingBlock = move;
        deletingBlock = del;
        clearFlowOverlay();
        copyPrompt((del?'Delete block':move?'Move block':'Copy block')+' · Drag or tap corners');
      }
      tools();
      break;
    }
    case 'menu':
      menu();
      break;
    case 'help':
      help();
      break;
    case 'settings':
      settings();
      break;
    case 'labels':
      labels = !labels;
      write('labels', labels);
      settings();
      break;
    case 'toggleMinimap':
      if(mapMode==='hidden'){toast('Minimap is off · Enable it in Settings');return;}
      mapOverride=!mapExpanded();refreshMinimap();return;
    case 'minimapSettings':
      show('Minimap','<p>Choose how the overview appears on the factory floor. This preference is saved with your game.</p><div class="minimap-options">'+
        ([['auto','Auto','Expand automatically when useful'],['always','Expanded','Always show the map'],['off','Collapsed','Only show the minimap button'],['hidden','Off','Hide both the map and its button']] as const).map(([m,title,desc])=>btn('minimap-'+m,'<span><b>'+title+'</b><small>'+desc+'</small></span><em>'+(mapMode===m?'✓':'')+'</em>','','level '+(mapMode===m?'chosen':''))).join('')+'</div>'+btn('settings','Back to settings','','outline'));
      return;
    case 'mapMode':
      mapMode=mapMode==='auto'?'always':mapMode==='always'?'off':mapMode==='off'?'hidden':'auto';
      mapOverride=undefined;write('minimap',mapMode);refreshMinimap();settings();return;
    case 'manual':
      save();
      dataStore.checkpoint();refreshStorageStatus();
      void dataStore.flushWithin(8000).then(ok=>toast(ok?'Workshop saved':'Save not confirmed · Keep this page open or export a backup'));
      break;
    case 'exportCurrent':
      if(profile)downloadProfile(profile);
      break;
    case 'importBackup':
      ($('backupInput') as HTMLInputElement).click();
      break;
    case 'confirmImport': {
      const backup=pendingImport;pendingImport=undefined;
      if(backup)void copyProfile(backup,' (imported)');
      break;
    }
    case 'protectSaves':
      void navigator.storage?.persist?.().then(ok=>toast(ok?'Persistent storage granted':'Browser did not grant protection · Keep backups')).catch(()=>toast('Storage protection unavailable'));
      return;
    case 'recoveryReview':
      reviewRecovery();return;
    case 'exportRecovery':
      exportRecovery();return;
    case 'retryStorage':
      location.reload();
      break;
    case 'storeWarning':
      if(dataStore.mode==='blocked')location.reload();else saveList();
      break;
    case 'bestFactory':
      if (!state.plan) return;
      show('Restore best factory?',
        '<p>Load the saved layout of ' + state.plan.cost +
        ' machines, including its depot and input positions. '+(mission.industrial&&!timingCurrent(state.production,mission)?'The earlier certificate does not establish current performance. Recommission after restoring. ':'')+'The current floor will be replaced; Undo can restore it. A new test starts.</p><div class="actions">' +
        btn('report-records','Cancel','','outline') + btn('restoreBest','Restore','','primary') + '</div>');
      return;
    case 'masteryFactory':
      if(!state.masteryEvidence||!validMasteryEvidence(mission,slot,state.masteryEvidence))return;
      show('Restore mastered factory?', '<p>Load the verified mastery layout of '+state.masteryEvidence.plan.cost+
        ' machines. Your personal best and earned stars stay unchanged. Undo can restore the working floor.</p><div class="actions">'+
        btn('report-records','Cancel','','outline')+btn('restoreMastery','Restore','','primary')+'</div>');
      return;
    case 'restoreMastery':
    case 'restoreBest': {
      const mastery=a==='restoreMastery';
      const cells = mastery?state.masteryEvidence&&validMasteryEvidence(mission,slot,state.masteryEvidence)?unpack(state.masteryEvidence.plan.tiles!):undefined:savedLayout(state);
      if (!cells) return;
      const before = snapshot();
      state.cells = cells;
      cancelCopy();
      cancelRelocation();
      hide();
      if(JSON.stringify(before)!==JSON.stringify(cells)) updateMap(before);
      else { state.done=false; state.count=0; rebuild(); order(); save(); }
      fit();
      toast((mastery?'Mastered factory':'Best factory')+' restored · Batch restarted');
      break;
    }
    case 'reset':
    case 'clear':
      show(
        a === 'clear' ? 'Clear this floor?' : 'Reset this floor?',
        '<p>This starts a new batch. Your best score will be kept.'+(id===growthId?' Your current phase and all certified checkpoints will remain unlocked.':'')+'</p><div class="actions">' +
          btn('close', 'Cancel', '', 'outline') +
          btn(a === 'clear' ? 'clearYes' : 'resetYes', 'Confirm', '', 'primary') +
          '</div>',
      );
      break;
    case 'resetYes':
    case 'clearYes': {
      const before = snapshot();
      cancelCopy();
      cancelRelocation();
      state.cells = a === 'clearYes' ? state.cells.filter(isFixed) : floor(id);
      state.done = false;
      state.count = 0;
      updateMap(before);
      hide();
      rebuild();
      order();
      tools();
      fit();
      save();
      break;
    }
    case 'win':
      win();
      break;
    case 'optimize':
      optimizationReport();return;
    case 'opt':
      state.done = false;
      state.count = 0;
      hide();
      rebuild();
      order();
      save();
      break;
    case 'workshopMenu':workshopMenu();return;
    case 'workshopExpand':workshopExpansion();return;
    case 'next':
      start(mission.task ? labIndex(labIds[labNumber()]) : id + 1);
      break;
    case 'production':
      benchmarkRun++;productionReport(latestProduction?.slot===slot?latestProduction.test:undefined);
      return;
    case 'benchmark':
      runBenchmark();
      return;
    case 'restoreProductionAsk':
      if(state.production)show('Restore fastest factory','<p>Restore the archived benchmark layout. Undo restores the previous floor. Your machine-count record and stars stay unchanged.</p><div class="actions">'+btn('report-records','Cancel','','outline')+btn('restoreProduction','Restore','','primary')+'</div>');
      return;
    case 'restoreProduction':
      if(state.production?.plan.tiles){
        const prior=snapshot();state.cells=unpack(state.production.plan.tiles);hide();updateMap(prior);fit();
      }
      return;
    case 'scores':
      upgrades();
      break;
    case 'editor':
      editor();
      break;
    case 'share':
    case 'build':
      createShare(a === 'build');
      break;
    case 'copy': {
      const input = $('url') as HTMLInputElement;
      input.select();
      navigator.clipboard
        ?.writeText(input.value)
        .then(() => {
          $('link').querySelector('button')!.textContent = 'Copied';
        })
        .catch(() => input.select());
      break;
    }
    case 'pause':
      setSpeed(speed ? 0 : lastSpeed);
      break;
    case 'plus':
      zoom(1.2);
      break;
    case 'minus':
      zoom(1 / 1.2);
      break;
    case 'fit':
      rememberView();fit();
      break;
    case 'undo':
      replay(undo, redo);
      break;
    case 'redo':
      replay(redo, undo);
      break;
    case 'close':
      hide();
      break;
    case 'dismiss':
      closeInspect();
      break;
    case 'hint':
      hintPanel();
      break;
    case 'wallet':
      ledger();
      break;
    case 'offer1':
    case 'offer2':
      offer(a === 'offer1' ? 1 : 2);
      break;
    case 'buy1':
    case 'buy2':
      purchase(a === 'buy1' ? 1 : 2);
      break;
    case 'guide':
      tool = 'belt';
      dir = 0;
      tap({ x: 2, y: 0 });
      break;
    case 'more':
      library(undefined,mission.logistics&&mission.logistics.workshop===undefined?'logistics':'math');
      break;
    case 'controlLibrary':
    case 'library-logistics':
      library(replacing,'logistics');
      return;
    case 'library-research':
      library(replacing,'research');
      return;
    case 'library-math':
    case 'backLibrary':
      library(replacing,'math');
      return;
    case 'configureComparison':
      if(c&&isComparison(c.id))configureComparison(c);
      return;
    case 'cancelComparison':{
      const item=replacing;replacing=undefined;hide();
      if(item&&find(item)===item)inspect(item);
      return;
    }
    case 'configureProcessor':
      if(c&&isProcessor(c.id))configureProcessor(c);
      return;
    case 'applyProcessor':{
      const item=replacing;if(!item||!isProcessor(item.id))return;
      const mode=Number(($('processorMode') as HTMLSelectElement).value);
      const props=item.id==='constant'?{mode,res:($('processorConstant') as HTMLSelectElement).value,flip:($('processorOrder') as HTMLSelectElement).value==='1'}:{mode};
      const issue=processorProblem({...item,...props},mission.d);if(issue){toast(issue);return;}
      replacing=undefined;edit(item,props,true);return;
    }
    case 'program':
      program(c);
      break;
    case 'applyProgram':
      if (replacing)
        edit(
          replacing,
          { program: [0, 1, 2, 3].map((i) => ($('stage' + i) as HTMLSelectElement).value).filter(Boolean) },
          true,
        );
      replacing = undefined;
      break;
    case 'replace':
      library(c);
      break;
    case 'src':
      sources();
      break;
    case 'change':
      sources(c);
      break;
    case 'remove':
      edit(c);
      break;
    case 'swap':
      edit(c, { flip: !c.flip }, true);
      break;
    case 'beltInput0': case 'beltInput1': case 'beltInput2': case 'beltInput3': {
      const mode=Number(a.slice(-1));
      if(c?.id==='belt'&&(c.mode??0)!==mode)edit(c,{mode},true);
      break;
    }
    case 'mode':
      {
        const modes=c.id==='buffer'&&!allControl()?(engineeringWins()>=32?4:engineeringWins()>=24?3:2):
          (modeCount(c.id)??(c.id==='sum'?2:filters.length));
        edit(c,{mode:((c.mode||0)+1)%modes},true);
      }
      break;
    case 'resetAcc': {
      if (!mission.count) {
        const n = sim.at(c.x, c.y);
        if (n) n.acc = undefined;
        toast('Accumulator reset');
        break;
      }
      dispatch('opt');
      toast('Batch restarted · All machines reset');
      break;
    }
    case 'tunnelPartner':{
      const partner=c&&sim.tunnelPartner(c);if(!partner)return;
      const match=find(partner);if(!match)return;
      cam.x=innerWidth*.45-match.x*cam.s;cam.y=innerHeight*.47-match.y*cam.s;
      inspect(match);scaleUI();return;
    }
    case 'turn':
      edit(c, { dir: (c.dir + 1) % 4 }, true);
      break;
    case 'rotate':
      if(copyMode&&clipboard.length&&!movingBlock&&!deletingBlock){soundscape.play('rotate');rotateClipboard();return;}
      if (c && c.id !== 'hub'&&(!mission.logistics||mission.logistics.workshop!==undefined||!isFixed(c))) dispatch('turn');
      else {
        dir = (dir + 1) % 4;
        soundscape.play('rotate');
        if (!catalog[tool]) tool = 'belt';
        if(copyMode||relocating||selected){choose(tool);break;}
        // Rotation changes the build direction, not the selected tool or the
        // hovered grid coordinate. Do not clear the placement preview.
        if(hover&&!copyMode&&!relocating)hover={...hover,id:tool,dir,res};
        tools();
        if(tool==='cross')toast('Crossing · '+['right + down','down + left','left + up','up + right'][dir]);
        else toast(name(tool)+' · Output '+['right','down','left','up'][dir]);
      }
      break;
    case 'install':
      installApp();
      break;
    case 'update':
      updateApp();
      break;
    default:
      if (toolIDs.includes(a)) choose(a);
  }
  scaleUI();
}
// Mobile browsers can retarget the synthetic click to an inspector opened
// beneath the finger by pointerup. Only dispatch UI clicks begun on the UI.
let clickFromFloor = false;
// Do not create a pending Web Audio context on a non-activating touch-down.
// A trusted release/click can retry an earlier unresolved resume.
for(const type of ['pointerdown','pointerup','touchend','click','keydown'] as const)
  document.addEventListener(type,e=>{const kind=audioGesture(e);if(kind&&!document.hidden)soundscape.activate(kind);},true);
document.addEventListener('input',e=>{
  const el=e.target as HTMLInputElement|null;
  const channel=el?.dataset.audio as AudioChannel|undefined;
  if(!channel||!['music','effects','ambience'].includes(channel))return;
  const value=Number(el!.value);
  setAudio({[channel]:value});
  const output=$('audio-value-'+channel);if(output)output.textContent=soundscape.preferences[channel]+'%';
});
document.addEventListener('pointerdown', (e) => {
  clickFromFloor = e.target === world;
}, true);
document.addEventListener('click', (e) => {
  if (clickFromFloor && (e.detail !== 0 || (e as PointerEvent).pointerType)) return;
  const b = (e.target as HTMLElement).closest('button');
  if (b?.dataset.a === 'magnify') {
    const value = b.querySelector('.math-array')!;
    const title = value.querySelector('.array-body')!.childElementCount === 4 ? 'Matrix' : 'Row vector';
    $('toast').hidden = true;
    modal.innerHTML =
      '<div class="sectiontop"><h2>' +
      title +
      '</h2>' +
      btn('close', svg('close'), 'Close', 'close') +
      '</div><div class="magnified">' +
      value.outerHTML +
      '</div>';
    modal.showModal();
    return;
  }
  if (b&&!b.disabled) {
    const action=b.dataset.a||b.id;
    if(!['rotate','turn','remove','confirmDeleteBlock','undo','redo','rotateBlock','audioMute','audioReset','audioPreviewEffects','audioPreviewAmbience','audioRestart'].includes(action))soundscape.play('click');
    dispatch(action);
  }
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hide();
  }
});
// Move the viewport, not objects. Arrows are ignored while a pointer gesture
// is editing the floor; holding two directions gives normalized diagonal motion.
// The hover target is independent of the selected build tool or inspector.
function hoveredEquipment(checkHit=false):Cell|undefined{
  if(!mouseFloor||gesture||points.size||pinching||copyMode||relocating)return;
  if(checkHit&&document.elementFromPoint(mouseFloor.x,mouseFloor.y)!==world)return;
  return find(grid(mouseFloor));
}
function drawEquipmentHover(c:Cell){
  const s=cam.s,r=s*.48,x=cam.x+c.x*s,y=cam.y+c.y*s;
  ctx.save();ctx.strokeStyle='#008f78';ctx.lineWidth=Math.max(2,Math.min(4,s*.055));
  ctx.strokeRect(x-r,y-r,2*r,2*r);ctx.restore();
}
function drawPortFeedback(c:Cell){
  if(!catalog[c.id]||c.id==='erase'||cam.s<18)return;
  const s=cam.s,x=cam.x+c.x*s,y=cam.y+c.y*s;
  const inbound=cellInputSides(c),outbound=cellOutputs(c),connected=previewInlets(c,find);
  const arity=sim.arity(c),fixed=c.id==='selector'||c.id==='multiplexer'||c.id==='switch';
  ctx.save();
  const badge=(side:number,output:boolean,mark:string,active:boolean)=>{
    const dxs=dx[side],dys=dy[side],r=Math.max(10,Math.min(15,s*.17));
    const bx=x+dxs*s*.43,by=y+dys*s*.43;
    const neighbor=find(nextTile(c,side));
    const obstructed=output&&neighbor&&(neighbor.id==='tunnelOut'||!cellInputSides(neighbor).includes((side+2)%4));
    const color=obstructed?'#ba3d2c':output?'#b95718':'#175e80';
    const ax=(output?1:-1)*dxs,ay=(output?1:-1)*dys;
    const tx=bx+ax*r*.56,ty=by+ay*r*.56;
    ctx.globalAlpha=active||output?1:.8;
    ctx.fillStyle=color;ctx.strokeStyle='#fff9ec';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.roundRect(bx-r,by-r,r*2,r*2,4);ctx.fill();ctx.stroke();
    if(mark){ctx.fillStyle='#fffdf2';ctx.font='700 '+Math.max(9,r*1.12)+'px Mono, monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(mark,bx,by+.5);}
    else{
      ctx.strokeStyle='#fffdf2';ctx.lineWidth=2;ctx.beginPath();
      ctx.moveTo(bx-ax*r*.55,by-ay*r*.55);ctx.lineTo(tx,ty);
      ctx.lineTo(tx-ax*r*.55-ay*r*.45,ty-ay*r*.55+ax*r*.45);ctx.moveTo(tx,ty);
      ctx.lineTo(tx-ax*r*.55+ay*r*.45,ty-ay*r*.55-ax*r*.45);ctx.stroke();
    }
  };
  inbound.forEach(side=>{
    const i=connected.indexOf(side);
    // Operand letters are attached only when the actual port ordering is known.
    const order=fixed?inbound:connected;
    const mark=(arity>=2&&(fixed||connected.length===arity))?(c.id==='switch'?['A','C']:['A','B','C'])[order.indexOf(side)]:undefined;
    badge(side,false,mark??'',i>=0);
  });
  outbound.forEach(side=>badge(side,true,'',true));
  ctx.restore();
}
function keyboardPanBy(distance: number) {
  let x = 0, y = 0;
  for (const k of heldPanKeys) {
    const [dx, dy] = arrowDirections[k];
    x += dx; y += dy;
  }
  const length = Math.hypot(x, y);
  if (!length) return;
  cam.x -= distance * x / length;
  cam.y -= distance * y / length;
  // A stationary mouse must still point at the tile beneath it after panning.
  if (hover && mouseFloor) hover = { ...hover, ...grid(mouseFloor) };
  scaleUI();
}
function updateKeyboardPan(now: number, elapsed: number) {
  if (!heldPanKeys.size) return;
  if (home || modal.open || document.hidden || gesture || points.size) {
    heldPanKeys.clear();
    return;
  }
  if (now - panKeyStart >= 135)
    keyboardPanBy(Math.min(50, elapsed) * .65);
}
window.addEventListener('keyup', e => heldPanKeys.delete(e.key as PanKey));
window.addEventListener('blur', () => heldPanKeys.clear());
window.addEventListener('keydown', (e) => {
  if (modal.open || home) return;
  if(e.target instanceof HTMLElement&&(e.target.isContentEditable||e.target.closest('input, textarea, select')))return;
  if (e.key in arrowDirections && !e.altKey && !e.metaKey && !e.ctrlKey) {
    if (e.target instanceof HTMLElement &&
        (e.target.isContentEditable || e.target.closest('input, textarea, select'))) return;
    e.preventDefault();
    if (gesture || points.size || e.repeat || heldPanKeys.has(e.key as PanKey)) return;
    const first = !heldPanKeys.size;
    heldPanKeys.add(e.key as PanKey);
    if (first) {
      panKeyStart = performance.now();
      keyboardPanBy(Math.max(32, Math.min(64, cam.s)));
    }
    return;
  }
  const k = e.key.toLowerCase();
  if (e.metaKey || e.ctrlKey) {
    if (k === 'z') {
      e.preventDefault();
      dispatch(e.shiftKey ? 'redo' : 'undo');
    }else if(quickSelection&&quickArea&&!gesture&&(k==='c'||k==='x')){
      e.preventDefault();if(!e.repeat)useQuickArea(k==='c'?'duplicate':'moveBlock');
    }
    return;
  }
  if(k==='delete'||k==='backspace'){
    e.preventDefault();
    if(e.repeat||gesture||points.size)return;
    if(quickSelection&&quickArea){useQuickArea('deleteBlock');return;}
    if(deletingBlock&&deletionArea){dispatch('confirmDeleteBlock');return;}
    const c=hoveredEquipment(true);
    if(c&&!isFixed(c)){
      edit(c);
      if(mouseFloor)hover={...grid(mouseFloor),id:tool,dir,res};
    }
    return;
  }
  if(k==='r'){
    if(e.repeat||gesture||points.size||quickSelection){e.preventDefault();return;}
    const c=hoveredEquipment(true);
    if(c){
      e.preventDefault();
      if(c.id!=='hub'&&(!mission.logistics||mission.logistics.workshop!==undefined||!isFixed(c)))edit(c,{dir:(c.dir+1)%4},selected===c);
      return;
    }
  }
  const a = (
    {
      c: 'duplicate',
      p: 'blueprints',
      t: 'moveBlock',
      d: 'deleteBlock',
      n: 'toggleMinimap',
      g: 'relocate',
      v: 'pan',
      s: 'src',
      b: 'belt',
      m: 'mul',
      a: 'add',
      e: 'more',
      r: 'rotate',
      x: 'erase',
      ' ': 'pause',
      '+': 'plus',
      '=': 'plus',
      '-': 'minus',
      '0': 'fit',
      escape: 'pan',
      '?': 'help',
    } as Record<string, string>
  )[k];
  if (a) {
    e.preventDefault();
    dispatch(a);
  }
});

let installPrompt: any,
  reg: ServiceWorkerRegistration | undefined,
  reloading = false,
  checkingUpdate = false, reloadPending=false,reloadChecking=false;
type OfflineAudioStatus={type:'offline-audio';stored:number;total:number};
let cachedAudio:OfflineAudioStatus|undefined,checkingAudio=false,downloadingAudio=false,audioCheckFailed=false;
function renderOfflineAudio(){
  const label=document.getElementById('offlineAudioStatus');
  if(!label)return;
  const button=label.parentElement?.querySelector<HTMLButtonElement>('[data-a="audioDownload"]');
  const complete=cachedAudio?.stored===cachedAudio?.total&&!!cachedAudio;
  label.textContent=downloadingAudio?'Downloading missing sound files… The game remains playable.':
    complete?'All '+cachedAudio!.total+' audio files are available offline.':
    cachedAudio?cachedAudio.stored+' / '+cachedAudio.total+' audio files stored. Missing sound files do not affect offline gameplay.':
    checkingAudio?'Checking offline audio…':audioCheckFailed?'Offline audio status unavailable. The game can still be played without sound.':
    'Waiting for offline storage to become available.';
  if(button){
    button.hidden=complete;
    button.disabled=checkingAudio||downloadingAudio||!navigator.serviceWorker?.controller;
  }
}
function workerAudio(worker:ServiceWorker,download:boolean):Promise<OfflineAudioStatus>{
  return new Promise((resolve,reject)=>{
    const channel=new MessageChannel();
    const finish=()=>{clearTimeout(timer);channel.port1.close();};
    const timer=window.setTimeout(()=>{finish();reject(Error('Audio cache did not respond'));},download?30000:2500);
    channel.port1.onmessage=e=>{
      finish();
      const v=e.data;
      if(v?.type==='offline-audio'&&v.total===audioAssetCount&&Number.isInteger(v.stored)&&v.stored>=0&&v.stored<=v.total)resolve(v);
      else reject(Error('Invalid audio status'));
    };
    try{worker.postMessage({type:download?'audio-download':'audio-status'},[channel.port2]);}
    catch(error){finish();reject(error);}
  });
}
async function checkOfflineAudio(download:boolean){
  if(checkingAudio||downloadingAudio)return;
  const worker=navigator.serviceWorker?.controller;
  if(!worker){audioCheckFailed=true;renderOfflineAudio();return;}
  if(download)downloadingAudio=true;else checkingAudio=true;
  audioCheckFailed=false;renderOfflineAudio();
  try{
    cachedAudio=await workerAudio(worker,download);
    if(download&&cachedAudio.stored>0)soundscape.retryMissing();
  }catch{audioCheckFailed=true;}
  finally{checkingAudio=false;downloadingAudio=false;renderOfflineAudio();}
}
async function prepareOfflineAudio(){
  // Check without network first; avoid downloads when all assets are present.
  await checkOfflineAudio(false);
  if(cachedAudio&&cachedAudio.stored<cachedAudio.total&&navigator.onLine)
    await checkOfflineAudio(true);
}
const installed = () => matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  $('install').hidden = true;
  toast('Installed');
});
async function installApp() {
  if (installPrompt) {
    await installPrompt.prompt();
    installPrompt = null;
  } else
    show(
      'Install Mathematical Factory',
      '<h3>iPhone & iPad</h3><p>Open in Safari, tap Share, then Add to Home Screen. Enable Open as Web App if offered.</p><h3>Mac</h3><p>In Safari choose File, then Add to Dock. Chrome users can choose Install from the address bar or browser menu.</p><h3>Android & desktop</h3><p>Open the browser menu and choose Install app or Add to Home screen. If unavailable, open this page in Chrome or Edge.</p>',
    );
}
function ready() {
  $('update').classList.add('new');
  $('update').title = 'Update available';
}
function watch() {
  const worker = reg?.installing;
  if (reg?.waiting && navigator.serviceWorker.controller) ready();
  worker?.addEventListener('statechange', () => {
    if (worker.state === 'installed' && navigator.serviceWorker.controller) ready();
  });
}
async function saveBeforeReload():Promise<boolean>{
  if(gesture?.draft?.size){toast('Finish the current construction before updating');return false;}
  save();dataStore.checkpoint();refreshStorageStatus();
  const saved=await dataStore.flushWithin(8000);
  if(!saved&&dataStore.dirty){toast('Save not confirmed · Keep this page open or export a backup');return false;}
  if(dataStore.mode==='blocked'||dataStore.mode==='loading'){toast('Save database unavailable · Update not applied');return false;}
  if(gesture?.draft?.size){toast('Finish the current construction before updating');return false;}
  return true;
}
async function reloadWhenSaved(){
  reloadPending=true;ready();
  if(reloadChecking)return;
  reloadChecking=true;
  try{if(await saveBeforeReload()){location.reload();return;}}
  finally{reloadChecking=false;reloading=false;}
}
async function updateApp() {
  if(checkingUpdate||reloading)return;
  checkingUpdate=true;
  try {
    if(reloadPending){await reloadWhenSaved();return;}
    if(!await saveBeforeReload())return;
    if (!reg) throw Error();
    if (!reg.waiting) await reg.update();
    const w = reg.installing;
    if (w)
      await new Promise<void>((ok,err)=>{
        const finish=(failed:boolean)=>{clearTimeout(timer);w.removeEventListener('statechange',check);failed?err(Error('Installation failed')):ok();};
        const check=()=>{
          if(w.state==='installed'||w.state==='activated')finish(false);
          else if(w.state==='redundant')finish(true);
        };
        const timer=window.setTimeout(()=>finish(true),60000);
        w.addEventListener('statechange',check);
        check();
      });
    if (reg.waiting) {
      if(!await saveBeforeReload())return;
      reloading = true;
      reg.waiting.postMessage('activate');
      window.setTimeout(()=>{if(reloading&&!reloadPending){reloading=false;ready();toast('Update awaiting activation · Tap Update again');}},12000);
      toast('Applying update…');
    } else if(reloadPending)await reloadWhenSaved();
    else toast('Up to date · v' + version);
  } catch {
    reloading=false;
    toast('Could not check for updates. Check your connection.');
  }finally{checkingUpdate=false;}
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then((r) => {
      reg = r;
      watch();
      reg.addEventListener('updatefound', watch);
      if(navigator.serviceWorker.controller)void prepareOfflineAudio();
    })
    .catch(() => toast('Offline mode unavailable'));
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading || reg?.active && $('update').classList.contains('new')) {
      void reloadWhenSaved();
    }else{
      cachedAudio=undefined;
      void prepareOfflineAudio();
    }
  });
}
window.addEventListener('online',()=>{
  soundscape.retryMissing();
  void prepareOfflineAudio();
});
for (const a of ['install', 'update', 'settings', 'help'])
  $(a).innerHTML =
    svg(a) +
    (['install', 'update'].includes(a)
      ? '<span>' + (a === 'install' ? 'Install' : 'Update') + '</span>'
      : '');
$('install').hidden = !!installed();
$('zoom').innerHTML =
  ib('minus', 'Zoom out') +
  '<button id="percent" data-a="navigator" title="Factory navigator · Saved views and depots" aria-label="Factory navigator"></button>' +
  ib('plus', 'Zoom in') +
  ib('fit', 'Fit factory (0)');
const init = () => {
  if (location.hash.startsWith('#order=')) {
    try {
      parseCode(decodeURIComponent(location.hash.slice(7)));
      if (!profile) {
        if (profiles.length) selectProfile(profiles[0]);
        else newProfile('Factory 1');
      }
      start(-3);
      return;
    } catch {
      toast('Invalid order link');
    }
  }
  title();
};
let storageReady=false;
const startStorage=async()=>{
  $('landing').innerHTML='<div class="title-actions"><p class="loading-saves">Opening save database…</p></div>';
  let ls:Storage|undefined,idb:IDBFactory|undefined;
  try{ls=window.localStorage;}catch{}
  try{idb=window.indexedDB;}catch{}
  await dataStore.open(idb,ls);
  if(dataStore.mode==='blocked'){
    $('landing').innerHTML='<div class="title-actions"><p class="loading-saves">Your save database could not be opened. Existing saves have not been overwritten.</p>'+btn('retryStorage','Retry','','primary')+(dataStore.recoveries.length?btn('exportRecovery','Export recovery data','','outline'):'')+'</div>';
    return;
  }
  storageReady=true;
  scanProfiles();
  init();
  resize();
  if(dataStore.recovered)toast('Interrupted save recovered');
};
void startStorage();
resize();
document.fonts.ready.then(() => {
  iconCache.clear();
  tools();
  if(!home&&!validView(state.view))fit();
});
window.onresize=resize;
const checkViewport=()=>{if(screenSize.width!==innerWidth||screenSize.height!==innerHeight)resize();};
window.visualViewport?.addEventListener('resize',checkViewport);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(checkViewport).observe(document.documentElement);
window.onhashchange = ()=>{if(storageReady)init();};
($('backupInput') as HTMLInputElement).onchange=e=>{const el=e.currentTarget as HTMLInputElement,file=el.files?.[0];el.value='';if(file)void chooseBackup(file);};
const checkpointSave=()=>{save();dataStore.checkpoint();refreshStorageStatus();};
const suspendFloor=()=>{try{interruptFloorGesture();}finally{checkpointSave();}};
window.onpagehide = () => {soundscape.setVisible(false);suspendFloor();};
document.addEventListener('freeze',suspendFloor);
window.addEventListener('blur',()=>interruptFloorGesture());
window.addEventListener('pageshow',()=>soundscape.setVisible(!document.hidden));
window.addEventListener('focus',()=>soundscape.setVisible(!document.hidden));
document.onvisibilitychange = () => {
  soundscape.setVisible(!document.hidden);
  if (document.hidden) { heldPanKeys.clear(); suspendFloor(); }
  else reg?.update().catch(() => {});
};
let then = performance.now(),
  lastGap = false;
let lastPaint=0,lastAudioUpdate=0,lastAudioFailure:Factory|undefined;
let lastDayCheck=0,displayedDay=todayISO();
void document.fonts.ready.then(()=>{clearArtCaches();if(miniCache)miniCache.viewKey=undefined;});
let frameStage:'view'|'simulation'='view',lastFrameFault=-Infinity,worldLost=false;
world.addEventListener('contextlost',()=>{
  worldLost=true;useVectorArt();
  if(miniCache?.base)releaseCanvas(miniCache.base);miniCache=undefined;
});
world.addEventListener('contextrestored',()=>{
  worldLost=false;ctx.setTransform(Math.min(devicePixelRatio,2.25),0,0,Math.min(devicePixelRatio,2.25),0,0);
  lastPaint=0;
});
function frameFault(error:unknown,now:number){
  const simFault=frameStage==='simulation';
  if(simFault){
    // Never silently continue an unexpectedly interrupted simulation tick.
    speed=0;fastTicks=0;phase=0;
    try{setSpeed(0);}catch{}
  }else if(now-lastFrameFault>=1000){
    useVectorArt();
    if(miniCache?.base)releaseCanvas(miniCache.base);miniCache=undefined;
    // Reset any transform, clipping region or save stack left by a failed draw.
    try{
      if(!worldLost&&!ctx.isContextLost?.()){
        world.width=world.width;
        const r=Math.min(devicePixelRatio,2.25);ctx.setTransform(r,0,0,r,0,0);
      }
    }catch{/* The browser may still be restoring its main Canvas. */}
    lastPaint=0;
  }
  if(now-lastFrameFault>=1000||simFault){
    console.error('Factory '+frameStage+' error',error);
    toast(simFault?'Simulation paused · Edit or restart the batch':'Graphics interrupted · Recovering display',4500);
    lastFrameFault=now;
  }
}
function render(now: number) {
  frameStage='view';
  if(screenSize.width!==innerWidth||screenSize.height!==innerHeight)resize();
  const elapsed = Math.min(250, now - then);
  then = now;
  // Do not advance invisible production while the main context is lost.
  // Normal rendering resumes on the next available frame after restoration.
  const contextLost=ctx.isContextLost?.();
  if(contextLost||worldLost&&contextLost===undefined)return;
  if(worldLost){worldLost=false;const r=Math.min(devicePixelRatio,2.25);ctx.setTransform(r,0,0,r,0,0);}
  updateKeyboardPan(now, elapsed);
  if(now-lastDayCheck>=1000){
    lastDayCheck=now;
    renderAudioDiagnostics();
    const today=todayISO();
    if(expireDailyIfNeeded()){displayedDay=today;return;}
    if(today!==displayedDay){
      displayedDay=today;
      if(profile&&modal.open){
        if(modal.querySelector('.calendar-body'))calendar(today);
        else if(modal.querySelector('.map-campaign'))menu();
      }
    }
  }
  if (home) {
    if (!modal.open) {
      phase += elapsed / 425;
      while (phase >= 1) {
        phase--;
        frameStage='simulation';intro.step();frameStage='view';
      }
      const s = Math.max(15, Math.min(83, innerWidth / 13, innerHeight * 0.057));
      paint(
        ctx,
        innerWidth,
        innerHeight,
        { x: innerWidth / 2, y: innerHeight * 0.521, s },
        intro,
        phase,
        undefined,
        false,
        false,
      );
    }
    return;
  }
  if (
    speed &&
    !sim.batch?.failure &&
    !sim.batch?.complete &&
    !modal.open &&
    !gesture?.drag &&
    !pinching &&
    !relocating &&
    !document.hidden
  ) {
    if (fastTicks) {
      const stop = performance.now() + 9;
      let budget = 80;
      do {
        frameStage='simulation';sim.step();dispatchProgress();frameStage='view';
        fastTicks--;
        if (sim.batch?.failure || sim.batch?.complete) {
          fastTicks = 0;
          break;
        }
        if (!fastTicks) toast(sim.batch?.firstFault?'Batch still incomplete · See Input warning':'Batch still incomplete · Check the belts and inputs');
      } while (--budget && fastTicks && performance.now() < stop);
      phase = 0;
      stats();
      live();
    } else phase += (speed * elapsed) / 350;
    while (phase >= 1 && !modal.open) {
      phase--;
      frameStage='simulation';sim.step();dispatchProgress();frameStage='view';
      if(mission.industrial)progress();
      stats();
      live();
    }
  }
  if (certification && !certification.complete && !certification.issue && speed &&
      !modal.open && !gesture && !pinching && !relocating && !copyMode && !document.hidden) {
    const test=certification, stop=performance.now()+8;
    let budget=1000;
    frameStage='simulation';
    do { test.step(); } while(--budget && !test.complete && !test.issue && performance.now()<stop);
    frameStage='view';progress();
    if(test.complete) finishOrder(true);
    else if(test.issue) { soundscape.play('warning'); toast('Independent validation failed'); showBatch(); }
  }
  if(sim.batch?.failure&&lastAudioFailure!==sim){lastAudioFailure=sim;soundscape.play('warning');}
  // Sample existing transfer data, never step the simulation for audio.
  if(now-lastAudioUpdate>=220){
    lastAudioUpdate=now;
    const running=!soundscape.preferences.muted&&soundscape.preferences.ambience>0&&!!speed&&!modal.open&&!document.hidden&&!sim.batch?.failure&&!sim.batch?.complete&&!certification&&!gesture?.drag&&!pinching&&!relocating&&!fastTicks;
    soundscape.setActivity(running?localActivity(sim.moves,cam,innerWidth,innerHeight):0);
  }
  if (gap() !== lastGap) {
    scaleUI();
    lastGap = gap();
  }
  if(document.hidden||modal.open)return;
  const lowFPS=graphics==='economy'||(graphics==='auto'&&sim.nodes.size>2000&&cam.s<24);
  if(lowFPS&&now-lastPaint<29)return;
  lastPaint=now;
  const ghost = relocating && hover ? find(relocating) : undefined;
  const hovered=hoveredEquipment();
  const preview =
    ghost && hover ? { ...ghost, x: hover.x, y: hover.y } : copyMode || relocating || hovered ? undefined : hover;
  paint(ctx, innerWidth, innerHeight, cam, sim, phase, preview, gap(), labels,graphics);
  if(tutorialStage!==undefined)drawTutorialGuide();
  drawDraft();
  if(hovered&&!isFixed(hovered))drawEquipmentHover(hovered);
  if(!gesture?.draft?.size&&!copyMode&&!relocating&&!gesture?.drag&&!pinching){
    const focus=hovered??(selected&&find(selected))??(preview&&!find(preview)&&catalog[preview.id]?preview:undefined);
    if(focus)drawPortFeedback(focus);
  }
  if(relocating&&ghost&&hover)drawPortFeedback({...ghost,x:hover.x,y:hover.y});
  if(selected&&['tunnelIn','tunnelOut'].includes(selected.id)){
    const partner=sim.tunnelPartner(selected);
    if(partner){
      ctx.save();ctx.strokeStyle='#496aa9';ctx.lineWidth=Math.max(2,cam.s*.045);ctx.setLineDash([6,5]);
      ctx.beginPath();ctx.moveTo(cam.x+selected.x*cam.s,cam.y+selected.y*cam.s);ctx.lineTo(cam.x+partner.x*cam.s,cam.y+partner.y*cam.s);ctx.stroke();ctx.setLineDash([]);
      for(const point of [selected,partner])ctx.strokeRect(cam.x+(point.x-.46)*cam.s,cam.y+(point.y-.46)*cam.s,cam.s*.92,cam.s*.92);
      ctx.restore();
    }
  }
  flowOverlay();
  copyOverlay();
  relocationOverlay();
  if(now-mapLast>=100){mapLast=now;refreshMinimap();}
}
startFrameLoop(requestAnimationFrame.bind(window),render,frameFault);
