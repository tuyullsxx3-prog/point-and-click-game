// dialogue.js — the dialogue lines and the NPC memory: what each person
// says the first time, what they say when the player returns, and how their
// lines change after each puzzle step. One job: what people say.
// The Last Light of Greyhook — original work, written in this session.
(function () {
  var GH = window.GH || (window.GH = {});

  // A line is {who, text}. who is shown in small capitals above the line.
  function line(who, text) { return { who: who, text: text }; }

  GH.OPENING_LINES = [
    line('Detective', 'Greyhook Point. Three nights the light has been out, and two ships have already come too close to the rocks.'),
    line('Detective', 'The harbour office sent me. Find the three parts of the lamp — the lens, the mantle, the gear — and light it before dawn.'),
    line('Detective', 'The light is out. Dawn is coming. Three parts are missing.')
  ];

  // Each NPC answers with lines that depend on the flags, so they remember
  // what the player has done. First meeting first, then progress, then repeat.
  GH.dialogueFor = function (npc, f) {
    if (npc === 'elias') {
      if (!f.talkedElias) return [
        line('Elias Brine', "You're the harbour office's detective? Three nights the light has been out, and I have lost the key to everything."),
        line('Elias Brine', 'It was near my boots, by the bed. I always lose it near my boots.'),
        line('Detective', '(The rug by the bed. I should look under it.)')
      ];
      if (f.safeOpen && !f.lensTaken) return [
        line('Elias Brine', 'The lens! You opened the safe. The year was on the plaque all along — 1887, the year the light first burned.'),
        line('Elias Brine', 'Take it, child. It belongs in the lamp, not in a box.')
      ];
      if (f.keyTaken && !f.drawerOpen) return [
        line('Elias Brine', 'You found it! I knew it was near my boots. The drawer, child — the drawer holds the gear and my logbook.'),
        line('Detective', '(The desk drawer. The brass key should fit it.)')
      ];
      if (f.lensTaken) return [
        line('Elias Brine', 'Back again, detective? The lamp is one part closer. The lens is the heart — mind it well.'),
        line('Elias Brine', 'The logbook knows the year. The plaque knows the year. I know nothing, and I have lived here forty years.')
      ];
      return [
        line('Elias Brine', 'Back again, detective? The lamp is one part closer.'),
        line('Elias Brine', 'The logbook knows the year. The plaque knows the year. I know nothing, and I have lived here forty years.')
      ];
    }
    if (npc === 'tomas') {
      if (!f.talkedTomas) return [
        line('Tomas Rook', "The light's been out three nights and the sea is angry. My net keeps tearing and I cannot leave the boats."),
        line('Tomas Rook', 'A net is only twine and patience. There is twine on the keeper\'s bookshelf, if your hands are honest.'),
        line('Tomas Rook', 'And mind the clockwork upstairs — it has not turned in three nights. It drinks oil like a thirsty man.')
      ];
      if (f.netMended && !f.eelTaken) return [
        line('Tomas Rook', 'You mended it better than I could. Take my silver catch — Ada has been asking after it all week.'),
        line('Tomas Rook', 'And take the ladder. Mind the wind.')
      ];
      if (f.netMended) return [
        line('Tomas Rook', 'The net holds, thanks to you. The boats are safe tonight.'),
        line('Tomas Rook', 'The sea listens to the light, detective. Light it and she calms.')
      ];
      return [
        line('Tomas Rook', 'The net still tears. Twine, detective — the keeper has twine on his bookshelf.'),
        line('Tomas Rook', 'The sea listens to the light, detective. Light it and she calms.')
      ];
    }
    if (npc === 'ada') {
      if (!f.talkedAda) return [
        line('Ada Wren', 'Detective. I trade in silver, not stories. Bring me something silver and we will talk.'),
        line('Detective', '(She wants something silver. Tomas mentioned she has been asking after his catch.)')
      ];
      if (f.tradedAda) return [
        line('Ada Wren', 'You traded fair, detective. I will remember that when the harbour office asks.'),
        line('Ada Wren', 'The burner upstairs is dry as bone; it will want oil before it burns. The shed key is yours — take the oil.')
      ];
      return [
        line('Ada Wren', 'Silver for the mantle. That was the trade, and a fair one. Bring me something silver.'),
        line('Ada Wren', 'Not for sale, and not for borrowing. Not yet.')
      ];
    }
    if (npc === 'nell') {
      if (!f.talkedNell) return [
        line('Nell Quill', 'You came up! Nobody comes up since the light went out.'),
        line('Nell Quill', 'Lens first, then the mantle, then the light. That is the order the old book gives.'),
        line('Detective', '(Lens first, then the mantle, then the light. Noted.)')
      ];
      if (f.clockworkTurning) return [
        line('Nell Quill', 'Listen — it turns! It sounds like it did when I was small.'),
        line('Nell Quill', 'Now the lens, then the mantle, then pull the lever.')
      ];
      return [
        line('Nell Quill', 'Lens, mantle, light. That is the order.'),
        line('Nell Quill', 'The clockwork has not turned in three nights. It will want oil, and its gear.')
      ];
    }
    if (npc === 'moth') {
      if (!f.keyFound) return [
        line('Moth, the cat', 'Moth the cat watches you. Her eyes say: the rug is warmer than it looks.'),
        line('Detective', '(The cat keeps looking at the rug. Elias said the key was near his boots.)')
      ];
      if (!f.lampLit) return [
        line('Moth, the cat', 'Moth has moved to the windowsill. She knows something is changing.'),
        line('Detective', '(Even the cat is waiting for the light.)')
      ];
      return [
        line('Moth, the cat', 'Moth sits on the balcony, watching the dawn come up over the sea.')
      ];
    }
    return [line('Detective', '...')];
  };

  // One-off narration lines for objects and events, by key.
  GH.NARRATION = {
    goalSet: 'The lamp is dark. Three parts are missing — the lens, the mantle, the gear. The harbour office said dawn is the deadline.',
    lampExamine: 'Three nights dark. Two ships already too close to the rocks.',
    tower: 'The door is at the bottom. The lamp is at the top.',
    house: 'Elias lives here. The window is warm.',
    plaque: 'GREYHOOK POINT — FIRST LIT 1887. The year the light first burned.',
    plaqueClue: 'First lit 1887. The year the light first burned. That year must matter somewhere.',
    rugBefore: 'A worn rug. Nothing under it that you can see.',
    rugAfter: 'You lift the rug. There — a small brass key, warm from the rug.',
    rugHint: 'You need to know where to look first. Someone who lives here would know.',
    drawerLocked: 'Locked. The keyhole is brass.',
    drawerOpen: 'The drawer opens. Inside: a brass gear, and the keeper\'s logbook.',
    logbook: "The last entry reads: 'The great storm of '87 took the old lens. First lit that same year, and the safe keeps the year.'",
    safeBefore: 'A four-digit dial. The numbers mean nothing to you yet.',
    safeHint: 'The safe clicks and stays shut. The year the light first burned — it is written on the plaque outside, and in the logbook.',
    safeOpen: 'The safe swings open. Inside, wrapped in oilcloth: the great lens.',
    safeNoClue: 'The dial turns, but the numbers mean nothing to you yet. You need a year that matters here.',
    bookshelfBefore: 'A tide table, a book of knots, a novel with no ending.',
    bookshelfAfter: 'On the top shelf: a ball of twine, just where Tomas said it would be.',
    twineTaken: 'You take the twine. Strong stuff, good for mending nets.',
    netBefore: 'Torn, and Tomas will not leave it.',
    netMended: 'You mend the net, stitch by stitch. It holds.',
    netNeedsTwine: 'The net is torn. It needs twine — and the keeper has twine on his bookshelf.',
    shedBefore: 'Padlocked. The key hangs by the stall, but Ada is watching it.',
    shedNoKey: 'Padlocked, and the padlock is rusted shut. You need the shed key.',
    shedOpen: 'The padlock gives. Inside: an oil can, and a ladder leaning in the corner.',
    nailBefore: 'A bare nail. Nothing hangs here — not yet.',
    nailAfter: 'You take the shed key from the nail. Ada nods, once, like a deal kept.',
    oilTaken: 'You take the oil can. The keeper\'s big can — it never runs dry.',
    ladderNoPermission: 'The ladder. Tomas has not said you may take it, and the boats are his.',
    ladderTaken: 'You take the ladder. Mind the wind.',
    lanternNeedsOil: 'An unlit lantern. It needs oil.',
    lanternLit: 'The lantern catches with a soft pop. Warm light, at last.',
    stairsDark: 'Pitch dark. You cannot climb what you cannot see.',
    stairsLit: 'The lit lantern shows the stairs. Up you go, to the lantern room.',
    clockworkStill: 'Still and rusted. It has not turned in three nights.',
    clockworkOiled: 'You oil the clockwork. The brass drinks it in.',
    clockworkGearNoOil: 'The gear seats, but the teeth will not turn. It needs oil first.',
    clockworkTurns: 'The clockwork shudders — and turns. The whole tower seems to breathe.',
    frameTooHigh: 'Too high to reach. You need a ladder.',
    ladderPlaced: 'The ladder stands against the frame. Now you can reach the housing.',
    lensFitted: 'The prism seats with a click, and catches the first grey light.',
    lensNoLadder: 'Too high to reach. The housing is above your head — a ladder would help.',
    burnerEmpty: 'Empty. The mantle is missing.',
    burnerNeedsClockwork: 'The burner is ready, but nothing will turn the lens. The clockwork below is still.',
    mantleFitted: 'The mantle settles onto the burner, fine as a cobweb.',
    reservoir: 'Dry as bone. The burner will want oil before it burns.',
    balcony: 'The wind is hard up here. Below, the sea. Ahead, the horizon, still dark.',
    balconyDawn: 'Dawn. The ships are turning away from the rocks.',
    flags: 'Red, white, blue. Nell knows them all.',
    tidepool: 'A crab, a shell, and the reflection of a dark lamp.',
    gulls: 'The gulls scream at the storm. They do not care about the lamp.',
    sea: 'The sea is black and angry. Two ships out there are waiting for a light.',
    clouds: 'Lightning, far off. The storm is not done yet.',
    fireplaceCold: 'Cold. Three nights cold.',
    fireplaceWarm: 'Warm at last.',
    bed: 'Narrow, made with navy blankets. Elias has not slept in it for three nights.',
    window: 'Rain on the glass. The sea is black beyond it.',
    kettle: 'Cold tea. Elias has forgotten it again.',
    portrait: 'A young keeper, standing by a lit lamp. It must be Elias, forty years ago.',
    desk: "The keeper's desk. One drawer, locked.",
    oilWrong: 'Oil is for lamps, not for that.',
    keyWrong: 'That is not a keyhole.',
    tradeWrong: "Ada shakes her head. 'I trade in silver, not stories.'",
    genericWrong: 'That does not work here.',
    leverLens: 'The lens is still missing. It is in the safe below, detective. The year is on the plaque.',
    leverMantle: 'The mantle is still missing. Ada trades it for something silver.',
    leverGear: 'The gear is still missing. The drawer in the keeper\'s quarters holds it — the key is under the rug.',
    leverClockwork: 'The clockwork is still. It wants oil, and its gear, before the lamp can turn.',
    leverReady: 'The lens is fitted, the mantle is fitted, the clockwork turns. Pull the lever.',
    finale: 'The light is lit. Greyhook Point is open again.',
    finale2: 'The beam sweeps the sea, the storm breaks, and dawn comes up over the horizon. The ships turn away from the rocks.'
  };
})();
