// main.js — the game loop and the state machine: start screen, scenes,
// dialogue, inventory, puzzle checks, the finale, the ending screen.
// One job: running the game.
// The Last Light of Greyhook — original work, written in this session.
(function () {
  var GH = window.GH || (window.GH = {});

  function freshState() {
    return {
      screen: 'start',
      scene: 'exterior',
      flags: GH.freshFlags(),
      inventory: [],
      selected: null,
      dialogue: [],
      dialogueIndex: 0,
      dialogueOpen: false,
      dialogueNpc: null,
      safePanel: false,
      safeEntry: '',
      safeButtons: [],
      wrongTries: 0,
      detective: { x: 520, targetX: 520, facing: 1, walking: false, pending: null },
      clock: new GH.AnimationClock(),
      rain: GH.makeRain(GH.SEED, 90),
      grainTile: GH.makeGrainTile(GH.SEED, 128),
      mouse: null,
      hover: null,
      hoverSlot: -1,
      howTo: false,
      muted: false,
      shotName: null,
      shotLabels: null,
      startButtons: [
        { label: 'Begin', action: 'begin', x: 490, y: 440, w: 300, h: 56, hover: false },
        { label: 'How to play', action: 'howto', x: 490, y: 510, w: 300, h: 56, hover: false },
        { label: 'Continue', action: 'continue', x: 490, y: 580, w: 300, h: 56, hover: false }
      ],
      endingButton: { label: 'Play again', x: 490, y: 520, w: 300, h: 56, hover: false }
    };
  }

  GH.state = freshState();

  GH.beginGame = function () {
    var st = GH.state;
    st.flags.visited = true;
    st.screen = 'scene';
    st.scene = 'exterior';
    st.detective.x = 520;
    st.detective.targetX = 520;
    st.dialogue = GH.OPENING_LINES.slice();
    st.dialogueIndex = 0;
    st.dialogueOpen = true;
  };

  GH.continueGame = function () {
    // Continue returns to the scene the player left; a fresh session starts
    // at the cliff path with the goal already known.
    var st = GH.state;
    st.screen = 'scene';
    st.scene = 'exterior';
    st.detective.x = 520;
    st.detective.targetX = 520;
    st.flags.goalSet = true;
  };

  GH.restartGame = function () {
    var visited = GH.state.flags.visited;
    var fresh = freshState();
    fresh.flags.visited = visited;
    // Keep the same state object so the input listeners keep working.
    var st = GH.state;
    Object.keys(fresh).forEach(function (k) { st[k] = fresh[k]; });
    st.screen = 'start';
  };

  function startLoop(canvas, ctx) {
    var last = performance.now();
    function frame(now) {
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      GH.state.clock.tick(dt);
      GH.updateWalk(dt);
      GH.drawFrame(ctx, GH.state);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('DOMContentLoaded', function () {
    var canvas = document.getElementById('game');
    GH.canvas = canvas;
    var ctx = canvas.getContext('2d');
    // Continue only appears after a first visit.
    if (!GH.state.flags.visited) {
      GH.state.startButtons = GH.state.startButtons.filter(function (b) { return b.action !== 'continue'; });
    }
    GH.attachInput(canvas);
    GH.applyShot();
    startLoop(canvas, ctx);
  });
})();
