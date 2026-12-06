// shots.js — the screenshot staging: reading the page address for a shot
// name and a seed, and putting the game into a fixed, deterministic state
// for that shot (start, play, dialogue, finale). One job: the four staged
// states. The screenshots are real renders of the game's own code.
// The Last Light of Greyhook — original work, written in this session.
(function () {
  var GH = window.GH || (window.GH = {});

  // Each shot: the scene, the flags, the inventory, the open dialogue,
  // and the three hotspots that get a label in the frame.
  GH.SHOTS = {
    start: {
      scene: 'exterior',
      detectiveX: 350,
      flags: { goalSet: true },
      inventory: ['lantern', 'brassKey'],
      dialogue: [{ who: 'Detective', text: 'The light is out. Dawn is coming. Three parts are missing.' }],
      labels: ['lamp', 'towerDoor', 'stall'],
      frozenAt: 2.3
    },
    play: {
      scene: 'quarters',
      detectiveX: 700,
      flags: { goalSet: true, talkedElias: true, keyFound: true, keyTaken: true, drawerOpen: true, gearTaken: true, logbookRead: true, logbookTaken: true, plaqueRead: true, safeOpen: true, oilTaken: true },
      inventory: ['gear', 'logbook', 'oilCan'],
      dialogue: [{ who: 'Elias Brine', text: 'The lens! You opened the safe. The year was on the plaque all along — 1887, the year the light first burned.' }],
      labels: ['safe', 'elias', 'drawer'],
      frozenAt: 2.3
    },
    dialogue: {
      scene: 'lantern',
      detectiveX: 700,
      flags: { goalSet: true, talkedElias: true, keyTaken: true, drawerOpen: true, gearTaken: true, logbookRead: true, safeOpen: true, lensTaken: true, talkedTomas: true, netMended: true, tradedAda: true, shedOpen: true, oilTaken: true, lanternLit: true, stairsLit: true, clockworkOiled: true, gearFitted: true, clockworkTurning: true, talkedNell: true },
      inventory: ['lens', 'mantle'],
      dialogue: [{ who: 'Nell Quill', text: 'Lens first, then the mantle, then the light. That is the order the old book gives.' }],
      labels: ['housing', 'clockwork', 'nell'],
      frozenAt: 2.3
    },
    finale: {
      scene: 'lantern',
      detectiveX: 1050,
      flags: { goalSet: true, talkedElias: true, keyTaken: true, drawerOpen: true, gearTaken: true, logbookRead: true, safeOpen: true, lensTaken: true, talkedTomas: true, netMended: true, tradedAda: true, shedOpen: true, oilTaken: true, lanternLit: true, stairsLit: true, clockworkOiled: true, gearFitted: true, clockworkTurning: true, ladderPlaced: true, lensFitted: true, mantleFitted: true, talkedNell: true, lampLit: true },
      inventory: ['litLantern', 'oilCan'],
      dialogue: [{ who: 'Detective', text: 'The light is lit. Greyhook Point is open again.' }],
      labels: ['housing', 'lever', 'balcony'],
      frozenAt: 2.3
    }
  };

  // Read the shot name and seed from the page address, e.g.
  // index.html?shot=start&seed=1 — and put the game into that fixed state.
  GH.applyShot = function () {
    var params = new URLSearchParams(window.location.search);
    var name = params.get('shot');
    if (!name || !GH.SHOTS[name]) return null;
    var seed = parseInt(params.get('seed') || '1', 10);
    if (isNaN(seed)) seed = 1;
    var shot = GH.SHOTS[name];
    var st = GH.state;
    st.shotName = name;
    st.screen = 'scene';
    st.scene = shot.scene;
    st.detective.x = shot.detectiveX;
    st.detective.targetX = shot.detectiveX;
    st.detective.facing = -1;
    var f = st.flags;
    Object.keys(shot.flags).forEach(function (k) { f[k] = shot.flags[k]; });
    st.inventory = shot.inventory.slice();
    st.selected = null;
    st.dialogue = shot.dialogue.slice();
    st.dialogueIndex = 0;
    st.dialogueOpen = true;
    st.shotLabels = shot.labels;
    st.clock.freezeAt(shot.frozenAt);
    // fresh deterministic rain for this seed
    st.rain = GH.makeRain(GH.SEED + seed, 90);
    return name;
  };
})();
