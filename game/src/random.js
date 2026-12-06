// random.js — the seeded number generator and the fixed animation clock.
// One job: deterministic randomness. Nothing here reads the wall clock.
// The Last Light of Greyhook — original work, written in this session.
(function () {
  var GH = window.GH || (window.GH = {});

  // mulberry32: a small seeded generator. Same seed, same numbers, every run.
  function SeededRandom(seed) {
    this.s = seed >>> 0;
  }
  SeededRandom.prototype.next = function () {
    var t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  SeededRandom.prototype.range = function (lo, hi) {
    return lo + this.next() * (hi - lo);
  };
  SeededRandom.prototype.pick = function (arr) {
    return arr[Math.floor(this.next() * arr.length)];
  };

  GH.SeededRandom = SeededRandom;

  // The animation clock: time only ever moves forward by the frame delta,
  // and a staged screenshot freezes it at one fixed moment.
  function AnimationClock() {
    this.t = 0;
    this.frozen = false;
    this.frozenAt = 0;
  }
  AnimationClock.prototype.tick = function (dt) {
    if (!this.frozen) this.t += dt;
  };
  AnimationClock.prototype.now = function () {
    return this.frozen ? this.frozenAt : this.t;
  };
  AnimationClock.prototype.freezeAt = function (seconds) {
    this.frozen = true;
    this.frozenAt = seconds;
    this.t = seconds;
  };

  GH.AnimationClock = AnimationClock;

  // Lightning on a fixed schedule: a flash every 7 seconds, 0.18 s long.
  // Pure function of the clock, so it is identical on every run.
  GH.lightningFlash = function (t) {
    var phase = t % 7;
    if (phase < 0.18) return 1 - phase / 0.18;
    return 0;
  };

  // Rain streaks: fixed drops from the seed, falling at a fixed speed.
  GH.makeRain = function (seed, count) {
    var rng = new SeededRandom(seed);
    var drops = [];
    for (var i = 0; i < count; i++) {
      drops.push({
        x: rng.range(0, GH.W + 120),
        y: rng.range(0, GH.H),
        len: rng.range(14, 30),
        speed: rng.range(520, 760),
        drift: rng.range(90, 150)
      });
    }
    return drops;
  };

  // A painted grain tile, drawn once from the seed and stamped over scenes.
  GH.makeGrainTile = function (seed, size) {
    var rng = new SeededRandom(seed ^ 0x5f3759df);
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var ctx = c.getContext('2d');
    var img = ctx.createImageData(size, size);
    for (var i = 0; i < img.data.length; i += 4) {
      var v = Math.floor(rng.range(0, 255));
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 14;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  };
})();
