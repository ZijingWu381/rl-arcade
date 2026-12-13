// Procgen action 9 is named D in the raw environment. The physical D key
// means RIGHT (7). The input table below also drives the on-screen controls.
const codeMap={ArrowLeft:'A',ArrowRight:'D',ArrowUp:'W',ArrowDown:'S',Space:'Space',
 KeyA:'A',KeyS:'S',KeyD:'D',KeyW:'W',KeyJ:'J',KeyK:'K',KeyL:'L',KeyQ:'Q',KeyE:'E',KeyZ:'Z',KeyC:'C',KeyX:'X'};
const keyDirs={A:'LEFT',W:'UP',S:'DOWN',D:'RIGHT'};
const modifierNames={JourneyEscape:'Dash',KungFuMaster:'Attack',Tutankham:'Flash / fire'};
function bindings(e){
 const {g,actions}=e,rows=[];
 const add=(key,name,alias)=>{
  const i=actions.indexOf(name),label=alias||meaning(e,name);
  if(label&&i>=0&&(!e.activeActions||e.activeActions.includes(i)))rows.push([key,label,i])
 };
 if(g.controls){
  for(const [key,,id] of g.controls)add(key,g.actions[id]);
  return rows
 }
 if(g.id==='ALE/Pong-v5'){add('W','RIGHT');add('S','LEFT');return rows}
 if(g.id==='ALE/VideoCheckers-v5'){
  add('Q','UPLEFT');add('E','UPRIGHT');add('Z','DOWNLEFT');add('C','DOWNRIGHT');add('Space','FIRE');return rows
 }
 if(actions.includes('RIGHTFIRE')&&!actions.includes('RIGHT')){
  add('A','LEFTFIRE');add('Space','FIRE');add('D','RIGHTFIRE');return rows
 }
 const proc=g.suite==='procgen',jump=proc&&jumpGames.has(g.id);
 for(const [key,direction] of Object.entries(keyDirs))if(!jump||key!=='W')add(key,direction);
 if(proc){
  if(jump)add('Space','UP');
  else add('Space','D');
  if(g.id==='ninja')for(const [key,raw] of [['J','D'],['K','A'],['L','W'],['Q','S']])add(key,raw);
  if(g.id==='starpilot')add('J','A')
 }else{
  add('Space','FIRE');
  if(g.suite==='atari'&&!actions.includes('FIRE')&&actions.some(n=>n.endsWith('FIRE'))){
   rows.push(['Space',(modifierNames[g.name]||'Modify')+' + direction',-2])
  }
 }
 if(profile(g).NOOP)add('X','NOOP');
 return rows
}
function inputFor(e,key){
 const {g,actions}=e;
 if(key==='X')return actions.indexOf('NOOP');
 if(g.key==='lander'&&key==='Space')return 2;
 if(g.id==='ALE/Pong-v5'&&(key==='A'||key==='D'))key=key==='D'?'W':'S';
 if(g.suite==='procgen'&&key==='W'&&jumpGames.has(g.id))return 5;
 return e.bindings.find(b=>b[0]===key)?.[2]??-1
}
function resolveAction(pressed=null){
 const e=episode,a=e.actions,list=[...held.values()],last=list.at(-1);
 if(!last)return e.g.key==='cartpole'?(manual.at(-1)??lastAction):a.indexOf('NOOP');
 if(last.key==='ID'||last.key==='X'||e.g.labels)return last.idx;
 if(e.g.id==='ALE/VideoCheckers-v5'&&last.idx<0){
  const x=list.findLast(k=>k.key==='A'||k.key==='D'),y=list.findLast(k=>k.key==='W'||k.key==='S');
  return x&&y?a.indexOf(keyDirs[y.key]+keyDirs[x.key]):-1
 }
 const names=list.filter(k=>k.key!=='ID'&&k.key!=='X').map(k=>k.idx===-2?'FIRE':a[k.idx]);
 const h=names.findLast(n=>n==='LEFT'||n==='RIGHT')||'';
 const v=names.findLast(n=>n==='UP'||n==='DOWN')||'';
 const move=names.findLast(n=>['LEFT','RIGHT','UP','DOWN'].includes(n));
 if(!move)return last.idx;
 const dirs=h&&v?[h+v,v+h,move]:[move];
 if(names.includes('FIRE')){
  for(const d of dirs){const id=a.indexOf(d+'FIRE');if(id>=0)return id}
  if(last.idx===-2)return -1
 }
 if(pressed&&!['LEFT','RIGHT','UP','DOWN'].includes(a[pressed.idx]))return pressed.idx;
 for(const d of dirs){const id=a.indexOf(d);if(id>=0)return id}
 return -1
}
function chordFor(e,i){
 const raw=e.actions[i];
 if(!raw||!meaning(e,raw))return '';
 let direct=e.bindings.filter(b=>b[2]===i).map(b=>b[0]);
 if(e.g.suite==='procgen'&&jumpGames.has(e.g.id)&&raw==='UP')return 'W / Space';
 if(direct.length)return direct.join(' / ');
 if(raw==='NOOP')return 'X';
 const parts=rawParts(raw);
 if(parts.length<2)return '';
 const keys=parts.map(part=>e.bindings.find(b=>e.actions[b[2]]===part||b[2]===-2&&part==='FIRE')?.[0]);
 return keys.every(Boolean)?keys.join(' + '):''
}
function actionsDialog(){
 const e=episode;
 const table=e.actions.map((raw,i)=>{
  const chord=chordFor(e,i),effect=actionName(e,i);
  return '<tr><td>'+i+'</td><td>'+esc(raw)+'</td><td>'+esc(effect)+'</td><td>'+esc(chord||(i<10?String(i):'Shift + '+(i-10)))+'</td></tr>'
 }).join('');
 const links=controlSources(e.g).map((url,i)=>'<a href="'+esc(url)+'" rel="noopener" target="_blank">'+(i?'Source '+(i+1):'Control source')+'</a>').join(' · ');
 popup(e.g.name+' actions','<p>'+esc(controlHint(e))+'</p><table class="actions"><thead><tr><th>ID</th><th>Input</th><th>Effect</th><th>Keys</th></tr></thead><tbody>'+table+'</tbody></table><p>Use 0–9 for an exact action ID. Add Shift for IDs 10–19. None means there is no separate control for that input.</p><p>'+esc(stickyNote(e))+'</p>'+links)
}
