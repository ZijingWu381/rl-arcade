const held=new Map();
let lastAction=1,timer=null,inflight=false,nextTick=0,waiting=null,inTransit=null;
const speeds=new Map(),manual=[],opening=[],taps=[];
let resumeAfterStep=false,preferredStepMode=true,stepMode=preferredStepMode;
// Some browsers with shortcut extensions consume single letters on buttons
// and canvases. Use an actual input for game focus, without accepting text.
const gameKeys=$('gameKeys');
function focusGame(){
 if(replaying||$('modal').open||$('library').classList.contains('open')||document.activeElement===$('filter'))return;
 gameKeys.focus({preventScroll:true})
}
gameKeys.onbeforeinput=ev=>ev.preventDefault();
gameKeys.oninput=()=>{gameKeys.value=''};
// In Dia, Escape can blur the focused control before the page sees keydown.
// Restore game focus only if no other control took focus in the meantime.
function returnToGame(){
 if(document.activeElement===document.body&&document.hasFocus())focusGame()
}
for(const field of [gameKeys,$('filter')])field.addEventListener('blur',ev=>{
 if(ev.relatedTarget||!document.hasFocus())return;
 requestAnimationFrame(()=>{
  if(document.activeElement!==document.body||!document.hasFocus()||$('modal').open||replaying)return;
  if(field===$('filter')){$('filter').value='';nav();drawer(false)}
  else pause();
  focusGame()
 })
});
window.addEventListener('focus',returnToGame);
$('modal').addEventListener('close',focusGame);
$('games').addEventListener('click',returnToGame);
$('shell').addEventListener('click',ev=>{
 if(!ev.target.closest('select,input,.speed,#menu,#keys,#import,#replayTab'))focusGame()
});
$('speed').onchange=()=>{if(!replaying)speeds.set(current().key,$('speed').value);render();focusGame()};
function rngInit(s){return ()=>{let a=s+=0x6D2B79F5;a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return ((a^a>>>14)>>>0)/4294967296}}
function pause(keepOpening=false){
 clearTimeout(timer);running=false;held.clear();manual.length=0;taps.length=0;resumeAfterStep=false;
 if(!keepOpening)opening.length=0;
 if(episode)render()
}
async function begin(g){
 focusGame();
 if(busy||inflight){waiting=g;pause();return}
 pause(true);busy=true;$('play').disabled=true;const seed=crypto.getRandomValues(new Uint32Array(1))[0]>>>1;
 try{
  const native=installed(g)&&(g.suite!=='classic'||preferNative);
  if(!native&&!g.engine)return connections(g);
  const id=native?nativeID(g):g.id;
  if(native){$('status').textContent='Connecting…';$('deck').classList.add('loading');$('deck').dataset.loading='Opening '+g.name+'…'}
  const x=native?await call('reset',{suite:g.suite,id,seed,session}):g.engine.reset(rngInit(seed));
  if(native)session=x.session;
  const source=native?(x.backend||names[g.suite]):g.key==='lander'?'Planck model':'Browser model';
  const frames=[{obs:x.obs,scene:x.scene,renderPng:x.renderPng,total:0}];
  const stickiness=native?x.stickiness:{probability:0,unit:'step'};
  episode=live={g,id,seed,native,source,frames,stickiness,state:x.state,t:0,actions:x.actions||g.actions,activeActions:x.activeActions,fps:x.fps||g.fps,channels:x.channels,difficulty:x.difficulty,bytes:x.renderPng?.length||0};
  lastAction=g.key==='cartpole'?1:Math.max(0,episode.actions.indexOf('NOOP'));
  stepMode=preferredStepMode||(g.suite==='atari'&&!episode.actions.includes('NOOP'));
  busy=false;replaying=false;show();
  // Replay a tap made during reset even if the key was released before the reply.
  if(!waiting)for(const event of opening.splice(0)){
   if(event.length===1)release(event[0]);else press(...event)
  }
 }catch(err){popup('Could not load '+g.name,'<p>'+esc(err.message)+'</p><p>Check the package and game data for this environment. Your current recording is still available.</p>')}
 finally{busy=false;$('deck').classList.remove('loading');if(episode)render();if(waiting){const next=waiting;waiting=null;begin(next)}}
}
function highlight(){
 const active=new Set([...held.values()].map(k=>k.idx));
 const next=taps[0]?.value??manual[0]??inTransit;
 if(!active.size&&!replaying&&next!=null)active.add(next);
 if(!active.size&&running&&!replaying)active.add(lastAction);
 for(const b of $('controls').children)b.classList.toggle('held',active.has(+b.dataset.a))
 const status=$('pending');
 status.hidden=replaying||next==null;
 if(!status.hidden){
  const count=taps.length+manual.length;
  status.textContent=(count?'Queued '+count+' · ':'Sending · ')+actionName(episode,next)
 }
}
function press(code,key,preset){
 if(busy||waiting){if(!code.startsWith('pointer'))opening.push([code,key,preset]);return}
 if(replaying||end(frame())||episode.full||held.has(code))return;
 const idx=preset??inputFor(episode,key);
 const partial=current().id==='ALE/VideoCheckers-v5'&&['A','D','W','S'].includes(key);
 if((idx<0&&idx!==-2&&!partial)||idx>=episode.actions.length){
  if(['W','A','S','D'].includes(key))toast('This game uses '+episode.bindings.map(b=>b[0]).join(' / ')+'.');
  return
 }
 const entry={key,idx};held.set(code,entry);highlight();
 const value=resolveAction(entry);
 if(value<0)return;
 if(stepMode)manualStep(value);
 else{
  // Preserve distinct taps between slow ticks. Merge only simultaneous keys
  // that resolve to one native chord, never an earlier released press.
  const prior=taps.at(-1);
  if(prior&&held.get(prior.code)===prior.entry&&value!==idx&&value!==prior.value)taps.pop();
  taps.push({code,entry,value});highlight();if(!running)start()
 }
}
function release(code){
 if((busy||waiting)&&opening.length)opening.push([code]);
 held.delete(code);if(episode)highlight()
}
function manualStep(a){
 if(a<0)return;
 if(inflight){manual.push(a);highlight();return}
 advance(a)
}
async function advance(a){
 if(busy||inflight||replaying||end(frame())||episode.full)return;
 const e=episode;inflight=true;lastAction=a;inTransit=a;
 try{
  const x=e.native?await call('step',{session,action:a}):e.g.engine.step(e.state,a);
  inTransit=null;
  const prev=e.frames.at(-1);e.state=x.state;
  const f={action:a,obs:x.obs,scene:x.scene,reward:x.reward,total:prev.total+x.reward,terminated:!!x.terminated,truncated:!!x.truncated||(!e.native&&e.t+1>=e.g.cap),autoReset:x.autoReset,appliedAction:x.appliedAction};
  f.renderPng=x.renderPng;
  e.frames.push(f);e.t++;e.bytes+=(x.obs.rgb?.length|| (e.g.suite==='minatar'?3000:x.scene?1100:180))+150+(f.renderPng?.length||0);
  remember(e);
  if(e.bytes>=limit||e.t>=100000){e.full=true;toast(capText)}
  if(episode===e){if(end(f)||e.full)pause();else render()}
 }catch(err){pause();toast(err.message+' Press R to restart.')}
 finally{
  inflight=false;inTransit=null;
  if(waiting){const next=waiting;waiting=null;begin(next)}
  else if(manual.length&&stepMode&&!replaying)advance(manual.shift());
  else if(resumeAfterStep&&!running&&!replaying&&!stepMode&&!end(frame())){resumeAfterStep=false;timer=setTimeout(start,0)}
 }
}
// Only real-time RL and replay advance on a clock.
function start(){
 if(busy||running||(!replaying&&stepMode))return;
 focusGame();
 if(inflight){resumeAfterStep=true;return}
 if(replaying&&episode.t===episode.frames.length-1)episode.t=0;
 running=true;nextTick=performance.now();tick()
}
function tick(){
 if(!running)return;
 const period=1000/(episode.fps*+$('speed').value);
 nextTick=Math.max(nextTick+period,performance.now()-period);
 const schedule=()=>{if(running)timer=setTimeout(tick,Math.max(0,nextTick-performance.now()))};
 if(replaying){episode.t++;if(episode.t>=episode.frames.length-1)pause();else {render();schedule()}}
 else{
  const a=taps.shift()?.value??resolveAction();
  if(a<0){pause();toast('Select an action. This game has no neutral step.');return}
  advance(a).then(schedule)
 }
}
function toggle(){
 if(busy)return;
 if(running)return pause();
 if(!replaying&&(end(frame())||episode.full))return restart();
 if(!replaying&&stepMode)return single();
 start()
}
function setStepMode(on){
 if(replaying||busy||stepMode===on)return;
 preferredStepMode=stepMode=on;pause();focusGame()
}
function single(){
 if(replaying)return seek(episode.t+1);
 if(busy||end(frame())||episode.full)return;
 const a=resolveAction();
 setStepMode(true);
 if(a<0)return toast('Choose an action. This game has no neutral step.');
 manualStep(a)
}
function restart(){if(replaying)seek(0);else begin(current())}
$('play').onclick=toggle;$('reset').onclick=restart;$('single').onclick=single;
$('mode').onclick=()=>setStepMode(true);
$('realtime').onclick=()=>setStepMode(false);
async function expand(){
 const deck=$('deck');
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(deck.classList.contains('full'))deck.classList.remove('full');
 else if(deck.requestFullscreen)try{await deck.requestFullscreen()}catch{deck.classList.add('full')}
 else deck.classList.add('full')
}
$('expand').onclick=expand;
function physicalKey(ev){return (ev.code&&ev.code!=='Unidentified')?ev.code:
  /^[a-z]$/i.test(ev.key)?'Key'+ev.key.toUpperCase():ev.key===' '?'Space':ev.key;
 }
window.addEventListener('keydown',ev=>{
 if(ev.metaKey||ev.ctrlKey||ev.altKey||$('modal').open)return;
 const k=physicalKey(ev);
 if(ev.target===$('filter')){
  if(k==='Escape'){$('filter').value='';nav();ev.target.blur();drawer(false);focusGame()}
  if(k==='Enter'&&!ev.isComposing){
   // The result may open a dialog. Don't let Enter activate its close button too.
   ev.preventDefault();
   if(!ev.repeat)$('games').querySelector('.game')?.click()
  }
  return
 }
 if(k==='Escape'){drawer(false);$('deck').classList.remove('full');pause();focusGame();return}
 if(k==='Slash'&&ev.shiftKey){help();return}
 if(k==='Slash'){ev.preventDefault();pause();if(innerWidth<=940)drawer(true);$('filter').focus();return}
 if(k==='KeyR'||k==='KeyP'||k==='KeyF'||k==='Period'){
  ev.preventDefault();if(!ev.repeat)({KeyR:restart,KeyP:toggle,KeyF:expand,Period:single})[k]();return
 }
 if((k==='Enter'||k==='Space')&&ev.target.matches('button:focus-visible,a[href]:focus-visible')){
  if(ev.repeat)ev.preventDefault();
  return
 }
 if(k==='Enter'||k==='Space'&&(replaying||isClassic()&&current().key!=='lander')){ev.preventDefault();if(!ev.repeat)toggle();return}
 if(replaying){if(['ArrowLeft','ArrowRight'].includes(k)){ev.preventDefault();seek(episode.t+(k==='ArrowLeft'?-1:1))}return}
 if(!ev.repeat&&(codeMap[k]||/^Digit[0-9]$/.test(k))){
  focusGame();
  gameKeys.placeholder=({ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'Space'})[k]||k.replace(/^Key|^Digit/,'');
  // A fresh physical press can follow a keyup lost to a focus change.
  held.delete(k)
 }
 if(/^Digit[0-9]$/.test(k)){
  ev.preventDefault();const id=Number(k.slice(-1))+(ev.shiftKey?10:0);
  if(id<episode.actions.length&&!ev.repeat)press(k,'ID',id);
  return
 }
 if(codeMap[k]){ev.preventDefault();ev.stopPropagation();if(!ev.repeat)press(k,codeMap[k])}
},true);
window.addEventListener('keyup',e=>release(physicalKey(e)),true);
window.addEventListener('blur',()=>{if(episode)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&episode)pause()});
begin(standard[0]);discover();
