// world.js — the world data: the three scenes, every object, every hotspot
// position, every exit, every item, every flag. One job: what exists.
// The Last Light of Greyhook — original work, written in this session.
(function () {
  var GH = window.GH || (window.GH = {});

  // Fresh flags for a new game.
  GH.freshFlags = function () {
    return {
      goalSet: false,
      talkedElias: false, keyFound: false, keyTaken: false,
      drawerOpen: false, gearTaken: false, logbookRead: false, logbookTaken: false,
      plaqueRead: false, safeOpen: false, lensTaken: false,
      talkedTomas: false, twineTaken: false, netMended: false, eelTaken: false,
      talkedAda: false, tradedAda: false, shedKeyTaken: false,
      shedOpen: false, oilTaken: false, ladderTaken: false,
      lanternLit: false, stairsLit: false,
      clockworkOiled: false, gearFitted: false, clockworkTurning: false,
      ladderPlaced: false, lensFitted: false, mantleFitted: false,
      talkedNell: false, lampLit: false, gameWon: false,
      visited: false
    };
  };

  // Floor line (feet) per scene, for the walking detective.
  GH.SCENE_FLOOR = { exterior: 560, quarters: 664, lantern: 624 };

  // Scene entry points: where the detective stands when a scene opens.
  GH.SCENE_ENTRY = {
    exterior: { fromQuarters: 120, fromStart: 520 },
    quarters: { fromExterior: 110, fromLantern: 1180 },
    lantern: { fromQuarters: 120 }
  };

  // Hotspot helper: every object is {id, x, y, w, h, label, kind, anchor, sparkle, show}
  // kind: 'use' (hand), 'talk' (speech), 'exit' (boot), 'look' (eye).
  // show(f) decides whether the object is on screen right now.
  function O(id, x, y, w, h, label, kind, anchor, sparkle, show) {
    return { id: id, x: x, y: y, w: w, h: h, label: label, kind: kind, anchor: anchor, sparkle: !!sparkle, show: show || null };
  }
  var always = null;

  GH.SCENES = {
    exterior: {
      name: 'Greyhook Point — the lighthouse',
      floorY: 664,
      objects: [
        O('sea', 0, 400, 880, 160, 'The sea.', 'look', 400, false),
        O('clouds', 60, 30, 700, 110, 'The storm.', 'look', 400, false),
        O('gulls', 150, 80, 320, 80, 'Gulls.', 'look', 300, false),
        O('lamp', 880, 55, 150, 100, 'The lamp — dark.', 'look', 950, true),
        O('tower', 900, 150, 115, 410, 'The tower.', 'look', 950, false),
        O('towerDoor', 920, 480, 75, 85, 'The tower door.', 'exit', 955, true),
        O('house', 60, 400, 250, 160, "The keeper's house.", 'look', 185, false),
        O('plaque', 238, 458, 64, 44, 'A brass plaque.', 'look', 270, true),
        O('stall', 385, 425, 175, 140, "Ada's stall — talk.", 'talk', 470, true),
        O('nail', 545, 460, 25, 40, 'A nail — bare.', 'look', 555, false, function (f) { return !f.tradedAda; }),
        O('nailKey', 545, 455, 30, 45, 'A nail — a key hangs there.', 'use', 555, true, function (f) { return f.tradedAda && !f.shedKeyTaken; }),
        O('shed', 1075, 435, 130, 130, 'The oil shed — padlocked.', 'use', 1140, true),
        O('ladder', 1040, 470, 45, 110, 'A ladder.', 'use', 1060, true, function (f) { return f.shedOpen && !f.ladderTaken; }),
        O('oilCan', 1090, 500, 45, 55, 'An oil can.', 'use', 1110, true, function (f) { return f.shedOpen && !f.oilTaken; }),
        O('boats', 615, 560, 220, 95, 'The boats — Tomas is there.', 'talk', 720, true),
        O('net', 640, 595, 140, 50, 'A torn net.', 'use', 710, true, function (f) { return !f.netMended; }),
        O('netMended', 640, 595, 140, 50, 'A mended net.', 'look', 710, false, function (f) { return f.netMended; }),
        O('tidepool', 255, 615, 130, 60, 'A tide pool.', 'look', 320, false),
        O('cliffpath', 380, 640, 500, 70, 'The path to the house.', 'exit', 600, false)
      ]
    },
    quarters: {
      name: "The keeper's quarters",
      floorY: 664,
      objects: [
        O('exitDoor', 8, 330, 65, 270, 'The door outside.', 'exit', 45, true),
        O('fireplace', 90, 340, 150, 260, 'The fireplace.', 'look', 165, true),
        O('kettle', 135, 300, 50, 42, 'A kettle.', 'look', 160, false),
        O('safe', 260, 410, 120, 190, 'An iron safe.', 'use', 320, true),
        O('lensInSafe', 285, 450, 70, 90, 'The great lens.', 'use', 320, true, function (f) { return f.safeOpen && !f.lensTaken; }),
        O('portrait', 400, 150, 100, 140, 'A portrait.', 'look', 450, false),
        O('elias', 415, 420, 165, 185, 'Elias Brine, the keeper — talk.', 'talk', 495, true),
        O('rug', 395, 628, 205, 72, 'A worn rug.', 'use', 495, true),
        O('brassKeyObj', 460, 640, 50, 30, 'A brass key.', 'use', 485, true, function (f) { return f.keyFound && !f.keyTaken; }),
        O('moth', 460, 628, 60, 45, 'Moth, the cat.', 'talk', 490, true, function (f) { return !f.keyFound; }),
        O('mothWindow', 610, 278, 70, 42, 'Moth, the cat.', 'talk', 640, true, function (f) { return f.keyFound && !f.lampLit; }),
        O('window', 560, 120, 180, 180, 'The window.', 'look', 650, false),
        O('bed', 620, 612, 210, 82, 'The bed.', 'look', 720, false),
        O('bookshelf', 780, 180, 120, 420, 'A bookshelf.', 'use', 840, true),
        O('twineObj', 800, 200, 60, 40, 'A ball of twine.', 'use', 830, true, function (f) { return f.talkedTomas && !f.twineTaken; }),
        O('desk', 900, 450, 230, 150, "The keeper's desk.", 'look', 1015, false),
        O('drawer', 925, 465, 110, 75, 'A locked drawer.', 'use', 980, true),
        O('gearObj', 945, 485, 35, 35, 'A brass gear.', 'use', 975, true, function (f) { return f.drawerOpen && !f.gearTaken; }),
        O('logbookObj', 983, 485, 35, 35, "The keeper's logbook.", 'use', 1060, true, function (f) { return f.drawerOpen && !f.logbookTaken; }),
        O('lanternDesk', 1055, 385, 55, 65, 'An unlit lantern.', 'use', 1080, true, function (f) { return !f.lanternLit; }),
        O('lanternDeskLit', 1055, 385, 55, 65, 'A lit lantern.', 'look', 1080, false, function (f) { return f.lanternLit; }),
        O('stairwell', 1140, 320, 115, 280, 'The stairs up — dark.', 'exit', 1195, true)
      ]
    },
    lantern: {
      name: 'The lantern room',
      floorY: 624,
      objects: [
        O('dawnHorizon', 80, 80, 1120, 260, 'The dawn.', 'look', 640, false, function (f) { return f.lampLit; }),
        O('stairsDown', 55, 400, 115, 200, 'The stairs down.', 'exit', 112, true),
        O('clockwork', 175, 375, 205, 205, 'The clockwork — still.', 'use', 280, true),
        O('frame', 500, 90, 290, 300, 'The lens frame.', 'use', 645, true),
        O('housing', 520, 105, 250, 255, 'The lens housing — empty.', 'use', 645, true),
        O('burner', 585, 360, 120, 110, 'The burner — empty.', 'use', 645, true),
        O('reservoir', 705, 395, 60, 70, 'The oil reservoir.', 'look', 735, false),
        O('nell', 830, 375, 105, 225, 'Nell Quill — talk.', 'talk', 880, true),
        O('signalFlags', 790, 290, 90, 120, 'Signal flags.', 'look', 835, false),
        O('lever', 975, 355, 90, 205, 'The lighting lever.', 'use', 1020, true),
        O('balcony', 1090, 220, 150, 340, 'The balcony.', 'look', 1165, true)
      ]
    }
  };

  // Labels that change with progress, so a hotspot never names a state
  // the player has already passed (an open drawer is not "locked").
  GH.hotspotLabel = function (obj, f) {
    switch (obj.id) {
      case 'drawer': return f.drawerOpen ? 'An open drawer.' : 'A locked drawer.';
      case 'safe': return f.safeOpen ? 'An open safe.' : 'An iron safe.';
      case 'shed': return f.shedOpen ? 'The oil shed — open.' : 'The oil shed — padlocked.';
      case 'stairwell': return f.stairsLit ? 'The stairs up — lit.' : 'The stairs up — dark.';
      case 'housing': return f.lensFitted ? 'The great lens — fitted.' : 'The lens housing — empty.';
      case 'burner': return f.mantleFitted ? 'The burner — fitted.' : 'The burner — empty.';
      case 'clockwork':
        if (f.clockworkTurning) return 'The clockwork — turning.';
        if (f.clockworkOiled) return 'The clockwork — oiled.';
        return 'The clockwork — still.';
      case 'lever': return f.lampLit ? 'The lighting lever — pulled.' : 'The lighting lever.';
      default: return obj.label;
    }
  };

  GH.visibleObjects = function (scene, flags) {
    return GH.SCENES[scene].objects.filter(function (o) {
      return !o.show || o.show(flags);
    });
  };

  GH.objectById = function (scene, id) {
    var list = GH.SCENES[scene].objects;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  };
})();
