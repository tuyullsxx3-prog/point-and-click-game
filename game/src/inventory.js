// inventory.js — the inventory strip: holding items, selecting one, using
// one on a target, and the objective line with its three ticks.
// One job: what the player carries.
// The Last Light of Greyhook — original work, written in this session.
(function () {
  var GH = window.GH || (window.GH = {});

  GH.addItem = function (itemId) {
    var st = GH.state;
    if (st.inventory.indexOf(itemId) === -1) st.inventory.push(itemId);
  };

  GH.removeItem = function (itemId) {
    var st = GH.state;
    var i = st.inventory.indexOf(itemId);
    if (i !== -1) st.inventory.splice(i, 1);
    if (st.selected === itemId) st.selected = null;
  };

  GH.hasItem = function (itemId) {
    return GH.state.inventory.indexOf(itemId) !== -1;
  };

  // Inventory slots: ten across the bottom strip, 64 px each.
  GH.INVENTORY_SLOTS = 10;
  GH.slotRect = function (i) {
    var w = 64, gap = 10, total = GH.INVENTORY_SLOTS * (w + gap) - gap;
    var x0 = (GH.W - total) / 2;
    return { x: x0 + i * (w + gap), y: GH.H - 52, w: w, h: 44 };
  };

  GH.slotAt = function (x, y) {
    for (var i = 0; i < GH.INVENTORY_SLOTS; i++) {
      var r = GH.slotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  };

  GH.itemAtSlot = function (i) {
    return GH.state.inventory[i] || null;
  };

  // The objective line: the goal, with a tick for each part found.
  GH.objectiveText = function () {
    var f = GH.state.flags;
    function tick(done) { return done ? '✓' : '○'; }
    return 'Find the three parts of the lamp: ' +
      tick(f.lensTaken || f.lensFitted) + ' lens  ' +
      tick(f.mantleFitted || GH.hasItem('mantle')) + ' mantle  ' +
      tick(f.gearTaken || f.gearFitted) + ' gear';
  };

  GH.partsFound = function () {
    var f = GH.state.flags;
    var n = 0;
    if (f.lensTaken || f.lensFitted) n++;
    if (f.mantleFitted || GH.hasItem('mantle')) n++;
    if (f.gearTaken || f.gearFitted) n++;
    return n;
  };
})();
