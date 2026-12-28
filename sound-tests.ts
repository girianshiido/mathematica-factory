import assert from 'node:assert/strict';
import {FactoryAudio,audioDefaults,audioPreferences,readAudioPreferences,writeAudioPreferences,AUDIO_KEY,localActivity} from './src/sound';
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
  state:AudioContextState='suspended';currentTime=1;destination={};rows:Played[]=[];gains:Gain[]=[];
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
  console.log('Audio: preferences, silent startup, scene race, local bounded ambience, cue throttling, hidden state, mute and bounded failure recovery passed.');
}
