let toastTimer=0;
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4000)}
function popup(title,html){
 pause();$('dialogTitle').textContent=title;$('content').innerHTML=html;
 if(!$('modal').open)$('modal').showModal();
 $('modal').scrollTop=0
}
$('close').onclick=()=>$('modal').close();
$('modal').onclick=e=>{if(e.target===$('modal')){let r=$('modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('modal').close()}};
function browserOptions(g){
 const local=$('project').href+'#run-locally';
 const info={
  minatar:['the MinAtar Python package','10 × 10 binary object channels'],
  procgen:['EnvPool for Procgen','64 × 64 RGB frames'],
  atari:['the Arcade Learning Environment (ALE) and the game ROM','original RGB frames']
 };
 let body;
 if(g){
  const [engine,obs]=info[g.suite];
  const issue=api?.issues?.[g.suite];
  body='<div class="formatLine">'+icon('film',17)+'Replay only</div>'+
   '<p>Live play requires '+engine+' on your computer. '+(api?'This environment is unavailable in your installation.':'This page runs without a game server.')+'</p>'+
   (issue?'<p>'+esc(issue)+'</p>':'')+
   '<p>Replay a JSON trajectory with '+obs+'. The file stays in your browser.</p>'+
   '<dl class="recordFormat"><dt>suite</dt><dd>'+esc(g.suite)+'</dd><dt>env_id</dt><dd>'+esc(g.id)+'</dd></dl>';
 }else{
  body='<p><strong>Play in browser</strong><br>CartPole, MountainCar, Acrobot and LunarLander use approximate browser models. Install the local app to run Gymnasium itself.</p>'+
   '<p><strong>Replay only</strong><br>MinAtar, Procgen and Atari need local software for live play. You can import recordings from all four suites here.</p>';
 }
 popup(g?names[g.suite]+' · '+g.name:'Browser mode',body+
  '<div class="localOptions"><button id="openImport" class="primary">'+icon('upload',16)+'Import trajectory</button>'+
  '<a class="outline" target="_blank" rel="noopener" href="'+local+'">Local setup '+icon('chev',15)+'</a></div>');
 $('openImport').onclick=()=>g?$('file').click():importDialog()
}
function connections(g){
 drawer(false);
 if(g||!api)return browserOptions(g);
 let parts='';
 parts+=Object.keys(names).map(s=>'<div class="row entry"><b>'+names[s]+'</b><small>'+esc(api.backends?.[s]||'')+'</small><span class="space"></span>'+api.games.filter(g=>g.suite===s).length+' available</div>').join('');
 parts+='<p>For the four control tasks, select the browser models or the installed Gymnasium environments. Changing engines starts a new episode.</p><button id="switch" class="outline">'+(preferNative?'Use browser models':'Use installed Gymnasium')+'</button>';
 parts+='<p>MinAtar uses object channels. Procgen and single-player Atari use RGB images. The available titles depend on your installation.</p><button id="openImport" class="outline">'+icon('upload')+'Import trajectory</button>';
 popup('Game engines',parts);
 if($('switch'))$('switch').onclick=()=>{preferNative=!preferNative;$('modal').close();begin(live.g.suite==='classic'?live.g:standard[0])};
 $('openImport').onclick=()=>importDialog()
}
$('engine').onclick=()=>connections();
function help(){
 const g=current(),transport=!replaying&&stepMode?'Advance one step':'Play or pause';
 const rows=[...episode.bindings.map(([key,label,id])=>[key,label+(id>=0?' · '+id:'')]),['Enter / P',transport],['Esc','Pause'],['R','Restart'],['.',replaying?'Advance one frame':stepMode?'Advance one step':'Switch to Step mode and advance once'],['F','Fullscreen'],['←  →','Scrub a replay'],['/','Find a game']];
 let body='<p><strong>'+esc(g.name)+'</strong> '+esc(g.rule||controlHint(episode))+'</p>'+rows.map(([key,label])=>'<div class="row"><kbd>'+key+'</kbd><span class="space"></span>'+label+'</div>').join('');
 body+='<p><strong>Step mode</strong> waits for your next action. Press a key or tap a control once per step. Arrow keys mirror WASD. '+(g.key==='cartpole'?'Next step repeats your last push, starting with right.':episode.actions.includes('NOOP')?'Next step sends a neutral action when no key is held.':'Choose an action for each step.')+'</p>';
 body+='<p><strong>Real-time RL</strong> keeps advancing between presses. Choose a speed, then press Play or a game key. Hold a key to repeat it.</p>';
 body+='<p>Number keys select action IDs 0–9. Hold Shift to select 10–19. In Step mode, this sends a combined action in one press.</p>';
 body+='<p>Click the game or the keyboard indicator to focus game input. It shows the last key received. Quick taps are queued in order. Pausing clears pending commands.</p>';
 if(!isClassic())body+='<p>'+(episode.actions.includes('NOOP')?'Press X for a neutral step.':'This game has no neutral step.')+(g.suite==='procgen'?' Procgen labels its six special commands D, A, W, S, Q and E. Those are action names. Use the number shortcuts for IDs 9–14.':'')+'</p>';
 body+='<button class="outline" id="allKeys">All '+episode.actions.length+' action IDs and effects</button>';
 body+='<details><summary>Environment fidelity and sources</summary><p>Browser mode uses original drawings and the base task equations. Agent view shows the observation vector. Browser seeds differ from NumPy. LunarLander uses a Planck approximation of Gym v2. The connected Gymnasium version uses v3. Imported lander scenes without terrain show only the nominal pad.</p><p><a target="_blank" href="https://arxiv.org/html/2506.00592v1#S5.SS1">Tang et al. §5.1</a> lists the four tasks. Their continual observation offsets are off here. See <a target="_blank" href="https://gymnasium.farama.org/environments/classic_control/">Gymnasium</a> and <a target="_blank" href="https://github.com/openai/gym/blob/0.26.2/gym/envs/box2d/lunar_lander.py">Gym v2 lander</a>.</p><p>Pixel observations come from the selected environment. No training wrappers are assumed. Procgen uses Easy. Atari uses ALE v5 defaults. MinAtar uses 0.1 sticky actions.</p></details>';
 popup('Controls and help',body);$('allKeys').onclick=actionsDialog
}
$('keys').onclick=help;
$('actionsButton').onclick=actionsDialog;
function setupSignals(){
 const g=current(),o=frame().obs,signals=$('signals');signals.innerHTML='';$('agentOnly').innerHTML='';
 $('shape').textContent=g.labels?g.labels.length+' values':pixels(o)?o.h+' × '+o.w+' × 3':'10 × 10 × '+o[0][0].length;
 $('obsTitle').textContent=g.labels?'Observation':pixels(o)?'RGB observation':'Object channels';
 if(g.labels){
  for(const elem of [signals,$('agentOnly')])elem.style.setProperty('--cols',g.labels.length===6?3:Math.min(4,g.labels.length));
  signals.innerHTML=g.labels.map((label,i)=>'<div class="signal" style="--color:'+colors[i]+'"><small>'+label+'</small><strong><span></span><span class="unit">'+(g.units?.[i]||'')+'</span></strong><canvas width="370" height="66"></canvas></div>').join('');
  $('agentOnly').innerHTML=g.labels.map((label,i)=>'<div><small>'+label+'</small><strong></strong><div class="track"><span style="background:'+colors[i]+'"></span></div></div>').join('')
 }else if(!pixels(o)){
  const wrap=document.createElement('div');wrap.className='channels';wrap.style.gridColumn='1/-1';signals.append(wrap);
  for(let i=-1;i<o[0][0].length;i++){
   const b=document.createElement('button');b.innerHTML=i<0?'All':'<b style="background:'+colors[i%colors.length]+'"></b>'+esc(episode.channels?.[i]?.replaceAll('_',' ')||'Channel '+i);
   b.onclick=()=>{channel=i;render()};wrap.append(b)
  }
 }else signals.innerHTML='<div style="grid-column:1/-1;color:var(--muted)">Raw RGB · '+episode.actions.length+' discrete actions</div>'
}
function signals(){
 const g=current(),o=frame().obs,T=episode.t;
 if(!g.labels)return;
 const start=Math.max(0,T-119);
 g.labels.forEach((label,i)=>{
  const el=$('signals').children[i],v=o[i];el.querySelector('strong span').textContent=(v>0?'+':'')+v.toFixed(4);el.title=label+' = '+v;
  const a=$('agentOnly').children[i];a.querySelector('strong').textContent=v.toFixed(6);a.title=String(v);
  const bar=a.querySelector('.track span'),len=Math.min(50,Math.abs(v/g.ranges[i])*50);bar.style.width=len+'%';bar.style.left=(v<0?50-len:50)+'%';
  const ctx=el.querySelector('canvas').getContext('2d'),W=370,h=33;
  ctx.clearRect(0,0,W,h*2);ctx.strokeStyle='#363743';ctx.lineWidth=1.6;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(W,h);ctx.stroke();ctx.setLineDash([]);
  let scale=g.ranges[i]*.06;for(let j=start;j<=T;j++)scale=Math.max(scale,Math.abs(episode.frames[j].obs[i]));
  const point=j=>[W-5-(T-j)*(W-10)/119,h-26*episode.frames[j].obs[i]/scale];
  ctx.strokeStyle=colors[i];ctx.lineWidth=3;ctx.lineJoin='round';ctx.beginPath();for(let j=start;j<=T;j++)ctx.lineTo(...point(j));ctx.stroke();
  ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(...point(T),4,0,Math.PI*2);ctx.fill()
 })
}
function raster(canvas,o){
 art.invalidate();
 const ctx=canvas.getContext('2d');
 if(pixels(o)){
  if(canvas.width!==o.w||canvas.height!==o.h){canvas.width=o.w;canvas.height=o.h}
  const bytes=atob(o.rgb),img=ctx.createImageData(o.w,o.h);
  for(let i=0,j=0;i<bytes.length;){img.data[j++]=bytes.charCodeAt(i++);img.data[j++]=bytes.charCodeAt(i++);img.data[j++]=bytes.charCodeAt(i++);img.data[j++]=255}
  ctx.putImageData(img,0,0)
 }else{
  if(canvas.width!==400||canvas.height!==400){canvas.width=400;canvas.height=400}
  ctx.fillStyle='#0b0d18';ctx.fillRect(0,0,400,400);
  o.forEach((row,y)=>row.forEach((cell,x)=>{
   ctx.fillStyle='#141724';ctx.fillRect(40*x,40*y,39,39);
   const act=[];cell.forEach((b,i)=>{if(b&&(channel<0||channel===i))act.push(i)});
   act.forEach((v,i)=>{ctx.fillStyle=colors[v%colors.length];ctx.fillRect(x*40+1+Math.floor(i*38/act.length),y*40+1,Math.ceil(38/act.length),38)})
  }));
  [...$('signals').firstChild.children].forEach((b,i)=>b.classList.toggle('active',i===channel+1))
 }
}
function toggleVector(){
 vector=!vector;$('agentOnly').hidden=!vector;$('scene').hidden=vector;
 $('view').querySelector('span').textContent=vector?'Scene':'Agent view';$('view').setAttribute('aria-pressed',vector);render()
}
$('view').onclick=toggleVector;
function show(){
 const g=current(),e=episode;
 $('speed').value=replaying?'1':speeds.get(g.key)??(g.key==='cartpole'?'.25':'1');
 channel=-1;vector=false;$('view').hidden=!g.labels;$('agentOnly').hidden=true;$('scene').hidden=false;
 $('view').querySelector('span').textContent='Agent view';$('view').setAttribute('aria-pressed','false');
 $('stage').classList.toggle('pixels',!g.labels);
 $('stage').classList.toggle('classicStage',!!g.labels);
 $('stage').classList.toggle('whiteStage',!!g.labels&&g.key!=='lander');
 $('scene').dataset.render=g.labels?(frame().renderPng?'gymnasium':'diagram'):'observation';
 $('sticky').textContent=stickyNote(e);
 e.bindings=bindings(e);
 $('title').textContent=g.name;$('version').textContent=e.id;$('goal').textContent=controlHint(e);
 $('liveTab').classList.toggle('active',!replaying);$('replayTab').classList.toggle('active',replaying);
 $('timeline').hidden=!replaying;$('seek').max=e.frames.length-1;$('playMode').hidden=replaying;
 $('watch').innerHTML=icon(replaying?'pad':'replay')+(replaying?'Back to play':'Replay');
 $('controls').replaceChildren();
 $('toolbar').classList.toggle('extraKeys',!replaying&&(e.bindings.length>5||e.bindings.reduce((n,b)=>n+b[1].length,0)>35));
 if(!replaying)for(const [key,title,index] of e.bindings){
  const b=document.createElement('button');b.dataset.a=index;b.title=title+(index>=0?' · action '+index:'');
  const keycap=index===5&&g.suite==='procgen'&&jumpGames.has(g.id)?'W / Space':key;
  b.innerHTML='<kbd>'+esc(keycap)+'</kbd>'+esc(title);
  b.onpointerdown=ev=>{ev.preventDefault();b.setPointerCapture(ev.pointerId);press('pointer'+ev.pointerId,key,index)};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=ev=>release('pointer'+ev.pointerId);
  b.onclick=ev=>{if(ev.detail===0){press('access',key,index);release('access')}};
  $('controls').append(b)
 }
 $('keyFocus').hidden=replaying;
 gameKeys.placeholder='Keys';
 setupSignals();nav();render();focusGame()
}
function render(){
 const e=episode,g=e.g,t=e.t,f=frame(),last=e.frames.length-1,done=replaying?t===last:end(f)||e.full;
 const stepping=!replaying&&stepMode;
 $('status').textContent=replaying?(running?'Replaying':done?'Replay ended':'Replay'):done?'Finished':running?'Playing':stepping?'1 press = 1 step':t?'Paused':'Ready';
 $('badge').dataset.on=running;
 $('step').innerHTML=t+(replaying?'<small>/ '+last+'</small>':g.cap?'<small>/ '+g.cap+'</small>':'');
 $('score').textContent=fmt(f.total);$('reward').textContent=fmt(f.reward);
 const label=running?'Pause':done?'Restart':stepping?'Next step':replaying?'Play':t?'Resume':'Play';
 if($('play').textContent!==label)$('play').innerHTML=icon(running?'pause':done?'reset':stepping?'step':'play',15)+label;
 $('play').title=stepping&&!done?(g.key==='cartpole'?'Repeat the last push (initially right)':e.actions.includes('NOOP')?'Advance with no input':'Choose a game action to advance'):label;
 $('single').hidden=replaying||stepMode;
 $('speed').parentElement.hidden=stepping;
 $('play').disabled=busy;$('single').disabled=busy||!!done;$('save').disabled=last===0;$('watch').disabled=!replaying&&!last;
 $('mode').setAttribute('aria-pressed',stepMode);
 $('realtime').setAttribute('aria-pressed',!stepMode);
 const pacing=Number((e.fps*+$('speed').value).toFixed(2));
 const kind=g.labels?(f.renderPng?' · Gymnasium render':' · Diagram'):'';
 const rate=stepping?'':' · Target '+pacing+(pacing===1?' step/s':' steps/s');
 $('details').textContent=(replaying?(e.origin||e.source)+' replay':e.source)+kind+rate+' · '+e.actions.length+' actions'+(e.estimated?' · Approximate':g.key==='lander'&&!f.scene&&!f.renderPng?' · Pad only':'')+(e.difficulty?' · '+e.difficulty:'');
 $('last').innerHTML=(f.appliedAction!=null?'Requested ':'Action ')+'<b>'+(t?f.action+' · '+esc(actionName(e,f.action)):'—')+'</b>'+(f.appliedAction!=null?' · Applied <b class="'+(f.appliedAction!==f.action?'repeat':'')+'">'+f.appliedAction+' · '+esc(actionName(e,f.appliedAction))+'</b>':'');
 if(replaying){$('seek').value=t;$('time').textContent=t+' / '+last;$('back').disabled=t===0;$('next').disabled=t===last}
 if(!vector){if(g.labels)art.draw($('scene'),g,f);else raster($('scene'),f.obs)}
 signals();highlight();
 $('finish').hidden=!(!replaying&&done||f.autoReset);
 if(!$('finish').hidden){
  $('finish').querySelector('strong').textContent=e.full?'Recording full':f.autoReset?'Episode ended':f.terminated?({cartpole:'Balance lost',mountaincar:'Goal reached',acrobot:'Target reached',lander:f.reward>0?'Landed':'Flight ended'})[g.key]||'Episode ended':'Time limit';
  $('finish').querySelector('span').textContent=f.autoReset?'Gym3 returned the next reset frame':'Return '+fmt(f.total)+' · R to restart'
 }
}
