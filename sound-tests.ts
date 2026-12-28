import assert from 'node:assert/strict';
import {FactoryAudio,audioGesture,audioDefaults,audioPreferences,readAudioPreferences,writeAudioPreferences,AUDIO_KEY,localActivity} from './src/sound';
const turn=()=>new Promise<void>(resolve=>setTimeout(resolve,0));
class Param {
  value=0;
  target=0;
  cancelScheduledValues(){}
  setTargetAtTime(v:number){this.target=v;this.value=v;}
  setValueAtTime(v:number){this.value=v;}
  linearRampToValueAtTime(v:number){this.target=v;}
}
class Gain {gain=new Param(); connect(){} disconnect(){}}
type Played={loop:boolean;offset:number;duration?:number;stopped:boolean;length:number};
class Src {
  buffer?:{duration:number};loop=false;onended?:()=>void;
  row?:Played;connect(){}disconnect(){}
  constructor(private rows:Played[]){}
  start(_t:number,offset=0,duration?:number){this.row={loop:this.loop,offset,duration,stopped:false,length:this.buffer!.duration};this.rows.push(this.row);}
  stop(){if(this.row)this.row.stopped=true;this.onended?.();}
}
class MockContext {
  state:AudioContextState='suspended';currentTime=1;destination={};rows:Played[]=[];gains:Gain[]=[];onstatechange?:()=>void;
  change(state:AudioContextState|'interrupted'){this.state=state as AudioContextState;this.onstatechange?.();}
  async close(){this.change('closed');}
  createGain(){const g=new Gain();this.gains.push(g);return g;}
  createBufferSource(){return new Src(this.rows);}
  async resume(){this.state='running';}
  async decodeAudioData(data:ArrayBuffer){return {duration:new Uint8Array(data)[0]};}
}
export async function runSoundTests(){
  assert.deepEqual(audioPreferences({music:Infinity,effects:-99,ambience:120,muted:'yes'}),{...audioDefaults,effects:0,ambience:100});
  assert.deepEqual(readAudioPreferences({getItem:()=>'{invalid'}),audioDefaults);
  let saved='';writeAudioPreferences({setItem:(k,v)=>{assert.equal(k,AUDIO_KEY);saved=v;}},{...audioDefaults,muted:true});
  assert.equal(readAudioPreferences({getItem:()=>saved}).muted,true);
  writeAudioPreferences({setItem:()=>{throw Error('blocked');}},audioDefaults);
  assert.equal(localActivity([], {x:0,y:0,s:80},100,100),0);
  assert.equal(localActivity([{x:99,y:99}],{x:0,y:0,s:80},100,100),0);
  const large=Array.from({length:5000},()=>({x:0,y:0}));assert.equal(localActivity(large,{x:10,y:10,s:60},100,100),1);
  assert.equal(localActivity(large,{x:10,y:10,s:10},100,100),.25);
  let clock=0,created=0;const ctx=new MockContext(),requested:string[]=[];
  let resolveTitle!: (r:Response)=>void;
  const response=(duration:number)=>new Response(new Uint8Array([duration]));
  const host={context:()=>{created++;return ctx as unknown as AudioContext;},now:()=>clock,fetch:(url:string)=>{
    const asset=url.split('/').pop()!;requested.push(asset);
    if(asset==='title.mp3'&&requested.filter(k=>k===asset).length===1)return new Promise<Response>(r=>resolveTitle=r);
    return Promise.resolve(response(asset==='factory.mp3'?110:asset==='ambience.mp3'?17:asset==='title.mp3'?53:7));
  }};
  const mixer=new FactoryAudio({...audioDefaults,muted:true},host);
  mixer.activate();assert.equal(created,0);
  mixer.update({...audioDefaults});mixer.activate();await turn();assert.equal(created,1);
  assert(requested.includes('title.mp3'));
  mixer.setScene('factory');await turn();
  resolveTitle(response(53));await turn();
  assert(ctx.rows.some(r=>r.loop&&r.length===110));
  assert(ctx.rows.some(r=>r.loop&&r.length===17));
  assert(!ctx.rows.some(r=>r.length===53),'stale title load must never start');
  const before=ctx.rows.length;
  for(let i=0;i<100;i++)mixer.play('build');
  await turn();
  assert.equal(ctx.rows.length,before+1,'one click per cooldown');
  clock+=2000;mixer.play('rotate');await turn();assert.equal(ctx.rows.at(-1)?.offset,2);
  clock+=2000;mixer.play('success');await turn();assert.equal(ctx.rows.at(-1)?.offset,5);
  mixer.setActivity(.75);assert(ctx.gains.some(g=>g.gain.target===.75));
  mixer.setActivity(0);assert(ctx.gains.some(g=>g.gain.target===0));
  mixer.setVisible(false);await turn();assert(ctx.rows.every(r=>r.stopped));
  const stopped=ctx.rows.length;mixer.play('success',true);await turn();assert.equal(ctx.rows.length,stopped);
  mixer.setVisible(true);await turn();assert(ctx.rows.slice(stopped).some(r=>r.loop&&r.length===110));
  mixer.update({...audioDefaults,muted:true});await turn();assert(ctx.rows.every(r=>r.stopped));
  mixer.update({...audioDefaults,music:0,ambience:0});mixer.activate();await turn();
  const afterMute=ctx.rows.length;clock+=2000;mixer.play('warning');await turn();
  assert.equal(ctx.rows.length,afterMute+1);assert.equal(ctx.rows.at(-1)?.offset,4);
  mixer.setScene('title');mixer.update({...audioDefaults});await turn();
  assert(ctx.rows.some(r=>r.length===53&&r.loop),'title is decoded again after switching scenes');
  assert.equal(created,1);
  // A missing file must not poison its promise for the entire browser session.
  // Normal input is rate-limited; reconnect and download completion may retry now.
  let retryClock=0, online=false;
  const recovery=new MockContext(), requests=new Map<string,number>();
  const retryHost={context:()=>recovery as unknown as AudioContext,now:()=>retryClock,fetch:async(url:string)=>{
    const asset=url.split('/').pop()!;
    requests.set(asset,(requests.get(asset)??0)+1);
    return online?response(asset==='factory.mp3'?110:asset==='ambience.mp3'?17:7):new Response(null,{status:503});
  }};
  const recovering=new FactoryAudio({...audioDefaults},retryHost);
  recovering.setScene('factory');recovering.activate();await turn();await turn();
  assert.equal(recovery.rows.length,0);
  for(let i=0;i<30;i++){recovering.activate();recovering.play('click');}
  await turn();
  assert.deepEqual([...requests.values()],[1,1,1],'repeated input must not refetch failed audio before cooldown');
  retryClock=15001;recovering.activate();await turn();await turn();
  assert.deepEqual([...requests.values()],[2,2,2],'normal interaction retries after cooldown');
  online=true;recovering.retryMissing();await turn();await turn();
  assert.deepEqual([...requests.values()],[3,3,3]);
  assert.equal(recovery.rows.filter(r=>r.loop&&!r.stopped).length,2,'both missing loops recover without navigating away');
  recovering.play('success',true);await turn();assert.equal(recovery.rows.at(-1)?.offset,5);
  const started=recovery.rows.length;
  recovering.retryMissing();await turn();
  assert.equal(recovery.rows.length,started,'already running music and ambience are not restarted');
  assert.deepEqual([...requests.values()],[3,3,3]);
  // Music selection must not affect title playback or expose a stale asynchronous load.
  let delayed!: (r:Response)=>void;
  const trackContext=new MockContext(),trackRequests:string[]=[];
  const trackHost={context:()=>trackContext as unknown as AudioContext,now:()=>0,fetch:(url:string)=>{
    const asset=url.split('/').pop()!;trackRequests.push(asset);
    if(asset==='recurrence.mp3')return new Promise<Response>(resolve=>delayed=resolve);
    return Promise.resolve(response(asset==='title.mp3'?53:asset==='complex-orbit.mp3'?95:asset==='matrix-horizon.mp3'?96:110));
  }};
  const trackMixer=new FactoryAudio({...audioDefaults,effects:0,ambience:0},trackHost);
  trackMixer.activate();await turn();await turn();
  trackMixer.setFactoryTrack('recurrence');await turn();
  assert.deepEqual(trackRequests,['title.mp3']);
  trackMixer.setScene('factory');await turn();
  trackMixer.setFactoryTrack('complex-orbit');await turn();await turn();
  delayed(response(94));await turn();
  assert.equal(trackContext.rows.filter(r=>!r.stopped&&r.loop).length,1);
  assert.equal(trackContext.rows.at(-1)?.length,95);
  assert(!trackContext.rows.some(r=>r.length===94));
  trackMixer.setScene('title');await turn();await turn();
  assert.equal(trackContext.rows.at(-1)?.length,53);
  trackMixer.setFactoryTrack('matrix-horizon');await turn();
  assert.equal(trackContext.rows.at(-1)?.length,53);
  trackMixer.setScene('factory');await turn();await turn();
  assert.equal(trackContext.rows.at(-1)?.length,96);
  trackMixer.update({...audioDefaults,muted:true});await turn();
  assert(trackContext.rows.every(r=>r.stopped));
  trackMixer.update({...audioDefaults,effects:0,ambience:0});trackMixer.activate();await turn();await turn();
  assert.equal(trackContext.rows.at(-1)?.length,96);
  // Mobile pointer-down is not a trusted playback activation; a release
  // with an unresolved resume must not swallow a subsequent real click.
  assert.equal(audioGesture({type:'pointerdown',pointerType:'touch',isTrusted:true}),undefined);
  assert.equal(audioGesture({type:'pointerdown',pointerType:'mouse',isTrusted:true}),'gesture');
  assert.equal(audioGesture({type:'touchend',isTrusted:true}),'release');
  assert.equal(audioGesture({type:'pointerup',pointerType:'touch',isTrusted:true}),'release');
  assert.equal(audioGesture({type:'click',isTrusted:true}),'click');
  assert.equal(audioGesture({type:'click',isTrusted:false}),undefined);
  const mobile=new MockContext();let calls=0,unblock!:()=>void;
  mobile.resume=()=>{
    if(++calls===1)return new Promise<void>(resolve=>unblock=resolve);
    mobile.state='running';return Promise.resolve();
  };
  const assets=(url:string)=>Promise.resolve(response(url.endsWith('title.mp3')?53:url.endsWith('factory.mp3')?110:url.endsWith('ambience.mp3')?17:7));
  const resumed=new FactoryAudio({...audioDefaults}, {context:()=>mobile as unknown as AudioContext,fetch:assets,now:()=>0});
  resumed.activate('release');assert.equal(calls,1);
  resumed.test('effects');await turn();await turn();
  assert.equal(calls,2,'a genuine click retries an indefinitely pending release');
  assert.equal(resumed.status.engine,'running');
  assert.equal(resumed.status.soundtrack,'scheduled');
  assert.equal(resumed.status.effects,'ready');
  assert(mobile.rows.some(r=>!r.loop&&r.offset===5),'explicit effects test waits for context and data');
  unblock();await turn();assert.equal(mobile.rows.filter(r=>r.loop&&!r.stopped).length,1,'late resume cannot duplicate loop');
  mobile.currentTime=20;mobile.change('interrupted');await turn();
  assert.equal(resumed.status.engine,'interrupted');assert(mobile.rows.every(r=>r.stopped));
  mobile.change('running');await turn();await turn();
  assert.equal(mobile.rows.filter(r=>r.loop&&!r.stopped).length,1,'browser statechange alone restarts soundtrack');
  assert.equal(mobile.rows.at(-1)?.offset,19,'resume preserves music position');

  // Recover a decoded track whose first load finished during an interruption,
  // even when a browser neglected to emit the intermediate statechange.
  const interruptedLoad=new MockContext();let loaded!: (r:Response)=>void;
  const late=new FactoryAudio({...audioDefaults,effects:0,ambience:0},{context:()=>interruptedLoad as unknown as AudioContext,
    now:()=>0,fetch:()=>new Promise<Response>(resolve=>loaded=resolve)});
  late.activate();await turn();
  interruptedLoad.state='interrupted' as AudioContextState;loaded(response(53));await turn();await turn();
  assert(!interruptedLoad.rows.length);
  interruptedLoad.state='running';late.activate('click');await turn();await turn();
  assert.equal(interruptedLoad.rows.filter(r=>r.loop&&!r.stopped).length,1,'decoded but unstarted loop is never permanently lost');

  // An explicit restart releases an old context without resetting saved
  // settings or soundtrack; any stale completion must be ignored.
  const oldContext=new MockContext(),newContext=new MockContext();let contexts=0;
  let oldPending!: (r:Response)=>void;
  const restartHost={context:()=>(++contexts===1?oldContext:newContext) as unknown as AudioContext,
    now:()=>0,fetch:(url:string)=>contexts===1&&url.endsWith('recurrence.mp3')?new Promise<Response>(resolve=>oldPending=resolve):
      Promise.resolve(response(url.endsWith('recurrence.mp3')?94:7))};
  const restarted=new FactoryAudio({...audioDefaults,music:61,effects:0,ambience:0},restartHost);
  restarted.setFactoryTrack('recurrence');restarted.setScene('factory');restarted.activate();await turn();
  restarted.restart();await turn();await turn();oldPending(response(94));await turn();
  assert.equal(oldContext.state,'closed');assert.equal(contexts,2);assert.equal(restarted.preferences.music,61);
  assert.equal(oldContext.rows.length,0);assert.equal(newContext.rows.filter(r=>r.loop&&!r.stopped&&r.length===94).length,1);
  restarted.update({...audioDefaults,muted:true});restarted.restart();assert.equal(contexts,2,'restart respects mute');

  // Explicit diagnostics distinguish a missing sound file from blocked
  // activation and retry immediately rather than waiting for the retry timer.
  const retryTestContext=new MockContext();let effectsOnline=false;
  const testAudio=new FactoryAudio({...audioDefaults,music:0,ambience:0},{context:()=>retryTestContext as unknown as AudioContext,
    now:()=>0,fetch:()=>Promise.resolve(effectsOnline?response(7):new Response(null,{status:503}))});
  testAudio.test('effects');await turn();await turn();
  assert.equal(testAudio.status.engine,'running');assert.equal(testAudio.status.effects,'unavailable');
  assert.match(testAudio.status.test,/unavailable/);
  effectsOnline=true;testAudio.test('effects');await turn();await turn();
  assert.equal(testAudio.status.effects,'ready');assert.match(testAudio.status.test,/Test sent/);
  assert.equal(retryTestContext.rows.filter(r=>!r.loop&&r.offset===5).length,1);
  console.log('Audio: preferences, silent startup, scene race, local bounded ambience, cue throttling, hidden state, mute and bounded failure recovery, mobile resume races, interruption recovery, diagnostics and restart passed.');
}
