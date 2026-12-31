const assert = require('node:assert/strict');
const {test} = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const scope = 'https://factory.test/game/';
const tracks = ['title', 'factory', 'ambience', 'effects', 'recurrence', 'complex-orbit', 'matrix-horizon'].map(n => scope+'audio/'+n+'.mp3');
const source = fs.readFileSync(require('node:path').join(__dirname, 'sw.js'), 'utf8');
function harness() {
  const handlers = {}, stores = new Map(), requests = new Map(), bad = new Map();
  let offline=false, quota=false, claimed=0;
  const abs = key => new URL(typeof key==='string'?key:key.url,scope).href;
  async function fetcher(key) {
    const url=abs(key);
    requests.set(url,(requests.get(url)??0)+1);
    if(offline)throw Error('Network unavailable');
    await Promise.resolve();
    if(bad.has(url))return bad.get(url)();
    return new Response('fixture', {headers:{'content-type':url.endsWith('.mp3')?'audio/mpeg':'text/plain'}});
  }
  const caches={
    async open(name) {
      if(!stores.has(name))stores.set(name,new Map());
      const content=stores.get(name);
      return {
        async match(key,{ignoreSearch=false}={}) {
          const url=abs(key), found=ignoreSearch?[...content.keys()].find(k=>k.split('?')[0]===url.split('?')[0]):url;
          return content.get(found)?.clone();
        },
        async put(key,res) {
          if(quota)throw Error('QuotaExceededError');
          content.set(abs(key),res.clone());
        },
        async addAll(keys) {
          const result=await Promise.all(keys.map(async key=>[abs(key),await fetcher(key)]));
          if(result.some(([_,res])=>!res.ok))throw Error('Essential resource missing');
          for(const [key,res] of result)content.set(key,res.clone());
        },
      };
    },
    keys:async()=>[...stores.keys()],
    async delete(name){return stores.delete(name);},
  };
  class ScopedRequest extends Request {constructor(url,opts){super(abs(url),opts);}}
  const self={registration:{scope},clients:{claim:async()=>{claimed++;}},skipWaiting(){},addEventListener:(name,fn)=>handlers[name]=fn};
  vm.runInNewContext(source,{self,caches,fetch:fetcher,Request:ScopedRequest,Response,URL,AbortController,setTimeout,clearTimeout,Map,Set,Promise});
  function lifecycle(name){let wait;handlers[name]({waitUntil:p=>{wait=p;}});return wait;}
  async function message(type) {
    let wait,reply;
    handlers.message({data:{type},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>wait=p});
    await wait;
    return JSON.parse(JSON.stringify(reply));
  }
  function get(url,opts){let promise;handlers.fetch({request:new ScopedRequest(url,opts),respondWith:p=>promise=p});return promise;}
  return {caches,stores,requests,bad,lifecycle,message,get,setOffline:v=>offline=v,setQuota:v=>quota=v,get claimed(){return claimed;}};
}
test('an optional missing soundtrack does not block the core; retry stores only missing assets',async()=>{
  const h=harness();
  h.bad.set(tracks[1],()=>new Response(null,{status:404}));
  h.bad.set(tracks[2],()=>new Response('<html>fallback</html>',{headers:{'content-type':'text/html'}}));
  await h.caches.open('mathematica-factory-old');
  await h.caches.open('other-site');
  await h.lifecycle('install');
  assert.equal(tracks.reduce((n,u)=>n+(h.requests.get(u)??0),0),0,'install must not wait on any audio');
  await h.lifecycle('activate');
  assert.equal(h.claimed,1);
  assert(!h.stores.has('mathematica-factory-old'));
  assert(h.stores.has('other-site'));
  h.setOffline(true);
  assert((await h.get(scope)).ok);
  assert((await h.get(scope+'app.js?cachebust=42')).ok);
  assert.equal((await h.message('audio-status')).stored,0);
  h.setOffline(false);
  assert.equal((await h.message('audio-download')).stored,tracks.length-2);
  h.setOffline(true);
  assert((await h.get(tracks[0])).ok);
  assert.equal((await h.get(tracks[1])).status,503);
  h.setOffline(false);
  h.bad.clear();
  assert.equal((await h.message('audio-download')).stored,tracks.length);
  assert.equal(h.requests.get(tracks[0]),1,'cached healthy asset is not fetched again');
  assert.equal(h.requests.get(tracks[3]),1);
  h.setOffline(true);
  for(const url of tracks)assert((await h.get(url)).ok);
});
test('essential files remain mandatory',async()=>{
  const h=harness();
  h.bad.set(scope+'app.js',()=>new Response(null,{status:404}));
  await assert.rejects(h.lifecycle('install'));
  assert.equal(h.claimed,0);
});
test('partial, empty and unsuccessful downloads never count as offline ready; quota failure still streams',async()=>{
  const h=harness();await h.lifecycle('install');
  h.bad.set(tracks[0],()=>new Response('partial',{status:206,headers:{'content-type':'audio/mpeg'}}));
  h.bad.set(tracks[1],()=>new Response(null,{status:200,headers:{'content-type':'audio/mpeg'}}));
  h.bad.set(tracks[2],()=>new Response(null,{status:500}));
  assert.equal((await h.message('audio-download')).stored,tracks.length-3);
  h.bad.clear();h.setQuota(true);
  const [a,b]=await Promise.all([h.get(tracks[0]),h.get(tracks[0])]);
  assert(a.ok&&b.ok);assert.equal(await a.text(),await b.text());
  assert.equal(h.requests.get(tracks[0]),2,'one original failed download and one shared retry');
  assert.equal((await h.message('audio-status')).stored,tracks.length-3);
  assert.equal(h.get(tracks[0],{headers:{Range:'bytes=0-10'}}),undefined);
});
test('upgrading preserves valid downloaded sound files without network or blocking the new shell',async()=>{
  const h=harness();
  const old=await h.caches.open('mathematica-factory-6.3.15');
  const audio=new Response('sound',{headers:{'content-type':'audio/mpeg'}});
  await old.put(tracks[0],audio);await old.put(tracks[6],audio);
  await old.put(tracks[1],new Response('<html>bad</html>',{headers:{'content-type':'text/html'}}));
  await old.put(tracks[2],new Response(null,{headers:{'content-type':'audio/mpeg'}}));
  await h.lifecycle('install');
  h.setOffline(true);
  await h.lifecycle('activate');
  assert.equal(h.claimed,1);
  assert(!h.stores.has('mathematica-factory-6.3.15'));
  assert.equal((await h.message('audio-status')).stored,2);
  assert.equal(await (await h.get(tracks[0])).text(),'sound');
  assert.equal(await (await h.get(tracks[6])).text(),'sound');
  assert.equal(h.requests.get(tracks[0]),undefined);
  assert.equal(h.requests.get(tracks[6]),undefined);
  assert((await h.get(scope)).ok);
  // A later game-shell activation leaves the independent audio cache intact.
  await h.lifecycle('activate');assert.equal((await h.message('audio-status')).stored,2);
});

test('the Algebelt rebrand retains the installed application identity and legacy save/cache namespaces',()=>{
  const path=require('node:path');
  const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
  const m=JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.name,'Algebelt');assert.equal(m.short_name,'Algebelt');
  assert.equal(m.id,'./');assert.equal(m.start_url,'./');assert.equal(m.scope,'./');
  assert.match(read('index.html'),/<title>Algebelt<\/title>/);
  assert.match(read('src/storage.ts'),/database='mathematica-factory'/);
  assert.match(read('src/backups.ts'),/format:'mathematica-factory-save'/);
  assert.match(read('src/sound.ts'),/mathematica-factory:audio:v1/);
  assert.match(source,/prefix = 'mathematica-factory-'/);
  assert.match(source,/cacheName = prefix \+ '[0-9]+\.[0-9]+\.[0-9]+'/);
});

test('live inspector refreshes only the scrollable readout, not the action footer or panel geometry',()=>{
  const read=p=>fs.readFileSync(require('node:path').join(__dirname,p),'utf8');
  const main=read('src/main.ts'),css=read('ui.css');
  const live=main.slice(main.indexOf('function live()'),main.indexOf('function beltControls'));
  const inspect=main.slice(main.indexOf('function inspect(c:'),main.indexOf('function configureComparison'));
  assert.match(inspect,/inspect-body[\s\S]*id="current"[\s\S]*<\/div><div class="inspect-controls">[\s\S]*inspect-actions/);
  assert.match(live,/current\.innerHTML/);
  assert.doesNotMatch(live,/inspect-controls|inspect-actions|panel\.innerHTML/);
  assert.match(css,/#inspect:not\(\[hidden\]\)\s*\{[^}]*height:[^}]*overflow:hidden/);
  assert.match(css,/#inspect \.inspect-body\s*\{[^}]*overflow-y:auto/);
  assert.match(css,/#inspect \.inspect-controls\s*\{[^}]*flex:0 0 auto/);
  assert.doesNotMatch(css,/#inspect:has\(\.arrays\)/);
});

test('Algebelt has a separate subtitle and no Technology shortcut on completion screens',()=>{
  const read=p=>fs.readFileSync(require('node:path').join(__dirname,p),'utf8');
  const main=read('src/main.ts'),index=read('index.html');
  assert.match(main,/<h1>Alge<em>belt<\/em><\/h1><p class="mast-subtitle">Factories for the Working Mathematician<\/p>/);
  assert.match(index,/apple-mobile-web-app-title" content="Algebelt"/);
  assert.match(index,/<span>Alge<b>belt<\/b><\/span>/);
  const win=main.slice(main.indexOf('function win('),main.indexOf('function growthWin('));
  const frontier=main.slice(main.indexOf('function growthWin('),main.indexOf('function growthExpansion('));
  // Limit ordinary completion to its function; other menus may still link to research.
  const ordinary=win.slice(0,win.indexOf('\nfunction ',1));
  assert.doesNotMatch(ordinary,/btn\('scores'/);
  assert.doesNotMatch(frontier,/btn\('scores'/);
  assert.match(ordinary,/btn\('production','Factory report'/);
  assert.match(frontier,/btn\('production','Factory report'/);
  assert.match(main,/challenge\('scores','speed','Technology',researchStatus\(\)\)/);
});
