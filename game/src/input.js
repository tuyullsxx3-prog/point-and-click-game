// input.js — the mouse: hover, click, right-click examine, cursor shapes,
// and the walk-to-then-use order (click an object, the detective walks to
// it, then the action happens). One job: what the player's click means.
// The Last Light of Greyhook — original work, written in this session.
(function () {
  var GH = window.GH || (window.GH = {});

  var CURSORS = {
    use: 'pointer',
    talk: 'text',
    exit: 'crosshair',
    look: 'help'
  };

  // Only these objects accept an item used on them. Clicking anything else
  // with an item selected is a plain click (take it, talk, walk there) —
  // a selected key must never stop the player picking up the gear.
  var USE_TARGETS = ['drawer', 'net', 'stall', 'shed', 'lanternDesk', 'stairwell', 'clockwork', 'frame', 'housing', 'burner'];

  function canvasPos(canvas, ev) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (GH.W / r.width),
      y: (ev.clientY - r.top) * (GH.H / r.height)
    };
  }

  function objectAt(st, x, y) {
    var objs = GH.visibleObjects(st.scene, st.flags);
    for (var i = objs.length - 1; i >= 0; i--) {
      var o = objs[i];
      if (x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h) return o;
    }
    return null;
  }

  function inRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  GH.attachInput = function (canvas) {
    var st = GH.state;

    canvas.addEventListener('mousemove', function (ev) {
      var p = canvasPos(canvas, ev);
      st.mouse = p;
      // start-screen button hover
      if (st.screen === 'start') {
        for (var i = 0; i < st.startButtons.length; i++) {
          st.startButtons[i].hover = inRect(p.x, p.y, st.startButtons[i]);
        }
      }
      if (st.screen === 'ending') st.endingButton.hover = inRect(p.x, p.y, st.endingButton);
      // inventory slot hover
      st.hoverSlot = GH.slotAt(p.x, p.y);
      // scene object hover
      if (st.screen === 'scene' && !st.dialogueOpen && !st.safePanel) {
        st.hover = objectAt(st, p.x, p.y);
        canvas.style.cursor = st.hover ? (CURSORS[st.hover.kind] || 'pointer') : 'default';
      } else {
        st.hover = null;
        canvas.style.cursor = 'pointer';
      }
    });

    canvas.addEventListener('contextmenu', function (ev) {
      ev.preventDefault();
      var p = canvasPos(canvas, ev);
      if (st.screen !== 'scene' || st.dialogueOpen || st.safePanel) return;
      var obj = objectAt(st, p.x, p.y);
      if (obj) GH.examineObject(obj);
    });

    canvas.addEventListener('click', function (ev) {
      GH.audioUnlock();
      var p = canvasPos(canvas, ev);
      // mute button
      if (p.x >= GH.W - 46 && p.x <= GH.W - 10 && p.y >= 44 && p.y <= 74) {
        st.muted = GH.audioToggleMute();
        return;
      }
      if (st.screen === 'start') {
        if (st.howTo) { st.howTo = false; return; }
        for (var i = 0; i < st.startButtons.length; i++) {
          var b = st.startButtons[i];
          if (inRect(p.x, p.y, b)) {
            if (b.action === 'begin') GH.beginGame();
            else if (b.action === 'howto') st.howTo = true;
            else if (b.action === 'continue') GH.continueGame();
            return;
          }
        }
        return;
      }
      if (st.screen === 'ending') {
        if (inRect(p.x, p.y, st.endingButton)) GH.restartGame();
        return;
      }
      // safe panel: digits and buttons
      if (st.safePanel) {
        for (var j = 0; j < st.safeButtons.length; j++) {
          var sb = st.safeButtons[j];
          if (inRect(p.x, p.y, sb)) {
            if (sb.digit) GH.safeDigit(sb.digit);
            else if (sb.action === 'clear') GH.safeClear();
            else if (sb.action === 'enter') GH.safeEnter();
            else if (sb.action === 'close') GH.safeClose();
            return;
          }
        }
        return;
      }
      // dialogue: any click advances
      if (st.dialogueOpen) {
        GH.advanceDialogue();
        return;
      }
      // inventory: click an item to select it (click again to put it down)
      var slot = GH.slotAt(p.x, p.y);
      if (slot >= 0) {
        var itemId = GH.itemAtSlot(slot);
        if (itemId) {
          if (st.selected === itemId) st.selected = null;
          else st.selected = itemId;
        } else {
          st.selected = null;
        }
        return;
      }
      // scene object: walk to it, then act
      var obj = objectAt(st, p.x, p.y);
      if (!obj) {
        // clicked empty ground: walk there
        st.detective.targetX = Math.max(40, Math.min(GH.W - 40, p.x));
        st.detective.walking = true;
        st.detective.pending = null;
        st.selected = null;
        return;
      }
      st.detective.targetX = obj.anchor;
      st.detective.walking = true;
      st.detective.pending = {
        obj: obj,
        useItem: (st.selected && USE_TARGETS.indexOf(obj.id) !== -1) ? st.selected : null
      };
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        if (st.safePanel) GH.safeClose();
        else if (st.dialogueOpen) { st.dialogueOpen = false; st.dialogue = []; st.dialogueIndex = 0; }
        else if (st.howTo) st.howTo = false;
      }
    });
  };

  // Called every frame by main.js: move the detective, then run the
  // pending action the moment he arrives.
  GH.updateWalk = function (dt) {
    var st = GH.state;
    var d = st.detective;
    if (!d.walking) return;
    var speed = 620;
    var dx = d.targetX - d.x;
    if (Math.abs(dx) <= speed * dt) {
      d.x = d.targetX;
      d.walking = false;
      if (d.pending) {
        var p = d.pending;
        d.pending = null;
        if (p.useItem) GH.useItemOn(p.useItem, p.obj);
        else GH.actOnObject(p.obj);
      }
      return;
    }
    d.facing = dx > 0 ? 1 : -1;
    d.x += Math.sign(dx) * speed * dt;
  };
})();
