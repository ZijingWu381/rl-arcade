// Single-player ALE v5. Names and action sets follow https://ale.farama.org/environments/
// Each row links its control source. Null suppresses a redundant or undocumented
// button in the play strip. Raw ALE IDs remain available for direct input.
Object.assign(aleControls, {
  Frogger: {
    LEFT:'Hop left', RIGHT:'Hop right', UP:'Hop up', DOWN:'Hop down',
    sources:['https://vgpavilion.com/games/frogger/atari-2600/frogger-atari-2600-manual/frogger-atari-2600-manual.pdf#page=2']
  },
  Frostbite: {
    LEFT:'Left', RIGHT:'Right', UP:'Hop up', DOWN:'Hop down', FIRE:'Reverse floe',
    hint:'Reverse the floe underfoot at the cost of one block from an unfinished igloo.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=199']
  },
  Galaxian: {
    LEFT:'Slide left', RIGHT:'Slide right', FIRE:'Fire',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=202']
  },
  Gopher: {
    LEFT:'Walk left', RIGHT:'Walk right', FIRE:'Use shovel',
    // ALE exposes UP and UPFIRE. The manual documents no separate upward motion.
    UP:null, UPFIRE:'Use shovel',
    hint:'Use the shovel to fill a hole or catch a gopher at the surface.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=218','https://ale.farama.org/environments/gopher/']
  },
  Gravitar: {
    LEFT:'Turn left', RIGHT:'Turn right', UP:'Thrust', DOWN:'Shield + beam', FIRE:'Fire',
    hint:'Thrust follows the nose of the ship. Pull back to shield the ship and collect fuel.',
    sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=222']
  },
  Hangman: {
    LEFT:null, RIGHT:null, UP:'Next letter', DOWN:'Prev letter', FIRE:'Guess',
    hint:'Cycle through letters, then confirm the one on screen.',
    sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=231']
  },
  HauntedHouse: {
    LEFT:'Left', RIGHT:'Right', UP:'Up', DOWN:'Down', FIRE:'Light / drop',
    hint:'Light a match. With a match already lit, the same button drops the item you carry.',
    sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=233']
  },
  Hero: {
    LEFT:'Left', RIGHT:'Right', UP:'Fly up', DOWN:'Place charge', FIRE:'Fire',
    hint:'Tap upward to hover. The downward control places a charge.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=228']
  },
  HumanCannonball: {
    LEFT:'Adjust left', RIGHT:'Adjust right', UP:'Raise angle', DOWN:'Lower angle', FIRE:'Launch',
    UPLEFT:'Raise by 10°', DOWNLEFT:'Lower by 10°',
    hint:'The adjustable settings depend on the mode. After launch, move the tower left or right in the first four modes.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=238']
  },
  IceHockey: {
    LEFT:'Skate left', RIGHT:'Skate right', UP:'Skate up', DOWN:'Skate down', FIRE:'Shoot puck',
    hint:'Control switches to the skater nearest the puck. Shot angle depends on the puck position.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=241']
  },
  Jamesbond: {
    LEFT:'Back up', RIGHT:'Advance', UP:'Jump', DOWN:'Dive', FIRE:'Fire',
    hint:'Shots alternate between the upper and lower parts of the screen.',
    sources:['https://static.atariage.com/manual_html_page.php?SoftwareLabelID=250']
  },
  JourneyEscape: {
    LEFT:'Left', RIGHT:'Right', UP:'Speed up', DOWN:'Back up',
    LEFTFIRE:'Dash left', RIGHTFIRE:'Dash right', DOWNFIRE:'Dash back',
    UPLEFTFIRE:'Dash up-left', UPRIGHTFIRE:'Dash up-right',
    DOWNLEFTFIRE:'Dash back-left', DOWNRIGHTFIRE:'Dash back-right',
    hint:'Move forward to speed up. Add the button to a sideways or backward move to dodge faster.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=252']
  },
  Kaboom: {
    LEFT:'Slide left', RIGHT:'Slide right', FIRE:'Start / retry',
    hint:'Start each round with the button, then move the buckets under the falling objects.',
    sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=257']
  },
  Kangaroo: {
    LEFT:'Hop left', RIGHT:'Hop right', UP:'Jump / climb', DOWN:'Duck', FIRE:'Punch',
    UPLEFT:'Leap left', UPRIGHT:'Leap right',
    hint:'Jump diagonally to leap across a gap. Repeat the diagonal for a higher leap.',
    sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=923']
  },
  KeystoneKapers: {
    LEFT:'Run left', RIGHT:'Run right', UP:'Enter lift', DOWN:'Duck / exit', FIRE:'Jump',
    hint:'Enter an open elevator with up and leave with down. Jump while running to clear longer gaps.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=261']
  },
  KingKong: {
    LEFT:'Walk left', RIGHT:'Walk right', UP:'Climb up', DOWN:'Climb down', FIRE:'Jump',
    hint:'Use ladders to change floors. A jump can start while walking or standing on a lower floor.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareID=1110']
  },
  Klax: {
    LEFT:'Slide left', RIGHT:'Slide right', UP:'Toss back', DOWN:'Speed up', FIRE:'Drop tile',
    hint:'Flip the top tile back up the ramp or drop it into the selected bin.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareID=2561&SystemID=2600&itemTypeID=HTMLMANUAL']
  },
  Koolaid: {
    LEFT:'Left', RIGHT:'Right', UP:'Up', DOWN:'Down',
    hint:'Run into the Thirsties that are draining the pool.',
    sources:['https://ale.farama.org/environments/koolaid/']
  },
  Krull: {
    LEFT:'Left', RIGHT:'Right', UP:'Up', DOWN:'Down', FIRE:'Use / attack',
    hint:'The button changes with the scene. It can attack, collect items, jump or release a throw.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareID=1112&SystemID=2600&itemTypeID=HTMLMANUAL']
  },
  KungFuMaster: {
    LEFT:'Walk left', RIGHT:'Walk right', UP:'Jump', DOWN:'Crouch',
    DOWNLEFT:'Crouch left', DOWNRIGHT:'Crouch right',
    LEFTFIRE:'High kick left', RIGHTFIRE:'High kick right', DOWNFIRE:'Low kick',
    UPLEFTFIRE:'High punch left', UPRIGHTFIRE:'High punch right',
    DOWNLEFTFIRE:'Low punch left', DOWNRIGHTFIRE:'Low punch right',
    hint:'Hold the attack button with a direction. Left or right kicks high, down kicks low and diagonals punch.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=268']
  },
  LaserGates: {
    LEFT:'Fly left', RIGHT:'Fly right', UP:'Fly up', DOWN:'Fly down', FIRE:'Fire',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=271']
  },
  LostLuggage: {
    LEFT:'Left', RIGHT:'Right', UP:'Up', DOWN:'Down',
    hint:'Move in eight directions to catch the falling bags.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=276']
  },
  MarioBros: {
    LEFT:'Run left', RIGHT:'Run right', UP:null, DOWN:null, FIRE:'Jump',
    hint:'Jump from below to bump the platform beneath a pest.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareID=2463&SystemID=2600&itemTypeID=HTMLMANUAL']
  },
  MiniatureGolf: {
    LEFT:'Club left', RIGHT:'Club right', UP:'Club up', DOWN:'Club down', FIRE:'Putt',
    hint:'Position the club behind the ball. The distance between them sets the strength of the putt.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=305']
  },
  MontezumaRevenge: {
    LEFT:'Walk left', RIGHT:'Walk right', UP:'Climb up', DOWN:'Climb down', FIRE:'Jump',
    hint:'Climb ladders and chains with up or down. Add a horizontal direction to jump sideways.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=310']
  },
  MrDo: {
    LEFT:'Left', RIGHT:'Right', UP:'Up', DOWN:'Down', FIRE:'Throw ball',
    hint:'Move through the soil to dig tunnels and use the button to throw the power ball.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareID=1167']
  },
  MsPacman: {
    LEFT:'Left', RIGHT:'Right', UP:'Up', DOWN:'Down',
    sources:['https://ale.farama.org/environments/ms_pacman/']
  },
  NameThisGame: {
    LEFT:'Swim left', RIGHT:'Swim right', FIRE:'Fire',
    sources:['https://atariage.com/manual_html_page.php?SoftwareID=1171']
  },
  Othello: {
    LEFT:'Cursor left', RIGHT:'Cursor right', UP:'Cursor up', DOWN:'Cursor down', FIRE:'Place disc',
    sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=335']
  },
  Pacman: {
    LEFT:'Left', RIGHT:'Right', UP:'Up', DOWN:'Down',
    sources:['https://ale.farama.org/environments/pacman/']
  },
  Phoenix: {
    LEFT:'Left', RIGHT:'Right', DOWN:'Shield', FIRE:'Fire',
    hint:'Pull down to activate the temporary shield.',
    sources:['https://static.atariage.com/manual_html_page.php?SoftwareLabelID=355']
  },
  Pitfall: {
    LEFT:'Run left', RIGHT:'Run right', UP:'Climb up', DOWN:'Descend / drop', FIRE:'Jump',
    hint:'Jump onto a vine while running, then press down to let go.',
    sources:['https://www.atariage.com/manual_html_page.php?SoftwareLabelID=360']
  },
  Pitfall2: {
    LEFT:'Left', RIGHT:'Right', UP:'Climb / speed up', DOWN:'Descend / slow', FIRE:'Jump',
    hint:'Up and down control ladder movement or change the speed of a balloon.',
    sources:['https://atariage.com/manual_html_page.php?SoftwareLabelID=359']
  },
  Pong: {
    LEFT:'Paddle down', RIGHT:'Paddle up', FIRE:null, LEFTFIRE:'Paddle down', RIGHTFIRE:'Paddle up',
    hint:'Move the right paddle up and down. ALE calls these commands RIGHT and LEFT. The button adds no separate move in single-player Pong.',
    sources:['https://ale.farama.org/environments/pong/','https://openreview.net/attachment?id=J5s6EG6ual&name=pdf#page=7']
  }
});
