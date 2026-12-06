// puzzles.js — the puzzle graph: each puzzle's clue, its items, its
// solution, its hint on failure, and the gate that stops a puzzle being
// solved before its clue is found. One job: what can be solved, and when.
// The Last Light of Greyhook — original work, written in this session.
(function () {
  var GH = window.GH || (window.GH = {});

  function S() { return GH.state; }
  function F() { return GH.state.flags; }
  function N(key) { return GH.NARRATION[key]; }

  GH.say = function (text, who) {
    var st = S();
    st.dialogue = [{ who: who || 'Detective', text: text }];
    st.dialogueIndex = 0;
    st.dialogueOpen = true;
  };

  GH.startDialogue = function (npc) {
    var st = S();
    var f = F();
    // Build the lines first: dialogueFor reads the "talked" flags to decide
    // between a first meeting and a return visit, so the flags flip after.
    st.dialogue = GH.dialogueFor(npc, f);
    if (npc === 'elias') f.talkedElias = true;
    if (npc === 'tomas') f.talkedTomas = true;
    if (npc === 'ada') f.talkedAda = true;
    if (npc === 'nell') f.talkedNell = true;
    st.dialogueIndex = 0;
    st.dialogueOpen = true;
    st.dialogueNpc = npc;
  };

  GH.advanceDialogue = function () {
    var st = S();
    st.dialogueIndex++;
    if (st.dialogueIndex >= st.dialogue.length) {
      st.dialogueOpen = false;
      st.dialogue = [];
      st.dialogueIndex = 0;
      st.dialogueNpc = null;
    }
  };

  GH.changeScene = function (scene, entryKey) {
    var st = S();
    st.scene = scene;
    var entry = GH.SCENE_ENTRY[scene][entryKey] || GH.SCENE_ENTRY[scene].fromStart || 300;
    st.detective.x = entry;
    st.detective.targetX = entry;
    st.detective.walking = false;
    st.hover = null;
    if (GH.audioCreak) GH.audioCreak();
  };

  GH.countClues = function () {
    var f = F();
    var clues = [f.plaqueRead, f.logbookRead, f.talkedElias, f.talkedTomas, f.talkedAda, f.talkedNell];
    var n = 0;
    for (var i = 0; i < clues.length; i++) if (clues[i]) n++;
    return n;
  };

  function wrongTry(text) {
    S().wrongTries++;
    GH.say(text);
  }

  // Using a selected item on a scene object. Returns true when the click was
  // an item use (right or wrong), false when no item was selected.
  GH.useItemOn = function (itemId, obj) {
    var st = S();
    var f = F();
    var id = obj.id;

    // Puzzle 1: the brass key opens the desk drawer.
    if (itemId === 'brassKey' && id === 'drawer') {
      if (f.drawerOpen) { GH.say('The drawer is already open.'); return true; }
      f.drawerOpen = true;
      GH.say(N('drawerOpen'));
      if (GH.audioChime) GH.audioChime();
      return true;
    }
    // Puzzle 2: twine mends the torn net.
    if (itemId === 'twine' && id === 'net') {
      if (!f.talkedTomas) { GH.say(N('netBefore')); return true; }
      GH.removeItem('twine');
      f.netMended = true;
      GH.addItem('silverEel');
      f.eelTaken = true;
      GH.say(N('netMended'));
      if (GH.audioChime) GH.audioChime();
      setTimeout(function () { GH.startDialogue('tomas'); }, 50);
      return true;
    }
    // The trade: the silver eel catch goes to Ada.
    if (itemId === 'silverEel' && (id === 'stall' || id === 'ada')) {
      GH.removeItem('silverEel');
      f.tradedAda = true;
      f.talkedAda = true;
      GH.addItem('mantle');
      GH.say('A fair trade. The mantle is yours — mind it, it tears if you look at it wrong. Take the shed key too. You will want the oil.');
      if (GH.audioChime) GH.audioChime();
      return true;
    }
    // The shed key opens the padlocked shed.
    if (itemId === 'shedKey' && id === 'shed') {
      if (!f.tradedAda) { GH.say(N('shedBefore')); return true; }
      f.shedOpen = true;
      GH.say(N('shedOpen'));
      if (GH.audioChime) GH.audioChime();
      return true;
    }
    // Puzzle 3: oil lights the lantern on the desk.
    if (itemId === 'oilCan' && id === 'lanternDesk') {
      if (f.lanternLit) { GH.say('The lantern is already lit.'); return true; }
      f.lanternLit = true;
      GH.addItem('litLantern');
      GH.say(N('lanternLit'));
      if (GH.audioChime) GH.audioChime();
      return true;
    }
    // The lit lantern lights the dark stairwell.
    if (itemId === 'litLantern' && id === 'stairwell') {
      if (!f.stairsLit) {
        f.stairsLit = true;
        GH.say(N('stairsLit'));
        GH.changeScene('lantern', 'fromQuarters');
        return true;
      }
      GH.changeScene('lantern', 'fromQuarters');
      return true;
    }
    // Puzzle 4a: oil wakes the clockwork.
    if (itemId === 'oilCan' && id === 'clockwork') {
      if (f.clockworkOiled) { GH.say('The clockwork is already oiled.'); return true; }
      f.clockworkOiled = true;
      GH.say(N('clockworkOiled'));
      return true;
    }
    // Puzzle 4b: the gear seats in the oiled clockwork.
    if (itemId === 'gear' && id === 'clockwork') {
      if (f.gearFitted) { GH.say('The gear is already fitted. It turns.'); return true; }
      if (!f.clockworkOiled) { wrongTry(N('clockworkGearNoOil')); return true; }
      GH.removeItem('gear');
      f.gearFitted = true;
      f.clockworkTurning = true;
      GH.say(N('clockworkTurns'));
      if (GH.audioChime) GH.audioChime();
      return true;
    }
    // Puzzle 5a: the ladder stands against the lens frame.
    if (itemId === 'ladder' && id === 'frame') {
      if (f.ladderPlaced) { GH.say('The ladder stands against the frame.'); return true; }
      GH.removeItem('ladder');
      f.ladderPlaced = true;
      GH.say(N('ladderPlaced'));
      return true;
    }
    // Puzzle 5b: the lens seats in the housing, from the ladder.
    if (itemId === 'lens' && id === 'housing') {
      if (f.lensFitted) { GH.say('The prism is already fitted.'); return true; }
      if (!f.ladderPlaced) { wrongTry(N('lensNoLadder')); return true; }
      GH.removeItem('lens');
      f.lensFitted = true;
      GH.say(N('lensFitted'));
      if (GH.audioChime) GH.audioChime();
      return true;
    }
    // The mantle seats on the burner — only once the clockwork turns.
    if (itemId === 'mantle' && id === 'burner') {
      if (f.mantleFitted) { GH.say('The mantle is already fitted.'); return true; }
      if (!f.clockworkTurning) { wrongTry(N('burnerNeedsClockwork')); return true; }
      GH.removeItem('mantle');
      f.mantleFitted = true;
      GH.say(N('mantleFitted'));
      if (GH.audioChime) GH.audioChime();
      return true;
    }

    // No combination fits: a hint, never silence, never a dead end.
    var hint = N('genericWrong');
    if (itemId === 'oilCan') hint = N('oilWrong');
    else if (itemId === 'brassKey' || itemId === 'shedKey') hint = N('keyWrong');
    else if (itemId === 'silverEel') hint = N('tradeWrong');
    wrongTry(hint);
    return true;
  };

  // A plain click on a scene object (no item selected), after the detective
  // has walked to it. Every object answers: progress, a line, or a hint.
  GH.actOnObject = function (obj) {
    var st = S();
    var f = F();
    var id = obj.id;
    switch (id) {
      case 'lamp':
        if (!f.goalSet) { f.goalSet = true; GH.say(N('goalSet')); }
        else GH.say(N('lampExamine'));
        return;
      case 'tower': GH.say(N('tower')); return;
      case 'towerDoor': case 'cliffpath': GH.changeScene('quarters', 'fromExterior'); return;
      case 'house': GH.say(N('house')); return;
      case 'plaque':
        f.plaqueRead = true;
        GH.say(N('plaque'));
        return;
      case 'stall': GH.startDialogue('ada'); return;
      case 'nail': GH.say(N('nailBefore')); return;
      case 'nailKey':
        GH.addItem('shedKey');
        f.shedKeyTaken = true;
        GH.say(N('nailAfter'));
        return;
      case 'shed':
        if (!f.tradedAda) GH.say(N('shedBefore'));
        else if (!f.shedOpen) GH.say(N('shedNoKey'));
        else GH.say('Open. The oil can and the ladder are inside.');
        return;
      case 'ladder':
        if (!f.netMended) { GH.say(N('ladderNoPermission')); return; }
        GH.addItem('ladder');
        f.ladderTaken = true;
        GH.say(N('ladderTaken'));
        return;
      case 'oilCan':
        GH.addItem('oilCan');
        f.oilTaken = true;
        GH.say(N('oilTaken'));
        return;
      case 'boats': GH.startDialogue('tomas'); return;
      case 'net':
        if (!f.talkedTomas) GH.say(N('netBefore'));
        else GH.say(N('netNeedsTwine'));
        return;
      case 'netMended': GH.say('Mended. It holds.'); return;
      case 'tidepool': GH.say(N('tidepool')); return;
      case 'gulls': GH.say(N('gulls')); return;
      case 'sea': GH.say(N('sea')); return;
      case 'clouds': GH.say(N('clouds')); return;
      case 'exitDoor': GH.changeScene('exterior', 'fromQuarters'); return;
      case 'fireplace': GH.say(f.lampLit ? N('fireplaceWarm') : N('fireplaceCold')); return;
      case 'kettle': GH.say(N('kettle')); return;
      case 'safe':
        if (!f.logbookRead && !f.plaqueRead) { GH.say(N('safeBefore')); return; }
        GH.openSafe();
        return;
      case 'lensInSafe':
        GH.addItem('lens');
        f.lensTaken = true;
        GH.say('You lift the great lens from the safe. Heavy glass, cold as the sea.');
        return;
      case 'portrait': GH.say(N('portrait')); return;
      case 'elias': GH.startDialogue('elias'); return;
      case 'rug':
        if (!f.talkedElias) { GH.say(N('rugBefore')); return; }
        if (!f.keyFound) { f.keyFound = true; GH.say(N('rugAfter')); return; }
        GH.say(f.keyTaken ? 'A worn rug, lifted once already.' : 'The rug is lifted. The key is there.');
        return;
      case 'brassKeyObj':
        GH.addItem('brassKey');
        f.keyTaken = true;
        GH.say('You take the brass key. Small, and warm from the rug.');
        return;
      case 'moth': case 'mothWindow': GH.startDialogue('moth'); return;
      case 'window': GH.say(N('window')); return;
      case 'bed': GH.say(N('bed')); return;
      case 'bookshelf':
        if (!f.talkedTomas) { GH.say(N('bookshelfBefore')); return; }
        if (!f.twineTaken) { GH.say(N('bookshelfAfter')); return; }
        GH.say('A tide table, a book of knots, a novel with no ending.');
        return;
      case 'twineObj':
        GH.addItem('twine');
        f.twineTaken = true;
        GH.say(N('twineTaken'));
        return;
      case 'desk': GH.say(N('desk')); return;
      case 'drawer':
        if (!f.drawerOpen) { GH.say(N('drawerLocked')); return; }
        GH.say('Open. The gear and the logbook are inside.');
        return;
      case 'gearObj':
        GH.addItem('gear');
        f.gearTaken = true;
        GH.say('You take the brass gear. It is heavier than it looks.');
        return;
      case 'logbookObj':
        f.logbookRead = true;
        f.logbookTaken = true;
        GH.addItem('logbook');
        GH.say(N('logbook'));
        return;
      case 'lanternDesk':
        GH.say(N('lanternNeedsOil'));
        return;
      case 'lanternDeskLit': GH.say('A lit lantern, warm and steady.'); return;
      case 'stairwell':
        if (!f.stairsLit) { GH.say(N('stairsDark')); return; }
        GH.changeScene('lantern', 'fromQuarters');
        return;
      case 'stairsDown': GH.changeScene('quarters', 'fromLantern'); return;
      case 'clockwork':
        if (!f.clockworkOiled) { GH.say(N('clockworkStill')); return; }
        if (!f.gearFitted) { GH.say('Oiled, and waiting for its gear.'); return; }
        GH.say('It turns, steady as a heartbeat.');
        return;
      case 'housing':
        if (f.lensFitted) { GH.say('The prism catches the grey light and throws it back.'); return; }
        GH.say('Empty. The prism is missing.');
        return;
      case 'frame':
        if (f.ladderPlaced) { GH.say('The ladder stands against the frame.'); return; }
        GH.say(N('frameTooHigh'));
        return;
      case 'burner':
        if (f.mantleFitted) { GH.say('The mantle glows faintly, waiting for the light.'); return; }
        GH.say(N('burnerEmpty'));
        return;
      case 'reservoir': GH.say(N('reservoir')); return;
      case 'nell': GH.startDialogue('nell'); return;
      case 'signalFlags': GH.say(N('flags')); return;
      case 'lever': GH.pullLever(); return;
      case 'balcony': GH.say(f.lampLit ? N('balconyDawn') : N('balcony')); return;
      case 'dawnHorizon': GH.say(N('finale2')); return;
      default: GH.say(N('genericWrong')); return;
    }
  };

  // Right-click examine: a short narration line, no puzzle effect.
  GH.examineObject = function (obj) {
    var f = F();
    var id = obj.id;
    var text = GH.hotspotLabel(obj, f);
    if (id === 'lamp') text = N('lampExamine');
    else if (id === 'plaque') text = N('plaqueClue');
    else if (id === 'safe') text = f.safeOpen ? 'Open. Empty now, except for a smell of oilcloth.' : N('safeBefore');
    else if (id === 'rug') text = f.talkedElias ? 'A worn rug. Something small and hard is under it.' : N('rugBefore');
    else if (id === 'drawer') text = f.drawerOpen ? 'Open. The gear and the logbook were inside.' : N('drawerLocked');
    else if (id === 'stairwell') text = f.stairsLit ? 'Lit now. The stairs climb to the lantern room.' : N('stairsDark');
    else if (id === 'clockwork') text = f.clockworkTurning ? 'Turning, steady as a heartbeat.' : N('clockworkStill');
    else if (id === 'housing') text = f.lensFitted ? 'The prism catches the grey light.' : 'Empty. The prism is missing.';
    else if (id === 'burner') text = f.mantleFitted ? 'The mantle waits for the light.' : N('burnerEmpty');
    else if (id === 'net') text = f.netMended ? 'Mended. It holds.' : 'Torn, and Tomas will not leave it.';
    GH.say(text, 'Detective');
  };

  // The safe dial: four digits, code 1887, gated on the clue.
  GH.openSafe = function () {
    var st = S();
    st.safePanel = true;
    st.safeEntry = '';
  };
  GH.safeDigit = function (d) {
    var st = S();
    if (st.safeEntry.length < 4) st.safeEntry += d;
  };
  GH.safeClear = function () { S().safeEntry = ''; };
  GH.safeClose = function () { S().safePanel = false; S().safeEntry = ''; };
  GH.safeEnter = function () {
    var st = S();
    var f = F();
    if (st.safeEntry.length < 4) return;
    if (st.safeEntry === GH.SAFE_CODE) {
      f.safeOpen = true;
      st.safePanel = false;
      st.safeEntry = '';
      GH.say(N('safeOpen'));
      if (GH.audioChime) GH.audioChime();
    } else {
      st.wrongTries++;
      st.safeEntry = '';
      GH.say(N('safeHint'));
    }
  };

  // The finale: the lever names the missing part and its last clue,
  // or lights the lamp when everything is in place. No way to lose.
  GH.pullLever = function () {
    var f = F();
    var st = S();
    if (f.lampLit) { GH.say(N('finale')); return; }
    if (!f.lensFitted) { st.wrongTries++; GH.say(N('leverLens')); return; }
    if (!f.mantleFitted) { st.wrongTries++; GH.say(N('leverMantle')); return; }
    if (!f.gearFitted) { st.wrongTries++; GH.say(N('leverGear')); return; }
    if (!f.clockworkTurning) { st.wrongTries++; GH.say(N('leverClockwork')); return; }
    f.lampLit = true;
    f.gameWon = true;
    st.screen = 'ending';
    st.dialogueOpen = false;
    st.dialogue = [];
    if (GH.audioFinale) GH.audioFinale();
  };
})();
