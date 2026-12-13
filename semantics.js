// Physical game inputs, raw action names and effects are intentionally separate.
// Atari profiles below refer to the single-player v5 minimal action sets.
const aleControls=Object.create(null);
const jumpGames=new Set(['coinrun','climber','jumper','ninja']);
const cardinal=(prefix='')=>({LEFT:prefix+'left',UP:prefix+'up',DOWN:prefix+'down',RIGHT:prefix+'right'});
const runningControls={LEFT:'Run left',RIGHT:'Run right',UP:'Jump'};
const miniControls={
 asterix:{...cardinal('Move '),hint:'Collect treasure and avoid enemies. A trail shows which way an object is moving.'},
 breakout:{LEFT:'Paddle left',RIGHT:'Paddle right',hint:'Move the bottom paddle one column per applied action. The ball starts automatically.'},
 freeway:{UP:'Advance',DOWN:'Retreat',hint:'Cross the road with W and S. The player can only change lanes vertically.'},
 seaquest:{LEFT:'Swim left',RIGHT:'Swim right',UP:'Ascend',DOWN:'Dive',FIRE:'Fire',hint:'Surface for oxygen. Fire in the direction the submarine faces.'},
 space_invaders:{LEFT:'Move left',RIGHT:'Move right',FIRE:'Fire',hint:'Move along the bottom row and fire upwards.'}
};
// Procgen 0.10.7 game-specific overrides, including aliases in the 15-action space.
const procControls={
 bigfish:{...cardinal('Swim '),hint:'Swim into smaller fish to grow. Avoid fish larger than you.'},
 bossfight:{...cardinal('Fly '),D:'Fire up',hint:'Dodge incoming shots. Space fires straight up.'},
 caveflyer:{LEFT:'Turn left',RIGHT:'Turn right',UP:'Thrust',DOWN:'Reverse thrust',D:'Fire ahead',hint:'A and D rotate the ship. W thrusts along its heading and S reverses at one-third power.'},
 chaser:{...cardinal('Steer '),hint:'Change direction through the maze. Releasing a key does not stop the character.'},
 climber:{...runningControls,hint:'Jump from a platform with W or Space. Collect the stars.'},
 coinrun:{...runningControls,DOWN:'Drop through',hint:'Jump with W or Space. S drops through crates. The camera follows the runner.'},
 dodgeball:{...cardinal('Move '),D:'Throw',hint:'Throw in the last direction you moved.'},
 fruitbot:{LEFT:'Steer left',RIGHT:'Steer right',D:'Shoot key',hint:'Forward motion is automatic. Shoot a key at a lock to open the gate.'},
 heist:{...cardinal('Move '),hint:'Pick up colored keys to open matching doors.'},
 jumper:{...runningControls,hint:'Jump with W or Space. A second jump is available in the air.'},
 leaper:{...cardinal('Hop '),hint:'Finish each hop before starting another. A diagonal input takes the horizontal direction.'},
 maze:{...cardinal('Step '),hint:'Move through the maze one cell at a time. Diagonal inputs take the horizontal direction.'},
 miner:{LEFT:'Dig left',RIGHT:'Dig right',UP:'Dig up',DOWN:'Dig down',hint:'Dig through soil and push boulders sideways. Diagonal inputs take the horizontal direction.'},
 ninja:{...runningControls,UP:'Charge jump',D:'Throw ahead',A:'Throw high',W:'Throw up',S:'Throw low',Q:'Throw ahead',E:'Throw ahead',hint:'Repeat W or Space to charge, then press X to jump. Throw angles are relative to your facing direction.'},
 plunder:{LEFT:'Sail left',RIGHT:'Sail right',D:'Fire up',hint:'Move horizontally and fire upward at the marked targets.'},
 starpilot:{...cardinal('Fly '),D:'Fire right',A:'Fire left',W:'Fire right',S:'Fire right',Q:'Fire right',E:'Fire right',hint:'Space fires forward. J fires backward.'}
};
const classicControls={
 cartpole:{LEFT:'Push left',RIGHT:'Push right'},
 mountaincar:{LEFT:'Accelerate left',NOOP:'Coast',RIGHT:'Accelerate right'},
 acrobot:{NEGATIVE:'Torque −1',NOOP:'Zero torque',POSITIVE:'Torque +1'},
 lander:{NOOP:'Coast',LEFT:'Left engine',MAIN:'Main engine',RIGHT:'Right engine'}
};
const controlPages={cartpole:'classic_control/cart_pole',mountaincar:'classic_control/mountain_car',acrobot:'classic_control/acrobot',lander:'box2d/lunar_lander'};
function profile(g){
 if(g.suite==='atari')return aleControls[g.id.slice(4,-3)]||{};
 if(g.suite==='minatar')return miniControls[g.id]||{};
 if(g.suite==='procgen')return procControls[g.id]||{};
 return classicControls[g.key]||{}
}
function controlSources(g){
 if(g.suite==='atari')return profile(g).sources||['https://ale.farama.org/environments/'];
 if(g.suite==='minatar')return ['https://github.com/kenjyoung/MinAtar/blob/master/minatar/environments/'+g.id+'.py'];
 if(g.suite==='procgen')return ['https://github.com/openai/procgen/blob/0.10.7/procgen/src/games/'+g.id+'.cpp','https://github.com/openai/procgen/blob/0.10.7/procgen/src/basic-abstract-game.cpp#L688-L705'];
 return ['https://gymnasium.farama.org/environments/'+controlPages[g.key]+'/']
}
const rawParts=raw=>raw.match(/UP|DOWN|LEFT|RIGHT|FIRE/g)||[];
function meaning(e,raw){
 const row=profile(e.g);
 if(Object.hasOwn(row,raw)&&typeof row[raw]!=='object')return row[raw];
 if(row[raw]===null)return null;
 if(raw==='NOOP')return 'No input';
 if(e.g.suite==='procgen'&&['D','A','W','S','Q','E'].includes(raw))return null;
 const parts=rawParts(raw);
 if(parts.length>1){
  if(e.g.suite==='procgen'&&['leaper','maze','miner'].includes(e.g.id))return row[parts.find(n=>n==='LEFT'||n==='RIGHT')]||null;
  const pieces=parts.map(part=>row[part]).filter(Boolean);
  return pieces.length?pieces.join(' + '):null
 }
 return null
}
function actionName(e,i){
 const raw=e.actions[i];
 if(!raw)return 'Unknown';
 return meaning(e,raw)||(raw.startsWith('Action ')?raw:'None')
}
function controlHint(e){return profile(e.g).hint||e.g.goal}
function stickyNote(e){
 const v=e.stickiness;
 if(!v)return 'Sticky actions · setting not recorded';
 if(!v.probability)return 'Sticky actions off';
 const pct=Number((v.probability*100).toFixed(3))+'%';
 return 'Sticky actions · '+pct+' chance to repeat the previous action per '+v.unit+(v.frameskip?' · '+v.frameskip+' frames per step':'')
}
