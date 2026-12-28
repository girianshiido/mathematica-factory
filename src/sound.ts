/** Audio is entirely cosmetic. Playback never enters simulation or scoring. */
import type {FactoryTrack} from "./music-rewards";
export type AudioChannel = 'music' | 'effects' | 'ambience';
export type AudioPreferences = Record<AudioChannel, number> & {muted: boolean};
export type Cue = 'click' | 'build' | 'rotate' | 'remove' | 'warning' | 'success';
type Scene = 'title' | 'factory';
type MusicTrack = 'title' | FactoryTrack;
type Asset = MusicTrack | 'ambience' | 'effects';
export const AUDIO_KEY = 'mathematica-factory:audio:v1';
export const audioDefaults: Readonly<AudioPreferences> = Object.freeze({muted:false,music:42,effects:58,ambience:35});
const channels: AudioChannel[] = ['music','effects','ambience'];
const cueWindows: Record<Cue,[number,number,number]> = {
  click:[0,.42,75], build:[1,.49,115], rotate:[2,.42,100],
  remove:[3,.42,115], warning:[4,.38,1800], success:[5,.9,750],
};
export function audioPreferences(value: unknown): AudioPreferences {
  const raw = value && typeof value === 'object' ? value as Partial<AudioPreferences> : {};
  const prefs = {...audioDefaults};
  prefs.muted = raw.muted === true;
  for (const k of channels) if (typeof raw[k] === 'number' && Number.isFinite(raw[k]))
    prefs[k] = Math.round(Math.max(0,Math.min(100,raw[k]!)));
  return prefs;
}
export function readAudioPreferences(storage?: Pick<Storage,'getItem'>): AudioPreferences {
  try {return audioPreferences(JSON.parse(storage?.getItem(AUDIO_KEY) ?? 'null'));}
  catch {return {...audioDefaults};}
}
export function writeAudioPreferences(storage: Pick<Storage,'setItem'>|undefined,prefs:AudioPreferences) {
  try {storage?.setItem(AUDIO_KEY,JSON.stringify(prefs));}catch{/* Sound remains adjustable without storage. */}
}
/** Bounded, viewport-local activity. At most 128 transfers are sampled, regardless of factory size. */
export function localActivity(moves:ReadonlyArray<{x:number;y:number}>,cam:{x:number;y:number;s:number},width:number,height:number) {
  if(!moves.length||cam.s<=0)return 0;
  let visible=0,samples=0;
  const stride=Math.max(1,Math.ceil(moves.length/128));
  for(let i=0;i<moves.length;i+=stride){
    const p=moves[i], x=cam.x+p.x*cam.s,y=cam.y+p.y*cam.s;
    if(x>=-cam.s&&y>=-cam.s&&x<=width+cam.s&&y<=height+cam.s)visible++;
    samples++;
  }
  return Math.min(1,Math.log2(1+visible/samples*moves.length)/5)*Math.min(1,cam.s/40);
}
interface SoundHost {
  context:()=>AudioContext|undefined;
  fetch:(path:string)=>Promise<Response>;
  now:()=>number;
}
const defaultHost:SoundHost={
  context:()=>{
    const C=globalThis.AudioContext ?? (globalThis as typeof globalThis & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    return C?new C():undefined;
  },
  fetch:path=>fetch(path),
  now:()=>performance.now(),
};
type Loop = {source:AudioBufferSourceNode; gain:GainNode;started:number;offset:number;duration:number};
type Activation = 'gesture'|'release'|'click'|'automatic';
type TestKind = 'effects'|'ambience';
type QueuedTest = {kind:TestKind;expires:number;token:number};
export function audioGesture(event:Pick<Event,'type'|'isTrusted'>&{pointerType?:string}):Activation|undefined{
  if(!event.isTrusted)return;
  // A touch pointerdown can precede WebKit's actual user activation. Never
  // let that early event create a permanently pending resume request.
  if(event.type==='pointerdown')return event.pointerType==='mouse'?'gesture':undefined;
  if(event.type==='pointerup'||event.type==='touchend')return 'release';
  if(event.type==='click')return 'click';
  if(event.type==='keydown')return 'gesture';
}
export class FactoryAudio {
  preferences: AudioPreferences;
  private ctx?:AudioContext;
  private master?:GainNode;
  private buses?:Record<AudioChannel,GainNode>;
  private ambienceGain?:GainNode;
  private buffers=new Map<Asset,Promise<AudioBuffer|undefined>>();
  private decoded=new Map<Asset,AudioBuffer>();
  private retryAfter=new Map<Asset,number>();
  private music?:Loop;
  private ambient?:Loop;
  private wantedMusic?:MusicTrack;
  private wantedAmbient=false;
  private musicGeneration=0;
  private ambientGeneration=0;
  private musicPending?:number;
  private ambientPending?:number;
  private musicPosition:Partial<Record<MusicTrack,number>>={};
  private scene:Scene='title';
  private factoryTrack:FactoryTrack='factory';
  private musicAsset():MusicTrack{return this.scene==='title'?'title':this.factoryTrack;}
  setFactoryTrack(track:FactoryTrack){
    if(this.factoryTrack===track)return;
    const previous=this.factoryTrack;this.factoryTrack=track;
    this.buffers.delete(previous);this.decoded.delete(previous);
    if(this.scene==='factory')this.sync();
  }
  private visible=true;
  private activity=0;
  private resumed=false;
  private resumePending?:{at:number;kind:Activation;token:number};
  private resumeGeneration=0;
  private testGeneration=0;
  private queuedTest?:QueuedTest;
  private testStatus='';
  private unsupported=false;
  private lastCue=new Map<Cue,number>();
  private voices=new Set<AudioBufferSourceNode>();
  private previewVoice?:AudioBufferSourceNode;
  private previewGeneration=0;
  private voiceGeneration=0;
  constructor(prefs:AudioPreferences,private readonly host:SoundHost=defaultHost){this.preferences=audioPreferences(prefs);}
  get available(){return !this.unsupported;}
  get unlocked(){return this.ctx?.state==='running';}
  private enabled(){return this.visible&&!this.preferences.muted&&channels.some(k=>this.preferences[k]>0);}
  /** Report browser/decoder state, not audibility at the physical speaker. */
  get status(){
    const engine=this.preferences.muted||!channels.some(k=>this.preferences[k]>0)?'muted':
      !this.visible?'hidden':this.unsupported?'unavailable':this.ctx?.state??'waiting';
    const asset=this.musicAsset();
    const soundtrack=this.preferences.music===0?'off':this.music&&this.ctx?.state==='running'?'scheduled':
      this.retryAfter.has(asset)?'unavailable':this.decoded.has(asset)?'ready':this.buffers.has(asset)?'loading':'waiting';
    const effects=this.preferences.effects===0?'off':this.retryAfter.has('effects')?'unavailable':
      this.decoded.has('effects')?'ready':this.buffers.has('effects')?'loading':'waiting';
    const test=this.queuedTest&&this.host.now()>this.queuedTest.expires?'Test did not start. Tap Restart audio and try again.':this.testStatus;
    return {engine:String(engine),soundtrack,effects,test};
  }
  private contextChanged(c:AudioContext){
    if(c!==this.ctx)return;
    if(c.state==='running'){
      this.resumed=true;this.resumePending=undefined;
    }else this.stopVoices();
    this.sync();
    this.flushTest();
  }
  /** Call from trusted input, or after a previously unlocked tab returns. */
  activate(kind:Activation='gesture'){
    if(!this.enabled()||this.unsupported)return;
    if(kind==='automatic'&&!this.resumed)return;
    try{
      if(this.ctx?.state==='closed'){
        if(kind==='automatic')return;
        this.releaseContext();
      }
      if(!this.ctx){
        const c=this.host.context();
        if(!c){this.unsupported=true;return;}
        this.ctx=c;
        this.master=c.createGain();this.master.gain.value=0.8;this.master.connect(c.destination);
        this.buses={music:c.createGain(),effects:c.createGain(),ambience:c.createGain()};
        for(const k of channels)this.buses[k].connect(this.master);
        this.ambienceGain=c.createGain();this.ambienceGain.gain.value=0;this.ambienceGain.connect(this.buses.ambience);
        c.onstatechange=()=>this.contextChanged(c);
        this.applyGains();
      }
      const c=this.ctx;
      if(c.state==='running'){
        this.resumed=true;this.resumePending=undefined;this.sync();this.flushTest();return;
      }
      const pending=this.resumePending,now=this.host.now();
      // A suspended context's resume() promise may remain unresolved until
      // genuine user activation. A subsequent click must be allowed to retry
      // even while a pointer-release or automatic request is still pending.
      if(pending&&(kind==='automatic'||pending.kind===kind&&now-pending.at<250))return;
      const token=++this.resumeGeneration;
      this.resumePending={at:now,kind,token};
      void c.resume().then(()=>{this.contextChanged(c);},()=>{}).catch(()=>{}).finally(()=>{
        if(this.resumePending?.token===token)this.resumePending=undefined;
      });
    }catch{this.unsupported=true;}
  }
  /** Recreate an interrupted/stalled graph on a direct user request. */
  restart(){
    this.releaseContext();
    this.unsupported=false;
    this.activate('click');
  }
  private releaseContext(){
    const c=this.ctx;
    if(c){
      if(this.music&&this.wantedMusic)this.musicPosition[this.wantedMusic]=(this.music.offset+c.currentTime-this.music.started)%this.music.duration;
      c.onstatechange=null;
      this.stopLoop(this.music,0.04);this.stopLoop(this.ambient,0.04);this.stopVoices();
      try{this.master?.disconnect();}catch{}
      try{if(c.state!=='closed')void c.close().catch(()=>{});}catch{}
    }
    this.ctx=undefined;this.master=undefined;this.buses=undefined;this.ambienceGain=undefined;
    this.music=undefined;this.ambient=undefined;this.wantedMusic=undefined;this.wantedAmbient=false;
    this.musicGeneration++;this.ambientGeneration++;this.musicPending=undefined;this.ambientPending=undefined;
    this.resumeGeneration++;this.resumePending=undefined;this.resumed=false;
    this.buffers.clear();this.decoded.clear();this.retryAfter.clear();
    this.queuedTest=undefined;this.testGeneration++;this.testStatus='';
  }
  /** Keep an explicit test request until the engine is running and audio decoded. */
  test(kind:TestKind){
    if(this.ctx?.state==='closed')this.releaseContext();
    this.queuedTest=undefined;
    const token=++this.testGeneration;
    if(!this.enabled()||this.preferences[kind]===0){
      this.testStatus='Enable sound and raise the '+(kind==='effects'?'effects':'ambience')+' volume before testing.';return;
    }
    this.retryAfter.delete(kind);
    this.queuedTest={kind,expires:this.host.now()+15000,token};
    this.testStatus='Waiting for audio engine…';
    this.activate('click');
    this.flushTest();
  }
  private flushTest(){
    const request=this.queuedTest;
    if(!request||!this.enabled()||!this.ctx||this.ctx.state!=='running')return;
    if(this.host.now()>request.expires){this.queuedTest=undefined;this.testStatus='Test timed out. Tap Test again.';return;}
    this.queuedTest=undefined;
    this.testStatus='Preparing sound test…';
    const c=this.ctx;
    void this.load(request.kind).then(buffer=>{
      if(request.token!==this.testGeneration||c!==this.ctx||!this.enabled()||this.preferences[request.kind]===0)return;
      if(this.host.now()>request.expires){this.testStatus='Test timed out. Tap Test again.';return;}
      if(!buffer){this.testStatus='Sound file unavailable. Check Offline audio or reconnect.';return;}
      if(c.state!=='running'){
        if(this.host.now()<=request.expires){this.queuedTest=request;this.testStatus='Audio interrupted. Tap Test again to resume.';}
        else this.testStatus='Test timed out. Tap Test again.';
        return;
      }
      if(request.kind==='effects')this.play('success',true);else this.previewAmbience();
      this.testStatus='Test sent to the audio output. If silent, check media volume, Silent mode and Bluetooth.';
    }).catch(()=>{if(request.token===this.testGeneration)this.testStatus='Sound test unavailable. Tap Restart audio.';});
  }
  update(prefs:AudioPreferences){
    this.preferences=audioPreferences(prefs);
    this.applyGains();
    if(!this.enabled()){this.stopVoices();this.queuedTest=undefined;this.testGeneration++;this.testStatus='';}
    this.sync();
  }
  setScene(scene:Scene){
    if(scene===this.scene)return;
    const previous=this.musicAsset();this.scene=scene;this.activity=0;
    this.stopPreview();
    this.buffers.delete(previous);this.decoded.delete(previous); // retain only the current soundtrack
    this.applyGains();this.sync();
  }
  setVisible(visible:boolean){
    if(this.visible===visible){if(visible&&this.resumed)this.activate('automatic');return;}
    this.visible=visible;
    if(!visible){this.activity=0;this.stopVoices();this.queuedTest=undefined;this.testGeneration++;this.testStatus='';}
    this.applyGains();this.sync();
    if(visible&&this.resumed)this.activate('automatic');
  }
  setActivity(value:number){
    const target=Math.max(0,Math.min(1,Number.isFinite(value)?value:0));
    if(Math.abs(target-this.activity)<.025&&target!==0)return;
    if(target===this.activity)return;
    this.activity=target;
    if(this.ctx&&this.ambienceGain)this.ramp(this.ambienceGain.gain,this.activity,.21);
  }
  private ramp(param:AudioParam,target:number,tau=.06){
    const t=this.ctx!.currentTime;
    param.cancelScheduledValues(t);param.setTargetAtTime(target,t,tau);
  }
  private applyGains(){
    if(!this.ctx||!this.buses)return;
    const p=this.preferences;
    this.ramp(this.master!.gain,p.muted||!this.visible?0:.8,.025);
    this.ramp(this.buses.music.gain,p.music*.008);
    this.ramp(this.buses.effects.gain,p.effects*.006);
    this.ramp(this.buses.ambience.gain,p.ambience*.008);
    this.ramp(this.ambienceGain!.gain,this.activity,.2);
  }
  /** Called after a successful offline download or when the connection returns.
   * Keep running tracks and pending requests; only failed loads need another try. */
  retryMissing(){
    this.retryAfter.clear();
    this.sync();
  }
  private canRetry(asset:Asset){return this.host.now()>=(this.retryAfter.get(asset)??0);}
  private load(asset:Asset){
    const existing=this.buffers.get(asset);if(existing)return existing;
    if(!this.canRetry(asset))return Promise.resolve(undefined);
    const c=this.ctx!;
    const task=this.host.fetch('audio/'+asset+'.mp3').then(r=>{
      if(!r.ok)throw Error('Audio unavailable');
      return r.arrayBuffer();
    }).then(data=>c.decodeAudioData(data)).then(buffer=>{
      if(this.buffers.get(asset)===task){this.decoded.set(asset,buffer);this.retryAfter.delete(asset);}
      return buffer;
    }).catch(()=>{
      if(this.buffers.get(asset)===task){
        this.buffers.delete(asset);
        this.retryAfter.set(asset,this.host.now()+15000);
      }
      return undefined;
    });
    this.buffers.set(asset,task);
    return task;
  }
  private loop(buffer:AudioBuffer,destination:AudioNode,offset=0):Loop{
    const c=this.ctx!,source=c.createBufferSource(),gain=c.createGain(),t=c.currentTime;
    source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(destination);
    gain.gain.value=0;gain.gain.setTargetAtTime(1,t,.15);
    offset=offset%buffer.duration;
    source.start(t,offset);
    source.onended=()=>{source.disconnect();gain.disconnect();};
    return {source,gain,started:t,offset,duration:buffer.duration};
  }
  private stopLoop(loop:Loop|undefined,fade=.14){
    if(!loop||!this.ctx)return;
    try {
      const t=this.ctx.currentTime;
      loop.gain.gain.cancelScheduledValues(t);loop.gain.gain.setTargetAtTime(0,t,fade/4);
      loop.source.stop(t+fade);
    }catch{}
  }
  private sync(){
    if(!this.ctx||!this.buses)return;
    const canPlay=this.enabled()&&this.ctx.state==='running';
    const wanted=canPlay&&this.preferences.music>0?this.musicAsset():undefined;
    if(wanted!==this.wantedMusic || (wanted&&!this.music&&this.musicPending===undefined&&this.canRetry(wanted))){
      const previous=this.wantedMusic;
      this.wantedMusic=wanted;
      const token=++this.musicGeneration;
      if(previous&&this.music)this.musicPosition[previous]=(this.music.offset+this.ctx.currentTime-this.music.started)%this.music.duration;
      this.stopLoop(this.music);this.music=undefined;this.musicPending=undefined;
      if(wanted){this.musicPending=token;void this.load(wanted).then(buffer=>{
        if(buffer&&token===this.musicGeneration&&this.wantedMusic===wanted&&this.enabled()&&this.ctx?.state==='running')
          this.music=this.loop(buffer,this.buses!.music,this.musicPosition[wanted]??0);
      }).catch(()=>{}).finally(()=>{if(this.musicPending===token)this.musicPending=undefined;});}
    }
    const ambient=canPlay&&this.scene==='factory'&&this.preferences.ambience>0;
    if(ambient!==this.wantedAmbient || (ambient&&!this.ambient&&this.ambientPending===undefined&&this.canRetry('ambience'))){
      this.wantedAmbient=ambient;
      const token=++this.ambientGeneration;
      this.stopLoop(this.ambient);this.ambient=undefined;this.ambientPending=undefined;
      if(ambient){this.ambientPending=token;void this.load('ambience').then(buffer=>{
        if(buffer&&token===this.ambientGeneration&&this.wantedAmbient&&this.enabled()&&this.ctx?.state==='running')this.ambient=this.loop(buffer,this.ambienceGain!);
      }).catch(()=>{}).finally(()=>{if(this.ambientPending===token)this.ambientPending=undefined;});}
    }
    if(canPlay&&this.preferences.effects>0)void this.load('effects');
  }
  private stopVoices(){
    this.voiceGeneration++;
    for(const voice of this.voices)try{voice.stop();}catch{}
    this.voices.clear();this.stopPreview();
  }
  private stopPreview(){
    this.previewGeneration++;
    if(this.previewVoice)try{this.previewVoice.stop();}catch{}
    this.previewVoice=undefined;
  }
  play(cue:Cue,preview=false){
    if(!this.ctx||!this.enabled()||!this.preferences.effects)return;
    const started=this.host.now(),generation=this.voiceGeneration,[offset,duration,interval]=cueWindows[cue];
    if(!preview&&started-(this.lastCue.get(cue)??-Infinity)<interval)return;
    this.lastCue.set(cue,started);
    const emit=(buffer:AudioBuffer|undefined,alreadyDecoded=false)=>{
      try{
        if(generation!==this.voiceGeneration||!buffer||!this.ctx||!this.enabled()||this.ctx.state!=='running'||!this.preferences.effects||(!alreadyDecoded&&!preview&&this.host.now()-started>350))return;
        if(this.voices.size>=3){
          if(cue==='click'&&!preview)return;
          const first=this.voices.values().next().value;if(first){this.voices.delete(first);try{first.stop();}catch{}}
        }
        const voice=this.ctx.createBufferSource();voice.buffer=buffer;voice.connect(this.buses!.effects);
        this.voices.add(voice);
        voice.onended=()=>{this.voices.delete(voice);voice.disconnect();};
        voice.start(0,offset,Math.min(duration,buffer.duration-offset));
      }catch{/* Never let a device audio error interrupt a build. */}
    };
    const ready=this.decoded.get('effects');
    if(ready)emit(ready,true);else void this.load('effects').then(buffer=>emit(buffer)).catch(()=>{});
  }
  previewAmbience(){
    if(!this.ctx||!this.enabled()||!this.preferences.ambience)return;
    this.stopPreview();
    const generation=this.previewGeneration;
    void this.load('ambience').then(buffer=>{
      if(generation!==this.previewGeneration||!buffer||!this.ctx||!this.enabled()||this.ctx.state!=='running'||!this.preferences.ambience)return;
      this.stopPreview();
      const source=this.ctx.createBufferSource();source.buffer=buffer;const gain=this.ctx.createGain();source.connect(gain);gain.connect(this.buses!.ambience);
      const t=this.ctx.currentTime,duration=Math.min(2.4,buffer.duration);
      gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(1,t+.14);gain.gain.setValueAtTime(1,t+duration-.25);gain.gain.linearRampToValueAtTime(0,t+duration);
      this.previewVoice=source;
      source.onended=()=>{if(this.previewVoice===source)this.previewVoice=undefined;source.disconnect();gain.disconnect();};
      source.start(t,0,duration);
    }).catch(()=>{});
  }
}
