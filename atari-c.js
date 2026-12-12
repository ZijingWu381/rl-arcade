// ALE single-player v5, Pooyan through Zaxxon. Keys are ALE command names.
// The installed minimal set takes priority over controls in other console modes.
// Manual references identify the relevant control section or a game-specific note.
Object.assign(aleControls,{
 Pooyan:{
  UP:'Raise basket',DOWN:'Lower basket',FIRE:'Shoot',
  sources:['https://ale.farama.org/environments/pooyan/','https://atariage.com/manual_html_page.php?SoftwareLabelID=372']
 },
 // Private Eye, Use of the Controller and Difficulty Switches. No down command specified.
 PrivateEye:{
  LEFT:'Drive left',RIGHT:'Drive right',UP:'Enter lane',DOWN:null,FIRE:'Jump',
  hint:'Drive up at an alley or park lane to enter it.',
  sources:['https://www.atariage.com/2600/manuals_old/private_eye.html']
 },
 // Q*bert, The Joystick. Rotating the upper-left button to the top rotates the axes 45° clockwise.
 Qbert:{
  LEFT:'Hop ↖',UP:'Hop ↗',RIGHT:'Hop ↘',DOWN:'Hop ↙',FIRE:null,
  hint:'Each direction hops diagonally across the pyramid.',
  sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=379','https://ale.farama.org/environments/qbert/']
 },
 // River Raid, item 7. Road Runner, running and jumping. Robot Tank, item 6.
 Riverraid:{
  LEFT:'Bank left',RIGHT:'Bank right',UP:'Speed up',DOWN:'Slow down',FIRE:'Fire',
  sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=409']
 },
 RoadRunner:{
  LEFT:'Run left',RIGHT:'Run right',UP:'Run up',DOWN:'Run down',FIRE:'Jump',
  sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=412']
 },
 Robotank:{
  LEFT:'Turn left',RIGHT:'Turn right',UP:'Advance',DOWN:'Reverse',FIRE:'Fire',
  sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=416']
 },
 // Seaquest, item 8. Sir Lancelot, Flight and Control. ALE exposes no vertical joystick there.
 Seaquest:{
  LEFT:'Move left',RIGHT:'Move right',UP:'Ascend',DOWN:'Dive',FIRE:'Fire',
  hint:'Return to the surface to replenish oxygen.',
  sources:['https://atariage.com/manual_html_page.php?SoftwareID=1270']
 },
 SirLancelot:{
  LEFT:'Steer left',RIGHT:'Steer right',FIRE:'Flap',
  hint:'Tap repeatedly to stay aloft. Steer while flapping to fly across the screen.',
  sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=431','https://ale.farama.org/environments/sir_lancelot/']
 },
 Skiing:{
  LEFT:'Turn left',RIGHT:'Turn right',
  sources:['https://ale.farama.org/environments/skiing/']
 },
 // Solaris, Galactic Scanner and flight. Up/down also change speed over a planet.
 Solaris:{
  LEFT:'Steer left',RIGHT:'Steer right',UP:'Stick up',DOWN:'Stick down',FIRE:'Fire / warp',
  hint:'Choose a sector on the map. In flight the vertical axis controls altitude, or speed over a planet.',
  sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=450','https://www.atariage.com/2600/archives/strategy_solaris.html?SystemID=2600']
 },
 SpaceInvaders:{
  LEFT:'Move left',RIGHT:'Move right',FIRE:'Fire',
  sources:['https://ale.farama.org/environments/space_invaders/']
 },
 // Space War, Controller Action diagram. ALE also accepts UP to start.
 SpaceWar:{
  LEFT:'Turn left',RIGHT:'Turn right',UP:'Thrust',DOWN:'Hyperspace',FIRE:'Start / fire',
  hint:'Start with thrust or fire. Left and right rotate the ship.',
  sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=470','https://ale.farama.org/environments/#games-that-require-a-button-press-to-start']
 },
 StarGunner:{
  LEFT:'Fly left',RIGHT:'Fly right',UP:'Fly up',DOWN:'Fly down',FIRE:'Fire',
  sources:['https://manuals.plus/telesys/star-gunner-stargunner-atari-2600-video-game-system-manual']
 },
 // Superman, Using the Controller and X-Ray Vision.
 Superman:{
  LEFT:'Move left',RIGHT:'Move right',UP:'Move up',DOWN:'Move down',FIRE:'X-ray view',NOOP:'Land',
  LEFTFIRE:'Look left',RIGHTFIRE:'Look right',UPFIRE:'Look up',DOWNFIRE:'Look down',
  hint:'Release movement to land. Hold the button with a direction to look into an adjacent area.',
  sources:['https://atariage.com/manual_html_page.php?SoftwareID=1380']
 },
 Surround:{
  LEFT:'Head left',RIGHT:'Head right',UP:'Head up',DOWN:'Head down',
  hint:'The trail advances automatically. Change heading to avoid a collision.',
  sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=537']
 },
 // Tennis, items 6 and 8. The button only serves.
 Tennis:{
  LEFT:'Run left',RIGHT:'Run right',UP:'Run up',DOWN:'Run down',FIRE:'Serve',
  hint:'Serve to start the point. The player swings automatically when in reach.',
  sources:['https://www.atariage.com/2600/manuals_old/tennis.html']
 },
 // ALE's Tetris.cpp identifies Tetris26. Its input loop drops the block while holding down.
 Tetris:{
  LEFT:'Shift left',RIGHT:'Shift right',DOWN:'Soft drop',FIRE:'Rotate',
  sources:['https://github.com/Farama-Foundation/Arcade-Learning-Environment/blob/master/src/ale/games/supported/Tetris.cpp#L1-L3','https://github.com/udibr/tetris26/blob/master/tetris.s#L603-L652']
 },
 TicTacToe3D:{
  LEFT:'Cursor left',RIGHT:'Cursor right',UP:'Cursor up',DOWN:'Cursor down',FIRE:'Place mark',
  sources:['https://www.atariage.com/2600/manuals_old/3d_tic_tac_toe.html']
 },
 TimePilot:{
  LEFT:'Steer left',RIGHT:'Steer right',UP:'Steer up',DOWN:'Steer down',FIRE:'Fire',
  sources:['https://ale.farama.org/environments/time_pilot/']
 },
 // Tron Deadly Discs, controls. Turmoil, joystick instructions.
 Trondead:{
  LEFT:'Run left',RIGHT:'Run right',UP:'Run up',DOWN:'Run down',FIRE:'Throw / recall',
  hint:'Aim with a direction as you throw. Press again to recall the disc.',
  sources:['https://www.atariage.com/2600/manuals_old/tron_deadly_disks.html']
 },
 Turmoil:{
  LEFT:'Face left',RIGHT:'Face right',UP:'Lane up',DOWN:'Lane down',FIRE:'Fire',
  hint:'Move along the central passage, then turn to face a side lane.',
  sources:['https://atariage.com/manual_html_page.php?SoftwareID=1420']
 },
 // Tutankham, The Joystick Controllers. ALE has no unmodified FIRE.
 Tutankham:{
  LEFT:'Walk left',RIGHT:'Walk right',UP:'Walk up',DOWN:'Walk down',
  LEFTFIRE:'Fire left',RIGHTFIRE:'Fire right',UPFIRE:'Flash',
  hint:'Fire left or right. The upward button combination triggers a flash.',
  sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=572','https://ale.farama.org/environments/tutankham/']
 },
 // Up n' Down, items 6–7. ALE omits the original steering directions.
 UpNDown:{
  UP:'Speed up',DOWN:'Slow / reverse',FIRE:'Jump',
  hint:'Jump while moving forward. This action set has no steering commands.',
  sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=574','https://ale.farama.org/environments/up_n_down/']
 },
 Venture:{
  LEFT:'Run left',RIGHT:'Run right',UP:'Run up',DOWN:'Run down',FIRE:'Shoot',
  hint:'Choose a direction as you shoot.',
  sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=576']
 },
 // Board games, Using the Controller sections.
 VideoCheckers:{
  UPLEFT:'Cursor ↖',UPRIGHT:'Cursor ↗',DOWNLEFT:'Cursor ↙',DOWNRIGHT:'Cursor ↘',FIRE:'Pick / place',
  hint:'Select a piece, move diagonally and confirm its destination.',
  sources:['https://www.atariage.com/2600/manuals_old/video_checkers.html']
 },
 VideoChess:{
  LEFT:'Cursor left',RIGHT:'Cursor right',UP:'Cursor up',DOWN:'Cursor down',FIRE:'Pick / place',
  hint:'Select a piece, move the cursor to its destination and press again.',
  sources:['https://www.atariage.com/2600/manuals_old/video_chess.html']
 },
 VideoCube:{
  LEFT:'Move left',RIGHT:'Move right',UP:'Move up',DOWN:'Move down',FIRE:'Pick / drop',
  hint:'Pick up a color, then move to another square to drop it.',
  sources:['https://www.atariage.com/2600/manuals_old/atari_video_cube.html']
 },
 // Video Pinball, section 3, Using the Controllers.
 VideoPinball:{
  LEFT:'Left flipper',RIGHT:'Right flipper',UP:'Both flippers',DOWN:'Pull plunger',FIRE:'Launch',
  LEFTFIRE:'Nudge left',RIGHTFIRE:'Nudge right',UPFIRE:'Nudge up',
  hint:'Pull the plunger and launch. Hold the button with left, right or up to nudge the ball.',
  sources:['https://static.atariage.com/manual_html_page.php?SoftwareLabelID=945']
 },
 WizardOfWor:{
  LEFT:'Walk left',RIGHT:'Walk right',UP:'Walk up',DOWN:'Walk down',FIRE:'Fire',
  sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=598']
 },
 // Word Zapper, Playing the Game, items 2 and 4.
 WordZapper:{
  LEFT:'Move left',RIGHT:'Move right',UP:'Move up',DOWN:'Move down',FIRE:'Zap letter',
  LEFTFIRE:'Zap left',RIGHTFIRE:'Zap right',
  hint:'The button alone targets letters. Hold a horizontal direction with it to target asteroids.',
  sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=599']
 },
 YarsRevenge:{
  LEFT:'Fly left',RIGHT:'Fly right',UP:'Fly up',DOWN:'Fly down',FIRE:'Fire / restart',
  sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=603']
 },
 // Zaxxon, Control Stick, items 1–2. Aircraft pitch inverts the vertical axis.
 Zaxxon:{
  LEFT:'Fly left',RIGHT:'Fly right',UP:'Descend',DOWN:'Climb',FIRE:'Fire',
  hint:'Push forward to descend and pull back to climb.',
  sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=606']
 }
});
