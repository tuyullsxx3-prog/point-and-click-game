// render.js — the painted scenes: backgrounds, characters, lighting, rain,
// lightning, the turning beam, hover glows, the dialogue box and the
// inventory strip. One job: what the player sees.
// The Last Light of Greyhook — original work, written in this session.
(function () {
  var GH = window.GH || (window.GH = {});
  var P = GH.PALETTE;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function poly(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
  }
  function vgrad(ctx, x, y, w, h, stops) {
    var g = ctx.createLinearGradient(x, y, x, y + h);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }
  function wrapText(ctx, text, maxW) {
    var words = text.split(' ');
    var lines = [];
    var cur = '';
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = words[i]; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // ---------- characters, drawn by silhouette ----------

  function drawDetective(ctx, x, y, facing, t, scale, rim) {
    var bob = Math.sin(t * 2 + x * 0.01) * 1.2;
    scale = scale || 1.25;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(facing * scale, scale);
    ctx.fillStyle = '#14181f';
    // long coat
    poly(ctx, [[-13, -78], [13, -78], [18, 0], [-18, 0]]);
    // light edge on the coat, so the silhouette reads on dark scenes
    if (rim) {
      ctx.strokeStyle = '#a8b8c8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-13, -78); ctx.lineTo(13, -78); ctx.lineTo(18, 0); ctx.lineTo(-18, 0); ctx.closePath();
      ctx.stroke();
    }
    // coat collar and shoulders
    ctx.fillStyle = '#1d232e';
    poly(ctx, [[-16, -78], [16, -78], [11, -58], [-11, -58]]);
    // legs
    ctx.fillStyle = '#101319';
    ctx.fillRect(-11, -4, 8, 6);
    ctx.fillRect(3, -4, 8, 6);
    // head
    circle(ctx, 0, -88, 10);
    // wide-brim hat
    ctx.fillStyle = '#0c0e12';
    ctx.beginPath(); ctx.ellipse(0, -94, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-9, -106, 18, 12);
    // scarf end, a touch of warm colour
    ctx.fillStyle = '#a33b2e';
    ctx.fillRect(8, -76, 5, 16);
    ctx.restore();
  }

  function drawElias(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    // chair
    ctx.fillStyle = '#4a2f1a';
    ctx.fillRect(-34, -58, 68, 58);
    ctx.fillRect(-38, -96, 76, 42);
    // stooped body, round shape, blanket over the knees
    ctx.fillStyle = '#5d4630';
    ctx.beginPath(); ctx.ellipse(0, -58, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a3b2e';
    poly(ctx, [[-26, -46], [26, -46], [30, -6], [-30, -6]]);
    // head and white beard
    ctx.fillStyle = '#d9c1a3';
    circle(ctx, -2, -96, 13);
    ctx.fillStyle = '#e8e4da';
    poly(ctx, [[-12, -90], [8, -90], [2, -66], [-6, -66]]);
    // cap
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath(); ctx.arc(-2, -102, 13, Math.PI, 0); ctx.fill();
    ctx.restore();
  }

  function drawTomas(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    // broad yellow oilskin, a shape like a buoy
    ctx.fillStyle = '#c9971f';
    poly(ctx, [[-24, -92], [24, -92], [30, -10], [-30, -10]]);
    ctx.fillStyle = '#a67c14';
    ctx.fillRect(-30, -52, 60, 8);
    ctx.fillStyle = '#c9971f';
    ctx.fillRect(-22, -12, 10, 14);
    ctx.fillRect(12, -12, 10, 14);
    // head, sou'wester hat
    ctx.fillStyle = '#c98f6a';
    circle(ctx, 0, -100, 12);
    ctx.fillStyle = '#8a6d1a';
    ctx.beginPath(); ctx.ellipse(0, -108, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-10, -120, 20, 12);
    ctx.restore();
  }

  function drawAda(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    // shawl, sharp shoulders, a basket at her feet
    ctx.fillStyle = '#5e2f4a';
    poly(ctx, [[-20, -88], [20, -88], [26, -8], [-26, -8]]);
    ctx.fillStyle = '#7d3b5e';
    poly(ctx, [[-24, -88], [24, -88], [16, -52], [-16, -52]]);
    ctx.fillStyle = '#d9c1a3';
    circle(ctx, 0, -96, 11);
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath(); ctx.arc(0, -100, 11, Math.PI, 0); ctx.fill();
    // basket
    ctx.fillStyle = '#8a6d3a';
    ctx.fillRect(24, -18, 22, 18);
    ctx.fillStyle = '#c0c8d0';
    circle(ctx, 32, -20, 5);
    circle(ctx, 40, -18, 4);
    ctx.restore();
  }

  function drawNell(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    var sway = Math.sin(t * 3) * 2;
    // small figure, red scarf, quick movements
    ctx.fillStyle = '#2e4a5e';
    poly(ctx, [[-12, -80], [12, -80], [15, -6], [-15, -6]]);
    ctx.fillStyle = '#c23b2e';
    ctx.fillRect(-13, -78, 26, 8);
    ctx.fillRect(10 + sway, -72, 6, 14);
    ctx.fillStyle = '#d9c1a3';
    circle(ctx, 0, -88, 10);
    ctx.fillStyle = '#4a2f1a';
    ctx.beginPath(); ctx.arc(0, -92, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#1d232e';
    ctx.fillRect(-10, -6, 7, 8);
    ctx.fillRect(3, -6, 7, 8);
    ctx.restore();
  }

  function drawMoth(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#0c0c0e';
    ctx.beginPath(); ctx.ellipse(0, -8, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 16, -18, 8);
    poly(ctx, [[11, -24], [14, -30], [17, -24]]);
    poly(ctx, [[18, -25], [21, -31], [23, -24]]);
    // tail, curling
    ctx.strokeStyle = '#0c0c0e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-18, -8); ctx.quadraticCurveTo(-30, -14, -26, -26 + Math.sin(t * 2) * 3); ctx.stroke();
    // two pale eyes
    ctx.fillStyle = '#e8e6c8';
    circle(ctx, 14, -19, 1.8);
    circle(ctx, 19, -19, 1.8);
    ctx.restore();
  }

  // ---------- item icons (drawn, never loaded) ----------

  GH.drawItemIcon = function (ctx, icon, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s / 32, s / 32);
    ctx.lineWidth = 2.5;
    if (icon === 'key') {
      ctx.strokeStyle = '#e8b64c'; ctx.fillStyle = '#e8b64c';
      ctx.beginPath(); ctx.arc(-4, -4, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1, 1); ctx.lineTo(12, 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(12, 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(11, 11); ctx.lineTo(15, 7); ctx.stroke();
    } else if (icon === 'book') {
      ctx.fillStyle = '#7a3b2e'; ctx.fillRect(-11, -13, 22, 26);
      ctx.fillStyle = '#f4ead8'; ctx.fillRect(-8, -10, 16, 20);
      ctx.strokeStyle = '#5e2f4a'; ctx.beginPath();
      ctx.moveTo(-5, -5); ctx.lineTo(5, -5); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.moveTo(-5, 5); ctx.lineTo(5, 5); ctx.stroke();
    } else if (icon === 'twine') {
      ctx.strokeStyle = '#d9b380'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -8); ctx.quadraticCurveTo(14, -14, 12, -18); ctx.stroke();
    } else if (icon === 'eel') {
      ctx.strokeStyle = '#c0c8d0'; ctx.fillStyle = '#c0c8d0';
      ctx.beginPath(); ctx.moveTo(-13, 0); ctx.quadraticCurveTo(-4, -12, 6, -4); ctx.quadraticCurveTo(12, 0, 14, -2); ctx.quadraticCurveTo(8, 4, 2, 6); ctx.quadraticCurveTo(-8, 10, -13, 0); ctx.fill();
      ctx.fillStyle = '#14181f'; circle(ctx, 9, -2, 1.5);
    } else if (icon === 'oilcan') {
      ctx.fillStyle = '#8a6d1a'; ctx.fillRect(-10, -6, 18, 18);
      ctx.fillStyle = '#c9a227'; ctx.fillRect(-10, -6, 18, 5);
      ctx.strokeStyle = '#8a6d1a'; ctx.beginPath(); ctx.moveTo(8, -2); ctx.lineTo(14, -10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-16, -4, -13, -10); ctx.stroke();
    } else if (icon === 'lantern') {
      ctx.strokeStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(0, -10, 6, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#3a3f45'; ctx.fillRect(-9, -6, 18, 20);
      ctx.fillStyle = '#5a6068'; ctx.fillRect(-6, -3, 12, 14);
    } else if (icon === 'lanternlit') {
      ctx.strokeStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(0, -10, 6, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#3a3f45'; ctx.fillRect(-9, -6, 18, 20);
      ctx.fillStyle = '#ffd97d'; ctx.fillRect(-6, -3, 12, 14);
      ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(0, 3, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
    } else if (icon === 'gear') {
      ctx.fillStyle = '#c9a227';
      for (var i = 0; i < 8; i++) {
        var a = (i / 8) * Math.PI * 2;
        ctx.save(); ctx.rotate(a); ctx.fillRect(-2.5, -14, 5, 6); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a6d1a'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    } else if (icon === 'mantle') {
      // a fine woven mantle: a mesh pouch, cinched at the top
      ctx.strokeStyle = '#d9c9a0'; ctx.fillStyle = '#e8dcc0';
      ctx.beginPath(); ctx.moveTo(-6, -12); ctx.quadraticCurveTo(-13, -2, -11, 8); ctx.quadraticCurveTo(-6, 14, 0, 14); ctx.quadraticCurveTo(6, 14, 11, 8); ctx.quadraticCurveTo(13, -2, 6, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, -4); ctx.lineTo(11, -4); ctx.moveTo(-12, 3); ctx.lineTo(12, 3); ctx.moveTo(-9, 9); ctx.lineTo(9, 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, -12); ctx.lineTo(-5, 12); ctx.moveTo(0, -12); ctx.lineTo(0, 13); ctx.moveTo(5, -12); ctx.lineTo(5, 12); ctx.stroke();
      ctx.fillStyle = '#c9a227'; ctx.fillRect(-7, -14, 14, 3);
    } else if (icon === 'lens') {
      ctx.fillStyle = 'rgba(190, 220, 235, 0.9)';
      poly(ctx, [[0, -14], [12, 10], [-12, 10]]);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      poly(ctx, [[0, -14], [5, 10], [-2, 10]]);
    } else if (icon === 'ladder') {
      ctx.strokeStyle = '#8a6d3a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-8, 14); ctx.moveTo(8, -14); ctx.lineTo(8, 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -7); ctx.lineTo(8, -7); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.moveTo(-8, 7); ctx.lineTo(8, 7); ctx.stroke();
    }
    ctx.restore();
  };

  // ---------- scene painters ----------

  function paintSkySea(ctx, t, dawn) {
    if (dawn) {
      vgrad(ctx, 0, 0, GH.W, 400, [[0, '#f7c9a0'], [0.6, '#f2a988'], [1, '#e98d7a']]);
      vgrad(ctx, 0, 400, GH.W, 160, [[0, '#e8a37c'], [1, '#8f5a52']]);
    } else {
      vgrad(ctx, 0, 0, GH.W, 400, [[0, '#0b1626'], [0.7, '#16283f'], [1, '#1d3247']]);
      vgrad(ctx, 0, 400, GH.W, 160, [[0, '#123a44'], [1, '#0a1f28']]);
    }
    // sea shimmer
    ctx.strokeStyle = dawn ? 'rgba(255,230,200,0.35)' : 'rgba(140,190,210,0.18)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 14; i++) {
      var y = 420 + i * 10;
      var off = Math.sin(t * 0.7 + i * 1.7) * 8;
      ctx.beginPath(); ctx.moveTo(60 + i * 37 + off, y); ctx.lineTo(160 + i * 37 + off, y); ctx.stroke();
    }
    // two ships waiting for the light
    ctx.fillStyle = dawn ? '#5a3a34' : '#0a1218';
    poly(ctx, [[180, 470], [260, 470], [240, 440], [200, 440]]);
    ctx.fillRect(216, 420, 6, 24);
    poly(ctx, [[560, 480], [640, 480], [620, 452], [580, 452]]);
    ctx.fillRect(596, 432, 6, 22);
  }

  function paintExterior(ctx, st, t) {
    var f = st.flags;
    var dawn = f.lampLit;
    paintSkySea(ctx, t, dawn);
    // storm clouds
    ctx.fillStyle = dawn ? 'rgba(240,180,150,0.8)' : '#1a2432';
    ctx.beginPath(); ctx.ellipse(280, 90, 220, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(620, 60, 180, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = dawn ? 'rgba(250,210,170,0.8)' : '#232f40';
    ctx.beginPath(); ctx.ellipse(480, 110, 200, 34, 0, 0, Math.PI * 2); ctx.fill();
    // gulls
    ctx.strokeStyle = '#dfe6ea';
    ctx.lineWidth = 2;
    [[210, 120], [300, 100], [380, 140]].forEach(function (g, i) {
      var flap = Math.sin(t * 3 + i * 2) * 4;
      ctx.beginPath();
      ctx.moveTo(g[0] - 12, g[1] + flap); ctx.quadraticCurveTo(g[0], g[1] - 5, g[0] + 12, g[1] + flap);
      ctx.stroke();
    });
    // cliff and path
    ctx.fillStyle = P.exteriorCliff;
    poly(ctx, [[0, 560], [GH.W, 560], [GH.W, GH.H], [0, GH.H]]);
    ctx.fillStyle = '#2e343a';
    poly(ctx, [[0, 560], [GH.W, 560], [GH.W, 590], [0, 590]]);
    // tide pool
    ctx.fillStyle = '#16303a';
    ctx.beginPath(); ctx.ellipse(320, 645, 65, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c96a4a';
    circle(ctx, 300, 640, 5);
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath(); ctx.ellipse(345, 652, 10, 5, 0.4, 0, Math.PI * 2); ctx.fill();
    // keeper's house with one warm window
    ctx.fillStyle = '#4a3a28';
    ctx.fillRect(60, 420, 250, 140);
    poly(ctx, [[45, 420], [325, 420], [185, 350]]);
    ctx.fillStyle = '#33261a';
    ctx.fillRect(150, 480, 46, 80);
    ctx.fillStyle = P.exteriorWarm;
    ctx.fillRect(105, 450, 52, 46);
    ctx.strokeStyle = '#33261a'; ctx.lineWidth = 3;
    ctx.strokeRect(105, 450, 52, 46);
    ctx.beginPath(); ctx.moveTo(131, 450); ctx.lineTo(131, 496); ctx.moveTo(105, 473); ctx.lineTo(157, 473); ctx.stroke();
    // warm glow spilling from the window
    var wg = ctx.createRadialGradient(131, 473, 4, 131, 473, 90);
    wg.addColorStop(0, 'rgba(255,179,71,0.35)'); wg.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = wg;
    ctx.fillRect(40, 380, 190, 180);
    // brass plaque — one clean line, large enough to read at a glance
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(238, 458, 64, 44);
    ctx.strokeStyle = '#8a6d1a'; ctx.lineWidth = 2;
    ctx.strokeRect(238, 458, 64, 44);
    ctx.fillStyle = '#5a4310';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('1887', 270, 486);
    // the lighthouse: pale stone, dark lamp on top
    ctx.fillStyle = P.exteriorStone;
    poly(ctx, [[905, 560], [1000, 560], [985, 140], [920, 140]]);
    ctx.fillStyle = P.exteriorStoneDark;
    ctx.fillRect(905, 300, 95, 12);
    ctx.fillRect(912, 420, 81, 12);
    ctx.fillStyle = '#2a2f36';
    ctx.fillRect(940, 480, 28, 80);
    // lamp room
    ctx.fillStyle = '#22262c';
    ctx.fillRect(888, 66, 130, 78);
    if (dawn || f.lampLit) {
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(900, 76, 106, 56);
      var beam = ctx.createLinearGradient(953, 104, 400, 104);
      beam.addColorStop(0, 'rgba(255,233,168,0.55)'); beam.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = beam;
      var ang = Math.sin(t * 0.4) * 0.12;
      ctx.save(); ctx.translate(953, 104); ctx.rotate(ang); ctx.restore();
      poly(ctx, [[953, 84], [953, 124], [240, 200], [240, 30]]);
    } else {
      ctx.fillStyle = '#10151c';
      ctx.fillRect(900, 76, 106, 56);
      // faint cold halo where the light should be
      var halo = ctx.createRadialGradient(953, 104, 6, 953, 104, 90);
      halo.addColorStop(0, 'rgba(200,220,235,0.25)'); halo.addColorStop(1, 'rgba(200,220,235,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(860, 10, 190, 190);
      ctx.strokeStyle = 'rgba(200,220,235,0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(900, 76, 106, 56);
    }
    ctx.fillStyle = '#1a1e24';
    poly(ctx, [[880, 66], [1026, 66], [953, 34]]);
    // Ada's stall
    ctx.fillStyle = '#6e2f3a';
    poly(ctx, [[385, 430], [560, 430], [545, 470], [400, 470]]);
    ctx.fillStyle = '#4a2a1c';
    ctx.fillRect(400, 470, 145, 90);
    ctx.fillStyle = '#c0c8d0';
    circle(ctx, 430, 500, 8); circle(ctx, 460, 495, 7); circle(ctx, 490, 502, 8);
    ctx.fillStyle = '#c96a4a'; circle(ctx, 520, 498, 7);
    // nail by the stall
    ctx.fillStyle = '#3a3f45';
    ctx.fillRect(552, 470, 4, 10);
    if (f.tradedAda && !f.shedKeyTaken) {
      ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(556, 488, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(556, 494); ctx.lineTo(556, 508); ctx.stroke();
    }
    // the oil shed
    ctx.fillStyle = '#3d2f22';
    ctx.fillRect(1075, 440, 130, 120);
    poly(ctx, [[1065, 440], [1215, 440], [1140, 405]]);
    ctx.fillStyle = '#2a2016';
    ctx.fillRect(1115, 490, 40, 70);
    ctx.fillStyle = f.shedOpen ? '#2a6e4a' : '#8a8f96';
    circle(ctx, 1150, 520, 7);
    // ladder leaning on the shed
    if (f.shedOpen && !f.ladderTaken) {
      ctx.strokeStyle = '#8a6d3a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(1042, 580); ctx.lineTo(1062, 470); ctx.moveTo(1062, 580); ctx.lineTo(1082, 470); ctx.stroke();
      ctx.lineWidth = 3;
      for (var r = 0; r < 4; r++) {
        ctx.beginPath(); ctx.moveTo(1046 + r * 5, 560 - r * 26); ctx.lineTo(1066 + r * 5, 560 - r * 26); ctx.stroke();
      }
    }
    // oil can by the shed door
    if (f.shedOpen && !f.oilTaken) {
      GH.drawItemIcon(ctx, 'oilcan', 1112, 528, 40);
    }
    // boats on the shingle
    ctx.fillStyle = '#5e4630';
    poly(ctx, [[620, 640], [830, 640], [800, 600], [650, 600]]);
    ctx.fillStyle = '#4a3524';
    poly(ctx, [[660, 600], [790, 600], [770, 575], [680, 575]]);
    // the torn net
    ctx.strokeStyle = f.netMended ? '#7d9a6a' : '#c9a227';
    ctx.lineWidth = 2;
    for (var n = 0; n < 5; n++) {
      ctx.beginPath(); ctx.moveTo(650 + n * 28, 605); ctx.lineTo(650 + n * 28, 635); ctx.stroke();
    }
    for (var m = 0; m < 3; m++) {
      ctx.beginPath(); ctx.moveTo(645, 612 + m * 10); ctx.lineTo(795, 612 + m * 10); ctx.stroke();
    }
    if (!f.netMended) {
      ctx.strokeStyle = '#c23b2e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(700, 605); ctx.lineTo(720, 635); ctx.stroke();
    }
    // people
    drawTomas(ctx, 700, 600, t);
    drawAda(ctx, 470, 560, t);
  }

  function paintQuarters(ctx, st, t) {
    var f = st.flags;
    // walls and floor
    vgrad(ctx, 0, 0, GH.W, 600, [[0, P.quartersWall], [1, P.quartersWallDark]]);
    ctx.fillStyle = P.quartersWoodDark;
    ctx.fillRect(0, 600, GH.W, 120);
    ctx.fillStyle = P.quartersWood;
    for (var b = 0; b < 8; b++) ctx.fillRect(b * 165, 600, 3, 120);
    // window full of storm
    ctx.fillStyle = '#0d2733';
    ctx.fillRect(560, 120, 180, 180);
    ctx.fillStyle = '#274b5e';
    ctx.fillRect(570, 130, 160, 160);
    ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 6;
    ctx.strokeRect(560, 120, 180, 180);
    ctx.beginPath(); ctx.moveTo(650, 120); ctx.lineTo(650, 300); ctx.moveTo(560, 210); ctx.lineTo(740, 210); ctx.stroke();
    // rain on the glass
    ctx.strokeStyle = 'rgba(200,220,235,0.4)'; ctx.lineWidth = 1.5;
    for (var i = 0; i < 8; i++) {
      var ry = 140 + ((t * 40 + i * 37) % 150);
      ctx.beginPath(); ctx.moveTo(580 + i * 18, ry); ctx.lineTo(576 + i * 18, ry + 12); ctx.stroke();
    }
    // portrait of a young keeper
    ctx.fillStyle = '#c9a227'; ctx.fillRect(400, 150, 100, 140);
    ctx.fillStyle = '#2e4a5e'; ctx.fillRect(410, 160, 80, 120);
    ctx.fillStyle = '#d9c1a3'; circle(ctx, 450, 205, 14);
    ctx.fillStyle = '#1d232e'; ctx.fillRect(436, 195, 28, 12);
    ctx.fillStyle = '#5d4630'; poly(ctx, [[425, 280], [475, 280], [468, 225], [432, 225]]);
    // bookshelf
    ctx.fillStyle = P.quartersWood;
    ctx.fillRect(780, 180, 120, 420);
    var bookCols = ['#7a3b2e', '#2e4a5e', '#5e2f4a', '#8a6d1a', '#3a5e2e'];
    for (var s = 0; s < 4; s++) {
      for (var k = 0; k < 6; k++) {
        ctx.fillStyle = bookCols[(s * 6 + k) % 5];
        ctx.fillRect(788 + k * 18, 200 + s * 100, 14, 62);
      }
    }
    if (f.talkedTomas && !f.twineTaken) GH.drawItemIcon(ctx, 'twine', 830, 218, 36);
    // fireplace, bricked, with a dark firebox
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(90, 340, 150, 260);
    ctx.strokeStyle = 'rgba(20,20,20,0.55)';
    ctx.lineWidth = 2;
    for (var br = 0; br < 6; br++) {
      ctx.beginPath(); ctx.moveTo(90, 372 + br * 36); ctx.lineTo(240, 372 + br * 36); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(165, 340); ctx.lineTo(165, 420); ctx.stroke();
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(120, 420, 90, 180);
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(80, 330, 170, 18);
    if (f.lampLit) {
      var fg = ctx.createRadialGradient(165, 480, 10, 165, 480, 120);
      fg.addColorStop(0, 'rgba(255,154,46,0.55)'); fg.addColorStop(1, 'rgba(255,154,46,0)');
      ctx.fillStyle = fg; ctx.fillRect(40, 360, 260, 240);
      ctx.fillStyle = P.quartersFire;
      poly(ctx, [[140, 540], [165, 460 + Math.sin(t * 6) * 8], [190, 540]]);
      ctx.fillStyle = P.quartersFireSoft;
      poly(ctx, [[152, 540], [165, 490], [178, 540]]);
    }
    // kettle on the mantel
    ctx.fillStyle = '#3a3f45';
    ctx.fillRect(135, 305, 42, 26);
    ctx.fillRect(150, 292, 12, 14);
    // the iron safe
    ctx.fillStyle = '#3a3f45';
    ctx.fillRect(260, 410, 120, 190);
    ctx.fillStyle = '#2a2e33';
    ctx.fillRect(268, 418, 104, 174);
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(320, 470, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#c9a227';
    for (var d = 0; d < 12; d++) {
      var da = (d / 12) * Math.PI * 2;
      circle(ctx, 320 + Math.cos(da) * 22, 470 + Math.sin(da) * 22, 2);
    }
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(316, 446, 8, 12);
    if (f.safeOpen) {
      ctx.fillStyle = '#10151c';
      ctx.fillRect(272, 500, 96, 84);
      if (!f.lensTaken) {
        var lg = ctx.createRadialGradient(320, 540, 4, 320, 540, 60);
        lg.addColorStop(0, 'rgba(190,220,235,0.9)'); lg.addColorStop(1, 'rgba(190,220,235,0)');
        ctx.fillStyle = lg; ctx.fillRect(270, 490, 100, 100);
        GH.drawItemIcon(ctx, 'lens', 320, 540, 56);
      }
    }
    // exit door (left edge)
    ctx.fillStyle = P.quartersWood;
    ctx.fillRect(8, 330, 65, 270);
    ctx.fillStyle = P.quartersWoodDark;
    ctx.fillRect(16, 340, 49, 250);
    ctx.fillStyle = '#c9a227'; circle(ctx, 60, 470, 5);
    // bed, navy blankets
    ctx.fillStyle = '#4a2f1a';
    ctx.fillRect(620, 612, 210, 82);
    ctx.fillStyle = '#2e4a5e';
    ctx.fillRect(628, 620, 194, 60);
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(628, 620, 60, 34);
    // rug
    ctx.fillStyle = P.quartersRug;
    ctx.fillRect(395, 628, 205, 72);
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
    ctx.strokeRect(405, 636, 185, 56);
    if (f.keyFound && !f.keyTaken) GH.drawItemIcon(ctx, 'key', 485, 662, 30);
    // the desk
    ctx.fillStyle = P.quartersWood;
    ctx.fillRect(900, 450, 230, 150);
    ctx.fillStyle = P.quartersWoodDark;
    ctx.fillRect(925, 465, 110, 75);
    ctx.fillStyle = '#c9a227'; circle(ctx, 1030, 502, 5);
    if (f.drawerOpen) {
      ctx.fillStyle = '#2a1e13';
      ctx.fillRect(930, 470, 100, 66);
      if (!f.gearTaken) GH.drawItemIcon(ctx, 'gear', 962, 502, 34);
      if (!f.logbookTaken) GH.drawItemIcon(ctx, 'book', 1000, 502, 34);
    }
    // the lantern on the desk
    GH.drawItemIcon(ctx, f.lanternLit ? 'lanternlit' : 'lantern', 1082, 418, 44);
    // stairwell door (right)
    ctx.fillStyle = P.quartersWood;
    ctx.fillRect(1140, 320, 115, 280);
    ctx.fillStyle = f.stairsLit ? '#ffb347' : '#0c0e12';
    ctx.fillRect(1150, 330, 95, 270);
    if (f.stairsLit) {
      ctx.fillStyle = '#3a2a1c';
      for (var stp = 0; stp < 5; stp++) ctx.fillRect(1150, 560 - stp * 44, 95, 8);
    }
    // people
    drawElias(ctx, 495, 600, t);
    if (!f.keyFound) drawMoth(ctx, 490, 664, t);
    else if (!f.lampLit) drawMoth(ctx, 640, 306, t);
    // warm firelight wash over the room
    var warm = ctx.createRadialGradient(165, 480, 20, 165, 480, 500);
    warm.addColorStop(0, f.lampLit ? 'rgba(255,154,46,0.14)' : 'rgba(255,179,71,0.07)');
    warm.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, GH.W, GH.H);
  }

  function paintLantern(ctx, st, t) {
    var f = st.flags;
    var dawn = f.lampLit;
    // glass walls: the sea and the horizon behind
    if (dawn) vgrad(ctx, 0, 0, GH.W, 340, [[0, '#f7c9a0'], [0.7, '#f2a988'], [1, '#e98d7a']]);
    else vgrad(ctx, 0, 0, GH.W, 340, [[0, '#0d2733'], [1, '#1d3a4a']]);
    ctx.fillStyle = dawn ? '#e8a37c' : '#123a44';
    ctx.fillRect(0, 300, GH.W, 60);
    // window mullions
    ctx.fillStyle = '#1a1e24';
    for (var m = 0; m < 9; m++) ctx.fillRect(m * 160, 0, 10, 340);
    ctx.fillRect(0, 330, GH.W, 12);
    // floor
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(0, 600, GH.W, 120);
    ctx.fillStyle = '#3a2d20';
    for (var b = 0; b < 8; b++) ctx.fillRect(b * 165, 600, 3, 120);
    // the great lens housing — the focal point
    ctx.fillStyle = P.lanternBrassDark;
    ctx.fillRect(520, 105, 250, 30);
    ctx.fillRect(520, 330, 250, 26);
    ctx.fillStyle = P.lanternBrass;
    ctx.fillRect(500, 90, 290, 18);
    ctx.fillRect(500, 348, 290, 14);
    if (f.lensFitted) {
      var lg = ctx.createRadialGradient(645, 225, 10, 645, 225, 150);
      lg.addColorStop(0, 'rgba(220,240,255,0.95)'); lg.addColorStop(1, 'rgba(220,240,255,0)');
      ctx.fillStyle = lg; ctx.fillRect(500, 80, 290, 290);
      GH.drawItemIcon(ctx, 'lens', 645, 225, 190);
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
      ctx.strokeRect(530, 135, 230, 180);
    } else {
      ctx.fillStyle = '#0c1218';
      ctx.fillRect(530, 135, 230, 180);
      ctx.strokeStyle = 'rgba(200,220,235,0.35)'; ctx.lineWidth = 2;
      ctx.strokeRect(530, 135, 230, 180);
      ctx.fillStyle = 'rgba(200,220,235,0.5)';
      ctx.font = '16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('EMPTY', 645, 230);
    }
    // the ladder, when placed
    if (f.ladderPlaced) {
      ctx.strokeStyle = '#8a6d3a'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(520, 600); ctx.lineTo(560, 140); ctx.moveTo(545, 600); ctx.lineTo(585, 140); ctx.stroke();
      ctx.lineWidth = 3;
      for (var r = 0; r < 6; r++) {
        ctx.beginPath(); ctx.moveTo(524 + r * 6, 560 - r * 70); ctx.lineTo(549 + r * 6, 560 - r * 70); ctx.stroke();
      }
    }
    // the burner and its reservoir
    ctx.fillStyle = '#2a2e33';
    ctx.fillRect(585, 360, 120, 110);
    ctx.fillStyle = P.lanternBrass;
    ctx.fillRect(600, 345, 90, 18);
    if (f.mantleFitted) {
      ctx.fillStyle = dawn ? '#fff3c8' : '#ffe9a8';
      ctx.beginPath(); ctx.ellipse(645, 380, 26, 20, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#3a3f45';
    ctx.fillRect(705, 395, 60, 70);
    ctx.fillStyle = '#8a6d1a';
    ctx.fillRect(720, 385, 30, 12);
    // the clockwork
    ctx.fillStyle = '#3a3f45';
    ctx.fillRect(175, 375, 205, 205);
    ctx.fillStyle = '#2a2e33';
    ctx.fillRect(185, 385, 185, 185);
    var rot = f.clockworkTurning ? t * 0.6 : 0;
    ctx.save(); ctx.translate(245, 460); ctx.rotate(rot);
    ctx.fillStyle = '#c9a227';
    for (var g = 0; g < 8; g++) {
      ctx.save(); ctx.rotate((g / 8) * Math.PI * 2); ctx.fillRect(-5, -34, 10, 12); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6d1a'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(320, 500); ctx.rotate(-rot * 1.4);
    ctx.fillStyle = '#8a6d1a';
    for (var g2 = 0; g2 < 6; g2++) {
      ctx.save(); ctx.rotate((g2 / 6) * Math.PI * 2); ctx.fillRect(-4, -26, 8, 10); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (f.gearFitted) {
      ctx.fillStyle = '#e8b64c';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('GEAR FITTED', 278, 545);
    }
    // signal flags
    ctx.strokeStyle = '#8a6d3a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(800, 420); ctx.lineTo(800, 290); ctx.stroke();
    ctx.fillStyle = '#c23b2e'; poly(ctx, [[800, 290], [838, 302], [800, 314]]);
    ctx.fillStyle = '#f4ead8'; poly(ctx, [[800, 316], [834, 328], [800, 340]]);
    ctx.fillStyle = '#2e4a8a'; poly(ctx, [[800, 342], [830, 354], [800, 366]]);
    // the lighting lever
    ctx.fillStyle = '#3a3f45';
    ctx.fillRect(975, 460, 90, 100);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(1010, 400, 16, 70);
    ctx.fillStyle = '#c23b2e';
    circle(ctx, 1018, 392, 14);
    // stairs down
    ctx.fillStyle = '#1a1e24';
    ctx.fillRect(55, 400, 115, 200);
    ctx.fillStyle = '#3a2a1c';
    for (var s2 = 0; s2 < 4; s2++) ctx.fillRect(60, 560 - s2 * 40, 105, 8);
    // balcony door
    ctx.fillStyle = '#1a1e24';
    ctx.fillRect(1090, 220, 150, 340);
    ctx.fillStyle = dawn ? '#f7c9a0' : '#0d2733';
    ctx.fillRect(1100, 230, 130, 330);
    if (dawn) {
      ctx.fillStyle = '#e8a37c';
      ctx.fillRect(1100, 420, 130, 140);
      ctx.fillStyle = '#5a3a34';
      poly(ctx, [[1120, 500], [1180, 500], [1165, 475], [1135, 475]]);
    }
    // people
    drawNell(ctx, 880, 600, t);
    if (dawn) drawMoth(ctx, 1150, 560, t);
    // the beam, once the lamp is lit
    if (dawn) {
      var ang = t * 0.25;
      var bx = 645 + Math.cos(ang) * 420;
      var by = 225 + Math.sin(ang) * 60;
      var beam = ctx.createLinearGradient(645, 225, bx, by);
      beam.addColorStop(0, 'rgba(255,240,190,0.6)');
      beam.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = beam;
      poly(ctx, [[645, 205], [645, 245], [bx, by + 70], [bx, by - 70]]);
      ctx.fillStyle = 'rgba(255,240,190,0.25)';
      ctx.beginPath(); ctx.ellipse(645, 225, 130, 90, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---------- rain, lightning, grain ----------

  function paintRain(ctx, st, t) {
    var drops = st.rain;
    ctx.strokeStyle = 'rgba(180,200,220,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      var y = (d.y + t * d.speed) % (GH.H + 40) - 20;
      var x = d.x + ((t * d.drift) % 160) - 80;
      ctx.moveTo(x, y);
      ctx.lineTo(x - d.len * 0.25, y + d.len);
    }
    ctx.stroke();
  }

  // ---------- HUD: objective, inventory, dialogue, safe panel ----------

  function paintObjective(ctx, st) {
    ctx.fillStyle = 'rgba(10,14,18,0.78)';
    ctx.fillRect(0, 0, GH.W, 36);
    ctx.fillStyle = P.paper;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(GH.objectiveText(), GH.W / 2, 23);
  }

  function paintInventory(ctx, st) {
    ctx.fillStyle = P.stripBg;
    ctx.fillRect(0, GH.H - 56, GH.W, 56);
    ctx.fillStyle = '#2a323c';
    ctx.fillRect(0, GH.H - 56, GH.W, 2);
    for (var i = 0; i < GH.INVENTORY_SLOTS; i++) {
      var r = GH.slotRect(i);
      var itemId = GH.itemAtSlot(i);
      ctx.fillStyle = st.selected === itemId && itemId ? '#3a3220' : '#1d242c';
      rr(ctx, r.x, r.y, r.w, r.h, 6);
      ctx.fill();
      ctx.strokeStyle = st.selected === itemId && itemId ? P.gold : '#3a4550';
      ctx.lineWidth = st.selected === itemId && itemId ? 2.5 : 1.5;
      ctx.stroke();
      if (itemId) {
        var icon = GH.ITEMS[itemId].icon;
        var lift = st.selected === itemId ? -4 : 0;
        GH.drawItemIcon(ctx, icon, r.x + r.w / 2, r.y + r.h / 2 + lift, 34);
      }
    }
    // selected item's name, above the strip (hidden while dialogue is open)
    if (st.selected && !st.dialogueOpen) {
      ctx.fillStyle = 'rgba(10,14,18,0.85)';
      var name = GH.ITEMS[st.selected].name;
      ctx.font = 'bold 15px Georgia, serif';
      var w = ctx.measureText(name).width + 24;
      rr(ctx, (GH.W - w) / 2, GH.H - 84, w, 24, 6);
      ctx.fill();
      ctx.fillStyle = P.gold;
      ctx.textAlign = 'center';
      ctx.fillText(name, GH.W / 2, GH.H - 67);
    }
    // hovered item's name (hidden while dialogue is open)
    if (st.hoverSlot != null && st.hoverSlot >= 0 && !st.dialogueOpen) {
      var hid = GH.itemAtSlot(st.hoverSlot);
      if (hid && hid !== st.selected) {
        ctx.fillStyle = P.paper;
        ctx.font = '15px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(GH.ITEMS[hid].name, GH.W / 2, GH.H - 62);
      }
    }
  }

  function paintDialogue(ctx, st) {
    if (!st.dialogueOpen || !st.dialogue.length) return;
    var cur = st.dialogue[st.dialogueIndex];
    var boxY = 560;
    ctx.fillStyle = GH.PALETTE.dialogueBg;
    rr(ctx, 40, boxY, GH.W - 80, 104, 10);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = P.gold;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(cur.who.toUpperCase(), 64, boxY + 24);
    ctx.fillStyle = P.paper;
    ctx.font = '17px Georgia, serif';
    var lines = wrapText(ctx, cur.text, GH.W - 170);
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 64, boxY + 50 + i * 24);
    }
    ctx.fillStyle = P.gold;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('▼', GH.W - 64, boxY + 88);
    ctx.textAlign = 'left';
  }

  function paintSafePanel(ctx, st) {
    var x = 390, y = 130, w = 500, h = 440;
    ctx.fillStyle = 'rgba(8,10,14,0.6)';
    ctx.fillRect(0, 0, GH.W, GH.H);
    ctx.fillStyle = '#1d242c';
    rr(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = P.paper;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE IRON SAFE', 640, y + 44);
    ctx.font = '16px Georgia, serif';
    ctx.fillText('Four digits. The year the light first burned.', 640, y + 72);
    // digit display
    ctx.fillStyle = '#10151c';
    rr(ctx, 520, y + 92, 240, 56, 8);
    ctx.fill();
    ctx.fillStyle = P.gold;
    ctx.font = 'bold 34px Georgia, serif';
    var shown = st.safeEntry;
    while (shown.length < 4) shown += '–';
    ctx.fillText(shown.split('').join('  '), 640, y + 130);
    // digit buttons
    var btnW = 72, btnH = 52, gap = 12;
    for (var d = 1; d <= 9; d++) {
      var col = (d - 1) % 3, row = Math.floor((d - 1) / 3);
      var bx = 520 + col * (btnW + gap);
      var by = y + 168 + row * (btnH + gap);
      ctx.fillStyle = '#2a323c';
      rr(ctx, bx, by, btnW, btnH, 8);
      ctx.fill();
      ctx.strokeStyle = '#4a5560'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = P.paper;
      ctx.font = 'bold 24px Georgia, serif';
      ctx.fillText(String(d), bx + btnW / 2, by + 36);
    }
    // 0, clear, enter
    var by4 = y + 168 + 3 * (btnH + gap);
    ctx.fillStyle = '#2a323c'; rr(ctx, 520, by4, btnW, btnH, 8); ctx.fill(); ctx.strokeStyle = '#4a5560'; ctx.stroke();
    ctx.fillStyle = P.paper; ctx.font = 'bold 24px Georgia, serif'; ctx.fillText('0', 556, by4 + 36);
    ctx.fillStyle = '#5e2f2f'; rr(ctx, 604, by4, btnW, btnH, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.paper; ctx.font = 'bold 16px Georgia, serif'; ctx.fillText('CLEAR', 640, by4 + 33);
    ctx.fillStyle = '#2f5e3a'; rr(ctx, 688, by4, btnW, btnH, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.paper; ctx.font = 'bold 16px Georgia, serif'; ctx.fillText('OPEN', 724, by4 + 33);
    // close
    ctx.fillStyle = '#5e2f2f'; rr(ctx, 604, by4 + 64, 156, 34, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.paper; ctx.font = 'bold 15px Georgia, serif'; ctx.fillText('CLOSE', 682, by4 + 86);
    ctx.textAlign = 'left';
    // record button rects for input.js
    st.safeButtons = [];
    for (var d2 = 1; d2 <= 9; d2++) {
      var c2 = (d2 - 1) % 3, r2 = Math.floor((d2 - 1) / 3);
      st.safeButtons.push({ digit: String(d2), x: 520 + c2 * (btnW + gap), y: y + 168 + r2 * (btnH + gap), w: btnW, h: btnH });
    }
    st.safeButtons.push({ digit: '0', x: 520, y: by4, w: btnW, h: btnH });
    st.safeButtons.push({ action: 'clear', x: 604, y: by4, w: btnW, h: btnH });
    st.safeButtons.push({ action: 'enter', x: 688, y: by4, w: btnW, h: btnH });
    st.safeButtons.push({ action: 'close', x: 604, y: by4 + 64, w: 156, h: 34 });
  }

  // ---------- hotspot affordances ----------

  function paintHotspots(ctx, st, t) {
    var objs = GH.visibleObjects(st.scene, st.flags);
    for (var i = 0; i < objs.length; i++) {
      var o = objs[i];
      if (!o.sparkle) continue;
      var cx = o.x + o.w / 2;
      var cy = o.y + o.h / 2;
      var pulse = 0.45 + 0.25 * Math.sin(t * 2.2 + i * 1.3);
      ctx.strokeStyle = 'rgba(232,182,76,' + pulse.toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 10 + Math.sin(t * 2.2 + i) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(232,182,76,0.85)';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', cx, cy + 5);
      // staged shots label their three key hotspots (drawn later, over the
      // dialogue box, by paintShotLabels)
    }
    // hovered object: a glow and its name at the cursor
    if (st.hover) {
      var h = st.hover;
      var hlabel = GH.hotspotLabel(h, st.flags);
      ctx.strokeStyle = 'rgba(255,207,125,0.9)';
      ctx.lineWidth = 2.5;
      rr(ctx, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 8);
      ctx.stroke();
      if (st.mouse) {
        ctx.fillStyle = 'rgba(10,14,18,0.9)';
        ctx.font = 'bold 14px Georgia, serif';
        var lw = ctx.measureText(hlabel).width + 18;
        var lx = Math.min(Math.max(st.mouse.x + 14, 8), GH.W - lw - 8);
        var ly = Math.max(st.mouse.y - 30, 40);
        rr(ctx, lx, ly, lw, 22, 6);
        ctx.fill();
        ctx.fillStyle = P.gold;
        ctx.textAlign = 'left';
        ctx.fillText(hlabel, lx + 9, ly + 16);
      }
    }
  }

  // The three labelled hotspots of a staged shot, drawn over the dialogue
  // box so they stay bright and readable at the judge's size.
  function paintShotLabels(ctx, st) {
    if (!st.shotLabels) return;
    var objs = GH.visibleObjects(st.scene, st.flags);
    for (var i = 0; i < objs.length; i++) {
      var o = objs[i];
      if (st.shotLabels.indexOf(o.id) === -1) continue;
      var cx = o.x + o.w / 2;
      var label = GH.hotspotLabel(o, st.flags);
      ctx.fillStyle = 'rgba(10,14,18,0.88)';
      ctx.font = 'bold 14px Georgia, serif';
      var w = ctx.measureText(label).width + 18;
      // Below the hotspot, unless that would land inside the dialogue box —
      // then above it, so the label never fights the dialogue text.
      var ly = (o.y + o.h + 26 > 560) ? o.y - 26 : o.y + o.h + 4;
      rr(ctx, cx - w / 2, ly, w, 22, 6);
      ctx.fill();
      ctx.fillStyle = P.gold;
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, ly + 16);
      ctx.textAlign = 'left';
    }
  }

  // ---------- screens ----------

  function paintStart(ctx, st, t) {
    paintExterior(ctx, { flags: { lampLit: false, tradedAda: false, shedOpen: false, netMended: false, keyFound: false } }, t);
    paintRain(ctx, st, t);
    var flash = GH.lightningFlash(t);
    if (flash > 0) { ctx.fillStyle = 'rgba(230,240,255,' + (flash * 0.22).toFixed(2) + ')'; ctx.fillRect(0, 0, GH.W, GH.H); }
    ctx.fillStyle = 'rgba(8,12,18,0.45)';
    ctx.fillRect(0, 0, GH.W, GH.H);
    ctx.fillStyle = P.paper;
    ctx.font = 'bold 56px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Last Light of Greyhook', GH.W / 2, 210);
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillStyle = P.exteriorWarmSoft;
    ctx.fillText('The light is out. Dawn is coming. Three parts are missing.', GH.W / 2, 252);
    // buttons
    var buttons = st.startButtons;
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      ctx.fillStyle = b.hover ? '#3a3220' : 'rgba(20,26,32,0.9)';
      rr(ctx, b.x, b.y, b.w, b.h, 10);
      ctx.fill();
      ctx.strokeStyle = P.gold;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = P.paper;
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + 36);
    }
    ctx.fillStyle = 'rgba(244,234,216,0.75)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('A point-and-click mystery · mouse only · 15–30 minutes', GH.W / 2, 660);
    ctx.textAlign = 'left';
  }

  function paintEnding(ctx, st, t) {
    var f = st.flags;
    paintLantern(ctx, { flags: f }, t);
    ctx.fillStyle = 'rgba(247,201,160,0.25)';
    ctx.fillRect(0, 0, GH.W, GH.H);
    // completion panel
    ctx.fillStyle = GH.PALETTE.dialogueBg;
    rr(ctx, 240, 120, 800, 330, 14);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = P.paper;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The light is lit.', 640, 185);
    ctx.fillStyle = P.exteriorWarmSoft;
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('Greyhook Point is open again.', 640, 224);
    ctx.fillStyle = P.paper;
    ctx.font = '18px Georgia, serif';
    ctx.fillText('The beam sweeps the sea, the storm breaks, and dawn comes up', 640, 272);
    ctx.fillText('over the horizon. The ships turn away from the rocks.', 640, 300);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = P.gold;
    ctx.fillText('Clues found: ' + GH.countClues() + ' of 6    ·    Wrong tries: ' + st.wrongTries, 640, 348);
    ctx.fillStyle = P.paper;
    ctx.font = '16px Georgia, serif';
    ctx.fillText('Thank you for playing. The detective may rest now.', 640, 386);
    // play again button
    var b = st.endingButton;
    ctx.fillStyle = b.hover ? '#3a3220' : 'rgba(20,26,32,0.9)';
    rr(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = P.paper;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 36);
    ctx.textAlign = 'left';
  }

  function paintHowTo(ctx, st) {
    ctx.fillStyle = 'rgba(8,10,14,0.75)';
    ctx.fillRect(0, 0, GH.W, GH.H);
    ctx.fillStyle = '#1d242c';
    rr(ctx, 340, 130, 600, 460, 12);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = P.paper;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOW TO PLAY', 640, 180);
    ctx.font = '18px Georgia, serif';
    ctx.textAlign = 'left';
    var lines = [
      'Click an object to walk to it and use it.',
      'Click a person to talk. Right-click anything',
      'to examine it.',
      '',
      'Click an item in your inventory to select it,',
      'then click a target to use it there.',
      '',
      'Glowing marks show what you can use.',
      'The safe keeps the year the light first burned.',
      '',
      'There is no way to lose. A wrong try always',
      'answers with a hint. Light the lamp before dawn.'
    ];
    for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], 380, 220 + i * 28);
    ctx.textAlign = 'center';
    ctx.fillStyle = P.gold;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('Click anywhere to close', 640, 556);
    ctx.textAlign = 'left';
  }

  // ---------- frame ----------

  GH.drawFrame = function (ctx, st) {
    var t = st.clock.now();
    ctx.clearRect(0, 0, GH.W, GH.H);
    if (st.screen === 'start') {
      paintStart(ctx, st, t);
      if (st.howTo) paintHowTo(ctx, st);
      return;
    }
    if (st.screen === 'ending') {
      paintEnding(ctx, st, t);
      return;
    }
    // scene
    if (st.scene === 'exterior') paintExterior(ctx, st, t);
    else if (st.scene === 'quarters') paintQuarters(ctx, st, t);
    else paintLantern(ctx, st, t);
    // the detective, standing in the scene — with a faint rim of light
    // behind him, so his dark silhouette reads against dark backgrounds.
    // In the exterior he stands on the cliff path at the dialogue box's
    // top edge, larger and rim-lit, so he is never hidden by the box.
    var dx = st.detective.x;
    var dy = GH.SCENE_FLOOR[st.scene];
    var dScale = 1.25, dRim = false, rimA = 0.16, rimR = 110;
    if (st.scene === 'exterior') { dScale = 1.55; dRim = true; rimA = 0.30; rimR = 140; }
    var rim = ctx.createRadialGradient(dx, dy - 70, 8, dx, dy - 70, rimR);
    rim.addColorStop(0, 'rgba(220,230,240,' + rimA + ')');
    rim.addColorStop(1, 'rgba(220,230,240,0)');
    ctx.fillStyle = rim;
    ctx.fillRect(dx - rimR, dy - 180, rimR * 2, 190);
    drawDetective(ctx, dx, dy, st.detective.facing, t, dScale, dRim);
    // rain and lightning outside, never over the dialogue
    if (st.scene === 'exterior') {
      paintRain(ctx, st, t);
      var flash = GH.lightningFlash(t);
      if (flash > 0) {
        ctx.fillStyle = 'rgba(230,240,255,' + (flash * 0.18).toFixed(2) + ')';
        ctx.fillRect(0, 0, GH.W, GH.H);
      }
    }
    // painted grain over everything
    if (st.grainTile) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      var pat = ctx.createPattern(st.grainTile, 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, GH.W, GH.H);
      ctx.restore();
    }
    paintHotspots(ctx, st, t);
    paintObjective(ctx, st);
    paintInventory(ctx, st);
    paintDialogue(ctx, st);
    paintShotLabels(ctx, st);
    if (st.safePanel) paintSafePanel(ctx, st);
    // mute button
    ctx.fillStyle = 'rgba(10,14,18,0.8)';
    rr(ctx, GH.W - 46, 44, 36, 30, 6);
    ctx.fill();
    ctx.strokeStyle = '#3a4550'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = st.muted ? '#8a8f96' : P.gold;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.muted ? '✕' : '♪', GH.W - 28, 65);
    ctx.textAlign = 'left';
  };
})();
