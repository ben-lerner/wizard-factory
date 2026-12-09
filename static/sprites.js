// sprites.js — seeded pixel art: font, names, wizards, props, emotes. Exposes window.SP.
'use strict';
window.SP = (() => {
  // ---------- prng ----------
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = seed || 1; return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const pick = (r, arr) => arr[r() * arr.length | 0];

  // ---------- colors ----------
  const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const hsl = (h, s, l) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return hex(f(0) * 255, f(8) * 255, f(4) * 255); };
  const shade = (c, f) => hex(parseInt(c.slice(1, 3), 16) * f, parseInt(c.slice(3, 5), 16) * f, parseInt(c.slice(5, 7), 16) * f);

  // ---------- 3x5 pixel font ----------
  const F = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
    F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
    K: '101110100110101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
    P: '110101110100100', Q: '010101101110011', R: '110101110110101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
    Z: '111001010100111', '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110',
    '4': '101101111001001', '5': '111100110001110', '6': '011100110101010', '7': '111001010010010', '8': '111101111101111',
    '9': '111101111001110', ' ': '000000000000000', '!': '010010010000010', '"': '101101000000000', '#': '101111101111101',
    '$': '010111110011111', '%': '101001010100101', '&': '010101010101011', "'": '010010000000000', '(': '001010010010001',
    ')': '100010010010100', '*': '000101010101000', '+': '000010111010000', ',': '000000000010100', '-': '000000111000000',
    '.': '000000000000010', '/': '001001010100100', ':': '000010000010000', ';': '000010000010100', '<': '001010100010001',
    '=': '000111000111000', '>': '100010001010100', '?': '110001010000010', '@': '111101111100011', '[': '011010010010011', '\\': '100100010001001',
    ']': '110010010010110', '^': '010101000000000', '_': '000000000000111', '`': '100010000000000', '{': '001010110010001',
    '|': '010010010010010', '}': '100010011010100', '~': '000010101000000',
    '…': '000000000000101',
  };
  const normalizeText = str => String(str).normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—−]/g, '-')
    .replace(/→/g, '>').replace(/←/g, '<').toUpperCase();
  const TEXT_IMAGES = new Map();
  const drawText = (ctx, x, y, str, color, s = 1) => {
    ctx.fillStyle = color;
    const key = JSON.stringify([String(str), ctx.fillStyle, s]);
    let image = TEXT_IMAGES.get(key);
    if (!image) {
      const text = [...normalizeText(str)];
      if (!text.length) return;
      image = document.createElement('canvas'); image.width = (text.length * 4 - 1) * s; image.height = 5 * s;
      const g = image.getContext('2d'); g.fillStyle = ctx.fillStyle;
      let cx = 0;
      for (const ch of text) {
        const glyph = F[ch] || F['?'];
        for (let i = 0; i < 15; i++) if (glyph[i] === '1') g.fillRect(cx + (i % 3) * s, ((i / 3) | 0) * s, s, s);
        cx += 4 * s;
      }
      if (TEXT_IMAGES.size >= 1024) TEXT_IMAGES.delete(TEXT_IMAGES.keys().next().value);
      TEXT_IMAGES.set(key, image);
    }
    ctx.drawImage(image, x, y);
  };
  const textW = (str, s = 1) => [...normalizeText(str)].length * 4 * s - s;

  // ---------- names ----------
  const N1 = ['AL', 'BEL', 'COR', 'DAG', 'ELD', 'FEN', 'GAL', 'HOB', 'IGN', 'JAS', 'KEL', 'LOR', 'MAG', 'NIM', 'ORM', 'PYR', 'QUIL', 'RAV', 'SOR', 'THAM', 'ULM', 'VOR', 'WEN', 'XAN', 'YBB', 'ZEPH'];
  const N2 = ['A', 'E', 'I', 'O', 'U', 'AR', 'EN', 'IL', 'OR', 'UM', 'ARA', 'IBO', 'ODO', 'UMI'];
  const N3 = ['BART', 'BERT', 'DOR', 'DRIC', 'FIUS', 'GAST', 'GRIM', 'LIN', 'LOCK', 'MIRE', 'MUND', 'NOR', 'RICK', 'STAR', 'THORN', 'WICK', 'WIN', 'WYN', 'ZAR', 'CASTER', 'MANCER'];
  const EPITHETS = ['THE WISE', 'THE PATIENT', 'THE UNTESTED', 'BUGBANE', 'THE RECURSIVE', 'TOKENWEAVER', 'THE PARALLEL', 'NULLSEEKER', 'THE VERBOSE', 'MERGEWRIGHT', 'LINTBANE', 'THE ASYNC', 'OOMSLAYER', 'THE IDEMPOTENT', 'SHIPWRIGHT', 'THE CACHED', 'DAEMONFRIEND', 'THE WELL-TYPED', 'THE REBASED', 'OF THE LONG BUILD', 'QUERYBINDER', 'THE PROFILED', 'FLAKEBANE', 'THE VECTORIZED', 'HOTFIX', 'THE GREPWORN', 'OF THE NINTH STACK', 'SEGFAULTSBANE', 'THE PROMPTSMITH', 'THE BRANCHWALKER', 'CACHEKEEPER', 'THE SMALL DIFF', 'OF THE CLEAN TREE', 'THE EDGECASE', 'THE UNBLOCKER', 'THE NIGHTLY', 'THE SHARDMENDER', 'THE QUIET FIXER', 'THE LAST RESORT', 'OF THE HIDDEN TOKEN', 'THE POLYMATH', 'THE THREADWEAVER', 'THE QUOTAKEEPER', 'THE LATENT', 'THE BOUNDARY RIDER'];
  const APPRENTICE_EPITHETS = ['THE EAGER', 'THE QUICK', 'THE BRIGHT-EYED', 'THE UNLICENSED', 'THE SECOND PAIR OF HANDS', 'THE SPELLING BEE', 'THE JUNIOR ARCANIST', 'THE TINY TINKER', 'THE NOTE-TAKER'];
  const INFERNAL_EPITHETS = ['OF THE INFERNAL STACK', 'THE ASHEN RECURSOR', 'THE BRIMSTONE BUILDER', 'THE FORKED TONGUE', 'KEEPER OF THE HOTFIX', 'THE RED TEAM', 'OF THE LAST RESORT'];
  const APPRENTICE = ['PIP', 'WICK', 'NIB', 'TWIG', 'MOTE', 'FIG', 'DOT', 'BRAN', 'COG', 'LUMEN', 'SPECK', 'WISP', 'FERN', 'SOOT', 'PEBBLE', 'QUILL', 'MOSS', 'FLINT', 'BEAN', 'SPROUT', 'INKY', 'PATCH'];
  const DRINKS = [
    { key: 'drip', name: 'DRIP COFFEE', milk: false },
    { key: 'pourover', name: 'POUROVER', milk: false },
    { key: 'americano', name: 'AMERICANO', milk: false },
    { key: 'long-black', name: 'LONG BLACK', milk: false },
    { key: 'espresso', name: 'ESPRESSO', milk: false },
    { key: 'double-espresso', name: 'DOUBLE ESPRESSO', milk: false },
    { key: 'macchiato', name: 'MACCHIATO', milk: true },
    { key: 'cortado', name: 'CORTADO', milk: true },
    { key: 'flat-white', name: 'FLAT WHITE', milk: true },
    { key: 'cappuccino', name: 'CAPPUCCINO', milk: true },
    { key: 'latte', name: 'LATTE', milk: true },
    { key: 'cafe-au-lait', name: 'CAFE AU LAIT', milk: true },
    { key: 'mana-potion', name: 'MANA POTION', milk: false, potion: '#5aa9e6' },
    { key: 'health-potion', name: 'HEALTH POTION', milk: false, potion: '#d84a4a' },
    { key: 'antimatter', name: 'ANTIMATTER', milk: false, article: '' },
  ];
  const INFERNAL_DRINKS = [
    { key: 'hellfire-shot', name: 'HELLFIRE SHOT', milk: false, potion: '#f05a3a' },
    { key: 'molten-brimstone', name: 'MOLTEN BRIMSTONE', milk: false, potion: '#f08a2a' },
    { key: 'void-latte', name: 'VOID LATTE', milk: true, potion: '#8a4fc8' },
    { key: 'soul-cold-brew', name: 'SOUL COLD BREW', milk: false, potion: '#4fc8c0' },
  ];
  const WARM_MILK = { key: 'warm-milk', name: 'WARM MILK', milk: true };
  const drinkFor = (id, demon = false) => {
    const menu = demon ? INFERNAL_DRINKS : DRINKS;
    return menu[hash(id + ':drink') % menu.length];
  };
  const drinkByKey = key => key === WARM_MILK.key ? WARM_MILK : [...DRINKS, ...INFERNAL_DRINKS].find(d => d.key === key) || DRINKS[0];

  // ---------- wizard sprite ----------
  const SKINS = ['#f0c8a0', '#e6b88e', '#cf9a66', '#b07845', '#8a5a32', '#6b4226'];
  const BEARDS = ['#f4f4f4', '#d8d8d8', '#b8bcc8', '#9c6b3d', '#c8803c', '#494949'];

  function paintWizard(ctx, o, mode) {
    const P = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const sleeping = mode.startsWith('sleep');
    const b = (o.sub ? 2 : 0) + ((mode === 'idleB' || mode === 'walkB' || mode === 'sleepB') ? 1 : 0);
    const cx = 10;
    // robe
    R(cx - 4, 12 + b, 8, 3, o.robe); R(cx - 5, 15 + b, 10, 4, o.robe); R(cx - 6, 19 + b, 12, Math.max(1, 23 - (19 + b)), o.robe);
    R(cx + 2, 12 + b, 2, 3, o.robeD); R(cx + 3, 15 + b, 2, 4, o.robeD); R(cx + 4, 19 + b, 2, Math.max(1, 23 - (19 + b)), o.robeD);
    R(cx - 4, 16 + b, 8, 1, o.trim);                       // belt
    R(cx - 6, Math.min(22, 21 + b), 12, 1, o.trim);        // hem
    R(cx - 6, 13 + b, 1, 4, o.robeD); R(cx + 5, 13 + b, 1, 4, o.robeD);  // sleeves
    P(cx - 6, 17 + b, o.skin); P(cx + 5, 17 + b, o.skin);  // hands
    // feet (fixed to ground)
    const feet = mode === 'walkA' ? [-4, 2] : mode === 'walkB' ? [-2, 0] : [-3, 1];
    R(cx + feet[0], 22, 2, 2, '#241a2e'); R(cx + feet[1], 22, 2, 2, '#241a2e');
    // head
    R(cx - 3, 5 + b, 6, 6, o.skin); R(cx + 2, 5 + b, 1, 6, o.skinD);
    const eye = o.eyes || '#1c1430';
    if (sleeping) { R(cx - 3, 9 + b, 2, 1, eye); R(cx + 1, 9 + b, 2, 1, eye); }
    else { P(cx - 2, 8 + b, eye); P(cx + 1, 8 + b, eye); }
    // beard
    const bc = o.beardC, bh = shade(bc, 1.2);
    if (o.beardType === 'stache') { R(cx - 3, 10 + b, 2, 1, bc); R(cx + 1, 10 + b, 2, 1, bc); P(cx, 11 + b, bc); }
    else if (o.beardType === 'short') {
      R(cx - 3, 10 + b, 2, 1, bc); R(cx + 1, 10 + b, 2, 1, bc);
      R(cx - 3, 11 + b, 6, 1, bc); R(cx - 2, 12 + b, 4, 2, bc); R(cx - 1, 14 + b, 2, 1, bc); P(cx - 1, 12 + b, bh);
    } else if (o.beardType === 'long') {
      R(cx - 3, 10 + b, 2, 1, bc); R(cx + 1, 10 + b, 2, 1, bc);
      R(cx - 3, 11 + b, 6, 1, bc); R(cx - 2, 12 + b, 5, 2, bc); R(cx - 2, 14 + b, 4, 2, bc); R(cx - 1, 16 + b, 2, 2, bc);
      P(cx - 1, 12 + b, bh); P(cx, 15 + b, bh);
    } else if (o.beardType === 'forked') {
      R(cx - 3, 10 + b, 2, 1, bc); R(cx + 1, 10 + b, 2, 1, bc);
      R(cx - 3, 11 + b, 6, 1, bc); R(cx - 2, 12 + b, 2, 2, bc); R(cx + 1, 12 + b, 2, 2, bc); R(cx - 2, 14 + b, 1, 3, bc); R(cx + 2, 14 + b, 1, 3, bc);
      P(cx - 1, 12 + b, bh); P(cx + 1, 12 + b, bh);
    }
    // hat
    const H = o.hat, HD = o.hatD;
    if (o.hatType === 'pointy') {
      R(cx - 5, 6 + b, 10, 1, HD); R(cx - 3, 5 + b, 6, 1, o.trim);
      R(cx - 3, 3 + b, 6, 2, H); R(cx - 2, 1 + b, 4, 2, H); R(cx, 0 + b, 2, 1, H); P(cx + 1, 0 + b, HD); P(cx + 2, 3 + b, HD);
    } else if (o.hatType === 'bent') {
      R(cx - 5, 6 + b, 10, 1, HD); R(cx - 3, 5 + b, 6, 1, o.trim);
      R(cx - 3, 3 + b, 6, 2, H); R(cx - 2, 2 + b, 4, 1, H); R(cx, 1 + b, 3, 1, H); P(cx + 3, 2 + b, H); P(cx + 4, 3 + b, HD);
    } else if (o.hatType === 'wide') {
      R(cx - 7, 6 + b, 14, 1, HD); R(cx - 3, 5 + b, 6, 1, o.trim);
      R(cx - 2, 3 + b, 4, 2, H); R(cx - 1, 2 + b, 2, 1, H); P(cx, 1 + b, H);
    } else if (o.hatType === 'hood') {
      R(cx - 4, 3 + b, 8, 2, H); R(cx - 4, 5 + b, 1, 6, H); R(cx + 3, 5 + b, 1, 6, HD); R(cx - 5, 11 + b, 10, 1, H);
    } else if (o.hatType === 'cap') {
      R(cx - 2, 3 + b, 4, 1, H); R(cx - 3, 4 + b, 6, 1, H); R(cx - 3, 5 + b, 6, 1, o.trim);
    } else if (o.hatType === 'bycoket') {
      R(cx - 4, 3 + b, 6, 2, H); R(cx - 2, 2 + b, 5, 1, H); R(cx + 2, 3 + b, 3, 1, H); P(cx + 5, 4 + b, H);
      R(cx - 5, 5 + b, 11, 1, HD); R(cx - 4, 4 + b, 3, 1, o.trim); R(cx - 3, 5 + b, 7, 1, o.trim); P(cx + 4, 4 + b, o.trim);
      P(cx - 3, 3 + b, o.feather); R(cx - 4, 1 + b, 2, 2, o.feather); R(cx - 6, b, 3, 1, o.feather); P(cx - 5, 1 + b, o.feather);
    } else if (o.hatType === 'straw') { // black mage
      R(cx - 7, 5 + b, 14, 1, H); R(cx - 6, 6 + b, 12, 1, HD); R(cx - 3, 4 + b, 6, 1, o.trim);
      R(cx - 3, 2 + b, 6, 2, H); R(cx - 2, 1 + b, 4, 1, H); R(cx, 0 + b, 3, 1, H); P(cx + 3, 1 + b, HD); P(cx + 2, 2 + b, HD);
    } else if (o.hatType === 'plume') { // red mage
      R(cx - 6, 5 + b, 12, 2, H); R(cx - 6, 6 + b, 12, 1, HD); R(cx - 3, 3 + b, 6, 2, H);
      R(cx + 2, 1 + b, 1, 2, o.feather); R(cx + 3, 0 + b, 1, 2, o.feather); P(cx + 4, 0 + b, o.feather); P(cx + 1, 2 + b, o.feather);
    } else if (o.hatType === 'cowl') { // white mage
      R(cx - 4, 3 + b, 8, 2, H); R(cx - 1, 2 + b, 2, 1, H); R(cx - 4, 5 + b, 1, 6, H); R(cx + 3, 5 + b, 1, 6, HD);
      R(cx - 5, 11 + b, 10, 1, H); P(cx - 4, 11 + b, o.trim); P(cx - 2, 11 + b, o.trim); P(cx, 11 + b, o.trim); P(cx + 2, 11 + b, o.trim);
      R(cx - 5, 20 + b, 1, 1, o.trim); R(cx - 3, 20 + b, 1, 1, o.trim); R(cx + 2, 20 + b, 1, 1, o.trim); R(cx + 4, 20 + b, 1, 1, o.trim);
    } else if (o.hatType === 'turban') { // blue mage
      R(cx - 4, 3 + b, 8, 3, H); R(cx - 4, 5 + b, 8, 1, HD); R(cx + 3, 2 + b, 1, 2, o.trim); P(cx + 4, 1 + b, o.trim);
      R(cx - 3, 9 + b, 6, 2, o.mask); P(cx - 1, 10 + b, o.maskD); P(cx + 1, 10 + b, o.maskD);
    } else { // bare: hair
      R(cx - 3, 4 + b, 6, 1, bc); P(cx - 4, 5 + b, bc); P(cx - 4, 6 + b, bc); P(cx + 3, 5 + b, bc); P(cx + 3, 6 + b, bc);
    }
    if (o.demon) {
      P(cx - 4, 3 + b, '#ece3c4'); P(cx - 5, 2 + b, '#ece3c4');
      P(cx + 3, 3 + b, '#ece3c4'); P(cx + 4, 2 + b, '#ece3c4');
    }
    if (o.decal && (o.hatType === 'pointy' || o.hatType === 'bent' || o.hatType === 'wide')) {
      if (o.decal === 'star') { P(cx - 1, 3 + b, '#ffe89a'); P(cx, 4 + b, '#ffe89a'); }
      else { P(cx, 3 + b, '#ffe89a'); P(cx - 1, 4 + b, '#ffe89a'); }
    }
    // accessory
    if (o.acc === 'staff') { R(16, 6 + b, 1, 17 - b, '#8a5a32'); P(16, 11 + b, '#6b4226'); R(15, 4 + b, 2, 2, o.trim); P(15, 4 + b, '#ffffff'); }
    else if (o.acc === 'wand') { P(15, 15 + b, '#8a5a32'); P(16, 14 + b, '#8a5a32'); P(17, 13 + b, o.trim); }
    else if (o.acc === 'tome') { R(2, 14 + b, 4, 4, o.accC); R(5, 14 + b, 1, 4, '#efe6c8'); P(3, 16 + b, o.trim); }
  }

  // Final Fantasy job mages: [hat, robe, robeD, hatC, hatD, trim, extra], then the demonic version.
  const JOBS = {
    black: [
      { hatType: 'straw', robe: '#3a56b0', robeD: '#243a80', hat: '#c8a458', hatD: '#8a6e34', trim: '#6a4a2a', skin: '#12101c', eyes: '#ffd84a' },
      { hatType: 'straw', robe: '#2a1432', robeD: '#170a1e', hat: '#4a3024', hatD: '#2a1a14', trim: '#f08a2a', skin: '#0a0608', eyes: '#ff3a1a' }],
    red: [
      { hatType: 'plume', robe: '#b42a2a', robeD: '#7a1a1e', hat: '#c43232', hatD: '#801c20', trim: '#e8c04a', feather: '#f4f4f4' },
      { hatType: 'plume', robe: '#5a0e16', robeD: '#34060c', hat: '#6a1018', hatD: '#3a0810', trim: '#f08a2a', feather: '#241622' }],
    white: [
      { hatType: 'cowl', robe: '#eeeae0', robeD: '#bcb6aa', hat: '#f6f2e8', hatD: '#c4beb2', trim: '#c83232' },
      { hatType: 'cowl', robe: '#b8a8a0', robeD: '#7e6c68', hat: '#c4b4ac', hatD: '#86746e', trim: '#4a0a14' }],
    blue: [
      { hatType: 'turban', robe: '#3a7ac8', robeD: '#24528e', hat: '#4a8ad8', hatD: '#2c5c9c', trim: '#e8c04a', mask: '#e8c04a', maskD: '#a8822a' },
      { hatType: 'turban', robe: '#123a44', robeD: '#08222a', hat: '#1a4a54', hatD: '#0c2a32', trim: '#f08a2a', mask: '#ece3c4', maskD: '#8a7e64' }],
  };

  // Demons from a second, third, ... remote machine wear their own colors.
  const FACTIONS = [null, null,
    { skin: '#4a7fb8', beardC: '#16243c', robe: '#24406a', robeD: '#142844', trim: '#8fd0ff' },
    { skin: '#5f9a48', beardC: '#1c2c16', robe: '#2f5a2a', robeD: '#1c3a18', trim: '#d8ff58' },
    { skin: '#b89040', beardC: '#3a2410', robe: '#5a3a14', robeD: '#38220a', trim: '#ffe89a' }];

  function makeWizard(id, kind, faction = 0, takenJobs = new Set()) {
    const demon = faction > 0, tint = FACTIONS[faction] || (faction > 4 ? FACTIONS[2 + faction % 3] : null);
    const r = rng(hash(id));
    const sub = kind === 'sub';
    const hue = (r() * 360) | 0;
    const robe = hsl(hue, 42, 40), robeD = hsl(hue, 44, 28);
    const trim = pick(r, ['#e8c04a', '#d8def0', hsl((hue + 150) % 360, 55, 62), '#e8c04a']);
    const hatHue = r() < .3 ? (r() * 360) | 0 : hue;
    const o = {
      sub, robe, robeD, trim,
      hat: hsl(hatHue, 48, 36), hatD: hsl(hatHue, 48, 24),
      skin: pick(r, SKINS), beardC: pick(r, BEARDS),
      hatType: demon ? 'bare' : sub ? pick(r, ['cap', 'bare', 'pointy', 'cap']) : pick(r, ['pointy', 'pointy', 'pointy', 'bent', 'wide', 'hood', 'bare']),
      beardType: sub ? 'none' : pick(r, ['long', 'long', 'short', 'short', 'forked', 'stache', 'none']),
      acc: pick(r, sub ? ['none', 'tome', 'wand', 'none'] : ['staff', 'staff', 'wand', 'tome', 'none']),
      accC: hsl((hue + 90) % 360, 45, 45),
    };
    r(); // preserve seeded appearances after retiring glasses
    o.decal = r() < .5 ? (r() < .5 ? 'star' : 'moon') : null;
    const free = Object.keys(JOBS).filter(j => !takenJobs.has(j + (demon ? ':demon' : '')));
    const job = !sub && free.length && r() < .4 ? pick(r, free) : null;
    if (demon) Object.assign(o, { demon, skin: '#b84a48', beardC: '#241622', robe: '#542238', robeD: '#321424', trim: '#f08a2a' });
    if (job) Object.assign(o, { job, decal: null, beardType: job === 'black' ? 'none' : o.beardType }, JOBS[job][demon ? 1 : 0]);
    if (!job && hash(id + ':bycoket') % 8 === 0) Object.assign(o, { hatType: 'bycoket', feather: demon ? '#f08a2a' : '#fff0ce' });
    if (tint) Object.assign(o, job ? { skin: tint.skin } : tint);
    o.skinD = shade(o.skin, .82);
    let name = sub ? (demon ? 'DEMON ' : 'APPRENTICE ') + pick(r, APPRENTICE) : pick(r, N1) + pick(r, N2) + pick(r, N3);
    for (let i = 0; !sub && name.length > 11 && i < 4; i++) name = pick(r, N1) + pick(r, N2) + pick(r, N3);
    const epithet = job ? (demon ? 'THE FALLEN ' : 'THE ') + job.toUpperCase() + ' MAGE' : demon ? pick(r, INFERNAL_EPITHETS) : sub ? pick(r, APPRENTICE_EPITHETS) : pick(r, EPITHETS);
    const frames = {};
    for (const m of ['idleA', 'idleB', 'walkA', 'walkB', 'sleepA', 'sleepB']) {
      const c = document.createElement('canvas'); c.width = 20; c.height = 24;
      paintWizard(c.getContext('2d'), o, m);
      frames[m] = c;
    }
    const silhouette = document.createElement('canvas'); silhouette.width = 20; silhouette.height = 24;
    const sg = silhouette.getContext('2d');
    sg.drawImage(frames.idleA, 0, 0); sg.globalCompositeOperation = 'source-in';
    sg.fillStyle = demon ? '#ffb68a' : '#e8dcff'; sg.fillRect(0, 0, 20, 24);
    frames.silhouette = silhouette;
    const pc = document.createElement('canvas'); pc.width = 42; pc.height = 42;
    const pg = pc.getContext('2d'); pg.imageSmoothingEnabled = false;
    pg.drawImage(frames.idleA, 3, sub ? 1 : 0, 14, 14, 0, 0, 42, 42);
    return { name, epithet, frames, portrait: pc.toDataURL(), hue, robe: o.robe, hat: o.hat, sub, demon, faction, job: o.job && o.job + (demon ? ':demon' : ''), drink: drinkFor(id, demon) };
  }

  // ---------- the staff cat ----------
  function makeCat(demon = false) {
    const frames = {};
    for (const m of ['sitA', 'sitB', 'walkA', 'walkB', 'sleep']) {
      const c = document.createElement('canvas'); c.width = 14; c.height = 10;
      const g = c.getContext('2d');
      const P = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
      const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
      const B = demon ? '#713650' : '#cf8a3e', S = demon ? '#3b1930' : '#a8632a', E = demon ? '#f08a2a' : '#3fae5a';
      if (m === 'sleep') {
        R(3, 5, 9, 4, B); R(4, 4, 6, 1, B); P(5, 5, S); P(8, 6, S); P(10, 5, S);
        R(11, 4, 2, 2, B); P(2, 6, B); P(1, 5, B);
      } else {
        R(3, 4, 7, 4, B); P(5, 4, S); P(8, 5, S);
        R(9, 1, 4, 4, B); P(9, 0, B); P(12, 0, B);                       // head+ears
        P(10, 2, m === 'sitB' ? S : E); P(12, 2, m === 'sitB' ? S : E);
        if (demon) { P(9, 0, '#ece3c4'); P(8, 0, '#ece3c4'); P(12, 0, '#ece3c4'); P(13, 0, '#ece3c4'); }
        if (m.startsWith('walk')) { const l = m === 'walkA' ? [3, 8] : [5, 6]; P(l[0], 8, S); P(l[1] + 3, 8, S); }
        else { R(3, 8, 2, 1, S); R(8, 8, 2, 1, S); }
        if (m === 'walkB' || m === 'sitB') { P(2, 3, B); P(1, 2, B); } else { P(2, 4, B); P(1, 4, B); P(1, 3, B); }
      }
      frames[m] = c;
    }
    return frames;
  }

  // ---------- the barista dragon ----------
  function makeDragon() {
    const B = '#3f9b5e', D = '#2e7a46', BEL = '#d8e8b0', HORN = '#ece3c4', LIT = '#4fb87a';
    const body = (g, ox, oy, alt, roast, folded) => {
      const P = (x, y, col) => { g.fillStyle = col; g.fillRect(x + ox, y + oy, 1, 1); };
      const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x + ox, y + oy, w, h); };
      const ty = alt ? 1 : 0;
      R(21, 15, 3, 2, B); R(23, 13 + ty, 3, 2, B); R(25, 12 + ty, 2, 2, B);                   // tail
      P(27, 11 + ty, B); P(27, 10 + ty, HORN); P(28, 11 + ty, HORN);
      R(12, 11, 8, 1, B); R(10, 12, 12, 1, B); R(9, 13, 13, 8, B); R(10, 21, 11, 1, B);       // body
      R(18, 13, 4, 8, D);
      R(9, 14, 4, 7, BEL); R(10, 13, 3, 1, BEL);                                              // belly
      R(11, 22, 3, 3, B); R(17, 22, 3, 3, D); P(10, 24, HORN); P(16, 24, HORN);               // legs
      if (folded) {                                                                           // wing at rest
        const wv = (alt && !roast) ? 1 : 0;
        R(15, 11 - wv, 5, 3, D); R(16, 9 - wv, 4, 2, D); R(17, 7 - wv, 3, 2, D); R(18, 6 - wv, 2, 1, D);
        P(18, 5 - wv, HORN);
        P(17, 6 - wv, LIT); P(16, 8 - wv, LIT); P(15, 10 - wv, LIT); P(14, 12 - wv, LIT);     // wing-bone ridge
      }
      P(12, 10, HORN);                                                                        // spine nub
      const hy = roast ? 2 : 0;                                                               // neck + head
      R(8, 7 + hy, 3, 2, B); R(7, 8 + hy, 4, 4, B);
      R(4, 3 + hy, 6, 5, B); R(0, 5 + hy, 5, 2, B);
      P(8, 3 + hy, D); P(9, 4 + hy, D);
      if (roast) {
        R(1, 7 + hy, 3, 2, '#7a1f1f'); P(2, 7 + hy, '#f0a83c');                               // glowing maw
        R(1, 9 + hy, 4, 1, B);                                                                // open jaw
      } else {
        R(1, 7, 4, 1, B); P(0, 6, '#1c1430');                                                 // chin + nostril
      }
      P(4, 4 + hy, '#1c1430'); P(5, 4 + hy, '#ffd84a');                                       // eye
      P(6, 1 + hy, HORN); P(7, 2 + hy, HORN); P(9, 1 + hy, HORN); P(10, 2 + hy, HORN);        // horns
    };
    const wing = (g, up, flip) => {  // spread wing on the 44-wide flap canvas; flip mirrors it
      const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(flip ? 44 - x - w : x, y, w, h); };
      if (up) {
        R(8, 3, 3, 1, D); R(7, 4, 5, 2, D); R(8, 6, 6, 2, D); R(10, 8, 6, 2, D); R(12, 10, 6, 2, D); R(14, 12, 6, 3, D);
        R(7, 2, 1, 1, HORN);
        R(9, 4, 1, 1, LIT); R(11, 6, 1, 1, LIT); R(13, 8, 1, 1, LIT); R(15, 10, 1, 1, LIT);
      } else {
        R(2, 12, 4, 1, D); R(1, 13, 6, 2, D); R(3, 15, 8, 2, D); R(8, 17, 9, 2, D);
        R(1, 11, 1, 1, HORN);
        R(4, 13, 1, 1, LIT); R(7, 15, 1, 1, LIT); R(11, 17, 1, 1, LIT);
      }
    };
    const frames = {};
    for (const m of ['idleA', 'idleB', 'roastA', 'roastB']) {
      const c = document.createElement('canvas'); c.width = 30; c.height = 26;
      body(c.getContext('2d'), 0, 0, m.endsWith('B'), m.startsWith('roast'), true);
      frames[m] = c;
    }
    for (const m of ['flapA', 'flapB']) {
      const c = document.createElement('canvas'); c.width = 44; c.height = 30;
      const g = c.getContext('2d'), up = m === 'flapA';
      wing(g, up, false); wing(g, up, true);
      body(g, 7, 4, up, false, false);
      frames[m] = c;
    }
    const c = document.createElement('canvas'); c.width = 30; c.height = 26;
    const g = c.getContext('2d'), R = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
    R(7, 14, 16, 7, B); R(10, 12, 10, 3, D); R(17, 9, 4, 4, D); R(20, 7, 2, 3, HORN);
    R(4, 16, 6, 5, B); R(1, 18, 5, 3, B); R(2, 17, 1, 1, HORN); R(5, 18, 3, 1, '#1c1430');
    R(21, 18, 6, 3, B); R(25, 16, 3, 2, B); R(27, 14, 2, 2, HORN); R(9, 21, 4, 2, BEL);
    frames.sleep = c;
    return frames;
  }

  // ---------- props ----------
  const PR = {};
  const px = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  const rc = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

  PR.cauldron = (g, x, y, t, brew) => {
    const p = Math.max(0, Math.min(1, (t - brew.changed) / 2));
    const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    const a = rgb(brew.from), b = rgb(brew.color), color = hex(...a.map((v, i) => v + (b[i] - v) * p));
    const flame = brew.flame;
    if (t - brew.strike >= 0 && t - brew.strike < .65) {
      g.save(); g.globalAlpha = 1 - (t - brew.strike) / .65;
      g.strokeStyle = brew.color; g.lineWidth = 2; g.beginPath();
      [[x + 6, y - 35], [x + 17, y - 25], [x + 10, y - 17], [x + 20, y - 10], [x + 14, y + 6]].forEach(([bx, by], i) => i ? g.lineTo(bx, by) : g.moveTo(bx, by));
      g.stroke(); g.restore();
    }
    rc(g, x + 6, y + 19, 3, 3, '#23272f'); rc(g, x + 19, y + 19, 3, 3, '#23272f');
    if (flame) {
      g.save(); g.globalAlpha *= flame;
      const f = (t * 7 | 0) % 2;
      [[10, 19], [13, 18 + f], [17, 19 - f], [11, 20], [15, 20]].forEach(([dx, dy]) => px(g, x + dx, y + dy, color));
      [[12, 19 + f], [14, 20]].forEach(([dx, dy]) => px(g, x + dx, y + dy, '#ffd84a'));
      g.restore();
    }
    rc(g, x + 5, y + 8, 18, 1, '#3d4356');
    rc(g, x + 3, y + 9, 22, 6, '#444c62');
    rc(g, x + 5, y + 15, 18, 2, '#3a4154'); rc(g, x + 7, y + 17, 14, 2, '#30364a'); rc(g, x + 9, y + 19, 10, 1, '#282d3e');
    rc(g, x + 21, y + 9, 3, 6, '#333a4e');
    rc(g, x + 5, y + 10, 2, 4, '#677292'); px(g, x + 7, y + 10, '#677292');
    rc(g, x + 2, y + 5, 24, 3, '#525c7a'); rc(g, x + 2, y + 5, 24, 1, '#6c7796'); rc(g, x + 23, y + 5, 3, 3, '#414a62');
    rc(g, x + 4, y + 6, 20, 1, color);
    px(g, x + 7 + ((t * 3 | 0) % 3) * 5, y + 6, '#ecffe2');
    if (flame) {
      g.save(); g.globalAlpha *= flame;
      for (let i = 0; i < 5; i++) {
        const h = 4 + Math.round((Math.sin(t * 10 + i * 3) + 1) * 4);
        rc(g, x + 5 + i * 4, y + 5 - h, 3, h, color);
        rc(g, x + 6 + i * 4, y + 8 - h, 1, Math.max(1, h - 4), '#fff1cd');
      }
      g.restore();
    }
  };

  PR.bench = (g, x, y, t) => {
    rc(g, x, y + 6, 34, 4, '#7d5636'); rc(g, x, y + 10, 34, 7, '#6e4a2f'); rc(g, x, y + 10, 34, 1, '#8a6242');
    rc(g, x + 2, y + 17, 3, 3, '#4a3220'); rc(g, x + 29, y + 17, 3, 3, '#4a3220');
    rc(g, x + 6, y + 1, 3, 5, '#58d878'); px(g, x + 7, y, '#58d878');
    rc(g, x + 15, y + 3, 3, 3, '#5aa9e6'); px(g, x + 16, y + 2, '#9cc8e8');
    px(g, x + 26, y + 2, '#d86ad8'); rc(g, x + 25, y + 3, 3, 3, '#d86ad8');
    if ((t * 4 | 0) % 2) px(g, x + 7, y - 2, '#a8f0b0');
  };

  PR.shelf = (g, x, y) => {
    rc(g, x, y, 24, 31, '#5a3c26'); rc(g, x + 2, y + 2, 20, 27, '#2c2014');
    for (let s = 0; s < 4; s++) rc(g, x + 2, y + 8 + s * 7, 20, 1, '#6e4a2f');
  };

  PR.mimic = (g, x, y, t, open, loot) => {
    const step = (t * 8 | 0) % 2;
    rc(g, x - 6, y - 8, 13, 7, '#6b4226'); rc(g, x - 5, y - 7, 11, 2, '#a66a32');
    rc(g, x - 7, y - 2, 15, 6, '#875027'); rc(g, x - 5, y - 1, 11, 1, open ? '#f7f3e8' : '#c88a43');
    px(g, x, y + 1, '#ffd84a');
    rc(g, x - 5, y + 4, 2, 3 + step, '#3b2820'); rc(g, x + 4, y + 4, 2, 4 - step, '#3b2820');
    if (open) { px(g, x - 3, y - 1, '#1c1018'); px(g, x + 3, y - 1, '#1c1018'); }
    if (loot) { px(g, x + 8, y - 5, '#8fd0ff'); px(g, x + 9, y - 6, '#f7f3e8'); }
  };

  PR.hauntedTodo = (g, x, y, t, eyes) => {
    const bob = Math.round(Math.sin(t * 5) * 1.5), xx = Math.round(x) - 9, yy = Math.round(y) - 8 + bob;
    rc(g, xx, yy, 18, 11, '#e8dfc0'); rc(g, xx + 1, yy + 1, 16, 1, '#b9a673');
    px(g, xx + 17, yy, '#8f805e'); px(g, xx + 16, yy + 1, '#8f805e');
    drawText(g, xx + 2, yy + 5, 'TODO', '#49372c');
    if (eyes) { px(g, xx + 5, yy + 2, '#d86ad8'); px(g, xx + 12, yy + 2, '#d86ad8'); }
    px(g, xx - 1, yy + 2, '#c8b4ff'); px(g, xx + 18, yy + 7, '#c8b4ff');
  };

  PR.gameTable = (g, x, y) => {
    rc(g, x - 3, y + 3, 6, 12, '#4a3220'); rc(g, x - 9, y + 13, 18, 2, '#4a3220');
    rc(g, x - 14, y - 6, 28, 14, '#6b4932'); rc(g, x - 17, y - 3, 34, 8, '#6b4932');
    rc(g, x - 14, y - 7, 28, 12, '#a27a50'); rc(g, x - 17, y - 4, 34, 6, '#a27a50');
  };

  // The long Magic table: a playmat split down the middle between the two duelists.
  PR.magicTable = (g, x, y) => {
    rc(g, x - 50, y, 4, 11, '#4a3220'); rc(g, x + 46, y, 4, 11, '#4a3220');
    rc(g, x - 56, y - 39, 112, 39, '#a27a50'); rc(g, x - 56, y - 39, 112, 1, '#c49560');
    rc(g, x - 56, y - 3, 112, 4, '#6b4932'); rc(g, x - 56, y - 3, 112, 1, '#7d5636');
    rc(g, x - 53, y - 37, 106, 33, '#2a3446'); rc(g, x - 52, y - 36, 104, 31, '#33415a');
    rc(g, x, y - 35, 1, 29, '#3d4d68');
  };

  // ---------- Magic card art: creature minis (facing right) and spell icons ----------
  const ART_COLORS = { k: '#1c1430', w: '#f4f0e0', W: '#c4bca8', y: '#ffd84a', o: '#f08a2a', r: '#d0402e', R: '#7a2420',
    g: '#5cb85a', G: '#2c6a35', l: '#b8d878', b: '#5b8fd8', B: '#2c4f8f', c: '#a8dcff', p: '#9a5fd0', P: '#4a2a6a',
    n: '#9a6a3a', N: '#5a3a22', t: '#e0c088', s: '#e6b88e', e: '#a0a8bc', E: '#5e6478', m: '#b84a48' };
  const ART = {
    lions: ['.....NNN.', 'N...NNtkN', '.t..NNttt', '..ttttNN.', '..tttt...', '..t..t...'],
    unicorn: ['.......y', '......y.', '.....ww.', 'e...wwwk', '.wwwww..', '.wwwww..', '.w..w...'],
    serra: ['....y....', 'w..ysy..w', 'ww..w..ww', 'wwwwwwwww', '.W.www.W.', '...www...', '..wwwww..'],
    merfolk: ['.bb..', '.bk.y', 'bbbby', '.bb.y', '.BB.y', '..BB.', '.B.B.'],
    sorcerer: ['..h..', '.hh..', 'hhhh.', '.ss..', 'vvvvy', '.vvv.', '.vvv.', 'vvvvv'],
    airel: ['..ccc..', '.cwwwc.', 'cwbwbwc', '.cwwwc.', '..cwc..', '.cwc...', '..cc...', '...c...'],
    specter: ['...PP...', 'p.PPyP.p', 'ppPPPPpp', '.ppPPpp.', '..PPPP..', '..P.P.P.'],
    zombies: ['.ll..', '.lk..', 'EEEll', '.EE..', '.EE..', '.N.N.', '.N..N'],
    sengir: ['...sss...', 'R..rsr..R', 'RR.kkk.RR', 'RRrkkkrRR', '.RrkkkrR.', '...kkk...', '...k.k...'],
    pit: ['R.k...k.R', 'RR.mmm.RR', 'RRRymyRRR', 'RR.mmm.RR', 'R.mmmmm.R', '..mmRmm..', '..mm.mm..', '..mm.mm..', '.kk...kk.'],
    goblin: ['.rr.', '.gk.', 'gnng', '.nn.', '.g.g'],
    ogre: ['..ee..', '..ek..', '.eeee.', 'eeeeen', '.eee.n', '.N.N..', '.e.e..'],
    giant: ['..tt..', '..tk..', '.tttt.', 'tttttt', 't.tt.t', '..NN..', '..NN..', '..t.t.', '.tt.tt'],
    shivan: ['.R.R.....', '.RRRR.ry.', '..RRR.rrr', '..rrrrr..', 'r.rrrrr..', '.rrrrr...', '..r..r...', '..k..k...'],
    elves: ['.gG.', 'tsk.', '.gg.', 'gGGg', '.GG.', '.N.N'],
    birds: ['....rr', '...rky', '.bbbr.', 'ybbb..', 'y..y..'],
    bears: ['....n.n', '....nnk', 'nnnnnnn', 'nnnnnn.', 'nN..nN.'],
    wurm: ['.......gg', '..ggg..gk', '.gGGGg.g.', 'gG...gGg.'],
    plains: ['...y.....', '.y.yy.y..', '..yyyy...', '.y.yy.y..', '.........', 't.t.t.t.t', 'ttttttttt'],
    island: ['.........', '....g....', '...ggg...', '..ttttt..', 'bbbbbbbbb', 'BbBBbBBbB', 'bbbbbbbbb'],
    swamp: ['..k......', '.kk.k....', '..kk.....', '..k..p.p.', 'PPkPPPPPP', 'PkPPPpPkP', 'PPPPPPPPP'],
    mountain: ['....w....', '...wE....', '..EEEE.E.', '.EEEnEEE.', 'EEnnnEEEE', 'nnnnnnnnn', 'NNNNNNNNN'],
    forest: ['..g....g.', '.ggg..ggg', 'ggggg.ggg', '.GGG..GGG', '..n....n.', 'GGnGGGGnG', 'GGGGGGGGG'],
    lotus: ['....E....', '..E.E.E..', '.EEpEpEE.', 'EEpEEEpEE', '.EEEEEEE.', '...GGG...', '....G....'],
    bolt: ['....yy', '...yy.', '..yyyy', '....y.', '...y..', '..y...', '.y....'],
    fireball: ['...o...', '.o.oo..', '..oyyo.', '.oyyyyo', '.oyyyyo', '..oyyo.', '...oo..'],
    counter: ['..bbb..', '.b...b.', 'b...c.b', 'b..c..b', 'b.c...b', '.b...b.', '..bbb..'],
    growth: ['...g...', '..ggg..', '.ggggg.', '...g...', '...g...', '.G.g.G.', 'GGGGGGG'],
    wrath: ['wwwwwww', '.w.w.w.', '.w.w.w.', '..www..', 'y.y.y.y', '.yyyyy.', 'EEEEEEE'],
    swords: ['......w', '.....w.', '....w..', '...w...', 'yyw....', '.n.....', 'n......'],
    terror: ['.kkkkk.', 'kwwwwwk', 'kwkwkwk', 'kwwwwwk', '.kwkwk.', '..kkk..'],
    ritual: ['...p...', '..ppp..', '..pyp..', '...p...', 'k..w..k', 'kk.w.kk', '.kkkkk.'],
    recall: ['...c...', '..ccc..', '...c...', 'bwwbwwb', 'bwwbwwb', 'bbbbbbb'],
    channel: ['.g...g.', 'g.r.r.g', '.rrrrr.', 'g.rrr.g', '...r...', '.g...g.'],
  };
  const ARTS = new Map();
  // Paints a card's art once per robe and hat: Prodigal Sorcerer dresses like the wizard who cast it.
  function cardArt(key, robe = '#3f5b9b', hat = '#2c3f6e') {
    const id = key + robe + hat;
    if (!ARTS.has(id)) {
      const rows = ART[key], c = document.createElement('canvas'), g = c.getContext('2d'), colors = { ...ART_COLORS, v: robe, h: hat };
      c.width = rows[0].length; c.height = rows.length;
      rows.forEach((row, y) => [...row].forEach((ch, x) => { if (colors[ch]) px(g, x, y, colors[ch]); }));
      ARTS.set(id, c);
    }
    return ARTS.get(id);
  }

  PR.tableStillLife = (g, x, y, t) => {
    rc(g, x - 11, y - 5, 8, 5, '#e7dfc1'); rc(g, x - 10, y - 4, 6, 1, '#a84848');
    px(g, x - 8, y - 2, '#4878a8'); px(g, x - 6, y - 2, '#4878a8');
    rc(g, x - 1, y - 6, 4, 6, '#5aa9e6'); rc(g, x, y - 7, 2, 1, '#d8def0');
    rc(g, x + 5, y - 5, 5, 4, '#d8b878'); px(g, x + 6, y - 6, '#ffd84a');
    px(g, x + 8, y - 3, '#8a6242');
    if ((t * 3 | 0) % 2) px(g, x + 1, y - 4, '#f7f3e8');
  };

  PR.blackHole = (g, cx, cy, rotating, angle) => {
    const ring = front => {
      const tilt = .3 + Math.sin(angle * .6) * .25;
      for (let i = 0; i < 64; i++) {
        const a = i * Math.PI / 32;
        if ((Math.sin(a) >= 0) !== front) continue;
        const x = Math.cos(a) * 7, y = Math.sin(a) * 2.5;
        px(g, Math.round(cx + x * Math.cos(tilt) - y * Math.sin(tilt)),
          Math.round(cy + x * Math.sin(tilt) + y * Math.cos(tilt)), Math.cos(a - angle * 2) > .2 ? '#ffffff' : '#d8dce8');
      }
    };
    if (rotating) ring(false);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const radius = dx * dx + dy * dy;
      if (radius <= 20) px(g, Math.round(cx) + dx, Math.round(cy) + dy, radius > 13 ? '#756b88' : '#030208');
    }
    if (rotating) ring(true);
  };

  function sportNet(g, x1, y1, x2, y2, height) {
    g.save(); g.lineWidth = 1;
    g.fillStyle = '#d4dadd'; g.fillRect(x1 - 1, y1 - height - 2, 2, height + 3); g.fillRect(x2 - 1, y2 - height - 2, 2, height + 3);
    g.strokeStyle = '#7b9096'; g.beginPath();
    for (let i = 0; i <= 4; i++) {
      const x = x1 + (x2 - x1) * i / 4, y = y1 + (y2 - y1) * i / 4;
      g.moveTo(x, y - height); g.lineTo(x, y - 1);
    }
    for (let h = 3; h < height; h += 5) { g.moveTo(x1, y1 - h); g.lineTo(x2, y2 - h); }
    g.stroke();
    g.strokeStyle = '#f2efda'; g.lineWidth = 1; g.beginPath();
    g.moveTo(x1, y1 - height); g.lineTo(x2, y2 - height); g.stroke(); g.restore();
  }

  PR.pingPongTable = (g, x, y) => {
    rc(g, x - 30, y + 14, 73, 3, '#392d2b');
    for (const [dx, dy] of [[-31,-8],[30,-8],[-22,5],[38,5]]) {
      rc(g, x + dx, y + dy, 3, 13, '#9aa6af'); rc(g, x + dx + 1, y + dy, 1, 13, '#52616e');
      rc(g, x + dx - 1, y + dy + 12, 5, 2, '#242b35');
    }
    rc(g, x - 21, y + 12, 60, 2, '#6a7c8b');
    const outline = () => { g.beginPath(); g.moveTo(x - 36, y - 17); g.lineTo(x + 36, y - 17); g.lineTo(x + 45, y + 5); g.lineTo(x - 27, y + 5); g.closePath(); };
    g.save(); g.translate(0, 4); outline(); g.fillStyle = '#182f4b'; g.fill(); g.restore();
    outline(); g.fillStyle = '#287bac'; g.fill(); g.strokeStyle = '#e8eff0'; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.moveTo(x - 31.5, y - 6); g.lineTo(x + 40.5, y - 6); g.stroke();
    rc(g, x - 26, y + 6, 71, 2, '#356084');
    sportNet(g, x, y - 17, x + 9, y + 5, 7);
  };

  PR.badmintonCourt = (g, x, y) => {
    rc(g, x - 54, y - 18, 108, 36, '#345b48');
    g.strokeStyle = '#d4d7ae'; g.lineWidth = 1;
    g.strokeRect(x - 51.5, y - 16.5, 103, 33);
    g.beginPath();
    for (const dy of [-12, 12]) { g.moveTo(x - 51, y + dy); g.lineTo(x + 51, y + dy); }
    for (const dx of [-44, -19, 19, 44]) { g.moveTo(x + dx, y - 16); g.lineTo(x + dx, y + 16); }
    g.moveTo(x - 51, y); g.lineTo(x - 19, y); g.moveTo(x + 19, y); g.lineTo(x + 51, y); g.stroke();
    rc(g, x - 8, y - 17, 7, 2, '#293f35'); rc(g, x + 2, y + 16, 7, 2, '#293f35');
    sportNet(g, x - 5, y - 17, x + 5, y + 17, 17);
  };

  PR.summon = (g, x, y, p) => {
    g.save(); g.globalAlpha = Math.sin(p * Math.PI); g.strokeStyle = '#c4a5fa'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(x, y + 8, 12 + p * 38, 5 + p * 12, 0, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 + p * 2, dx = Math.cos(a) * (12 + p * 38), dy = Math.sin(a) * (5 + p * 12);
      rc(g, x + dx, y + 8 + dy, 2, 2, '#e6d6ff');
      rc(g, x + dx, y + dy - p * 20, 1, 4, '#b48ced');
    }
    g.restore();
  };

  PR.experiment = (g, x, y, kind, color, t) => {
    if (kind === 5) {
      rc(g, x - 5, y - 4, 10, 4, '#7c8baa'); rc(g, x - 3, y - 6, 6, 3, '#aebed1');
      for (let i = 0; i < 3; i++) rc(g, x - 4 + i * 3, y + (t * 7 + i * 2) % 6, 1, 2, '#8bd2f0');
      if (t % 4 < .4) { rc(g, x, y, 2, 3, '#ffe697'); rc(g, x - 1, y + 3, 2, 3, '#ffe697'); }
    } else if (kind === 7) {
      for (let i = 0; i < 3; i++) {
        const h = 4 + (Math.sin(t * .6 + i) + 1) * 3, bx = x - 5 + i * 4;
        rc(g, bx, y + 5 - h, 3, h, color); px(g, bx + 1, y + 4 - h, '#effbe7');
        rc(g, bx, y + 6 - h, 1, h - 2, '#eef3d5');
      }
    }
  };

  PR.deskPet = (g, x, y, seed, t, excited) => {
    const kind = (seed >>> 8) % 3, bob = excited ? Math.abs(Math.sin(t * 9)) * 5 : Math.sin(t * 1.4 + seed % 9) * .5;
    y = Math.round(y - bob); x = Math.round(x);
    if (kind === 0) {
      rc(g, x - 3, y - 3, 6, 3, '#e5d8b7'); rc(g, x + 2, y - 5, 3, 3, '#f4e8cc');
      const wing = Math.sin(t * (excited ? 14 : 3)) > 0 ? 4 : 2;
      for (let i = 0; i < 4; i++) rc(g, x - i, y - 3 - wing + i, 1, wing, '#bcaacb');
      px(g, x + 4, y - 4, '#463650'); rc(g, x - 5, y - 2, 2, 1, '#e5d8b7');
    } else if (kind === 1) {
      rc(g, x - 3, y - 4, 6, 4, '#6d558f'); rc(g, x - 4, y - 2, 8, 2, '#6d558f');
      px(g, x - 1, y - 3, '#ece2a3'); px(g, x + 2, y - 3, '#ece2a3');
      for (let i = 0; i < 3; i++) px(g, x - 3 + i * 3, y + (Math.sin(t * 3 + i) > 0 ? 1 : 0), '#6d558f');
    } else {
      rc(g, x - 1, y - 4, 3, 4, '#e1cda8'); rc(g, x - 4, y - 6, 9, 3, '#b56b87');
      rc(g, x - 2, y - 8, 5, 2, '#b56b87'); px(g, x - 2, y - 5, '#f1dabc'); px(g, x + 2, y - 6, '#f1dabc');
      rc(g, x, y - 2, excited ? 1 : 2, 1, '#4f3b51');
    }
    if (excited) { px(g, x - 6, y - 7, '#ffe5a4'); px(g, x + 6, y - 9, '#ffe5a4'); }
  };

  PR.ritual = (g, x, y, elapsed, completion) => {
    const count = Math.min(6, 1 + Math.floor(elapsed / 6)), p = completion;
    g.save(); g.globalAlpha = completion ? 1 - p : .45;
    const points = Array.from({ length: count }, (_, i) => {
      const a = i * Math.PI / 3 + (completion ? 0 : elapsed * .15);
      return [Math.round(x + Math.cos(a) * (17 - p * 8)), Math.round(y + Math.sin(a) * 8 - p * 19)];
    });
    if (completion) {
      g.strokeStyle = '#eedaa1'; g.lineWidth = 1; g.beginPath();
      points.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.stroke();
    }
    for (const [dx, dy] of points) {
      rc(g, dx - 1, dy, 3, 1, '#eedaa1'); rc(g, dx, dy - 1, 1, 3, '#eedaa1');
    }
    g.restore();
  };

  PR.oneRing = (g, cx, cy, angle) => {
    const tilt = .35 + Math.sin(angle * .6) * .3;
    const point = (a, h) => [Math.round(cx + Math.cos(a) * 8),
      Math.round(cy + Math.sin(a) * 3 + Math.cos(a) * tilt + h)];
    for (const front of [false, true]) {
      for (let i = 0; i < 80; i++) {
        const a = i * Math.PI / 40;
        if ((Math.sin(a) >= 0) !== front) continue;
        for (let h = -2; h <= 2; h++)
          px(g, ...point(a, h), h === -2 ? '#ffe9a0' : h === 2 ? '#93601d' : front ? '#dba337' : '#9b7028');
      }
      // Tiny flowing strokes travel around the band with its rotation.
      for (let i = 0; i < 12; i++) {
        const a = angle + i * Math.PI / 6;
        if ((Math.sin(a) >= 0) !== front) continue;
        px(g, ...point(a, -1), '#fff2bc');
        px(g, ...point(a + .06, 0), '#ff6b25');
        px(g, ...point(a + .12, 1), '#ffb54a');
        if (i % 2) px(g, ...point(a + .2, 0), '#ff6b25');
      }
    }
  };

  PR.deskDecor = (g, x, y, width, seed, drink, t) => {
    const r = rng(seed), color = pick(r, ['#88d8d0', '#b9a0eb', '#e9ba69', '#91c978', '#e998bc']);
    const kind = [0, 1, 2, 3, 4, 5, 7][Math.floor(r() * 7)], angle = t * (.35 + r() * .3) + r() * Math.PI * 2;
    const phase = (t + seed % 47) % (50 + seed % 21), mishap = phase < 3 ? Math.sin(phase / 3 * Math.PI) : 0;
    const accident = (seed >>> 12) % 3;
    const cx = x - width / 2 + 7 + (accident === 0 ? mishap * 7 : 0);
    const cy = y - 16 + Math.sin(t * 1.5 + seed % 13) * 1.5 - (accident === 0 ? mishap * 7 : 0);
    if (seed % 7 === 0) PR.oneRing(g, cx, cy, angle);
    else if (kind >= 5) PR.experiment(g, cx, cy, kind, color, t);
    else if (kind >= 3) PR.blackHole(g, cx, cy, kind === 4, angle);
    else {
      const vertices = kind === 0 ? [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]] : kind === 1 ?
        [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]] :
        [[-1,-1,-1],[1,-1,-1],[-1,1,-1],[1,1,-1],[-1,-1,1],[1,-1,1],[-1,1,1],[1,1,1]];
      const points = vertices.map(([a,b,c]) => [Math.round(cx + (a * Math.cos(angle) - c * Math.sin(angle)) * 3),
        Math.round(cy + b * 3 + (a * Math.sin(angle) + c * Math.cos(angle)) * 1.5)]);
      g.strokeStyle = color; g.lineWidth = 1; g.beginPath();
      vertices.forEach((v, i) => vertices.slice(i + 1).forEach((w, j) => {
        if (v.reduce((sum, n, k) => sum + (n - w[k]) ** 2, 0) !== (kind === 0 ? 8 : kind === 1 ? 2 : 4)) return;
        g.moveTo(...points[i]); g.lineTo(...points[i + j + 1]);
      }));
      g.stroke();
    }
    rc(g, cx - 4, y - 7, 9, 1, '#6b5378'); px(g, cx, y - 8, color);
    const fx = x + width / 2 - 9 + (accident === 1 && !drink ? mishap * Math.sin(phase * 8) * 3 : 0);
    if (drink) PR.cup(g, fx - 4, y - 15, drink, t);
    else {
      const tall = r() > .5;
      rc(g, fx, y - 14 - Number(tall), 3, 4, '#bed0d8');
      rc(g, fx - 2, y - 10, 7, 4, '#bed0d8'); rc(g, fx - 1, y - 9, 5, 3, color);
      if (accident === 1 && mishap > .2) { px(g, fx - 1, y - 5, '#8b6347'); px(g, fx + 3, y - 5, '#8b6347'); }
      px(g, fx - 1, y - 10, '#edf4e2'); rc(g, fx, y - 15 - Number(tall), 3, 1, '#8b6347');
    }
    if (width > 30) {
      rc(g, x + 4, y - 9, 6, 3, '#715683'); rc(g, x + 5, y - 8, 4, 1, '#ddcea9');
      rc(g, x + 3, y - 11, 6, 2, '#547b78');
      if (accident === 2 && mishap > .2) for (let i = 0; i < 4; i++)
        px(g, x + 6 + Math.sin(i * 2) * mishap * 7, y - 12 - mishap * (4 + i * 2), '#f0d88b');
    }
  };

  PR.crystal = (g, x, y, t, usage, color = '#d84a5f', hotColor = '#ff4a4a', accents = {}) => {
    const { glass = '#8fd0ff', glint = '#e6f6ff', flare = '#ffe89a', spark = '#ff8a6a' } = accents;
    rc(g, x + 3, y + 12, 8, 7, '#5e6478'); rc(g, x + 9, y + 12, 2, 7, '#4c5164');
    rc(g, x + 1, y + 19, 12, 3, '#4c5164'); rc(g, x + 2, y + 10, 10, 2, '#6c7390');
    const value = Math.max(0, Math.min(100, Number(usage) || 0)), rows = [6, 8, 10, 10, 10, 10, 8, 6];
    let remaining = rows.reduce((sum, width) => sum + width, 0) * value / 100;
    for (let i = rows.length - 1; i >= 0; i--) {
      const width = rows[i], left = x + 7 - width / 2, top = y + 1 + i;
      const height = Math.min(1, remaining / width);
      rc(g, left, top, width, 1, glass);
      if (height > 0) rc(g, left, top + 1 - height, width, height, value > 75 ? hotColor : color);
      remaining = Math.max(0, remaining - width);
    }
    const pulse = (t * 2 | 0) % 2;
    rc(g, x + 5, y + 3, 1 + pulse, 1, value > 75 ? flare : glint);
    if (value > 75 && (t * 5 | 0) % 2) {
      px(g, x, y + 2, spark); px(g, x + 13, y + 4, spark);
      px(g, x + 2, y - 1, flare); px(g, x + 11, y, flare);
    }
  };

  PR.quotaVat = (g, x, y, shape, fill, color, t, provider) => {
    const codex = provider === 'codex', agy = provider === 'antigravity', width = { vat: 6, half: 3, small: 2 }[shape] ?? 8;
    const glass = codex ? '#8eaec4' : agy ? '#7ec4be' : '#b09b88';
    const rows = agy
      ? (shape === 'small' ? [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2]
        : [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 5].map(v => Math.min(width, v)))
      : shape === 'small' ? [1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1] :
      [width - 3, width - 3, width - 2, width - 1, width, width, width, width, width, width, width,
        width, width, width, width, width, width, width, width, width - 1, width - 1, width - 2];
    const cx = x + 8, bottom = y + 24, top = bottom - rows.length + 1, neckY = top - 3;
    const fills = Array.isArray(fill) ? fill : [{ value: fill, color }], interior = rows.length - 2;
    const fillRows = value => value > 0 ? Math.max(1, Math.round(interior * value / 100)) : 0;
    let used = 0;
    const ranges = fills.map(part => {
      const start = used, value = Math.max(0, Number(part.value) || 0);
      used = Math.min(100, used + value);
      return [start, used, part.color || color];
    }), total = used;
    if (shape === 'spiral') {
      const fillY = bottom - Math.round((rows.length - 2) * total / 100);
      for (let yy = top + 1, i = 0; yy < bottom - 2; yy += 4, i++) {
        const full = yy + 2 >= fillY, back = full ? '#2f7898' : '#596278', front = full ? color : '#8d98ad';
        rc(g, cx - 6, yy, 5, 1, back); rc(g, cx + 2, yy, 5, 1, back);
        px(g, cx - 7, yy + 1, back); px(g, cx + 7, yy + 1, back);
        px(g, cx - 8, yy + 1, front); px(g, cx + 8, yy + 1, front);
        rc(g, cx - 7, yy + 2, 6, 1, front); rc(g, cx + 2, yy + 2, 6, 1, front);
        px(g, cx + (i % 2 ? 7 : -7), yy + 3, front);
      }
      rc(g, cx - 4, y, 9, 2, '#4c5164'); rc(g, cx - 3, y + 2, 7, 1, '#9aa3b8');
      if (total > 2) px(g, cx + 3, bottom - 3, '#e6f6ff');
      return;
    }
    rows.forEach((curve, iy) => {
      const yy = top + iy, edge = iy === 0 || iy === rows.length - 1;
      const half = codex ? width : Math.max(1, curve);
      rc(g, cx - half, yy, half * 2 + 1, 1, edge ? '#30364a' : glass);
      if (!edge) {
        const fromBottom = bottom - yy;
        const liquid = ranges.find(([start, end]) => fromBottom > fillRows(start) && fromBottom <= fillRows(end));
        if (liquid) rc(g, cx - half + 1, yy, half * 2 - 1, 1, liquid[2]);
      }
    });
    const neck = codex ? width : agy ? 2 : { half: 1, small: 1 }[shape] ?? 3;
    rc(g, cx - neck, neckY, neck * 2 + 1, 2, codex ? '#657e99' : agy ? '#6c629c' : '#9b663c');
    rc(g, cx - neck + 1, neckY + 2, neck * 2 - 1, 1, codex ? '#c1d6e5' : agy ? '#d6ccff' : '#e5b572');
    const glintX = !agy && width > 3 ? cx - 2 + ((t * 2 + x) % 3 | 0) : cx;
    if (total > 2) px(g, glintX, bottom - Math.max(1, Math.round((rows.length - 3) * total / 100)), '#f0ecff');
  };

  const SIGIL_RUNES = ['010111010', '101010101', '010101010', '111010111', '100111001', '001111100'];
  const sigilRune = (g, x, y, seed, color) => {
    const rune = SIGIL_RUNES[seed % SIGIL_RUNES.length];
    g.fillStyle = color;
    for (let j = 0; j < 9; j++) if (rune[j] === '1') g.fillRect(Math.round(x) + j % 3 - 1, Math.round(y) + (j / 3 | 0) - 1, 1, 1);
  };
  const SIGIL_RINGS = new Map();
  const sigilRing = (radius, color) => {
    const key = `${radius}:${color}`;
    if (!SIGIL_RINGS.has(key)) {
      const pixels = new Map();
      for (let i = 0; i < radius * 12; i++) {
        const a = i / (radius * 12) * Math.PI * 2;
        const x = Math.round(Math.cos(a) * radius), y = Math.round(Math.sin(a) * radius * .48);
        pixels.set(`${x},${y}`, [x, y]);
      }
      const image = document.createElement('canvas'), h = Math.ceil(radius * .48);
      image.width = radius * 2 + 1; image.height = h * 2 + 1;
      const g = image.getContext('2d'); g.fillStyle = color;
      for (const [x, y] of pixels.values()) g.fillRect(radius + x, h + y, 1, 1);
      SIGIL_RINGS.set(key, image);
    }
    return SIGIL_RINGS.get(key);
  };

  const WORK_SIGILS = new Map();
  function workSigilImage(radius, seed, color, open) {
    const pattern = seed % 8, key = `${radius}:${pattern}:${color}:${open}`;
    if (!WORK_SIGILS.has(key)) {
      const image = document.createElement('canvas'), h = Math.ceil(radius * .48) + 3, cx = radius + 3;
      image.width = cx * 2 + 1; image.height = h * 2 + 1;
      const g = image.getContext('2d');
      for (const r of [radius, radius - 5]) g.drawImage(sigilRing(r, color), cx - r, h - Math.ceil(r * .48));
      const count = 4 + pattern % 4, points = [];
      for (let i = 0; i < count; i++) {
        const a = (i / count + pattern / 16) * Math.PI * 2;
        points.push([cx + Math.round(Math.cos(a) * (radius - 8)), h + Math.round(Math.sin(a) * (radius - 8) * .48)]);
        sigilRune(g, cx + Math.cos(a) * (radius - 2), h + Math.sin(a) * (radius - 2) * .48, pattern + i, color);
      }
      g.globalAlpha = .35; g.strokeStyle = color; g.lineWidth = 1; g.beginPath();
      points.forEach((p, i) => { g.moveTo(...p); g.lineTo(...points[(i + 2 + pattern % 2) % count]); });
      g.stroke();
      if (open) g.clearRect(cx + radius - 6, h - 5, 12, 10);
      WORK_SIGILS.set(key, image);
    }
    return WORK_SIGILS.get(key);
  }

  PR.workSigil = (g, x, y, radius, seed, color, mode, t, charge, flash, wobble) => {
    const image = workSigilImage(radius, seed, color, mode === 'ask'), pulse = Math.max(0, 1 - (t - flash) / .7);
    const alpha = g.globalAlpha, speed = { read: .55, weave: .2, run: 1.6, think: .12, ask: .12 }[mode];
    g.save();
    g.globalAlpha = alpha * (mode === 'ask' ? .28 + Math.sin(t * 2) * .09 : .36 + pulse * .3);
    g.drawImage(image, x - radius - 3, y - Math.ceil(radius * .48) - 3);
    g.globalAlpha = alpha * (.55 + pulse * .35);
    for (let i = 0; i < (radius < 20 ? 1 : 2); i++) {
      const a = t * speed + seed % 16 + i * Math.PI + wobble * .12;
      sigilRune(g, x + Math.cos(a) * radius, y + Math.sin(a) * radius * .48 + Math.sin(a * 3) * wobble,
        (seed + i) % 6, pulse > .5 ? '#f7f3e8' : color);
    }
    for (let i = 0; i < charge; i++) {
      const a = i * Math.PI / 3 + seed % 8;
      px(g, Math.round(x + Math.cos(a) * (radius - 5)), Math.round(y + Math.sin(a) * (radius - 5) * .48), '#e8dcff');
    }
    if (mode === 'weave') {
      const a = t * .7 + seed % 8, r = radius - 9;
      g.globalAlpha = alpha * .45; g.strokeStyle = color; g.lineWidth = 1; g.beginPath();
      for (let i = 0; i < 3; i++) {
        const p = a + i * Math.PI * 2 / 3;
        g.moveTo(x + Math.cos(p) * r, y + Math.sin(p) * r * .48);
        g.lineTo(x + Math.cos(p + 2.3) * r, y + Math.sin(p + 2.3) * r * .48);
      }
      g.stroke();
    }
    g.restore();
  };

  PR.sigilSeal = (g, x, y, seed, p) => {
    const q = Math.max(0, (p - .2) / .8), image = workSigilImage(29, seed, '#eedaa1', false);
    g.save(); g.globalAlpha = Math.max(0, 1 - p); g.translate(x, y - q * 32); g.scale(1 - q * .7, 1 + q);
    g.drawImage(image, -32, -Math.ceil(29 * .48) - 3);
    sigilRune(g, 0, 0, seed % 6, '#fff1cd');
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, r = 33 - Math.min(1, p * 5) * 4;
      rc(g, Math.round(Math.cos(a) * r) - 1, Math.round(Math.sin(a) * r * .48), 3, 1, '#fff1cd');
    }
    g.restore();
  };

  PR.sigilRipple = (g, x, y, p, color) => {
    g.save(); g.globalAlpha = Math.max(0, 1 - p) * .45;
    g.translate(x, y); g.scale(1 + p * 1.5, 1 + p * 1.5);
    g.drawImage(sigilRing(30, color), -30, -Math.ceil(30 * .48));
    g.restore();
  };

  PR.floorSigil = (g, x, y, radius, t, color, glow, phase) => {
    const small = radius < 20, inner = radius - (small ? 4 : 9), count = small ? 4 : 10;
    const pulse = Math.sin(t * 1.2 + phase) * .05;
    const point = (a, r) => [x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r * .48)];
    g.save();
    for (const r of [radius, inner]) {
      const top = y - Math.ceil(r * .48);
      g.globalAlpha = .3;
      g.drawImage(sigilRing(r, '#171322'), x - r, top + 1);
      g.globalAlpha = .38 + pulse;
      g.drawImage(sigilRing(r, color), x - r, top);
    }
    if (!small) {
      g.globalAlpha = .22 + pulse;
      for (let i = 0; i < 6; i++) {
        const [ax, ay] = point(i * Math.PI / 3, inner - 3), [bx, by] = point((i + 2) * Math.PI / 3, inner - 3);
        const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
        for (let j = 0; j < steps; j++) px(g, Math.round(ax + (bx - ax) * j / steps), Math.round(ay + (by - ay) * j / steps), color);
      }
    }
    for (let i = 0; i < count; i++) {
      const a = (i + .5) / count * Math.PI * 2, [rx, ry] = point(a, (radius + inner) / 2);
      const lit = i === (Math.floor(t * .7 + phase) % count);
      g.globalAlpha = lit ? .85 : .5 + pulse;
      sigilRune(g, rx, ry, i + phase, lit ? glow : color);
    }
    g.globalAlpha = .65;
    for (let i = 0; i < 4; i++) {
      const [dx, dy] = point(i * Math.PI / 2, radius);
      px(g, dx - 1, dy, color); px(g, dx + 1, dy, color);
      px(g, dx, dy - 1, color); px(g, dx, dy + 1, color); px(g, dx, dy, glow);
    }
    for (let i = 4; i >= 0; i--) {
      const [dx, dy] = point(t * .35 + phase - i * .09, radius);
      g.globalAlpha = .85 - i * .15; px(g, dx, dy, glow);
    }
    g.restore();
  };

  PR.circle = (g, x, y, t, active, event = null, wobble = 0) => {
    const cx = x + 26, cy = y + 14, demon = event && event.demon;
    const col = demon ? '#f08a2a' : active ? '#b49aff' : '#8068bd', glow = demon ? '#ffd2a0' : '#e8dcff';
    PR.floorSigil(g, cx, cy, 34, t, demon ? '#f05a3a' : active ? '#e8dcff' : '#b49aff', glow, 3);
    [[0, -7], [13, 0], [0, 7], [-13, 0]].forEach(([dx, dy], i) => px(g, cx + dx, cy + dy, i === ((t * 2 | 0) % 4) ? '#e8dcff' : col));
    const th = t * (active ? 2.8 : .8);
    px(g, cx + Math.round(Math.cos(th) * 24), cy + Math.round(Math.sin(th) * 11), glow);
    if (active) px(g, cx + Math.round(Math.cos(th + Math.PI) * 24), cy + Math.round(Math.sin(th + Math.PI) * 11), glow);
    if (active || Math.abs(wobble) > .2) {
      g.save(); g.globalAlpha = .8;
      for (let band = 0; band < 2; band++) for (let i = 0; i < 4; i++) {
        const turn = event && event.progress >= .65 ? Math.round(event.at * 2 / (Math.PI / 4)) * Math.PI / 4 : t * (band ? -1.7 : 1.3);
        const a = i * Math.PI / 2 + turn + wobble * Math.sin(i + band) * .12, r = band ? 17 : 29;
        sigilRune(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r * .48, i + band * 2, glow);
      }
      if (demon) {
        g.strokeStyle = '#ff684a'; g.lineWidth = 1; g.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = i * Math.PI * 2 / 3 + .4;
          g.moveTo(cx + Math.cos(a) * 8, cy + Math.sin(a) * 4);
          g.lineTo(cx + Math.cos(a + .15) * 24, cy + Math.sin(a + .15) * 11);
          g.lineTo(cx + Math.cos(a) * 38, cy + Math.sin(a) * 18);
        }
        g.stroke();
      }
      if (event && event.kind === 'cat') {
        [[-3, -3], [0, -4], [3, -3], [0, 0]].forEach(([dx, dy], i) => rc(g, cx + dx, cy + dy, i === 3 ? 3 : 1, 2, glow));
      }
      g.restore();
    }
  };

  PR.board = (g, x, y) => {
    rc(g, x, y, 30, 21, '#5a3c26'); rc(g, x + 2, y + 2, 26, 17, '#8a6a42');
    rc(g, x + 4, y + 4, 5, 6, '#ece3c4'); px(g, x + 6, y + 3, '#a83a3a');
    rc(g, x + 12, y + 5, 6, 5, '#e8d890'); px(g, x + 14, y + 4, '#3a6ad8');
    rc(g, x + 21, y + 4, 5, 7, '#ece3c4'); px(g, x + 23, y + 3, '#a83a3a');
    rc(g, x + 8, y + 13, 7, 4, '#ece3c4'); px(g, x + 9, y + 14, '#888'); px(g, x + 12, y + 15, '#888');
    rc(g, x + 19, y + 13, 3, 5, '#a83a3a');
  };

  PR.hearth = (g, x, y, t) => {
    rc(g, x, y, 28, 24, '#5e6478'); rc(g, x, y, 28, 2, '#6c7390'); rc(g, x + 24, y, 4, 24, '#4c5164');
    rc(g, x + 4, y + 6, 20, 18, '#1c1018');
    rc(g, x + 8, y + 20, 12, 2, '#5a3a22');
    const f = (t * 6 | 0) % 3;
    [[10, 15 + (f === 0 ? 0 : 1)], [13, 13 + (f === 1 ? 0 : 2)], [17, 15 + (f === 2 ? 0 : 1)]].forEach(([dx, dy]) => { rc(g, x + dx, y + dy, 2, 19 - dy, '#f08a2a'); px(g, x + dx, y + dy + 1, '#ffd84a'); });
    rc(g, x + 11, y + 18, 6, 2, '#ffd84a');
  };

  PR.chair = (g, x, y, flip) => {
    const X = dx => flip ? x + 13 - dx : x + dx;
    rc(g, Math.min(X(0), X(3)), y, 4, 12, '#7a3b4a');
    rc(g, Math.min(X(4), X(11)), y + 5, 8, 5, '#8a4456');
    rc(g, Math.min(X(4), X(11)), y + 3, 8, 2, '#6a3242');
    rc(g, Math.min(X(4), X(11)), y + 10, 8, 2, '#542838');
  };

  PR.counter = (g, x, y) => {
    rc(g, x, y, 96, 7, '#7d5636'); rc(g, x, y, 96, 1, '#8f6743');
    rc(g, x, y + 7, 96, 11, '#6e4a2f'); rc(g, x, y + 7, 96, 2, '#8a6242');
    for (let i = 0; i < 5; i++) px(g, x + 10 + i * 18, y + 12, '#4a3220');
    rc(g, x + 56, y + 2, 3, 3, '#ece3c4'); px(g, x + 59, y + 3, '#ece3c4');
    rc(g, x + 70, y + 2, 3, 3, '#a8d8e8'); px(g, x + 73, y + 3, '#a8d8e8');
  };

  PR.beans = (g, x, y, hot) => {
    rc(g, x, y + 1, 8, 3, '#2c2530'); rc(g, x + 1, y + 1, 6, 1, '#3c3548');
    rc(g, x + 8, y + 2, 3, 1, '#2c2530');
    [[1, 0], [3, 0], [5, 0], [2, 1], [4, 1]].forEach(([dx, dy], i) =>
      px(g, x + 1 + dx, y + dy, hot ? (i % 2 ? '#ffd84a' : '#f08a2a') : '#6b4226'));
  };

  PR.espresso = (g, x, y, t) => {
    rc(g, x + 1, y, 14, 2, '#8a92a8'); rc(g, x, y + 2, 16, 9, '#aab2c4'); rc(g, x + 12, y + 2, 4, 9, '#8a92a8');
    rc(g, x + 4, y + 7, 4, 3, '#5c6478'); rc(g, x + 6, y + 9, 4, 1, '#3a2c20');
    rc(g, x + 13, y - 3, 2, 4, '#c43c3c'); px(g, x + 2, y + 4, '#e8c04a');
    rc(g, x + 4, y + 10, 3, 2, '#f4f0e0');
    if ((t * 3 | 0) % 2) { px(g, x + 5, y + 5, '#e8edf5'); }
  };

  PR.plant = (g, x, y) => {
    rc(g, x + 3, y + 9, 8, 5, '#a85a32'); rc(g, x + 2, y + 8, 10, 2, '#c4703e');
    [[6, 0], [4, 2], [8, 2], [5, 4], [9, 4], [3, 5], [7, 5], [10, 6], [6, 7]].forEach(([dx, dy], i) => rc(g, x + dx, y + dy, 2, 2, i % 2 ? '#2f7b3c' : '#3f9b4f'));
  };

  PR.doorway = (g, x, y, t) => {
    rc(g, x - 2, y, 2, 14, '#5a3c26'); rc(g, x + 24, y, 2, 14, '#5a3c26');
    rc(g, x, y, 24, 14, '#16101e');
    rc(g, x + 2, y + 2, 9, 12, '#5e4028'); rc(g, x + 13, y + 2, 9, 12, '#5e4028');
    px(g, x + 9, y + 8, '#e8c04a'); px(g, x + 14, y + 8, '#e8c04a');
    rc(g, x + 9, y - 5, 6, 4, '#3c3344'); px(g, x + 11, y - 4, (t * 4 | 0) % 2 ? '#ffd84a' : '#f0a83c');
  };

  PR.window = (g, x, y, t, seed) => {
    const r = rng(seed);
    rc(g, x, y, 14, 16, '#2c2535'); rc(g, x + 2, y + 2, 10, 12, '#0e1230');
    px(g, x + 2, y + 2, '#2c2535'); px(g, x + 11, y + 2, '#2c2535');
    for (let i = 0; i < 5; i++) {
      const sx = x + 3 + (r() * 8 | 0), sy = y + 3 + (r() * 9 | 0);
      if ((t * 2 + i) % 4 < 3) px(g, sx, sy, i % 2 ? '#cdd6f0' : '#8a93b8');
    }
    if (seed % 3 === 0) { rc(g, x + 7, y + 4, 3, 3, '#e8e4d0'); px(g, x + 7, y + 4, '#0e1230'); }
    rc(g, x + 1, y + 14, 12, 2, '#3c3344');
  };

  PR.banner = (g, x, y, c) => {
    rc(g, x - 1, y, 12, 1, '#8a6242');
    rc(g, x, y + 1, 10, 9, c); rc(g, x, y + 10, 4, 3, c); rc(g, x + 6, y + 10, 4, 3, c);
    px(g, x + 4, y + 4, '#e8c04a'); px(g, x + 5, y + 4, '#e8c04a'); px(g, x + 4, y + 5, '#e8c04a'); px(g, x + 5, y + 5, '#e8c04a');
  };

  PR.torch = (g, x, y, t) => {
    rc(g, x + 2, y + 5, 2, 5, '#6c5132'); rc(g, x + 1, y + 9, 4, 1, '#4c3a24');
    const f = (t * 7 | 0) % 2;
    rc(g, x + 1, y + 2 - f, 4, 3 + f, '#f08a2a'); rc(g, x + 2, y + 3, 2, 2, '#ffd84a');
  };

  PR.rug = (g, x, y) => {
    rc(g, x, y, 36, 16, '#5e2c3a'); rc(g, x + 1, y + 1, 34, 14, '#7a3b4a');
    rc(g, x + 3, y + 3, 30, 10, '#6a3242'); rc(g, x + 4, y + 4, 28, 8, '#7a3b4a');
    [[2, 2], [33, 2], [2, 13], [33, 13]].forEach(([dx, dy]) => px(g, x + dx, y + dy, '#e8c04a'));
    px(g, x + 17, y + 6, '#e8c04a'); px(g, x + 18, y + 6, '#e8c04a');
    px(g, x + 16, y + 7, '#e8c04a'); px(g, x + 19, y + 7, '#e8c04a');
    px(g, x + 17, y + 8, '#e8c04a'); px(g, x + 18, y + 8, '#e8c04a');
    px(g, x + 17, y + 9, '#e8c04a'); px(g, x + 18, y + 9, '#e8c04a');
  };

  PR.sign = (g, x, y, txt) => {
    const w = textW(txt) + 6;
    rc(g, x, y, w, 11, '#3c2c1c'); rc(g, x + 1, y + 1, w - 2, 9, '#5a3c26');
    drawText(g, x + 3, y + 3, txt, '#ffd84a');
  };

  function drawCup(g, x, y, drink, t) {
    const d = typeof drink === 'string' ? drinkByKey(drink) : drink || DRINKS[0];
    if (d.key === 'antimatter') {
      rc(g, x + 3, y + 6, 6, 3, '#f4f0e0'); px(g, x + 9, y + 7, '#f4f0e0'); rc(g, x + 4, y + 6, 4, 1, '#1c1430');
      [[6, 2], [6, 1], [5, 3], [7, 3], [4, 4], [3, 5], [8, 4], [9, 5], [6, 4]].forEach(([dx, dy], i) => px(g, x + dx, y + dy + ((t * 3 | 0) % 2 === 0 && i > 0 ? -1 : 0), i ? '#d8ff58' : '#1c1430'));
      return;
    }
    if (d.potion) {
      rc(g, x + 5, y + 2, 3, 2, '#d8def0'); rc(g, x + 4, y + 4, 5, 5, d.potion); rc(g, x + 3, y + 6, 7, 3, d.potion);
      px(g, x + 5, y + 2, '#f7f3e8'); px(g, x + 8, y + 5, shade(d.potion, .72)); px(g, x + 5, y + 6, '#f7f3e8');
      px(g, x + 6, y + 4 + ((t * 3 | 0) % 2), '#e8f6ff');
      return;
    }
    const small = d.key === 'espresso' || d.key === 'double-espresso' || d.key === 'macchiato';
    const milk = d.milk || d.key === 'warm-milk';
    const dark = d.key === 'warm-milk' ? '#f2ead0' : milk ? '#d8b98c' : '#5a321d';
    const foam = d.key === 'cappuccino' ? '#f7f3e8' : d.key === 'flat-white' ? '#eadfc8' : '#f0e6d0';
    if (small) {
      const w = d.key === 'double-espresso' ? 6 : 5;
      rc(g, x + 3, y + 6, w, 3, '#f4f0e0'); px(g, x + 3 + w, y + 7, '#f4f0e0');
      rc(g, x + 4, y + 6, w - 2, 1, d.key === 'macchiato' ? foam : '#5a321d');
      if (d.key === 'macchiato') px(g, x + 5, y + 5, '#f7f3e8');
    } else {
      rc(g, x + 2, y + 5, 7, 4, '#f4f0e0'); px(g, x + 9, y + 6, '#f4f0e0'); px(g, x + 9, y + 7, '#f4f0e0');
      rc(g, x + 3, y + 5, 5, 1, dark);
      if (milk) { px(g, x + 4, y + 4, foam); px(g, x + 6, y + 4, foam); if (d.key === 'latte' || d.key === 'cappuccino') px(g, x + 5, y + 3, foam); }
    }
    px(g, x + 4, y + 2 - ((t * 2 | 0) % 2), '#c8c2d8');
    px(g, x + 7, y + 1 + ((t * 2 | 0) % 2), '#c8c2d8');
  }
  PR.cup = drawCup;

  // A desk candle that burns down as the agent's context fills; `left` is the unused share.
  PR.candle = (g, x, y, left, t, relit) => {
    const h = 2 + Math.round(Math.max(0, Math.min(1, left)) * 9), top = y - h, low = left < .15;
    rc(g, x, top, 2, h, '#efe3c8'); px(g, x + 1, top + 1, '#cdbf9f'); rc(g, x - 1, y - 1, 4, 1, '#8a6a42');
    px(g, x, top - 1, '#3a2c20');
    const flicker = (t * (low ? 13 : 6) + x) % 2 < 1;
    px(g, x + (flicker ? 0 : 1), top - 2, low ? '#ff5a3a' : '#ffd84a');
    px(g, x, top - 3, low ? '#f08a2a' : flicker ? '#ffe89a' : '#f0a83c');
    if (relit > 0) for (let i = 0; i < 4; i++) px(g, x + Math.round(Math.sin(t * 5 + i) * 2), top - 4 - i * 2 - Math.round((1 - relit) * 6), '#a8a2c8');
  };

  // A folded note on wings, for messages between agents.
  PR.missive = (g, x, y, t, tint) => {
    x = Math.round(x); y = Math.round(y);
    const up = (t * 10 | 0) % 2;
    rc(g, x - 2, y - 1, 5, 3, '#f7f3e8'); px(g, x, y, tint); px(g, x - 1, y - 1, '#cdbf9f'); px(g, x + 1, y - 1, '#cdbf9f');
    rc(g, x - 4, y - 1 - up * 2, 2, 1, '#e8dcff'); rc(g, x + 3, y - 1 - up * 2, 2, 1, '#e8dcff');
    if (!up) { px(g, x - 3, y, '#e8dcff'); px(g, x + 3, y, '#e8dcff'); }
  };

  // A process that outlived the agent that started it.
  PR.ghost = (g, x, y, t) => {
    x = Math.round(x); y = Math.round(y + Math.sin(t * 2) * 1.5);
    g.save(); g.globalAlpha = .55 + Math.sin(t * 3) * .15;
    rc(g, x - 2, y - 5, 5, 5, '#dfe6f5'); rc(g, x - 3, y - 3, 7, 3, '#dfe6f5');
    for (let i = 0; i < 3; i++) px(g, x - 3 + i * 3, y + ((t * 4 | 0) + i) % 2, '#dfe6f5');
    px(g, x - 1, y - 3, '#262032'); px(g, x + 1, y - 3, '#262032');
    g.restore();
  };

  // Crossed wands: two agents working on the same files.
  PR.crossedWands = (g, x, y, t, hot) => {
    x = Math.round(x); y = Math.round(y);
    for (let i = -3; i <= 3; i++) { px(g, x + i, y + i, '#8a5a32'); px(g, x + i, y - i, '#6b4226'); }
    const spark = (t * 6 | 0) % 2 ? '#ffd84a' : hot ? '#ff5a5a' : '#f08a2a';
    px(g, x - 4, y - 4, spark); px(g, x + 4, y - 4, spark); px(g, x, y, hot ? '#ff5a5a' : '#ffe89a');
  };

  // ---------- emotes ----------
  function drawEmote(g, cx, topY, key, t) {
    if (key === 'sleep') return;
    const x = cx - 6, y = topY - 14 + Math.round(Math.sin(t * 2.2) * 1.5);
    rc(g, x, y, 12, 11, '#f7f3e8');
    rc(g, x, y, 12, 1, '#262032'); rc(g, x, y + 10, 12, 1, '#262032');
    rc(g, x - 1, y + 1, 1, 9, '#262032'); rc(g, x + 12, y + 1, 1, 9, '#262032');
    px(g, x + 5, y + 11, '#262032'); px(g, x + 5, y + 12, '#f7f3e8'); px(g, x + 4, y + 11, '#f7f3e8');
    const I = (dx, dy, c) => px(g, x + dx, y + dy, c);
    if (key && key.startsWith('drink:')) { drawCup(g, x, y, key.slice(6), t); return; }
    switch (key) {
      case 'alert': drawText(g, x + 5, y + 3, '!', '#d83a3a'); break;
      case 'ask': drawText(g, x + 4, y + 3, '?', '#3a6ad8'); break;
      case 'think': { const f = (t * 2.5 | 0) % 3; [[2, 7], [5, 7], [8, 7]].forEach(([dx, dy], i) => I(dx + 1, dy - (i === f ? 1 : 0), i === f ? '#4a4458' : '#8a84a0')); break; }
      case 'write': I(3, 8, '#30364a'); I(4, 7, '#8a5a32'); I(5, 6, '#8a5a32'); I(6, 5, '#d8def0'); I(7, 4, '#d8def0'); I(8, 3, '#d8def0'); break;
      case 'brew': rc(g, x + 3, y + 4, 6, 4, '#3a3f4c'); rc(g, x + 2, y + 3, 8, 1, '#4d5468'); I(4, 2, '#58d878'); I(7, 1 + ((t * 3 | 0) % 2), '#58d878'); break;
      case 'book': rc(g, x + 2, y + 4, 4, 5, '#a84848'); rc(g, x + 6, y + 4, 4, 5, '#c8b890'); I(7, 5, '#8a7a58'); I(8, 6, '#8a7a58'); break;
      case 'scry': rc(g, x + 4, y + 3, 4, 4, '#8fd0ff'); I(5, 4, '#e6f6ff'); rc(g, x + 3, y + 7, 6, 2, '#5e6478'); break;
      case 'summon': I(5, 2, '#9a7cf0'); I(5, 3, '#9a7cf0'); I(3, 4, '#9a7cf0'); I(4, 4, '#9a7cf0'); I(5, 4, '#c8b4ff'); I(6, 4, '#9a7cf0'); I(7, 4, '#9a7cf0'); I(5, 5, '#9a7cf0'); I(4, 6, '#9a7cf0'); I(6, 6, '#9a7cf0'); break;
      case 'scroll': rc(g, x + 3, y + 3, 6, 6, '#ece3c4'); I(4, 4, '#a89878'); I(6, 4, '#a89878'); I(4, 6, '#a89878'); I(5, 6, '#a89878'); break;
      case 'coffee': rc(g, x + 3, y + 5, 5, 4, '#f4f0e0'); I(8, 6, '#f4f0e0'); rc(g, x + 4, y + 5, 3, 1, '#6b4226'); I(4, 3 - ((t * 2 | 0) % 2), '#c8c2d8'); I(6, 2 + ((t * 2 | 0) % 2), '#c8c2d8'); break;
      case 'star': I(5, 2, '#ffd84a'); I(5, 3, '#ffd84a'); rc(g, x + 3, y + 4, 6, 1, '#ffd84a'); I(4, 5, '#ffd84a'); I(6, 5, '#ffd84a'); I(3, 7, '#ffd84a'); I(7, 7, '#ffd84a'); break;
      case 'flask': I(5, 2, '#d8def0'); I(5, 3, '#d8def0'); rc(g, x + 4, y + 4, 4, 4, '#d86ad8'); I(4, 4, '#e8a8e8'); break;
      case 'search': rc(g, x + 3, y + 3, 4, 4, '#d8def0'); I(4, 4, '#f7f3e8'); I(7, 7, '#8a92a8'); I(8, 8, '#8a92a8'); break;
      case 'hourglass': {
        const fall = (t * 2 | 0) % 3;
        rc(g, x + 3, y + 2, 6, 1, '#8a5a32'); rc(g, x + 3, y + 8, 6, 1, '#8a5a32');
        rc(g, x + 4, y + 3, 4, 1, fall ? '#e9ba69' : '#d8def0'); I(5, 4, '#e9ba69'); I(6, 4, '#d8def0');
        I(5, 5, '#e9ba69'); I(6, 5 + (fall === 1 ? 1 : 0), '#e9ba69');
        rc(g, x + 4, y + 7, 4, 1, '#e9ba69'); if (fall === 2) I(5, 6, '#e9ba69');
        break;
      }
    }
  }

  return { hash, rng, pick, hsl, shade, drawText, textW, makeWizard, makeCat, makeDragon, PR, drawEmote, cardArt, EPITHETS, DRINKS, INFERNAL_DRINKS, WARM_MILK, drinkFor };
})();
