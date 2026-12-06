// audio.js — the synthesised sounds: rain, thunder, creak, chime, finale
// chord, and the mute switch. One job: what the player hears.
// Everything is made at run time by the browser's own audio; no files.
// The Last Light of Greyhook — original work, written in this session.
(function () {
  var GH = window.GH || (window.GH = {});
  var actx = null;
  var rainNodes = null;
  var muted = false;

  function ensureAudio() {
    if (actx) return actx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
      return actx;
    } catch (e) { return null; }
  }

  // Rain: a loop of filtered noise, built from the fixed seed.
  function startRain() {
    if (rainNodes || !actx) return;
    try {
      var rng = new GH.SeededRandom(GH.SEED);
      var len = actx.sampleRate * 2;
      var buf = actx.createBuffer(1, len, actx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = rng.range(-1, 1) * 0.5;
      var src = actx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      var filter = actx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      var gain = actx.createGain();
      gain.gain.value = 0.05;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(actx.destination);
      src.start();
      rainNodes = { src: src, gain: gain };
    } catch (e) { rainNodes = null; }
  }

  function tone(freq, dur, type, vol, when) {
    if (!actx) return;
    try {
      var o = actx.createOscillator();
      var g = actx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      var t0 = actx.currentTime + (when || 0);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol || 0.12, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(actx.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    } catch (e) { /* audio is never allowed to break the game */ }
  }

  // First click wakes the audio (browsers require a gesture) and starts rain.
  GH.audioUnlock = function () {
    if (muted) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    startRain();
  };

  GH.audioChime = function () {
    if (muted || !actx) return;
    tone(880, 0.5, 'sine', 0.10);
    tone(1318, 0.7, 'sine', 0.08, 0.08);
  };

  GH.audioCreak = function () {
    if (muted || !actx) return;
    tone(120, 0.35, 'sawtooth', 0.03);
    tone(90, 0.4, 'sawtooth', 0.025, 0.12);
  };

  GH.audioThunder = function () {
    if (muted || !actx) return;
    tone(55, 1.8, 'sine', 0.14);
    tone(38, 2.2, 'sine', 0.10, 0.15);
  };

  GH.audioFinale = function () {
    if (muted || !actx) return;
    tone(523, 1.6, 'sine', 0.10);
    tone(659, 1.6, 'sine', 0.09, 0.1);
    tone(784, 2.2, 'sine', 0.10, 0.2);
    tone(1046, 2.6, 'sine', 0.07, 0.3);
  };

  GH.audioToggleMute = function () {
    muted = !muted;
    if (rainNodes) rainNodes.gain.gain.value = muted ? 0 : 0.05;
    return muted;
  };
})();
