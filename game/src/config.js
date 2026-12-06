// config.js — the game's tuning in one place: size, seed, palette, items.
// The Last Light of Greyhook — original work, written in this session.
(function () {
  var GH = window.GH || (window.GH = {});

  GH.W = 1280;
  GH.H = 720;
  GH.SEED = 1887;
  GH.SAFE_CODE = '1887';

  GH.OBJECTIVE = 'Find the three parts of the lamp: the lens, the mantle, the gear. Light the lamp before dawn.';

  GH.PALETTE = {
    exteriorSky: ['#0b1626', '#16283f', '#1d3247'],
    exteriorSea: ['#0e2a33', '#123a44', '#0a1f28'],
    exteriorCliff: '#23282e',
    exteriorStone: '#9aa0a3',
    exteriorStoneDark: '#6e7477',
    exteriorWarm: '#ffb347',
    exteriorWarmSoft: '#ffcf7d',
    quartersWall: '#3a2a1c',
    quartersWallDark: '#2b1e13',
    quartersWood: '#5a3d24',
    quartersWoodDark: '#402a17',
    quartersFire: '#ff9a2e',
    quartersFireSoft: '#ffc46b',
    quartersRug: '#8e2f26',
    lanternGlass: '#0d2733',
    lanternGlassLight: '#274b5e',
    lanternBrass: '#c9a227',
    lanternBrassDark: '#8a6d1a',
    dawnSky: ['#f7c9a0', '#f2a988', '#e98d7a'],
    dawnSea: ['#e8a37c', '#c97e6a', '#8f5a52'],
    ink: '#10141a',
    paper: '#f4ead8',
    gold: '#e8b64c',
    dialogueBg: 'rgba(12, 16, 22, 0.88)',
    stripBg: '#141a20'
  };

  // Every item the player can carry. icon names are drawn by render.js.
  GH.ITEMS = {
    lantern:    { name: 'Unlit lantern', icon: 'lantern', blurb: 'A lantern. It needs oil.' },
    brassKey:   { name: 'Brass key',     icon: 'key',     blurb: 'A small brass key, warm from the rug.' },
    logbook:    { name: "Keeper's logbook", icon: 'book', blurb: 'The last entry is about the storm of 87.' },
    twine:      { name: 'Ball of twine', icon: 'twine',   blurb: 'Strong twine, good for mending nets.' },
    silverEel:  { name: 'Silver eel catch', icon: 'eel',  blurb: 'A silver eel, still shining. Ada wants this.' },
    shedKey:    { name: 'Shed key',      icon: 'key',     blurb: 'The key to the oil shed.' },
    oilCan:     { name: 'Oil can',       icon: 'oilcan',  blurb: "The keeper's big can. It never runs dry." },
    litLantern: { name: 'Lit lantern',   icon: 'lanternlit', blurb: 'A warm light in a cold night.' },
    gear:       { name: 'Clockwork gear', icon: 'gear',   blurb: 'A brass gear. It turns the lens.' },
    mantle:     { name: 'Burner mantle', icon: 'mantle',  blurb: 'A fine woven mantle. It tears if you look at it wrong.' },
    lens:       { name: 'Great lens',    icon: 'lens',    blurb: 'A heavy glass prism, the heart of the lamp.' },
    ladder:     { name: 'Ladder',        icon: 'ladder',  blurb: 'A wooden ladder. Mind the wind.' }
  };

  // The three lamp parts, in objective order.
  GH.PARTS = ['lens', 'mantle', 'gear'];
  GH.PART_NAMES = { lens: 'the lens', mantle: 'the mantle', gear: 'the gear' };

  GH.SAFE_CODE_HINT = 'The year the light first burned — it is written on the plaque outside, and in the logbook.';
})();
