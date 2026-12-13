const $=id=>document.getElementById(id);
const icons={
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 chev:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 pad:'<path d="M8 6h8q4 0 5 5l1 6q0 4-4 2l-3-3H9l-3 3q-4 2-4-2l1-6q1-5 5-5Z"/><path d="M6 11h4M8 9v4m7-1h.2m2.6-2h.2"/>',
 film:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 4v16M17 4v16M3 8h4M3 16h4M17 8h4M17 16h4M3 12h18"/>',
 upload:'<path d="M4 15v4q0 2 2 2h12q2 0 2-2v-4M7 8l5-5 5 5M12 3v12"/>',
 download:'<path d="M4 16v3q0 2 2 2h12q2 0 2-2v-3M7 10l5 5 5-5M12 3v12"/>',
 keyboard:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M5.5 9h.1m3 0h.1m3.3 0h.1m3.2 0h.1m3 0h.1M5.5 12h.1m3 0h.1m3.3 0h.1m3.2 0h.1m3 0h.1M8 15h8"/>',
 reset:'<path d="M3 4v6h6M3.5 10a8.6 8.6 0 1 1 2.1 8"/>',
 play:'<path fill="currentColor" d="M6 4.5q0-2 2-1l12 7.5q1.5 1 0 2L8 20.5q-2 1-2-1Z"/>',
 pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
 step:'<path d="m5 5 10 7L5 19zM19 5v14"/>',prev:'<path d="M19 5 9 12l10 7zM5 5v14"/>',
 steps:'<path d="M3 18h6v-6h6V6h6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 replay:'<path d="M3 5v5h5M3.5 10a8.7 8.7 0 1 1 2 8"/><path d="m11 9 4 3-4 3Z" fill="currentColor"/>',
 expand:'<path d="M3 9V4h6M15 4h6v5M21 15v5h-6m-6 0H3v-5"/>',
 eye:'<path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 plug:'<path d="M8 4v5m8-5v5M5 9h14M7 9v3a5 5 0 0 0 10 0V9M12 17v4"/>',
 classic:'<path d="M3 6v12m3-14v16m12-16v16m3-14v12M6 12h12"/>',
 minatar:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 procgen:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12M3 7l9 5 9-5M7 5l9 5"/>',
 atari:'<path d="M12 3v18M9 3q0 14-7 17M15 3q0 14 7 17"/>'
};
const icon=(n,w=18)=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="'+w+'" height="'+w+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const esc=x=>String(x).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const fmt=x=>x==null?'—':Number.isInteger(x)?String(x):x.toFixed(2);
const colors=['#b09bff','#64dabc','#ffa875','#78bcff','#fc8db2','#ffd776','#57d1e1','#c3da69','#ff7356','#9daeff','#cb8ad6','#e9f4f9'];
const names={classic:'Gymnasium',minatar:'MinAtar',procgen:'Procgen',atari:'Atari'};
const standard=[
 {key:'cartpole',id:'CartPole-v1',goal:'Keep the pole upright by pushing the cart left or right.',fps:50,cap:500,labels:['Cart position','Cart velocity','Pole angle','Angular velocity'],units:['m','m/s','rad','rad/s'],ranges:[2.4,2,.21,3],actions:['LEFT','RIGHT'],controls:[['A','Left',0],['D','Right',1]],rule:'Each step earns +1. The episode ends beyond ±12° or ±2.4 m. In Real-time RL, the cart keeps pushing in the last direction.'},
 {key:'mountaincar',id:'MountainCar-v0',goal:'Build momentum to reach the flag on the right.',fps:30,cap:200,labels:['Position','Velocity'],ranges:[1.2,.07],actions:['LEFT','NOOP','RIGHT'],controls:[['A','Left',0],['S','Coast',1],['D','Right',2]],rule:'Each step costs 1. Reach x ≥ 0.5 with nonnegative velocity. Press S to coast.'},
 {key:'acrobot',id:'Acrobot-v1',goal:'Swing the free end of the arm above the dashed line.',fps:15,cap:500,labels:['cos θ₁','sin θ₁','cos θ₂','sin θ₂','Angular speed 1','Angular speed 2'],ranges:[1,1,1,1,12.57,28.27],actions:['NEGATIVE','NOOP','POSITIVE'],controls:[['A','− Torque',0],['S','Neutral',1],['D','+ Torque',2]],rule:'Apply torque at the elbow. Each step costs 1 until the tip clears the line, when the reward is 0.'},
 {key:'lander',id:'LunarLander-v2',goal:'Touch down gently between the flags with both legs.',fps:50,cap:1000,labels:['Horizontal','Vertical','Velocity x','Velocity y','Angle','Angular velocity','Leg 1 contact','Leg 2 contact'],ranges:[1,1.5,1,1,3,3,1,1],actions:['NOOP','LEFT','MAIN','RIGHT'],controls:[['A','Left',1],['W','Main',2],['D','Right',3],['S','Coast',0]],rule:'Only one engine fires per step. A and D fire the left and right side engines. Press S to coast. Fuel costs reward. A crash or exit costs 100 and coming to rest earns 100.'}
].map(g=>({...g,name:g.id.split('-')[0],suite:'classic',engine:g.key==='lander'?lander:classic[g.key]}));
const mini=['asterix','breakout','freeway','seaquest','space_invaders'];
const proc=['BigFish','BossFight','CaveFlyer','Chaser','Climber','CoinRun','Dodgeball','FruitBot','Heist','Jumper','Leaper','Maze','Miner','Ninja','Plunder','StarPilot'];
// Offline index from ale.farama.org/environments/. Live titles come from the installed registry.
const arcadeNames='Adventure AirRaid Alien Amidar Assault Asterix Asteroids Atlantis Atlantis2 Backgammon BankHeist BasicMath BattleZone BeamRider Berzerk Blackjack Bowling Boxing Breakout Carnival Casino Centipede ChopperCommand CrazyClimber Crossbow Darkchambers Defender DemonAttack DonkeyKong DoubleDunk Earthworld ElevatorAction Enduro Entombed Et FishingDerby FlagCapture Freeway Frogger Frostbite Galaxian Gopher Gravitar Hangman HauntedHouse Hero HumanCannonball IceHockey Jamesbond JourneyEscape Kaboom Kangaroo KeystoneKapers KingKong Klax Koolaid Krull KungFuMaster LaserGates LostLuggage MarioBros MiniatureGolf MontezumaRevenge MrDo MsPacman NameThisGame Othello Pacman Phoenix Pitfall Pitfall2 Pong Pooyan PrivateEye Qbert Riverraid RoadRunner Robotank Seaquest SirLancelot Skiing Solaris SpaceInvaders SpaceWar StarGunner Superman Surround Tennis Tetris TicTacToe3D TimePilot Trondead Turmoil Tutankham UpNDown Venture VideoCheckers VideoChess VideoCube VideoPinball WizardOfWor WordZapper YarsRevenge Zaxxon'.split(' ');
const miniActs=['NOOP','LEFT','UP','RIGHT','DOWN','FIRE'];
const procActs=['LEFTDOWN','LEFT','LEFTUP','DOWN','NOOP','UP','RIGHTDOWN','RIGHT','RIGHTUP','D','A','W','S','Q','E'];
function other(suite,id,name){return {suite,id,key:id,name,goal:({minatar:'Inspect the objects on the 10 × 10 grid, one channel at a time.',procgen:'Play from the 64 × 64 RGB observation.',atari:'Play from the original ALE RGB observation.'})[suite],fps:suite==='minatar'?10:15,actions:suite==='minatar'?miniActs:suite==='procgen'?procActs:[]}}
const library={classic:standard,minatar:mini.map(id=>other('minatar',id,id.split('_').map(t=>t[0].toUpperCase()+t.slice(1)).join(' '))),procgen:proc.map(n=>other('procgen',n.toLowerCase(),n)),atari:arcadeNames.map(n=>other('atari','ALE/'+n+'-v5',n))};
const nativeID=g=>g.key==='lander'?'LunarLander-v3':g.id;
let api=null,preferNative=true,openGroups=new Set(['classic']);
function installed(g){return !!api?.games.some(i=>g.suite===i.suite&&nativeID(g)===i.id)}
const replayOnly=g=>!g.engine&&!installed(g);
function nav(){
 const list=$('games'),query=$('filter').value.toLowerCase().trim();list.replaceChildren();
 const total=Object.values(library).reduce((n,games)=>n+games.length,0);
 $('filter').placeholder='Search '+total+' games';
 for(const [suite,title] of Object.entries(names)){
  const matches=library[suite].filter(g=>(g.name+' '+g.id+' '+title).toLowerCase().includes(query));if(!matches.length)continue;
  const b=document.createElement('button'),open=!!query||openGroups.has(suite);
  b.className='suite';b.setAttribute('aria-expanded',open);b.dataset.suite=suite;
  const availability=matches.every(replayOnly)?'Replay only':!api?'Play in browser':'';
  b.innerHTML=icon(suite,19)+'<span>'+title+(availability?'<small class="availability">'+availability+'</small>':'')+'</span><span class="space"></span><span class="num">'+matches.length+'</span>'+icon('chev');
  b.onclick=()=>{if(query)$('filter').value='';if(open&&!query)openGroups.delete(suite);else openGroups.add(suite);nav()};list.append(b);
  if(open)for(const g of matches){
   const item=document.createElement('button'),on=episode.g.id===g.id&&episode.g.suite===g.suite;
   item.className='game'+(on?' selected':'');if(on)item.setAttribute('aria-current','true');
   const limited=replayOnly(g);
   item.innerHTML=(suite==='classic'?'<canvas></canvas>':icon(limited?'film':'play',15))+'<span>'+esc(g.name)+'</span>';
   if(suite==='classic')art.icon(item.firstChild,g.key);
   item.title=g.id+(limited?' · Replay only. Install locally for live play.':'');
   if(limited){item.setAttribute('aria-haspopup','dialog');item.setAttribute('aria-label',g.name+' · '+title+' · Replay only')}
   item.onclick=()=>{drawer(false);$('filter').blur();if(limited)connections(g);else{openGroups.add(suite);begin(g)}};list.append(item)
  }
 }
 if(!list.children.length)list.innerHTML='<p>No games found.</p>'
}
function drawer(on){$('library').classList.toggle('open',on);$('shade').hidden=!on;if(on)pause()}
$('filter').oninput=nav;$('menu').onclick=()=>drawer(true);$('closeNav').onclick=$('shade').onclick=()=>drawer(false);
async function call(path,data){
 const res=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{});
 const reply=await res.json();if(!res.ok)throw Error(reply.error||'Environment unavailable.');return reply
}
async function discover(){
 if(['127.0.0.1','localhost'].includes(location.hostname)){
  try{
   const found=await call('catalog');
   if(Array.isArray(found.games)){
    api=found;
    const titles=api.games.filter(g=>g.suite==='atari');
    if(titles.length)library.atari=titles.map(g=>other('atari',g.id,g.name));
    $('engineName').textContent='Bridge connected';nav()
   }
  }catch{} // A static preview on localhost has no Python bridge.
 }
 if(episode.t||episode.g!==standard[0]||running||replaying||busy||$('modal').open)return;
 const [path,query]=location.hash.slice(1).split('?');
 const target=Object.values(library).flat().find(g=>g.suite+'/'+g.id===path);
 if(!target){if(installed(standard[0]))begin(standard[0]);return}
 openGroups=new Set([target.suite]);
 if(replayOnly(target)){nav();connections(target);return}
 const speed=new URLSearchParams(query).get('speed');
 const option=[...$('speed').options].find(o=>Number(o.value)===Number(speed));
 if(option)speeds.set(target.key,option.value);
 begin(target)
}
