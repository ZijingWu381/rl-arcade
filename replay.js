// Frame zero is the reset observation. Frame t + 1 holds o[t + 1] and the
// action, reward and flags of transition t. A replay never runs the simulator.
const historyList=[];
let live=null,episode=null,replaying=false,channel=-1,vector=false,stepMode=false,running=false,busy=false,session=null;
const limit=124*1024*1024;
const capText='The browser recording limit is 124 MiB per episode. Export this recording and restart.';
const end=f=>f.terminated||f.truncated;
const frame=()=>episode.frames[episode.t];
const pixels=o=>o&&typeof o.rgb==='string';
const current=()=>episode.g;
const isClassic=()=>current().suite==='classic';
const check=(yes,msg)=>{if(!yes)throw Error(msg)};
function validateObs(g,o){
 if(g.labels){check(Array.isArray(o)&&o.length===g.labels.length&&o.every(Number.isFinite),'Expected '+g.labels.length+' finite numbers per observation.');return o}
 if(g.suite==='minatar'){
  const n=o?.[0]?.[0]?.length;
  check(Array.isArray(o)&&o.length===10&&Number.isInteger(n)&&n>0&&n<=64&&o.every(r=>Array.isArray(r)&&r.length===10&&r.every(t=>Array.isArray(t)&&t.length===n&&t.every(b=>[true,false,0,1].includes(b)))),'Expected a 10 × 10 × C binary tensor.');return o
 }
 if(Array.isArray(o)){
  const h=o.length,w=o[0]?.length;check(w>0&&h>0&&w<=1024&&h<=1024,'Invalid image size.');
  let bytes='';for(const r of o){check(Array.isArray(r)&&r.length===w,'Inconsistent RGB rows.');for(const p of r){check(Array.isArray(p)&&p.length===3&&p.every(v=>Number.isInteger(v)&&v>=0&&v<=255),'Supply RGB bytes in H × W × 3 order.');bytes+=String.fromCharCode(...p)}}
  o={w,h,rgb:btoa(bytes)}
 }
 check(pixels(o)&&[o.h,o.w].every(z=>Number.isInteger(z)&&z>0&&z<=1024)&&atob(o.rgb).length===o.h*o.w*3,'Expected an RGB image, either a nested array or {w,h,rgb} with base64 RGB bytes.');
 if(g.suite==='procgen')check(o.w===64&&o.h===64,'Procgen observations must be 64 × 64.');
 return o
}
function validScene(s){
 const tuple=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isFinite(v)&&Math.abs(v)<1000);
 return s&&Array.isArray(s.ground)&&s.ground.length===11&&s.ground.every((t,i)=>tuple(t,2)&&t[0]===2*i)&&tuple(s.body,3)&&Array.isArray(s.legs)&&s.legs.length===2&&s.legs.every(p=>tuple(p,3))
}
function validateRender(s){
 check(typeof s==='string'&&s.length<=4000000&&s.startsWith('iVBORw0KGgo')&&/^[A-Za-z0-9+/]+=*$/.test(s),'Invalid saved Gymnasium frame.');
 const h=atob(s.slice(0,32));
 const size=new DataView(Uint8Array.from(h,c=>c.charCodeAt(0)).buffer);
 check([16,20].every(i=>size.getUint32(i)>0&&size.getUint32(i)<=2048),'Invalid saved image dimensions.');
 return s
}
function readStickiness(v){
 if(v==null)return;
 check(typeof v==='object'&&Number.isFinite(v.probability)&&v.probability>=0&&v.probability<=1&&['frame','step'].includes(v.unit),'Invalid sticky action settings.');
 if(v.frameskip!=null)check(Number.isInteger(v.frameskip)&&v.frameskip>0,'Invalid frame skip.');
 return {probability:v.probability,unit:v.unit,frameskip:v.frameskip}
}
const cleanId=x=>String(x||'').toLowerCase().replace(/^ale\//,'').replace(/-v\d+$/,'').replace(/[^a-z0-9]/g,'');
function readEpisode(d,label){
 const id=d.env_id??d.env??d.game??d.id;
 check(typeof id==='string','Provide env_id, such as CartPole-v1.');
 const suite=String(d.suite||(/^ALE\//i.test(id)?'atari':'')).toLowerCase().replace('gymnasium','classic');
 const matches=Object.values(library).flat().filter(g=>(!suite||suite===g.suite)&&[g.id,g.name].some(v=>cleanId(v)===cleanId(id)));
 if(matches.length===0&&suite==='atari'&&/^ALE\/[A-Za-z0-9_]+-v5$/.test(id))matches.push(other('atari',id,id.slice(4,-3)));
 check(matches.length===1,'Use a known env_id and include suite for ambiguous names, such as Breakout.');
 const g=matches[0],acts=d.actions,obs=d.observations??d.obs,rews=d.rewards;
 check(Array.isArray(acts)&&acts.length>0&&acts.length<=100000,'Expected 1 to 100,000 discrete actions.');
 const N=acts.length;
 let actions=d.action_meanings??g.actions;
 if(g.suite==='atari'&&!d.action_meanings)actions=Array.from({length:18},(_,i)=>'Action '+i);
 check(Array.isArray(actions)&&actions.length>0&&actions.length<=64&&actions.every(n=>typeof n==='string'&&n.length<=48),'Invalid action_meanings.');
 check(acts.every(a=>Number.isInteger(a)&&a>=0&&a<actions.length),'An action is outside the selected action space.');
 check(rews==null||(Array.isArray(rews)&&rews.length===N&&rews.every(Number.isFinite)),'Include one finite reward per action or omit rewards.');
 if(obs==null){
  check(g.engine&&g.key!=='lander'&&Array.isArray(d.initial_observation),'For exact replay, include T + 1 observations for T actions.');
  check(N<=g.cap,'Too many actions for one reconstructed episode.');
  let o=validateObs(g,d.initial_observation),s=g.engine.fromObs(o),sum=0;
  const frames=[{obs:o,total:0}];
  for(let i=0;i<N;i++){
   const f=g.engine.step(s,acts[i]);s=f.state;
   check(i===N-1||!f.terminated,'Reconstruction ended early. Include recorded observations instead.');
   frames.push({obs:validateObs(g,f.obs),reward:f.reward,total:sum+=f.reward,terminated:f.terminated,truncated:i+1===g.cap,action:acts[i]})
  }
  return {g,id:g.id,fps:g.fps,source:'Reconstructed',actions,frames,t:0,label,estimated:true}
 }
 check(Array.isArray(obs)&&obs.length===N+1,'For T actions supply T + 1 observations, including the reset frame.');
 if(d.render_png!=null)check(g.labels&&Array.isArray(d.render_png)&&d.render_png.length===N+1,'Supply one Gymnasium image for every observation.');
 const flags=(f,i)=>Array.isArray(f)?Boolean(f[i]):Boolean(f&&i===N-1);
 for(const flagsArr of [d.terminated,d.truncated,d.dones,d.auto_reset])check(flagsArr==null||typeof flagsArr==='boolean'||Array.isArray(flagsArr)&&flagsArr.length===N&&flagsArr.every(v=>[true,false,0,1].includes(v)),'Invalid terminal flags.');
 let sum=0;
 const frames=obs.map((o,i)=>{
  const x={obs:validateObs(g,o),total:rews?sum:null};
  if(d.render_png)x.renderPng=validateRender(d.render_png[i]);
  if(g.key==='lander'&&validScene(d.scenes?.[i]))x.scene=d.scenes[i];
  if(i){
   x.action=acts[i-1];x.reward=rews?.[i-1]??null;if(rews)x.total=sum+=x.reward;
   x.terminated=flags(d.terminated??d.dones,i-1);x.truncated=flags(d.truncated,i-1);x.autoReset=flags(d.auto_reset,i-1);
   if(Number.isInteger(d.applied_actions?.[i-1]))x.appliedAction=d.applied_actions[i-1];
   check(!end(x)||i===N,'Each file must contain one episode.')
  }
  return x
 });
 const chans=Array.isArray(d.channels)&&d.channels.every(x=>typeof x==='string')?d.channels:null;
 if(g.suite==='minatar')check(frames.every(f=>f.obs[0][0].length===frames[0].obs[0][0].length),'Channel count changed within this episode.');
 const origin=typeof d.source==='string'?d.source.slice(0,80):null;
 const activeActions=Array.isArray(d.active_actions)&&d.active_actions.every(Number.isInteger)?d.active_actions:undefined;
 return {g,id,source:d.reconstructed?'Reconstructed':'Imported',origin,stickiness:readStickiness(d.stickiness),estimated:!!d.reconstructed,actions,activeActions,frames,t:0,label,channels:chans,fps:Number.isFinite(d.fps)&&d.fps>=1&&d.fps<=240?d.fps:g.fps,seed:Number.isInteger(d.seed)?d.seed:null,difficulty:['easy','hard'].includes(d.difficulty)?d.difficulty:undefined}
}
function exportData(e){
 const f=e.frames,x=f.slice(1);return {schema:'rl-arcade/1',env_id:e.id,suite:e.g.suite,source:e.origin||e.source,difficulty:e.difficulty,fps:e.fps,seed:e.seed,action_meanings:e.actions,active_actions:e.activeActions,channels:e.channels,reconstructed:e.estimated,
  stickiness:e.stickiness,render_png:f[0].renderPng?f.map(z=>z.renderPng):undefined,
  observations:f.map(z=>z.obs),actions:x.map(z=>z.action),rewards:x.some(z=>z.reward==null)?undefined:x.map(z=>z.reward),terminated:x.map(z=>!!z.terminated),truncated:x.map(z=>!!z.truncated),
  scenes:f.some(z=>z.scene)?f.map(z=>z.scene):undefined,auto_reset:x.some(z=>z.autoReset)?x.map(z=>!!z.autoReset):undefined,applied_actions:x.some(z=>z.appliedAction!=null)?x.map(z=>z.appliedAction):undefined}
}
function save(e){
 pause();if(e.frames.length<2)return toast('Make a move to start recording.');
 const data=JSON.stringify(exportData(e)),file=new Blob([data],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=e.g.name.replace(/[^a-zA-Z0-9]+/g,'')+'-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function remember(e){
 if(e.frames.length<2||historyList.includes(e))return;
 historyList.unshift(e);let size=0;for(let i=0;i<historyList.length;i++){size+=historyList[i].bytes||0;if(i>=12||i&&size>180*1024*1024){historyList.splice(i);break}}
 $('count').hidden=false;$('count').textContent=historyList.length
}
function watch(e){
 pause();$('modal').close();episode={...e,t:0};replaying=true;show()
}
function resume(){pause();episode=live;replaying=false;show()}
function listReplays(){
 pause();
 const items=historyList.map((e,i)=>'<div class="row reprow"><button data-episode="'+i+'">'+icon('play',15)+'<span>'+esc(e.g.name)+' <small>'+esc(e.label||e.source)+' · '+(e.frames.length-1)+' steps · Return '+fmt(e.frames.at(-1).total)+'</small></span></button><button aria-label="Export '+esc(e.g.name)+'" data-save="'+i+'">'+icon('download')+'</button></div>').join('');
 popup('Replays',(items||'<p>Play a game or import a trajectory to start your replay library.</p>')+'<p>The latest episodes stay in this tab. Export any you want to keep before closing it.</p><button class="outline" id="moreImport">'+icon('upload')+'Import trajectory</button>');
 $('moreImport').onclick=()=>importDialog();
 document.querySelectorAll('[data-episode]').forEach(el=>el.onclick=()=>watch(historyList[el.dataset.episode]));
 document.querySelectorAll('[data-save]').forEach(el=>el.onclick=()=>save(historyList[el.dataset.save]))
}
function importDialog(error=''){
 popup('Import trajectory',(error?'<p style="color:#ffac91">'+esc(error)+'</p>':'')+'<p>Open one episode from a JSON file. The browser reads it locally. You can also drop it on the app.</p><button class="primary" id="choose">'+icon('upload')+'Choose JSON file</button><p>For <strong>T</strong> actions, include <strong>T + 1</strong> observations starting at reset. Rewards are optional. Export a recording to get a working example.</p><pre>{"env_id":"MountainCar-v0",\n "observations":[[-0.5,0],[-0.501,-0.001]],\n "actions":[0], "rewards":[-1]}</pre><details><summary>Formats and fidelity</summary><p>Use numeric vectors for the four base tasks. Pass observation values before any normalization for a meaningful scene. Lunar terrain and legs are schematic without scenes.</p><p>For MinAtar use 10 × 10 × C binary arrays. For Procgen and Atari use RGB byte arrays in H × W × 3 order or objects with w, h and base64 rgb. Supply suite and action_meanings for custom mappings.</p><p>CartPole, Acrobot and MountainCar can reconstruct from initial_observation plus actions. This recomputes rewards and can drift. Seed alone is insufficient. Maximum file size is 128 MiB.</p></details>');
 $('choose').onclick=()=>$('file').click();
 $('choose').focus({preventScroll:true})
}
async function loadFile(file){
 if(!file)return;pause();
 try{
  check(file.size<=128*1024*1024,'File exceeds 128 MiB. Split the episode into shorter clips.');
  const e=readEpisode(JSON.parse(await file.text()),file.name);e.bytes=file.size;remember(e);watch(e)
 }catch(err){importDialog(err.message)}
}
$('import').onclick=()=>importDialog();$('file').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''};
window.addEventListener('dragover',e=>e.preventDefault());window.addEventListener('drop',e=>{e.preventDefault();loadFile(e.dataTransfer.files[0])});
$('save').onclick=()=>save(episode);$('liveTab').onclick=()=>{if(replaying)resume();else $('play').focus()};$('replayTab').onclick=listReplays;
$('watch').onclick=()=>replaying?resume():watch(live);
$('seek').oninput=e=>seek(+e.target.value);$('back').onclick=()=>seek(episode.t-1);$('next').onclick=()=>seek(episode.t+1);
function seek(t){pause();episode.t=Math.max(0,Math.min(episode.frames.length-1,t));render()}
