/* =====================================================================
   shared-engine.js — общий движок «Стальной лиги»
   Классический скрипт (без модулей). Требует глобальный THREE.
   Единицы: 1 ед. = 10 см. Перед машины = +Z, левый борт = +X.
   ===================================================================== */
(function () {
'use strict';
const T = window.THREE;
const RB = window.RB = {};
const V = (x, y, z) => new T.Vector3(x || 0, y || 0, z || 0);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const D2R = Math.PI / 180;
RB.V = V; RB.clamp = clamp; RB.rnd = rnd;
RB.clone = o => JSON.parse(JSON.stringify(o));
RB.WEIGHT_LIMIT = 110;

/* ------------------------------ SVG-иконки ------------------------------ */
const P = {
  select: '<path d="M5 3l14 8-6 2-3 6z"/>',
  sculpt: '<path d="M4 17L8 6h9l3 11z"/><circle cx="4" cy="17" r="2"/><circle cx="8" cy="6" r="2"/><circle cx="17" cy="6" r="2"/><circle cx="20" cy="17" r="2"/>',
  beam: '<path d="M3 18L18 3l3 3L6 21z"/><path d="M8 16l2 2M12 12l2 2M16 8l2 2"/>',
  tube: '<path d="M4 17L17 4M7 20L20 7"/><ellipse cx="5.5" cy="18.5" rx="2.2" ry="1.4" transform="rotate(-45 5.5 18.5)"/>',
  plate: '<path d="M3 9l12-5 6 9-12 7z"/><circle cx="8" cy="10" r=".8"/><circle cx="15" cy="13" r=".8"/>',
  hull: '<path d="M3 16l3-7 12-2 3 6-2 4H5z"/><path d="M6 9l1 8M18 7l-1 10"/>',
  m775: '<rect x="4" y="7" width="13" height="10" rx="2"/><path d="M17 12h5M7 7v10M10 9h4M10 12h4M10 15h4"/>',
  outrunner: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
  planetary: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="6" r="2.5"/><circle cx="7" cy="15" r="2.5"/><circle cx="17" cy="15" r="2.5"/>',
  pneumo: '<rect x="3" y="8" width="11" height="8"/><path d="M14 12h7M19 9v6"/><path d="M6 8V5h5v3M6 16v3"/>',
  hydro: '<rect x="3" y="7" width="11" height="10" rx="1"/><path d="M14 10h6v4h-6M7 7v10"/><path d="M9 3c-2 2.5 2 2.5 0 4"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>',
  track: '<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="7" cy="12" r="2.5"/><circle cx="17" cy="12" r="2.5"/>',
  vspinner: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4l4-2v3M12 20l-4 2v-3"/>',
  hsaw: '<ellipse cx="12" cy="11" rx="10" ry="4"/><path d="M2 11l-1-3 4 1M22 11l1 3-4-1M12 15v6M8 21h8"/>',
  flipper: '<path d="M3 19h18M4 18l13-10 3 2-11 8"/><path d="M19 3v4M22 5l-3 3-3-3"/>',
  drill: '<path d="M3 7h6v10H3z"/><path d="M9 6l13 6-13 6z"/><path d="M12 8l-1 8M16 10l-1 5"/>',
  drum: '<rect x="4" y="7" width="16" height="10" rx="3"/><path d="M7 7V4h3v3M14 17v3h3v-3M12 7v10"/>',
  hammer: '<path d="M5 21L14 9"/><path d="M10 5l4-3 7 6-3 4z"/>',
  claw: '<path d="M3 9h6c4-5 9-5 12-1l-3 1-2 2M3 15h6c4 5 9 5 12 1l-3-1-2-2"/><circle cx="9" cy="12" r="2"/>',
  lipo: '<rect x="3" y="7" width="18" height="11" rx="1"/><path d="M6 7V4h3v3M15 7V4h3v3M8 12.5h4M14 12.5h3M15.5 11v3"/>',
  lifepo: '<rect x="3" y="6" width="18" height="13"/><path d="M9 6v13M15 6v13M5 3h3v3M16 3h3v3"/>',
  esc: '<rect x="5" y="5" width="14" height="14"/><rect x="9" y="9" width="6" height="6"/><path d="M8 2v3M12 2v3M16 2v3M8 19v3M12 19v3M16 19v3M2 8h3M2 16h3M19 8h3M19 16h3"/>',
  direct: '<path d="M3 12h18"/><rect x="2" y="8" width="5" height="8"/><rect x="17" y="8" width="5" height="8"/>',
  gear: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',
  belt: '<circle cx="6" cy="12" r="4"/><circle cx="18" cy="12" r="3"/><path d="M6 8l12 1M6 16l12-1"/>',
  wire: '<path d="M3 18c6 0 3-12 9-12s3 12 9 12"/><circle cx="3" cy="18" r="1.6"/><circle cx="21" cy="18" r="1.6"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  copy: '<rect x="8" y="8" width="12" height="12"/><path d="M16 4H4v12"/>',
  undo: '<path d="M8 5L3 10l5 5"/><path d="M3 10h11a6 6 0 010 12h-3"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  stop: '<rect x="6" y="6" width="12" height="12"/>',
  bolt: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
  arena: '<path d="M3 8l9-5 9 5v9l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v9"/>',
  blueprint: '<rect x="3" y="4" width="18" height="16"/><path d="M7 4v16M3 9h18M11 13h6v4h-6z"/>',
  lid: '<path d="M3 18h18v3H3zM4 17L18 5l2 2-13 10"/>',
  symx: '<path d="M12 2v20" stroke-dasharray="3 2"/><path d="M9 7l-6 5 6 5zM15 7l6 5-6 5z"/>',
  warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
  check: '<path d="M4 12l5 6L20 6"/>',
  back: '<path d="M10 5l-7 7 7 7M3 12h18"/>',
  sound: '<path d="M4 9v6h4l5 5V4L8 9z"/><path d="M16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14"/>',
  trophy: '<path d="M7 3h10v6a5 5 0 01-10 0zM7 5H3c0 4 2 6 5 6M17 5h4c0 4-2 6-5 6M12 14v4M7 21h10l-1-3H8z"/>',
  film: '<rect x="3" y="5" width="18" height="14"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>'
};
RB.icon = (n, size) => '<svg class="ic" width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (P[n] || '') + '</svg>';

/* ------------------------------ Процедурные текстуры ------------------------------ */
function canvasTex(size, draw, repeat) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 4;
  if (repeat) t.repeat.set(repeat, repeat);
  return t;
}
function noise(g, s, n, a) {
  for (let i = 0; i < n; i++) {
    const v = Math.random() * 255 | 0;
    g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + a + ')';
    g.fillRect(Math.random() * s, Math.random() * s, 2, 2);
  }
}
function brushed(base, streak) {
  return (g, s) => {
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      g.strokeStyle = 'rgba(' + (Math.random() > .5 ? '255,255,255' : '0,0,0') + ',' + Math.random() * streak + ')';
      const y = Math.random() * s, x = Math.random() * s;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(20, 90), y + rnd(-1, 1)); g.stroke();
    }
    noise(g, s, 1500, .06);
  };
}
const TX = {};
function tex(name) {
  if (TX[name]) return TX[name];
  let t;
  if (name === 'steel') t = canvasTex(256, brushed('#80858a', .16), .3);
  else if (name === 'titan') t = canvasTex(256, (g, s) => {
    brushed('#9a9388', .12)(g, s);
    for (let i = 0; i < 5; i++) { const gr = g.createRadialGradient(rnd(0, s), rnd(0, s), 2, rnd(0, s), rnd(0, s), 90); gr.addColorStop(0, 'rgba(120,100,140,.14)'); gr.addColorStop(1, 'rgba(150,130,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); }
  }, .3);
  else if (name === 'alu') t = canvasTex(256, brushed('#b9bec2', .1), .3);
  else if (name === 'weld') t = canvasTex(128, (g, s) => {
    g.fillStyle = '#5b5752'; g.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 9) { g.strokeStyle = 'rgba(200,190,175,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(x, s / 2, s / 2.4, -1.1, 1.1); g.stroke(); g.strokeStyle = 'rgba(30,25,20,.6)'; g.beginPath(); g.arc(x + 4, s / 2, s / 2.4, -1.1, 1.1); g.stroke(); }
    noise(g, s, 700, .2);
  });
  else if (name === 'copper') t = canvasTex(128, (g, s) => {
    g.fillStyle = '#7a3d17'; g.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 6) { const gr = g.createLinearGradient(x, 0, x + 6, 0); gr.addColorStop(0, '#5a2a10'); gr.addColorStop(.5, '#e59a5a'); gr.addColorStop(1, '#5a2a10'); g.fillStyle = gr; g.fillRect(x, 0, 6, s); }
  });
  else if (name === 'pcb') t = canvasTex(256, (g, s) => {
    g.fillStyle = '#1d5236'; g.fillRect(0, 0, s, s);
    g.strokeStyle = '#3f8a5b'; g.lineWidth = 3;
    for (let i = 0; i < 40; i++) { let x = rnd(0, s), y = rnd(0, s); g.beginPath(); g.moveTo(x, y); x += rnd(-60, 60); g.lineTo(x, y); g.lineTo(x + 20, y + 20); g.stroke(); g.fillStyle = '#d5b56a'; g.fillRect(x + 17, y + 17, 7, 7); }
    g.fillStyle = '#111'; for (let i = 0; i < 7; i++) g.fillRect(rnd(10, s - 50), rnd(10, s - 50), 36, 26);
    g.fillStyle = '#ddd'; g.font = 'bold 22px monospace'; g.fillText('ESC 90A', 70, 30);
  });
  else if (name === 'hazard') t = canvasTex(128, (g, s) => {
    g.fillStyle = '#d7a514'; g.fillRect(0, 0, s, s); g.fillStyle = '#161616';
    for (let i = -s; i < s * 2; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 32, 0); g.lineTo(i + 32 - s, s); g.lineTo(i - s, s); g.fill(); }
    noise(g, s, 500, .18);
  });
  else if (name === 'floor') t = canvasTex(512, (g, s) => {
    brushed('#4b4e51', .12)(g, s);
    g.strokeStyle = 'rgba(10,10,10,.8)'; g.lineWidth = 4; g.strokeRect(2, 2, s - 4, s - 4);
    g.fillStyle = '#25272a'; [[20, 20], [s - 20, 20], [20, s - 20], [s - 20, s - 20]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 7, 0, 7); g.fill(); });
    for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(' + (i % 2 ? '20,20,20' : '190,190,190') + ',.25)'; g.lineWidth = rnd(1, 3); g.beginPath(); const x = rnd(0, s), y = rnd(0, s); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-80, 80), y + rnd(-80, 80), x + rnd(-120, 120), y + rnd(-120, 120)); g.stroke(); }
  });
  else if (name === 'concrete') t = canvasTex(256, (g, s) => { g.fillStyle = '#4a4641'; g.fillRect(0, 0, s, s); noise(g, s, 7000, .16); });
  else if (name === 'wood') t = canvasTex(256, (g, s) => { g.fillStyle = '#5e4732'; g.fillRect(0, 0, s, s); for (let i = 0; i < 160; i++) { g.strokeStyle = 'rgba(25,14,6,' + rnd(.1, .4) + ')'; const y = rnd(0, s); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(s / 3, y + rnd(-8, 8), s * .6, y + rnd(-8, 8), s, y); g.stroke(); } });
  else if (name === 'rubber') t = canvasTex(128, (g, s) => { g.fillStyle = '#1b1b1c'; g.fillRect(0, 0, s, s); noise(g, s, 1500, .12); });
  else if (name === 'beltx') t = canvasTex(64, (g, s) => { g.fillStyle = '#222'; g.fillRect(0, 0, s, s); g.fillStyle = '#555'; g.fillRect(0, 0, 24, s); });
  else if (name === 'armor') t = canvasTex(64, (g, s) => { for (let x = 0; x < s; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, '#3a3d40'); gr.addColorStop(.5, '#cfd3d6'); gr.addColorStop(1, '#3a3d40'); g.fillStyle = gr; g.fillRect(x, 0, 8, s); } });
  TX[name] = t; return t;
}
RB.tex = tex;

const MC = {};
function mat(name) {
  if (MC[name]) return MC[name];
  const S = (o) => new T.MeshStandardMaterial(o);
  const m = {
    steel: () => S({ map: tex('steel'), metalness: .75, roughness: .48 }),
    titan: () => S({ map: tex('titan'), metalness: .72, roughness: .4 }),
    alu: () => S({ map: tex('alu'), metalness: .7, roughness: .38 }),
    poly: () => S({ color: 0xbfd8e2, metalness: .15, roughness: .08, transparent: true, opacity: .27, depthWrite: false }),
    dark: () => S({ map: tex('steel'), color: 0x55585c, metalness: .7, roughness: .5 }),
    black: () => S({ color: 0x151516, metalness: .4, roughness: .55 }),
    chrome: () => S({ color: 0xe4e8ec, metalness: .95, roughness: .18 }),
    weld: () => S({ map: tex('weld'), metalness: .7, roughness: .55 }),
    copper: () => S({ map: tex('copper'), metalness: .85, roughness: .35 }),
    pcb: () => S({ map: tex('pcb'), metalness: .2, roughness: .6 }),
    hazard: () => S({ map: tex('hazard'), metalness: .3, roughness: .6 }),
    rubber: () => S({ map: tex('rubber'), metalness: 0, roughness: .93 }),
    red: () => S({ color: 0x8e231c, metalness: .45, roughness: .45 }),
    blue: () => S({ color: 0x24496e, metalness: .4, roughness: .45 }),
    yellow: () => S({ color: 0xc99716, metalness: .35, roughness: .5 }),
    green: () => S({ color: 0x39503a, metalness: .4, roughness: .55 }),
    led: () => S({ color: 0x223322, emissive: 0x000000 })
  }[name];
  MC[name] = m(); MC[name].side = T.FrontSide;
  return MC[name];
}
RB.mat = mat;
const PM = {};
function plateMat(name) {
  if (!PM[name]) { PM[name] = mat(name).clone(); PM[name].side = T.DoubleSide; }
  return PM[name];
}

/* ------------------------------ Каталог ------------------------------ */
RB.PARTS = {
  m775:      { kind: 'motor', name: 'Коллекторный 775', desc: 'Лёгкий, компактный, умеренный момент', mass: 3.5, amps: 22, rpm: 1.0, torque: 1.0, hp: 34 },
  outrunner: { kind: 'motor', name: 'Бесколлекторный Outrunner', desc: 'Высокие обороты: спиннеры и быстрые колёса', mass: 5, amps: 68, rpm: 1.9, torque: 1.4, hp: 40 },
  planetary: { kind: 'motor', name: 'Планетарный мотор-редуктор', desc: 'Огромный момент: таран и гусеницы', mass: 8, amps: 40, rpm: 0.75, torque: 3.0, hp: 60 },
  pneumo:    { kind: 'actuator', name: 'Пневмоблок + ресивер', desc: 'Резкий выстрел флиппера, молота, клешни', mass: 8, amps: 18, power: 1.0, cool: 1.8, hp: 45 },
  hydro:     { kind: 'actuator', name: 'Гидроцилиндр + насос', desc: 'Медленно, но с огромным усилием', mass: 10, amps: 32, power: 1.45, cool: 2.8, hp: 70 },
  wheel:     { kind: 'wheel', name: 'Колесо', desc: 'Размер меняется масштабом', mass: 2.0, R: 1.0, hp: 55 },
  track:     { kind: 'wheel', name: 'Гусеничный блок', desc: 'Сцепление выше, масса больше', mass: 6.5, R: 0.85, hp: 110 },
  vspinner:  { kind: 'weapon', name: 'Вертикальный диск', desc: 'Болгарка: удар снизу вверх', mass: 13, hp: 110, reach: 1.45, off: [0, 0, 0], spin: true },
  hsaw:      { kind: 'weapon', name: 'Горизонтальная пила', desc: 'Круговой удар по бортам', mass: 11, hp: 95, reach: 1.75, off: [0, 0, 0], spin: true },
  drum:      { kind: 'weapon', name: 'Барабанный измельчитель', desc: 'Тяжёлый вал с зубьями', mass: 16, hp: 140, reach: 1.25, off: [0, 0, 0], spin: true },
  drill:     { kind: 'weapon', name: 'Таранный бур', desc: 'Непрерывно сверлит броню в контакте', mass: 10, hp: 120, reach: 0.9, off: [0, 0, 1.7], spin: true },
  flipper:   { kind: 'weapon', name: 'Пневмо-флиппер', desc: 'Ковш-подъёмник: переворачивает', mass: 7, hp: 120, reach: 1.7, off: [0, 0.2, 1.3], arm: true },
  hammer:    { kind: 'weapon', name: 'Гидравлический молот', desc: 'Удар сверху по крышке', mass: 12, hp: 100, reach: 1.1, off: [0, 0.2, 3.0], arm: true },
  claw:      { kind: 'weapon', name: 'Клешня-захват', desc: 'Захватывает и давит', mass: 9, hp: 115, reach: 1.3, off: [0, 0, 1.6], arm: true },
  lipo:      { kind: 'battery', name: 'АКБ LiPo 6S', desc: 'Лёгкий, до 220 А', mass: 8, maxA: 220, hp: 45 },
  lifepo:    { kind: 'battery', name: 'АКБ LiFePO4', desc: 'Тяжелее и живучее, до 150 А', mass: 12, maxA: 150, hp: 95 },
  esc:       { kind: 'esc', name: 'Контроллер ESC', desc: 'Канал управления, до 90 А', mass: 1.0, rating: 90, hp: 30 }
};
RB.WIRES = {
  '16': { name: '16 AWG тонкий', cap: 26, r: .045, mass: .04, hp: 9 },
  '8':  { name: '8 AWG силовой', cap: 95, r: .09, mass: .11, hp: 22 },
  'arm':{ name: 'Бронированный (металлорукав)', cap: 110, r: .13, mass: .3, hp: 60 }
};
RB.MATERIALS = {
  steel: { name: 'Сталь', dens: 7850, hp: 17, th: 3 },
  titan: { name: 'Титан', dens: 4500, hp: 21, th: 5 },
  alu:   { name: 'Алюминий', dens: 2700, hp: 9, th: 5 },
  poly:  { name: 'Поликарбонат', dens: 1200, hp: 6, th: 8 },
  none:  { name: 'Лист снят', dens: 0, hp: 0, th: 0 }
};
RB.MOUNTS = { 1: { name: 'Хомут (слабо)', k: .55, mass: 0 }, 2: { name: '4 болта M8', k: 1, mass: .4 }, 3: { name: 'Сварной кронштейн', k: 1.8, mass: 1.3 } };
RB.KEYS = { WS: 'W / S', AD: 'A / D', LMB: 'ЛКМ', RMB: 'ПКМ', SPACE: 'Пробел', SHIFT: 'Shift' };
RB.LINKS = { direct: { name: 'Прямой вал', max: 2.4, hp: 90 }, gear: { name: 'Шестерни', max: 3.8, hp: 65 }, belt: { name: 'Ремень', max: 8.5, hp: 30 } };

/* ------------------------------ Корпус ------------------------------ */
RB.FACES = {
  bot0: [0, 1, 5, 4], bot1: [4, 5, 9, 8], top0: [3, 2, 6, 7], top1: [7, 6, 10, 11],
  L0: [0, 3, 7, 4], L1: [4, 7, 11, 8], R0: [1, 2, 6, 5], R1: [5, 6, 10, 9],
  rear: [0, 1, 2, 3], front: [8, 9, 10, 11]
};
RB.FACE_NAMES = { bot0: 'Днище (корма)', bot1: 'Днище (нос)', top0: 'Крышка (корма)', top1: 'Крышка (нос)', L0: 'Левый борт (корма)', L1: 'Левый борт (нос)', R0: 'Правый борт (корма)', R1: 'Правый борт (нос)', rear: 'Кормовой лист', front: 'Лобовой лист' };
const EDGES = [];
(function () {
  for (let s = 0; s < 3; s++) { const b = s * 4; EDGES.push([b, b + 1], [b + 1, b + 2], [b + 2, b + 3], [b + 3, b]); }
  for (let s = 0; s < 2; s++) for (let c = 0; c < 4; c++) EDGES.push([s * 4 + c, (s + 1) * 4 + c]);
})();
RB.EDGES = EDGES;

/* o: w,len,yb,hr,hm,hf (высоты), wf,wr (полуширины), top (сужение верха) */
RB.makeHull = function (o) {
  o = Object.assign({ w: 3, len: 8, yb: .5, hr: 2.6, hm: 2.4, hf: 1.4, wf: null, wr: null, top: 1, mat: 'titan', th: 5, lid: 'poly' }, o || {});
  const secs = [[-o.len / 2, o.wr || o.w, o.hr], [0, o.w, o.hm], [o.len / 2, o.wf || o.w, o.hf]];
  const pts = [];
  secs.forEach(s => {
    pts.push([s[1], o.yb, s[0]], [-s[1], o.yb, s[0]], [-s[1] * o.top, s[2], s[0]], [s[1] * o.top, s[2], s[0]]);
  });
  const faces = {};
  Object.keys(RB.FACES).forEach(k => {
    let m = o.mat, th = o.th;
    if (k.startsWith('top') && o.lid) { m = o.lid; th = RB.MATERIALS[o.lid].th; }
    if (k.startsWith('bot')) { m = 'alu'; th = 4; }
    faces[k] = { mat: m, th: th };
  });
  return { pts, faces };
};

RB.emptyDesign = () => ({ name: 'МОЯ МАШИНА', hull: null, struct: [], parts: [], links: [], wires: [], lid: 'closed', seq: 1 });
RB.addPart = function (d, type, pos, rot, s, extra) {
  const p = Object.assign({ id: 'p' + (d.seq++), type, pos: pos.slice(), rot: (rot || [0, 0, 0]).slice(), s: s || 1, mount: 2 }, extra || {});
  if (type === 'esc' && !p.keys) p.keys = [];
  d.parts.push(p); return p;
};
RB.addLink = (d, from, to, type, ratio) => d.links.push({ id: 'l' + (d.seq++), from, to, type, ratio: ratio || 1 });
RB.addWire = (d, a, b, g, way) => d.wires.push({ id: 'w' + (d.seq++), a, b, g: g || '8', way: way || [] });

/* Конструктор чертежей для соперников и базовой машины — те же детали, что у игрока */
RB.makeBot = function (o) {
  const d = RB.emptyDesign(); d.name = o.name;
  const h = Object.assign({ w: 3, len: 8 }, o.hull);
  d.hull = RB.makeHull(h);
  const L = h.len / 2, R = o.wheelR || 1, type = o.wheelType || 'wheel';
  const bat = RB.addPart(d, o.battery || 'lipo', [0, 1.05, -L + 1.3], [0, 0, 0], 1, { mount: o.mount || 2 });
  [1, -1].forEach(side => {
    const def = RB.PARTS[type], wr = def.R * R;
    const zs = o.wheelZ || [L - 1.8, -L + 1.6];
    const wx = o.wheelsIn ? h.w - .55 : h.w + .6;
    const mx = o.wheelsIn ? h.w - 1.9 : h.w - 1.25;
    const mot = RB.addPart(d, o.drive || 'planetary', [side * mx, wr + .1, o.motorZ || 0], [0, side > 0 ? 0 : 180, 0], .9, { mount: o.mount || 2 });
    zs.forEach(z => {
      const w = RB.addPart(d, type, [side * wx, wr, z], [0, 0, 0], R, { mount: o.mount || 2 });
      RB.addLink(d, mot.id, w.id, 'belt', o.driveRatio || 1);
    });
    const esc = RB.addPart(d, 'esc', [side * (h.w - .9), .8, -L + 1.5], [0, 0, 0], 1, { keys: ['WS', 'AD'], mount: o.mount || 2 });
    RB.addWire(d, bat.id, esc.id, o.gauge || '8');
    RB.addWire(d, esc.id, mot.id, o.gauge || '8');
  });
  (o.weapons || []).forEach((w, i) => {
    const wp = RB.addPart(d, w.type, w.pos, w.rot, w.s || 1, { mount: o.mount || 2 });
    const mo = RB.addPart(d, w.motor, w.mpos, w.mrot || [0, 0, 0], w.ms || .85, { mount: o.mount || 2 });
    const act = RB.PARTS[w.motor].kind === 'actuator';
    RB.addLink(d, mo.id, wp.id, act ? 'direct' : (w.link || 'belt'), w.ratio || 1);
    const esc = RB.addPart(d, 'esc', w.epos || [(i % 2 ? -1 : 1) * .7, .72, -L + 2.8 + Math.floor(i / 2) * 1.2], [0, 0, 0], 1, { keys: [w.key || 'LMB'] });
    RB.addWire(d, bat.id, esc.id, w.gauge || o.gauge || '8');
    RB.addWire(d, esc.id, mo.id, w.gauge || o.gauge || '8');
  });
  return d;
};

RB.baseDesign = () => RB.makeBot({
  name: 'КЛИН-01', hull: { w: 3, len: 8, hr: 2.7, hm: 2.5, hf: 1.5, mat: 'titan', th: 4, lid: 'poly' },
  drive: 'planetary', driveRatio: .7, wheelR: 1,
  weapons: [
    { type: 'vspinner', pos: [0, 1.6, 5.1], motor: 'outrunner', mpos: [-.6, 1.15, 1.6], link: 'belt', key: 'LMB', gauge: '8' },
    { type: 'flipper', pos: [0, .55, 3.9], motor: 'pneumo', mpos: [1.35, 1.0, 2.0], ms: .8, key: 'SPACE' }
  ]
});

/* 10 соперников турнирной лестницы */
RB.OPPONENTS = [
  { name: 'РЖАВЫЙ КЛИН', note: 'Низкий стальной клин с пневмо-ковшом', o: { hull: { w: 3, len: 7, hr: 2.3, hm: 1.9, hf: .9, mat: 'alu', th: 4 }, drive: 'm775', wheelR: .85, gauge: '8', mount: 1, weapons: [{ type: 'flipper', pos: [0, .5, 3.4], motor: 'pneumo', mpos: [0, .95, 1.6], ms: .7, key: 'SPACE' }] } },
  { name: 'КУВАЛДА', note: 'Гидравлический молот сверху', o: { hull: { w: 3, len: 7, hr: 2.6, hm: 2.6, hf: 2, mat: 'alu', th: 5 }, drive: 'm775', wheelR: 1, driveRatio: 1.2, weapons: [{ type: 'hammer', pos: [0, 2.8, 1], motor: 'hydro', mpos: [0, 1.4, 1.2], ms: .8, key: 'SPACE' }] } },
  { name: 'ЦИРКУЛЯРКА', note: 'Горизонтальная пила на носу', o: { hull: { w: 2.8, len: 7, hr: 2.2, hm: 2.2, hf: 1.6, mat: 'steel', th: 3 }, drive: 'planetary', wheelR: .9, driveRatio: .7, weapons: [{ type: 'hsaw', pos: [0, 1.5, 4.6], motor: 'm775', mpos: [0, 1.2, 1.6], key: 'LMB' }] } },
  { name: 'БУРАВ', note: 'Таранный бур и гусеницы', o: { hull: { w: 2.9, len: 8, hr: 2.5, hm: 2.4, hf: 1.8, mat: 'steel', th: 3 }, drive: 'planetary', wheelType: 'track', wheelZ: [0], wheelR: 1.1, driveRatio: .7, weapons: [{ type: 'drill', pos: [0, 1.3, 4.1], motor: 'planetary', mpos: [0, 1.2, 2.3], mrot: [0, -90, 0], link: 'direct', key: 'LMB' }] } },
  { name: 'КРАБ-КУЗНЕЦ', note: 'Гидравлическая клешня-захват', o: { hull: { w: 3.2, len: 7, hr: 2.5, hm: 2.3, hf: 1.5, mat: 'titan', th: 4 }, drive: 'planetary', wheelR: 1, wheelsIn: true, driveRatio: .7, weapons: [{ type: 'claw', pos: [0, 1.4, 3.9], motor: 'hydro', mpos: [0, 1.2, 1.7], ms: .75, key: 'SPACE' }] } },
  { name: 'МОЛОТИЛКА', note: 'Барабан с зубьями', o: { hull: { w: 3, len: 7.5, hr: 2.4, hm: 2.3, hf: 1.6, mat: 'titan', th: 4 }, drive: 'planetary', wheelR: .95, driveRatio: .65, weapons: [{ type: 'drum', pos: [0, 1.2, 4.7], motor: 'outrunner', mpos: [0, 1.2, 1.8], key: 'LMB', ratio: 1.3 }] } },
  { name: 'ТИТАНОВЫЙ БАРАН', note: 'Диск и толстая титановая броня', o: { hull: { w: 2.8, len: 7.5, hr: 2.5, hm: 2.4, hf: 1.6, mat: 'titan', th: 6 }, drive: 'planetary', wheelR: 1, driveRatio: .65, gauge: '8', weapons: [{ type: 'vspinner', pos: [0, 1.6, 4.8], motor: 'outrunner', mpos: [0, 1.2, 1.5], key: 'LMB' }] } },
  { name: 'СМЕРЧ', note: 'Быстрые бесколлекторные колёса и большая пила', o: { hull: { w: 2.6, len: 7, hr: 2, hm: 2, hf: 1.2, mat: 'titan', th: 5 }, drive: 'outrunner', driveRatio: 1.6, wheelR: .9, weapons: [{ type: 'hsaw', pos: [0, 2.6, 2.2], s: 1.35, motor: 'outrunner', mpos: [0, 1.3, 1.6], link: 'gear', key: 'LMB', ratio: 1.2 }] } },
  { name: 'ГИДРА', note: 'Барабан спереди и флиппер с кормы', o: { hull: { w: 3.1, len: 8, hr: 1.9, hm: 2.4, hf: 1.6, mat: 'titan', th: 5 }, drive: 'planetary', wheelR: 1.05, driveRatio: .65, mount: 3, battery: 'lifepo', weapons: [{ type: 'drum', pos: [0, 1.2, 5], motor: 'outrunner', mpos: [0, 1.2, 2], key: 'LMB' }, { type: 'flipper', pos: [0, .6, -4], rot: [0, 180, 0], motor: 'pneumo', mpos: [0, 1.0, -2.2], ms: .7, key: 'SPACE' }] } },
  { name: 'АБСОЛЮТ-Х', note: 'Финальный босс: диск, молот, гусеницы, сварная броня', o: { hull: { w: 3.3, len: 9, hr: 3, hm: 2.8, hf: 1.5, mat: 'titan', th: 7 }, drive: 'planetary', wheelType: 'track', wheelZ: [0], wheelR: 1.2, driveRatio: .6, mount: 3, gauge: 'arm', battery: 'lifepo', weapons: [{ type: 'vspinner', pos: [0, 1.9, 5.8], s: 1.3, motor: 'outrunner', mpos: [0, 1.3, 2.4], ms: 1, key: 'LMB' }, { type: 'hammer', pos: [0, 3.2, 0], motor: 'hydro', mpos: [0, 1.4, .4], ms: .8, key: 'SPACE' }] } }
];
RB.opponentDesign = i => RB.makeBot(Object.assign({ name: RB.OPPONENTS[i].name }, RB.OPPONENTS[i].o));

/* ------------------------------ 3D-модели деталей ------------------------------ */
const GC = {};
function box(w, h, d, m, x, y, z, parent) {
  const me = new T.Mesh(new T.BoxGeometry(w, h, d), typeof m === 'string' ? mat(m) : m);
  me.position.set(x || 0, y || 0, z || 0); me.castShadow = true; me.receiveShadow = true;
  if (parent) parent.add(me); return me;
}
/* axis: 'x','y','z' */
function cyl(r, len, m, axis, x, y, z, parent, seg, r2) {
  const g = new T.CylinderGeometry(r2 === undefined ? r : r2, r, len, seg || 22);
  if (axis === 'x') g.rotateZ(-Math.PI / 2); else if (axis === 'z') g.rotateX(Math.PI / 2);
  const me = new T.Mesh(g, typeof m === 'string' ? mat(m) : m);
  me.position.set(x || 0, y || 0, z || 0); me.castShadow = true; me.receiveShadow = true;
  if (parent) parent.add(me); return me;
}
RB.box = box; RB.cyl = cyl;
function boltRing(g, axis, off, rad, n) {
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, c = Math.cos(a) * rad, s = Math.sin(a) * rad;
    if (axis === 'x') cyl(.08, .1, 'chrome', 'x', off, c, s, g, 6);
    else if (axis === 'y') cyl(.08, .1, 'chrome', 'y', c, off, s, g, 6);
    else cyl(.08, .1, 'chrome', 'z', c, s, off, g, 6);
  }
}
function toothDisk(g, r, th, teeth, axis) {
  cyl(r, th, 'steel', axis, 0, 0, 0, g, 40);
  cyl(r * .45, th * 1.3, 'dark', axis, 0, 0, 0, g);
  cyl(r * .14, th * 2.2, 'chrome', axis, 0, 0, 0, g, 8);
  boltRing(g, axis, th * .72, r * .3, 6);
  for (let i = 0; i < teeth; i++) {
    const a = i / teeth * Math.PI * 2;
    const t = new T.Group();
    if (axis === 'x') { t.rotation.x = a; box(th * 1.25, .5, .42, 'chrome', 0, r + .08, 0, t).rotation.x = .35; }
    else { t.rotation.y = a; box(.42, th * 1.25, .5, 'chrome', 0, 0, r + .08, t).rotation.y = .35; }
    g.add(t);
  }
}

/* Возвращает Group; userData: spin (что вращается), arm (что качается), led */
RB.buildPart = function (type) {
  const g = new T.Group(), U = g.userData;
  const spin = new T.Group(), arm = new T.Group();
  if (type === 'm775') {
    cyl(.55, 1.35, 'steel', 'x', 0, 0, 0, g);
    cyl(.565, .42, 'copper', 'x', -.1, 0, 0, g);
    cyl(.58, .16, 'black', 'x', -.72, 0, 0, g); cyl(.58, .12, 'dark', 'x', .68, 0, 0, g);
    for (let i = 0; i < 5; i++) { const b = box(.5, .06, .12, 'dark', -.1, 0, 0, g); const a = i / 5 * 6.283; b.position.set(-.1, Math.cos(a) * .57, Math.sin(a) * .57); b.rotation.x = a; }
    g.add(spin); spin.position.x = .9; cyl(.12, .4, 'chrome', 'x', 0, 0, 0, spin, 8); box(.14, .34, .1, 'chrome', .1, 0, 0, spin);
    box(.1, .2, .12, 'red', -.84, .25, 0, g); box(.1, .2, .12, 'black', -.84, -.25, 0, g);
  } else if (type === 'outrunner') {
    cyl(.55, .25, 'dark', 'x', -.55, 0, 0, g);
    cyl(.72, .5, 'copper', 'x', -.15, 0, 0, g);
    g.add(spin);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; const b = box(.62, .1, .26, 'black', -.1, Math.cos(a) * .85, Math.sin(a) * .85, spin); b.rotation.x = a; }
    cyl(.9, .14, 'black', 'x', .26, 0, 0, spin); cyl(.9, .1, 'red', 'x', -.43, 0, 0, spin, 30).scale.set(1, 1, 1);
    cyl(.14, .9, 'chrome', 'x', .7, 0, 0, spin, 8); boltRing(spin, 'x', .35, .42, 4); box(.12, .36, .12, 'chrome', 1.05, 0, 0, spin);
  } else if (type === 'planetary') {
    cyl(.55, 1.0, 'dark', 'x', -.55, 0, 0, g); cyl(.57, .3, 'copper', 'x', -.6, 0, 0, g);
    cyl(.72, .85, 'steel', 'x', .35, 0, 0, g, 8); cyl(.75, .1, 'chrome', 'x', .12, 0, 0, g, 28); cyl(.75, .1, 'chrome', 'x', .58, 0, 0, g, 28);
    boltRing(g, 'x', .8, .5, 6);
    g.add(spin); spin.position.x = .98; cyl(.2, .4, 'chrome', 'x', 0, 0, 0, spin, 8); box(.14, .5, .14, 'chrome', .1, 0, 0, spin);
  } else if (type === 'pneumo' || type === 'hydro') {
    const hy = type === 'hydro', r = hy ? .42 : .32;
    cyl(r, 1.7, hy ? 'dark' : 'alu', 'z', 0, 0, -.25, g);
    cyl(r + .07, .16, 'black', 'z', 0, 0, .58, g); cyl(r + .07, .16, 'black', 'z', 0, 0, -1.08, g);
    g.add(arm); U.rod = arm; cyl(.14, 1.2, 'chrome', 'z', 0, 0, .9, arm, 10); cyl(.22, .2, 'steel', 'x', 0, 0, 1.5, arm);
    if (hy) { box(.75, .7, .8, 'yellow', .8, -.05, -.6, g); cyl(.3, .5, 'black', 'z', .8, -.05, .05, g); }
    else { const tank = cyl(.44, 1.4, 'red', 'z', .85, .08, -.35, g); tank.castShadow = true; const s1 = new T.Mesh(new T.SphereGeometry(.44, 18, 12), mat('red')); s1.position.set(.85, .08, .35); g.add(s1); const s2 = s1.clone(); s2.position.z = -1.05; g.add(s2); cyl(.16, .12, 'chrome', 'y', .85, .58, -.35, g); }
    const hose = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, r, -.9), V(.3, r + .4, -.8), V(.8, .45, -.7)]), 14, .07, 8), mat(hy ? 'black' : 'blue')); g.add(hose);
  } else if (type === 'wheel') {
    g.add(spin);
    cyl(1, .72, 'rubber', 'x', 0, 0, 0, spin, 30);
    cyl(.62, .76, 'alu', 'x', 0, 0, 0, spin, 24); cyl(.45, .8, 'dark', 'x', 0, 0, 0, spin, 20);
    cyl(.18, .9, 'chrome', 'x', 0, 0, 0, spin, 6);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; const b = box(.74, .09, .18, 'black', 0, Math.cos(a) * 1.0, Math.sin(a) * 1.0, spin); b.rotation.x = a; }
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; cyl(.07, .84, 'chrome', 'x', 0, Math.cos(a) * .32, Math.sin(a) * .32, spin, 6); }
  } else if (type === 'track') {
    const R = .85, hl = 2.1;
    [-hl, 0, hl].forEach(z => { const w = new T.Group(); w.position.z = z; cyl(R * .82, .55, 'dark', 'x', 0, 0, 0, w); cyl(.22, .8, 'chrome', 'x', 0, 0, 0, w, 6); box(.62, 1.15, .14, 'steel', 0, 0, 0, w); g.add(w); (U.wheels || (U.wheels = [])).push(w); });
    box(.3, .5, hl * 2, 'steel', 0, 0, 0, g);
    const links = [], per = hl * 4 + 2 * Math.PI * R;
    for (let i = 0; i < 40; i++) { const l = box(.85, .17, per / 40 * .82, 'rubber', 0, 0, 0, g); links.push(l); }
    U.setTrack = function (off) {
      for (let i = 0; i < links.length; i++) {
        let d = ((i / links.length * per + off) % per + per) % per; const l = links[i];
        if (d < 2 * hl) { l.position.set(0, R, -hl + d); l.rotation.x = 0; }
        else if (d < 2 * hl + Math.PI * R) { const a = (d - 2 * hl) / R; l.position.set(0, Math.cos(a) * R, hl + Math.sin(a) * R); l.rotation.x = a; }
        else if (d < 4 * hl + Math.PI * R) { l.position.set(0, -R, hl - (d - 2 * hl - Math.PI * R)); l.rotation.x = Math.PI; }
        else { const a = (d - 4 * hl - Math.PI * R) / R + Math.PI; l.position.set(0, Math.cos(a) * R, -hl + Math.sin(a) * R); l.rotation.x = a; }
      }
    };
    U.setTrack(0);
  } else if (type === 'vspinner') {
    g.add(spin); toothDisk(spin, 1.3, .4, 2, 'x');
    [-.52, .52].forEach(x => { box(.22, .5, 2.0, 'steel', x, 0, -.85, g); cyl(.26, .26, 'dark', 'x', x, 0, 0, g); });
    box(1.26, .5, .25, 'dark', 0, 0, -1.8, g); cyl(.1, 1.45, 'chrome', 'x', 0, 0, 0, g, 8);
  } else if (type === 'hsaw') {
    g.add(spin); toothDisk(spin, 1.6, .2, 8, 'y');
    cyl(.22, .9, 'chrome', 'y', 0, -.45, 0, g); box(.7, .25, .7, 'dark', 0, -.85, 0, g); box(.45, .22, 1.8, 'steel', 0, -.85, -.9, g);
  } else if (type === 'drum') {
    g.add(spin);
    cyl(.75, 3.0, 'dark', 'x', 0, 0, 0, spin, 26); cyl(.78, .2, 'hazard', 'x', 0, 0, 0, spin, 26);
    for (let i = 0; i < 8; i++) { const h = new T.Group(); h.rotation.x = i * 2.36; box(.34, .38, .46, 'chrome', -1.25 + i * .357, .88, 0, h); spin.add(h); }
    [-1.7, 1.7].forEach(x => { box(.24, .7, 1.8, 'steel', x, 0, -.75, g); cyl(.3, .3, 'chrome', 'x', x, 0, 0, g, 8); });
  } else if (type === 'drill') {
    cyl(.75, .6, 'steel', 'z', 0, 0, .2, g); boltRing(g, 'z', .52, .62, 8);
    g.add(spin);
    cyl(.68, 2.2, 'chrome', 'z', 0, 0, 1.6, spin, 18, .02);
    for (let i = 0; i < 26; i++) { const t = i / 26, a = t * 17, r = .7 * (1 - t) + .06; const b = box(.34 * (1 - t) + .1, .12, .12, 'dark', Math.cos(a) * r, Math.sin(a) * r, .55 + t * 2.1, spin); b.rotation.z = a + Math.PI / 2; }
  } else if (type === 'flipper') {
    cyl(.16, 5.4, 'chrome', 'x', 0, 0, 0, g, 10);
    g.add(arm);
    [-1.85, 1.85].forEach(x => {
      box(1.5, .16, 2.1, 'steel', x, .02, 1.05, arm);
      const lip = box(1.5, .07, .6, 'titan', x, -.05, 2.35, arm); lip.rotation.x = .2;
      box(1.5, .17, .3, 'hazard', x, .03, 1.85, arm);
      box(.14, .3, 1.6, 'dark', x, .16, .85, arm);
    });
    box(5.2, .2, .3, 'dark', 0, .05, .35, arm);
  } else if (type === 'hammer') {
    box(1.4, .6, .8, 'steel', 0, -.2, 0, g); cyl(.3, 1.7, 'chrome', 'x', 0, .05, 0, g, 12);
    g.add(arm);
    box(.34, 3.0, .42, 'dark', 0, 1.5, 0, arm); box(.4, .9, .48, 'hazard', 0, 2.3, 0, arm);
    box(1.3, .8, 1.0, 'steel', 0, 3.05, 0, arm);
    const tip = cyl(.34, .8, 'chrome', 'z', 0, 3.05, .8, arm, 10, .02); tip.castShadow = true;
    arm.rotation.x = -.45;
  } else if (type === 'claw') {
    box(1.7, .9, .7, 'steel', 0, 0, 0, g); cyl(.22, 2.0, 'chrome', 'x', 0, 0, .25, g, 10);
    const lower = new T.Group(); g.add(lower); lower.position.z = .25; g.add(arm); arm.position.z = .25; U.lower = lower;
    [[arm, 1], [lower, -1]].forEach(a => {
      [-.55, .55].forEach(x => {
        const s1 = box(.24, .3, 1.4, 'yellow', x, a[1] * .4, .6, a[0]); s1.rotation.x = -a[1] * .42;
        const s2 = box(.24, .26, 1.1, 'yellow', x, a[1] * .45, 1.65, a[0]); s2.rotation.x = a[1] * .34;
        const tooth = box(.18, .5, .2, 'chrome', x, a[1] * .08, 2.1, a[0]); tooth.rotation.x = .2 * a[1];
      });
      box(1.3, .16, .16, 'dark', 0, a[1] * .55, 1.15, a[0]);
    });
    arm.rotation.x = -.35; lower.rotation.x = .35;
  } else if (type === 'lipo' || type === 'lifepo') {
    const big = type === 'lifepo';
    box(big ? 2.4 : 2.2, big ? 1.15 : .85, big ? 1.5 : 1.3, big ? 'green' : 'blue', 0, 0, 0, g);
    box(.5, big ? 1.19 : .89, big ? 1.54 : 1.34, 'yellow', -.3, 0, 0, g);
    box(.18, big ? 1.22 : .92, big ? 1.56 : 1.36, 'black', .65, 0, 0, g);
    cyl(.16, .3, 'red', 'y', .25, big ? .7 : .55, .3, g, 10); cyl(.16, .3, 'black', 'y', .25, big ? .7 : .55, -.3, g, 10);
    cyl(.09, .36, 'copper', 'y', .25, big ? .72 : .57, .3, g, 8); cyl(.09, .36, 'copper', 'y', .25, big ? .72 : .57, -.3, g, 8);
  } else if (type === 'esc') {
    box(1.35, .14, 1.05, 'pcb', 0, 0, 0, g);
    for (let i = 0; i < 7; i++) box(.07, .3, .6, 'alu', -.45 + i * .11, .22, -.1, g);
    [.3, .52].forEach(x => cyl(.11, .38, 'black', 'y', x, .26, -.3, g, 10));
    [-.42, -.14, .14, .42].forEach(x => box(.2, .2, .18, 'copper', x, .14, .43, g));
    const led = new T.Mesh(new T.SphereGeometry(.09, 10, 8), mat('led').clone()); led.position.set(.45, .14, .2); g.add(led); U.led = led;
  }
  U.spin = spin; U.arm = arm; U.type = type;
  return g;
};

/* ------------------------------ Геометрия ------------------------------ */
function quadGeo(p) {
  const n = V().subVectors(p[1], p[0]).cross(V().subVectors(p[2], p[0]));
  if (n.lengthSq() < 1e-6 && p[3]) n.subVectors(p[2], p[0]).cross(V().subVectors(p[3], p[0]));
  const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
  const uv = v => ax > ay && ax > az ? [v.z * .35, v.y * .35] : ay > az ? [v.x * .35, v.z * .35] : [v.x * .35, v.y * .35];
  const order = p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
  const pos = [], uvs = [];
  order.forEach(i => { pos.push(p[i].x, p[i].y, p[i].z); uvs.push(...uv(p[i])); });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  return g;
}
function polyArea(p) {
  let a = 0;
  for (let i = 1; i < p.length - 1; i++) a += V().subVectors(p[i], p[0]).cross(V().subVectors(p[i + 1], p[0])).length() / 2;
  return a;
}
function bar(a, b, r, m, square) {
  const d = V().subVectors(b, a), len = d.length() || .01;
  const geo = square ? new T.BoxGeometry(r * 2, len, r * 2) : new T.CylinderGeometry(r, r, len, 10);
  const me = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m);
  me.position.copy(a).addScaledVector(d, .5);
  me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  me.castShadow = true;
  return me;
}
RB.bar = bar;
function segDist(p, a, b) {
  const ab = V().subVectors(b, a); const t = clamp(V().subVectors(p, a).dot(ab) / (ab.lengthSq() || 1), 0, 1);
  return p.distanceTo(V().copy(a).addScaledVector(ab, t));
}
/* расстояние от точки до корпуса (0 — внутри) */
RB.hullDistance = function (hull, p) {
  if (!hull) return 99;
  const P3 = hull.pts;
  const zR = P3[0][2], zM = P3[4][2], zF = P3[8][2];
  const z = clamp(p.z, zR, zF);
  const s = z < zM ? 0 : 1;
  const t = clamp((z - P3[s * 4][2]) / ((P3[s * 4 + 4][2] - P3[s * 4][2]) || 1), 0, 1);
  const L = c => [0, 1, 2].map(k => P3[s * 4 + c][k] * (1 - t) + P3[s * 4 + 4 + c][k] * t);
  const c0 = L(0), c1 = L(1), c2 = L(2), c3 = L(3);
  const yb = (c0[1] + c1[1]) / 2, yt = (c2[1] + c3[1]) / 2;
  const u = clamp((p.y - yb) / ((yt - yb) || 1), 0, 1);
  const xl = c0[0] + (c3[0] - c0[0]) * u, xr = c1[0] + (c2[0] - c1[0]) * u;
  const dx = Math.max(0, p.x - Math.max(xl, xr), Math.min(xl, xr) - p.x);
  const dy = Math.max(0, p.y - Math.max(yt, yb), Math.min(yt, yb) - p.y);
  const dz = Math.abs(p.z - z);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
};

function partPoint(p, lx, ly, lz) {
  return V(lx * p.s, ly * p.s, lz * p.s).applyEuler(new T.Euler(p.rot[0] * D2R, p.rot[1] * D2R, p.rot[2] * D2R)).add(V(...p.pos));
}
RB.partPoint = partPoint;
RB.shaftPoint = function (p) {
  const k = RB.PARTS[p.type].kind;
  if (k === 'actuator') return partPoint(p, 0, 0, 1.5);
  return partPoint(p, p.type === 'planetary' ? 1.05 : .95, 0, 0);
};
RB.partMass = function (p) {
  return RB.PARTS[p.type].mass * Math.pow(p.s, 2.2) + RB.MOUNTS[p.mount || 2].mass;
};
RB.canLink = function (from, to) {
  const a = RB.PARTS[from.type], b = RB.PARTS[to.type];
  if (a.kind === 'actuator') return !!b.arm;
  if (a.kind !== 'motor') return false;
  if (b.arm) return from.type === 'planetary';
  return b.kind === 'wheel' || !!b.spin;
};
RB.linkDistance = (from, to) => RB.shaftPoint(from).distanceTo(V(...to.pos));
RB.linkLimit = (link, from, to) => RB.LINKS[link].max + (RB.PARTS[from.type].kind === 'actuator' ? 2.2 : 0) + (to.type === 'track' ? 1.5 : 0) + Math.max(0, to.s - 1) * 1.5;

/* ------------------------------ КОМПИЛЯТОР МАШИНЫ ------------------------------ */
function Machine(design, opts) {
  opts = opts || {};
  const d = this.d = RB.clone(design);
  this.root = new T.Group(); this.tilt = new T.Group(); this.body = new T.Group();
  this.root.add(this.tilt); this.tilt.add(this.body);
  this.comps = []; this.byId = {}; this.faces = []; this.links = []; this.wires = []; this.struct = [];
  this.firedEvents = [];
  this.buildHull(opts);
  this.buildStruct();
  this.buildParts();
  this.buildLinks();
  this.buildWires();
  this.analyze();
  this.coreMax = this.core = 220 + Math.min(150, this.stats.armorHp * .12) + this.stats.mass * .6;
  this.current = 0;
  this.setLid(d.lid);
}
Machine.prototype.buildHull = function (opts) {
  const h = this.d.hull;
  this.lidGroup = new T.Group(); this.body.add(this.lidGroup);
  this.hullGroup = new T.Group(); this.body.add(this.hullGroup);
  this.frameGroup = new T.Group(); this.body.add(this.frameGroup);
  if (!h) return;
  const pv = h.pts.map(a => V(...a));
  const hinge = V().addVectors(pv[2], pv[3]).multiplyScalar(.5);
  this.hinge = hinge; this.lidGroup.position.copy(hinge);
  Object.keys(RB.FACES).forEach(k => {
    const f = h.faces[k], idx = RB.FACES[k], pts = idx.map(i => pv[i]);
    const m = RB.MATERIALS[f.mat];
    const area = polyArea(pts);
    const rec = { key: k, mat: f.mat, th: f.th, area, mass: area / 100 * m.dens * f.th / 1000, center: pts.reduce((a, p) => a.add(p), V()).multiplyScalar(.25), alive: f.mat !== 'none', mesh: null };
    rec.hp = rec.maxHp = m.hp * f.th;
    if (rec.alive) {
      const top = k.startsWith('top');
      const me = new T.Mesh(quadGeo(top ? pts.map(p => p.clone().sub(hinge)) : pts), plateMat(f.mat));
      me.castShadow = f.mat !== 'poly'; me.receiveShadow = true;
      me.userData.faceKey = k;
      /* заклёпки по углам листа */
      pts.forEach(p => {
        const q = p.clone().lerp(rec.center, .1); if (top) q.sub(hinge);
        const bolt = new T.Mesh(GC.bolt || (GC.bolt = new T.SphereGeometry(.09, 8, 6)), mat('dark'));
        bolt.position.copy(q); me.add(bolt);
      });
      (top ? this.lidGroup : this.hullGroup).add(me);
      rec.mesh = me;
    }
    this.faces.push(rec);
  });
  /* рёбра каркаса со сварными швами */
  this.edgeMeshes = EDGES.map(e => {
    const m = bar(pv[e[0]], pv[e[1]], .09, 'weld');
    this.frameGroup.add(m); return m;
  });
  /* крышка по умолчанию следует за верхними рёбрами */
};
Machine.prototype.buildStruct = function () {
  this.d.struct.forEach(s => {
    const pts = s.pts.map(a => V(...a)), g = new T.Group();
    let mass = 0;
    const m = RB.MATERIALS[s.mat || 'steel'];
    if (s.type === 'plate') {
      const me = new T.Mesh(quadGeo(pts), plateMat(s.mat || 'steel')); me.castShadow = true; me.receiveShadow = true; g.add(me);
      for (let i = 0; i < pts.length; i++) g.add(bar(pts[i], pts[(i + 1) % pts.length], .05, 'weld'));
      mass = polyArea(pts) / 100 * m.dens * (s.th || 3) / 1000;
    } else {
      const sq = s.type === 'beam';
      g.add(bar(pts[0], pts[1], sq ? .2 : .17, s.mat === 'poly' ? 'alu' : (s.mat || 'steel'), sq));
      pts.forEach(p => { const k = new T.Mesh(new T.SphereGeometry(.23, 10, 8), mat('weld')); k.position.copy(p); g.add(k); });
      mass = pts[0].distanceTo(pts[1]) * (sq ? .45 : .28) * (m.dens / 7850);
    }
    g.traverse(o => o.userData.structId = s.id);
    this.body.add(g);
    this.struct.push({ data: s, pts, group: g, mass, alive: true, hp: m.hp * (s.th || 4) * 1.2, center: pts.reduce((a, p) => a.add(p), V()).multiplyScalar(1 / pts.length) });
  });
};
Machine.prototype.anchored = function (p) {
  const pos = V(...p.pos), def = RB.PARTS[p.type];
  if (def.kind === 'wheel' && this.d.links.some(l => l.to === p.id)) { if (RB.hullDistance(this.d.hull, pos) < 2.2 * p.s + .4) return true; }
  const reach = def.kind === 'weapon' ? 2.2 * p.s + .2 : 1.2 * p.s + .2;
  if (RB.hullDistance(this.d.hull, pos) <= reach) return true;
  return this.struct.some(s => {
    if (s.pts.length === 2) return segDist(pos, s.pts[0], s.pts[1]) <= reach;
    return s.center.distanceTo(pos) <= reach + 1.2 || s.pts.some((q, i) => segDist(pos, q, s.pts[(i + 1) % s.pts.length]) <= reach);
  });
};
Machine.prototype.buildParts = function () {
  this.d.parts.forEach(p => {
    const def = RB.PARTS[p.type];
    const mesh = RB.buildPart(p.type);
    mesh.position.set(...p.pos);
    mesh.rotation.set(p.rot[0] * D2R, p.rot[1] * D2R, p.rot[2] * D2R);
    mesh.scale.setScalar(p.s);
    mesh.traverse(o => o.userData.partId = p.id);
    this.body.add(mesh);
    const anchored = this.anchored(p);
    const mk = RB.MOUNTS[p.mount || 2].k * (anchored ? 1 : .3);
    const c = { id: p.id, p, def, kind: def.kind, mesh, anchored, alive: true, hp: def.hp * (.6 + .4 * p.s), maxHp: def.hp * (.6 + .4 * p.s), mountHp: 55 * mk, spin: 0, angle: 0, cool: 0, heat: 0, sig: 0, held: false, speed: 0, fireT: 0, local: V(...p.pos) };
    this.comps.push(c); this.byId[p.id] = c;
  });
};
Machine.prototype.buildLinks = function () {
  this.d.links.forEach(l => {
    const a = this.byId[l.from], b = this.byId[l.to];
    if (!a || !b) return;
    const s = RB.shaftPoint(a.p), t = V(...b.p.pos);
    const dist = s.distanceTo(t);
    const valid = RB.canLink(a.p, b.p) && dist <= RB.linkLimit(l.type, a.p, b.p) + .01;
    const g = new T.Group(); this.body.add(g);
    const rec = { data: l, group: g, a, b, valid, alive: true, hp: RB.LINKS[l.type].hp, spinners: [], exposed: false, dist, s, t };
    const act = a.kind === 'actuator';
    const mid = s.clone().lerp(t, .7);
    rec.exposed = l.type !== 'direct' && !!b.def.spin && RB.hullDistance(this.d.hull, mid) > .15;
    if (act) {
      g.add(bar(s, partPoint(b.p, 0, .1, .8), .11, 'chrome'));
    } else if (l.type === 'direct') {
      g.add(bar(s, t, .14, valid ? 'chrome' : 'red'));
    } else {
      /* шкивы/шестерни */
      const dir = V().subVectors(t, s);
      const axis = V(1, 0, 0);
      const side = V().crossVectors(dir, axis); if (side.lengthSq() < .01) side.set(0, 1, 0); side.normalize();
      const r1 = clamp(.34 / Math.sqrt(l.ratio), .2, .6), r2 = clamp(.34 * Math.sqrt(l.ratio), .2, .65);
      const wheelAt = (pos, r, gear) => {
        const w = new T.Group(); w.position.copy(pos);
        cyl(r, .24, gear ? 'steel' : 'alu', 'x', 0, 0, 0, w);
        cyl(r * .35, .34, 'chrome', 'x', 0, 0, 0, w, 6);
        if (gear) { const n = Math.max(8, Math.round(r * 30)); for (let i = 0; i < n; i++) { const a2 = i / n * 6.283; const bx = box(.22, .12, .1, 'steel', 0, Math.cos(a2) * (r + .04), Math.sin(a2) * (r + .04), w); bx.rotation.x = a2; } }
        else box(.27, r * 1.5, .08, 'black', 0, 0, 0, w);
        g.add(w); rec.spinners.push(w); return w;
      };
      if (l.type === 'belt') {
        /* смещаем ремень на плоскость вала, чтобы он не проходил сквозь шкивы */
        const bm = new T.MeshStandardMaterial({ map: tex('beltx').clone(), roughness: .85 });
        bm.map.needsUpdate = true; bm.map.repeat.set(1, Math.max(2, dist * 2.5)); rec.beltMap = bm.map;
        wheelAt(s, r1, false); wheelAt(t, r2, false);
        g.add(bar(s.clone().addScaledVector(side, r1), t.clone().addScaledVector(side, r2), .07, bm, true));
        g.add(bar(s.clone().addScaledVector(side, -r1), t.clone().addScaledVector(side, -r2), .07, bm, true));
        g.add(bar(s.clone(), a.local.clone().lerp(s, .7), .09, 'chrome'));
      } else {
        const n = Math.max(2, Math.ceil(dist / .85) + 1);
        for (let i = 0; i < n; i++) wheelAt(s.clone().lerp(t, i / (n - 1)), dist / (n - 1) / 2, true);
      }
    }
    g.traverse(o => o.userData.linkId = l.id);
    this.links.push(rec);
  });
};
Machine.prototype.terminal = function (c) {
  const k = c.kind;
  if (k === 'battery') return partPoint(c.p, .25, .75, 0);
  if (k === 'esc') return partPoint(c.p, 0, .2, .43);
  if (k === 'actuator') return partPoint(c.p, 0, .35, -1.1);
  return partPoint(c.p, -.75, .3, 0);
};
Machine.prototype.buildWires = function () {
  this.d.wires.forEach(w => {
    let a = this.byId[w.a], b = this.byId[w.b]; if (!a || !b) return;
    const p1 = this.terminal(a), p2 = this.terminal(b);
    const way = (w.way || []).map(q => V(...q));
    const pts = [p1];
    if (!way.length) { const m = p1.clone().lerp(p2, .5); m.y = Math.max(p1.y, p2.y) + .35 + Math.random() * .1; pts.push(p1.clone().add(V(0, .3, 0)), m, p2.clone().add(V(0, .3, 0))); }
    else pts.push(...way);
    pts.push(p2);
    const G = RB.WIRES[w.g];
    const curve = new T.CatmullRomCurve3(pts, false, 'centripetal');
    const len = curve.getLength();
    const power = a.kind === 'battery' || b.kind === 'battery';
    let m;
    if (w.g === 'arm') { const t = tex('armor').clone(); t.needsUpdate = true; t.repeat.set(len * 2, 1); m = new T.MeshStandardMaterial({ map: t, metalness: .8, roughness: .35 }); }
    else m = new T.MeshStandardMaterial({ color: power ? 0xb0261d : (w.g === '8' ? 0xc99b12 : 0x1f62a8), roughness: .45, metalness: .15 });
    const mesh = new T.Mesh(new T.TubeGeometry(curve, Math.max(16, len * 8 | 0), G.r, 8), m);
    mesh.userData.wireId = w.id; mesh.castShadow = true;
    this.body.add(mesh);
    [p1, p2].forEach(p => { const lug = new T.Mesh(new T.SphereGeometry(G.r * 1.7, 8, 6), mat('copper')); lug.position.copy(p); mesh.add(lug); });
    this.wires.push({ data: w, a, b, mesh, curve, len, alive: true, hp: G.hp, heat: 0, amps: 0, cap: G.cap, samples: curve.getPoints(10) });
  });
};
Machine.prototype.dispose = function () {
  this.root.traverse(o => { if (o.geometry && o.geometry !== GC.bolt) o.geometry.dispose(); });
  this.wires.forEach(w => w.mesh.material.dispose());
  if (this.root.parent) this.root.parent.remove(this.root);
};
Machine.prototype.setLid = function (mode) {
  this.lidMode = mode;
  if (this.lidGroup) {
    this.lidGroup.visible = mode !== 'off';
    this.lidGroup.rotation.x = mode === 'open' ? -1.9 : 0;
  }
};

/* --------- расчёт массы, ЦТ, предупреждений --------- */
Machine.prototype.analyze = function () {
  const d = this.d, items = [];
  let armorHp = 0;
  this.faces.forEach(f => { if (f.alive) { items.push([f.mass, f.center]); armorHp += f.maxHp; } });
  if (d.hull) { let l = 0; EDGES.forEach(e => l += V(...d.hull.pts[e[0]]).distanceTo(V(...d.hull.pts[e[1]]))); items.push([l * .07, this.faces.reduce((a, f) => a.add(f.center), V()).multiplyScalar(1 / this.faces.length)]); }
  this.struct.forEach(s => { items.push([s.mass, s.center]); armorHp += s.hp * .4; });
  this.comps.forEach(c => items.push([RB.partMass(c.p), c.local]));
  this.wires.forEach(w => items.push([w.len * RB.WIRES[w.data.g].mass, w.curve.getPoint(.5)]));
  let mass = 0; const com = V();
  items.forEach(i => { mass += i[0]; com.addScaledVector(i[1], i[0]); });
  if (mass) com.multiplyScalar(1 / mass);

  /* габариты: корпус, балки, колёса */
  const mn = V(1e9, 1e9, 1e9), mx = V(-1e9, -1e9, -1e9);
  const add = (p, r) => { mn.min(p.clone().addScalar(-(r || 0))); mx.max(p.clone().addScalar(r || 0)); };
  if (d.hull) d.hull.pts.forEach(p => add(V(...p)));
  this.struct.forEach(s => s.pts.forEach(p => add(p, .2)));
  const wheels = this.comps.filter(c => c.kind === 'wheel');
  wheels.forEach(c => { const R = c.def.R * c.p.s; mn.y = Math.min(mn.y, c.local.y - R); mx.y = Math.max(mx.y, c.local.y + R); mn.x = Math.min(mn.x, c.local.x - .4); mx.x = Math.max(mx.x, c.local.x + .4); mn.z = Math.min(mn.z, c.local.z - R); mx.z = Math.max(mx.z, c.local.z + R); });
  if (mn.x > 1e8) { this.comps.forEach(c => add(c.local, .8)); }
  if (mn.x > 1e8) { mn.set(-1, 0, -1); mx.set(1, 1, 1); }
  this.bmin = mn; this.bmax = mx;
  this.centerY = (mn.y + mx.y) / 2; this.halfH = (mx.y - mn.y) / 2;
  this.radius = Math.max(1.5, ((mx.x - mn.x) + (mx.z - mn.z)) / 4 * .95);
  wheels.forEach(c => {
    const R = c.def.R * c.p.s;
    c.R = R;
    c.ground = c.local.y - R <= mn.y + .22;
    c.groundInv = c.local.y + R >= mx.y - .3;
  });

  const grounded = wheels.filter(c => c.ground);
  let halfTrack = 0, zf = -1e9, zr = 1e9;
  grounded.forEach(c => { halfTrack += Math.abs(c.local.x); const ext = c.p.type === 'track' ? 2.1 * c.p.s : 0; zf = Math.max(zf, c.local.z + ext); zr = Math.min(zr, c.local.z - ext); });
  halfTrack = grounded.length ? halfTrack / grounded.length : (mx.x - mn.x) / 2;
  const comH = Math.max(.3, com.y - mn.y);
  const front = grounded.length && zf > zr ? clamp((com.z - zr) / (zf - zr), 0, 1) : .5;
  const left = clamp(.5 + com.x / (2 * Math.max(.5, halfTrack)), 0, 1);
  const tipAccel = 46 * halfTrack / comH;

  /* электрика */
  const warn = [];
  const bats = this.comps.filter(c => c.kind === 'battery');
  const escs = this.comps.filter(c => c.kind === 'esc');
  escs.forEach(e => {
    e.batWire = this.wires.find(w => (w.a === e && w.b.kind === 'battery') || (w.b === e && w.a.kind === 'battery'));
    e.bat = e.batWire ? (e.batWire.a === e ? e.batWire.b : e.batWire.a) : null;
  });
  const movers = this.comps.filter(c => c.kind === 'motor' || c.kind === 'actuator');
  movers.forEach(m => {
    m.wire = this.wires.find(w => (w.a === m && w.b.kind === 'esc') || (w.b === m && w.a.kind === 'esc'));
    m.esc = m.wire ? (m.wire.a === m ? m.wire.b : m.wire.a) : null;
    m.outs = this.links.filter(l => l.a === m && l.valid);
  });
  wheels.forEach(c => c.drive = this.links.find(l => l.b === c && l.valid) || null);
  this.comps.filter(c => c.kind === 'weapon').forEach(c => c.drive = this.links.find(l => l.b === c && l.valid) || null);
  const powered = m => m && m.esc && m.esc.bat && m.esc.p.keys.length;
  let peak = 0;
  movers.forEach(m => { if (powered(m)) peak += m.def.amps; });
  const maxA = bats.reduce((a, b) => a + b.def.maxA, 0);

  if (!bats.length) warn.push(['bad', 'Нет аккумулятора: машина обесточена']);
  if (!escs.length) warn.push(['bad', 'Нет контроллера ESC: управлять нечем']);
  escs.forEach(e => {
    if (!e.bat) warn.push(['bad', 'ESC без провода от АКБ']);
    if (!e.p.keys.length) warn.push(['bad', 'ESC без назначенной клавиши']);
  });
  movers.forEach(m => {
    const n = m.def.name;
    if (!m.esc) warn.push(['bad', n + ': не подведён провод от ESC']);
    if (!m.outs.length) warn.push(['mid', n + ': вал ни с чем не соединён']);
    [m.wire, m.esc && m.esc.batWire].forEach(w => { if (w && m.def.amps > w.cap) warn.push(['bad', n + ': ' + RB.WIRES[w.data.g].name + ' перегреется (' + m.def.amps + ' А > ' + w.cap + ' А)']); });
  });
  escs.forEach(e => { const load = movers.filter(m => m.esc === e).reduce((a, m) => a + m.def.amps, 0); if (load > e.def.rating) warn.push(['mid', 'ESC перегружен: ' + load + ' А при лимите 90 А']); });
  if (bats.length && peak > maxA) warn.push(['mid', 'Пиковый ток ' + peak + ' А выше отдачи АКБ: будет просадка']);
  this.links.forEach(l => {
    if (!l.valid) warn.push(['bad', RB.LINKS[l.data.type].name + ' слишком длинный (' + l.dist.toFixed(1) + ') и не передаёт момент']);
    if (l.exposed && l.data.type === 'belt') warn.push(['mid', 'Открытый ремень на оружие: в бою его могут перебить']);
  });
  let driven = 0;
  wheels.forEach(c => {
    if (!c.drive) return;
    if (!c.ground) warn.push(['mid', 'Ведущее колесо не касается пола (корпус ниже)']);
    else if (powered(c.drive.a)) driven++;
  });
  const free = wheels.filter(c => !c.drive).length;
  if (free) warn.push(['mid', 'Колёс без привода: ' + free]);
  if (!driven) warn.push(['bad', 'Нет ни одного запитанного ведущего колеса']);
  this.comps.filter(c => c.kind === 'weapon').forEach(c => { if (!c.drive) warn.push(['mid', c.def.name + ': нет привода']); });
  const loose = this.comps.filter(c => !c.anchored).length;
  if (loose) warn.push(['bad', 'Не закреплено на раме деталей: ' + loose + ' (отлетят от первого удара)']);
  const weak = this.comps.filter(c => c.p.mount === 1).length;
  if (weak) warn.push(['mid', 'Деталей на слабых хомутах: ' + weak]);
  if (grounded.length && (comH > halfTrack * .75)) warn.push(['mid', 'Высокий центр тяжести: возможен переворот на вираже']);
  if (mass > RB.WEIGHT_LIMIT) warn.push(['bad', 'Перевес: ' + mass.toFixed(1) + ' кг при лимите 110 кг']);
  if (!wheels.some(c => c.groundInv) && !this.comps.some(c => c.p.type === 'flipper' || c.p.type === 'hammer')) warn.push(['mid', 'Перевёрнутой машине нечем встать']);

  this.halfTrack = Math.max(1, halfTrack);
  this.stats = { mass, com, comH, front, left, tipAccel, peak, maxA, warn: warn.filter((w, i) => warn.findIndex(x => x[1] === w[1]) === i), driven, armorHp, weapons: this.comps.filter(c => c.kind === 'weapon' && c.drive && powered(c.drive.a)).length };
};

/* --------- электрика и механика за один шаг --------- */
Machine.prototype.step = function (dt, cmd) {
  cmd = cmd || { ws: 0, ad: 0 };
  let total = 0, motorLoad = 0, pitch = 0, maxSpin = 0;
  const fired = this.firedEvents = [];
  this.wires.forEach(w => w.amps = 0);
  this.comps.forEach(c => { if (c.kind === 'esc') c.amps = 0; });
  this.comps.forEach(m => {
    if (m.kind !== 'motor' && m.kind !== 'actuator') return;
    let sig = 0;
    const e = m.esc;
    const live = m.alive && e && e.alive && m.wire.alive && e.bat && e.bat.alive && e.batWire.alive && e.heat < 1;
    if (live) {
      const k = e.p.keys;
      const wheels = m.outs.filter(l => l.alive && l.b.alive && l.b.kind === 'wheel');
      const btn = (k.includes('LMB') && cmd.LMB) || (k.includes('RMB') && cmd.RMB) || (k.includes('SPACE') && cmd.SPACE) || (k.includes('SHIFT') && cmd.SHIFT);
      if (wheels.length) {
        const x = wheels.reduce((a, l) => a + l.b.local.x, 0) / wheels.length;
        if (k.includes('WS')) sig += cmd.ws || 0;
        if (k.includes('AD') && Math.abs(x) > .3) sig += (cmd.ad || 0) * (x > 0 ? -1 : 1);
        if (btn) sig += 1;
      } else {
        if (btn) sig = 1;
        if (k.includes('WS')) sig = Math.max(sig, Math.abs(cmd.ws || 0));
        if (k.includes('AD')) sig = Math.max(sig, Math.abs(cmd.ad || 0));
      }
      sig = clamp(sig, -1, 1);
      if (e.heat > .75) sig *= .6;
    }
    m.sig = sig;
    let amps = 0;
    if (m.kind === 'motor') {
      /* нагрузка: раскрутка оружия потребляет полный ток */
      let load = .65;
      m.outs.forEach(l => { if (l.b.def.spin && Math.abs(sig) * m.def.rpm / l.data.ratio - l.b.spin > .15) load = 1; });
      amps = Math.abs(sig) * m.def.amps * load * (m.outs.length ? 1 : .3);
    } else if (sig) amps = m.def.amps * (m.cool > 0 ? 1 : .25);
    total += amps;
    if (amps && e) { e.amps += amps; m.wire.amps += amps; e.batWire.amps += amps; }
    if (m.kind === 'motor') {
      motorLoad += Math.abs(sig); pitch = Math.max(pitch, Math.abs(sig) * m.def.rpm);
      if (m.mesh.userData.spin) m.spinPhase = (m.spinPhase || 0) + sig * m.def.rpm * dt * 22;
      if (m.alive) m.mesh.userData.spin.rotation.x = m.spinPhase || 0;
    } else {
      m.cool = Math.max(0, m.cool - dt);
      if (sig && !m.was && m.cool <= 0) {
        m.cool = m.def.cool;
        m.outs.forEach(l => { if (l.alive && l.b.alive) { l.b.fireT = .001; l.b.power = m.def.power; l.b.hitDone = false; fired.push(l.b); } });
        fired.hiss = true;
      }
      m.was = !!sig;
      m.mesh.userData.rod.position.z = m.cool > m.def.cool - .45 ? .45 : 0;
    }
  });
  /* колёса и оружие */
  this.comps.forEach(c => {
    if (!c.alive || (c.kind !== 'wheel' && c.kind !== 'weapon')) return;
    const l = c.drive, ok = l && l.alive && l.a.alive;
    const m = ok ? l.a : null;
    if (c.kind === 'wheel') {
      const tgt = m ? m.sig * m.def.rpm / l.data.ratio : 0;
      c.torque = m ? m.def.torque * l.data.ratio / Math.max(1, m.outs.length) : 0;
      c.speed += clamp(tgt - c.speed, -dt * 5, dt * 5);
      c.angle += c.speed * 14 / c.R * dt;
      if (c.p.type === 'track') { c.mesh.userData.setTrack(c.angle * .85); c.mesh.userData.wheels.forEach(w => w.rotation.x = c.angle); }
      else c.mesh.userData.spin.rotation.x = c.angle;
    } else if (c.def.spin) {
      const tgt = m ? Math.abs(m.sig) * m.def.rpm / l.data.ratio : 0;
      const inertia = c.def.mass * c.p.s * c.p.s;
      const rate = m ? m.def.torque * l.data.ratio * 7 / inertia : 0;
      if (tgt > c.spin) c.spin = Math.min(tgt, c.spin + rate * dt);
      else c.spin = Math.max(tgt, c.spin - dt * .22);
      c.angle += c.spin * dt * 26;
      const s = c.mesh.userData.spin;
      if (c.p.type === 'hsaw') s.rotation.y = c.angle; else if (c.p.type === 'drill') s.rotation.z = c.angle; else s.rotation.x = c.angle;
      maxSpin = Math.max(maxSpin, c.spin);
    } else {
      const ud = c.mesh.userData, t = c.p.type;
      let k = 0;
      if (m && m.kind === 'motor') { /* мотор-редуктор качает рычаг пока нажата кнопка */
        const on = Math.abs(m.sig) > .1;
        if (on && !c.was) { c.fireT = .001; c.power = .8 * l.data.ratio; c.hitDone = false; fired.push(c); }
        c.was = on;
      }
      if (c.fireT > 0) {
        c.fireT += dt;
        const dur = (m && m.def.cool > 2) || (m && m.kind === 'motor') ? 1.3 : .8;
        const up = dur > 1 ? .28 : .09;
        k = c.fireT < up ? c.fireT / up : c.fireT < dur * .55 ? 1 : Math.max(0, 1 - (c.fireT - dur * .55) / (dur * .45));
        if (c.fireT > dur) c.fireT = 0;
      }
      if (t === 'claw') { const hold = m && Math.abs(m.sig) > .1; c.closed = hold; c.angle += ((hold ? 1 : 0) - c.angle) * Math.min(1, dt * 5); ud.arm.rotation.x = -.35 + c.angle * .37; ud.lower.rotation.x = .35 - c.angle * .37; }
      else if (t === 'flipper') ud.arm.rotation.x = -1.15 * k;
      else ud.arm.rotation.x = -.45 + 2.0 * k;
      c.swing = k;
    }
  });
  /* передачи */
  this.links.forEach(l => {
    if (!l.alive || !l.spinners.length) return;
    const sp = l.b.kind === 'wheel' ? l.b.speed : (l.b.spin || 0);
    l.spinners.forEach((w, i) => w.rotation.x += sp * dt * 18 * (l.data.type === 'gear' && i % 2 ? -1 : 1));
    if (l.beltMap) l.beltMap.offset.y -= sp * dt * 8;
  });
  /* нагрев */
  const bats = this.comps.filter(c => c.kind === 'battery' && c.alive);
  const maxA = bats.reduce((a, b) => a + b.def.maxA, 0);
  this.sag = total > maxA && total > 0 ? maxA / total : 1;
  this.wires.forEach(w => {
    if (!w.alive) return;
    const r = w.amps / w.cap;
    w.heat = clamp(w.heat + (r > 1 ? (r - 1) * .45 + .06 : -.09) * dt, 0, 1);
    const h = w.heat;
    w.mesh.material.emissive.setRGB(h * h * 1.1, h * h * h * .35, 0);
    if (h >= 1) { w.alive = false; w.mesh.material.color.set(0x1a1310); w.mesh.material.map = null; w.mesh.material.needsUpdate = true; w.mesh.material.emissive.set(0x200800); fired.burn = 'Провод перегорел!'; }
  });
  this.comps.forEach(c => {
    if (c.kind !== 'esc' || !c.alive) return;
    const r = c.amps / c.def.rating;
    c.heat = clamp(c.heat + (r > 1 ? (r - 1) * .3 + .04 : r > .7 ? (r - .7) * .03 : -.08) * dt, 0, 1.01);
    const led = c.mesh.userData.led.material;
    const on = c.bat && c.bat.alive && c.batWire.alive;
    led.emissive.setHex(!on ? 0x000000 : c.heat > .7 ? 0xff3300 : 0x22ff44);
    if (c.heat >= 1) { c.alive = false; led.emissive.setHex(0); fired.burn = 'Контроллер сгорел!'; }
  });
  this.current = total; this.motorLoad = motorLoad; this.motorPitch = pitch; this.maxSpin = maxSpin;
};

/* --------- кинематика по полу --------- */
Machine.prototype.driveState = function (inverted) {
  const side = { L: { v: 0, t: 0, n: 0 }, R: { v: 0, t: 0, n: 0 } };
  let grip = 0, total = 0, track = 0;
  this.comps.forEach(c => {
    if (c.kind !== 'wheel' || !c.alive || !(inverted ? c.groundInv : c.ground)) return;
    total++;
    if (c.p.type === 'track') track++;
    if (!c.drive || !c.drive.alive || !c.drive.a.alive) return;
    const m = c.drive.a;
    if (!m.esc || !m.esc.alive || !m.wire.alive || !m.esc.bat || !m.esc.bat.alive) return;
    const s = side[c.local.x >= 0 ? 'L' : 'R'];
    s.v += c.speed * c.R * 14; s.t += c.torque / c.R; s.n++; grip++;
  });
  const vL = side.L.n ? side.L.v / side.L.n : null, vR = side.R.n ? side.R.v / side.R.n : null;
  const a = vL === null ? (vR || 0) * .35 : vL, b = vR === null ? (vL || 0) * .35 : vR;
  const accel = Math.min(track ? 34 : 26, (side.L.t + side.R.t) * 260 / Math.max(30, this.stats.mass) * (this.sag || 1));
  let v = (a + b) / 2, w = (b - a) / (this.halfTrack * 2) * (total > 4 ? .75 : 1) * .85;
  if (inverted) v = -v;
  return { v, w, accel: grip ? accel : 0, grip, track };
};

RB.compile = (design, opts) => new Machine(design, opts);

/* ------------------------------ Эффекты ------------------------------ */
RB.FX = function (scene) {
  const N = 500, geo = new T.BoxGeometry(.06, .06, .5), m = new T.MeshBasicMaterial({ color: 0xffffff });
  const inst = new T.InstancedMesh(geo, m, N); inst.frustumCulled = false; scene.add(inst);
  const parts = [], col = new T.Color(), dummy = new T.Object3D();
  dummy.scale.setScalar(0); dummy.updateMatrix();
  for (let i = 0; i < N; i++) { inst.setMatrixAt(i, dummy.matrix); inst.setColorAt(i, col.setHex(0xffaa33)); parts.push({ life: 0, p: V(), v: V() }); }
  let next = 0;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const st = new T.CanvasTexture(c);
  const smokes = [];
  for (let i = 0; i < 60; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: st, color: 0x555555, transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); smokes.push({ s, life: 0 }); }
  let sn = 0;
  const flash = new T.PointLight(0xff9a30, 0, 18); scene.add(flash);
  return {
    sparks(pos, n, power) {
      power = power || 1;
      for (let i = 0; i < n; i++) {
        const q = parts[next]; next = (next + 1) % N;
        q.p.copy(pos); q.v.set(rnd(-1, 1), rnd(-.2, 1.3), rnd(-1, 1)).multiplyScalar(rnd(5, 17) * power); q.life = rnd(.25, .8);
      }
      flash.position.copy(pos); flash.intensity = Math.min(3, n / 12);
    },
    smoke(pos, color) {
      const q = smokes[sn]; sn = (sn + 1) % smokes.length;
      q.s.position.copy(pos); q.s.visible = true; q.life = 1.4; q.s.material.color.set(color || 0x555555); q.s.scale.setScalar(.8);
    },
    update(dt) {
      for (let i = 0; i < N; i++) {
        const q = parts[i];
        if (q.life <= 0) continue;
        q.life -= dt; q.v.y -= 40 * dt; q.p.addScaledVector(q.v, dt);
        if (q.p.y < .05) { q.p.y = .05; q.v.y *= -.4; q.v.x *= .8; q.v.z *= .8; }
        dummy.position.copy(q.p);
        dummy.lookAt(q.p.x + q.v.x, q.p.y + q.v.y, q.p.z + q.v.z);
        dummy.scale.setScalar(q.life > 0 ? Math.min(1, q.life * 3) : 0); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix);
        inst.setColorAt(i, col.setRGB(1, clamp(q.life * 1.3, .25, .95), clamp(q.life - .35, .05, .6)));
      }
      inst.instanceMatrix.needsUpdate = true; inst.instanceColor.needsUpdate = true;
      smokes.forEach(q => {
        if (q.life <= 0) return;
        q.life -= dt; q.s.position.y += dt * 2; q.s.scale.addScalar(dt * 2.2); q.s.material.opacity = Math.max(0, q.life * .35);
        if (q.life <= 0) q.s.visible = false;
      });
      flash.intensity = Math.max(0, flash.intensity - dt * 14);
    }
  };
};

/* ------------------------------ Звук (Web Audio) ------------------------------ */
const A = RB.Audio = { ctx: null, muted: false };
A.init = function () {
  if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const c = A.ctx = new AC();
  A.master = c.createGain(); A.master.gain.value = A.muted ? 0 : .7;
  const comp = c.createDynamicsCompressor(); A.master.connect(comp); comp.connect(c.destination);
  A.noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const data = A.noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const loop = (type, freq, ftype, ffreq) => {
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = type; o.frequency.value = freq; f.type = ftype; f.frequency.value = ffreq; g.gain.value = 0;
    o.connect(f); f.connect(g); g.connect(A.master); o.start(); return { o, g, f };
  };
  A.motor = loop('sawtooth', 60, 'lowpass', 500);
  A.saw = loop('sawtooth', 200, 'bandpass', 1400);
  A.saw2 = loop('square', 310, 'highpass', 900);
};
A.setMuted = m => { A.muted = m; if (A.master) A.master.gain.value = m ? 0 : .7; };
A.loops = function (load, pitch, spin) {
  if (!A.ctx) return;
  const t = A.ctx.currentTime;
  A.motor.g.gain.setTargetAtTime(Math.min(.12, load * .05), t, .08);
  A.motor.o.frequency.setTargetAtTime(48 + pitch * 95, t, .1);
  A.saw.g.gain.setTargetAtTime(spin > .04 ? Math.min(.11, spin * .08) : 0, t, .1);
  A.saw.o.frequency.setTargetAtTime(90 + spin * 420, t, .05);
  A.saw.f.frequency.setTargetAtTime(500 + spin * 1500, t, .05);
  A.saw2.g.gain.setTargetAtTime(spin > .04 ? Math.min(.025, spin * .016) : 0, t, .1);
  A.saw2.o.frequency.setTargetAtTime(140 + spin * 977, t, .05);
};
A.noise = function (dur, freq, q, vol, type, delay, sweep) {
  if (!A.ctx) return;
  const c = A.ctx, t = c.currentTime + (delay || 0);
  const s = c.createBufferSource(); s.buffer = A.noiseBuf; s.loop = true;
  const f = c.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q || 1;
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(A.master); s.start(t, Math.random()); s.stop(t + dur + .05);
};
A.tone = function (freq, dur, vol, type, delay, end) {
  if (!A.ctx) return;
  const c = A.ctx, t = c.currentTime + (delay || 0);
  const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
  if (end) o.frequency.exponentialRampToValueAtTime(end, t + dur);
  g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(A.master); o.start(t); o.stop(t + dur + .05);
};
A.clang = v => { v = v || 1; [233, 587, 912, 1490, 2630].forEach((f, i) => A.tone(f * rnd(.93, 1.07), .5 - i * .07, .09 * v, 'square')); A.noise(.18, 2500, .7, .4 * v); A.tone(90, .25, .4 * v, 'sine', 0, 35); };
A.spark = () => { for (let i = 0; i < 4; i++) A.noise(.05, rnd(3000, 8000), 2, .18, 'highpass', i * .03); };
A.weld = dur => { const n = (dur || .5) * 30; for (let i = 0; i < n; i++) A.noise(.035, rnd(2000, 6000), 1.5, rnd(.04, .18), 'bandpass', i / 30 + rnd(0, .02)); A.tone(100, dur || .5, .05, 'sawtooth'); };
A.click = () => { A.noise(.025, 3500, 3, .35); A.tone(1800, .04, .08, 'square'); };
A.hiss = () => { A.noise(.45, 5000, .6, .35, 'highpass', 0, 900); A.tone(140, .2, .35, 'sine', 0, 45); };
A.boom = () => { A.noise(1.1, 900, .5, .7, 'lowpass', 0, 60); A.tone(70, .8, .6, 'sine', 0, 28); };
A.thud = () => { A.tone(120, .2, .35, 'sine', 0, 45); A.noise(.1, 500, 1, .25, 'lowpass'); };
A.horn = () => { [185, 233, 277].forEach(f => A.tone(f, 1.1, .12, 'sawtooth')); };
A.beep = hi => A.tone(hi ? 1100 : 650, .18, .16, 'square');
A.squeal = () => A.tone(rnd(300, 520), .35, .08, 'sawtooth', 0, rnd(90, 160));

/* ------------------------------ Сцены ------------------------------ */
RB.makeRenderer = function (canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  return r;
};
RB.makeEnv = function (renderer) {
  const s = new T.Scene(); s.background = new T.Color(0x2a2724);
  const panel = (w, h, x, y, z, i, col) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(14, 6, 0, 12, 2, 3.5, 0xfff2de); panel(5, 12, -12, 3, 4, 1.6, 0xdde6f0); panel(5, 12, 12, 4, -3, 1.9, 0xffe0bd); panel(14, 4, 0, 3, -13, .9, 0xffffff); panel(30, 30, 0, -12, 0, .25, 0x8a7a68);
  const p = new T.PMREMGenerator(renderer);
  const t = p.fromScene(s, .04).texture; p.dispose(); return t;
};
function spot(scene, x, y, z, color, int, shadow, tx, tz) {
  const l = new T.SpotLight(color, int, 0, .75, .6, 1); l.position.set(x, y, z); l.target.position.set(tx || 0, 0, tz || 0);
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.camera.near = 5; l.shadow.camera.far = 140; l.shadow.bias = -.0004; }
  scene.add(l, l.target); return l;
}
function textSprite(text, w, h, bg, fg, size) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = '900 ' + size + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
}
RB.buildWorkshop = function (scene) {
  scene.background = new T.Color(0x14120f); scene.fog = new T.Fog(0x14120f, 60, 140);
  scene.add(new T.HemisphereLight(0xd8d4cc, 0x2a221a, .45));
  spot(scene, 10, 28, 12, 0xfff0da, 1.15, true);
  spot(scene, -18, 20, -6, 0xc9d6e6, .55);
  spot(scene, 4, 18, -18, 0xffc98a, .45);
  const g = new T.Group(); scene.add(g);
  const fl = tex('concrete').clone(); fl.needsUpdate = true; fl.repeat.set(12, 12);
  const floor = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshStandardMaterial({ map: fl, roughness: .95 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -9; floor.receiveShadow = true; g.add(floor);
  /* стапель: плита, желто-чёрная кромка, ноги */
  const top = box(22, .8, 24, 'dark', 0, -.5, 0, g); top.receiveShadow = true;
  [[22.4, .5, .6, 0, 12], [22.4, .5, .6, 0, -12], [.6, .5, 24.4, 11, 0], [.6, .5, 24.4, -11, 0]].forEach(a => box(a[0], a[1], a[2], 'hazard', a[3], -.35, a[4], g));
  [[-10, -11], [10, -11], [-10, 11], [10, 11]].forEach(p => { box(1, 8.2, 1, 'steel', p[0], -5, p[1], g); box(1.8, .3, 1.8, 'dark', p[0], -8.85, p[1], g); });
  box(20, .4, 22, 'steel', 0, -6, 0, g);
  const grid = new T.GridHelper(20, 40, 0x9a8a62, 0x4c4a46); grid.position.y = -.08; g.add(grid);
  const axis = (w, d, c) => { const m = new T.Mesh(new T.BoxGeometry(w, .02, d), new T.MeshBasicMaterial({ color: c })); m.position.y = -.075; g.add(m); };
  axis(20, .06, 0x8d3a2c); axis(.06, 20, 0x3b5f80);
  const nose = new T.Mesh(new T.PlaneGeometry(5, 1.2), new T.MeshBasicMaterial({ map: textSprite('НОС  +Z', 256, 64, '#1d1c1a', '#d7a514', 38), transparent: true, opacity: .9 }));
  nose.rotation.x = -Math.PI / 2; nose.position.set(0, -.07, 10.8); g.add(nose);
  /* стена с инструментом */
  const wall = new T.Group(); wall.position.z = -26; g.add(wall);
  box(80, 40, 1, new T.MeshStandardMaterial({ color: 0x35302a, roughness: .95 }), 0, 8, -1, wall);
  const wood = new T.MeshStandardMaterial({ map: tex('wood'), roughness: .85 });
  box(30, 13, .4, wood, 0, 7, 0, wall);
  for (let i = 0; i < 9; i++) { const x = -12 + i * 2.2, h = 3 + (i % 4); box(.35, h, .3, 'chrome', x, 9 - h / 2 + 1.5, .4, wall); const hd = new T.Mesh(new T.TorusGeometry(.55, .18, 8, 16, 4.6), mat('chrome')); hd.position.set(x, 10.9, .4); hd.rotation.z = 2.4; wall.add(hd); }
  for (let i = 0; i < 5; i++) { box(.45, 2.6, .35, i % 2 ? 'red' : 'yellow', 7 + i * 1.3, 4.3, .4, wall); box(.14, 2.2, .14, 'chrome', 7 + i * 1.3, 6.6, .4, wall); }
  [-4, 3].forEach(x => { const s = new T.Mesh(new T.TorusGeometry(1.5, .2, 8, 30), mat('copper')); s.position.set(x, 4, .5); wall.add(s); const s2 = s.clone(); s2.position.z = .9; s2.scale.setScalar(.9); wall.add(s2); });
  const sign = new T.Mesh(new T.PlaneGeometry(18, 2.6), new T.MeshBasicMaterial({ map: textSprite('СТАЛЬНАЯ ЛИГА · ЦЕХ №1', 1024, 148, '#1b1a18', '#b9b2a2', 66) })); sign.position.set(0, 16, .1); wall.add(sign);
  /* стеллажи, тиски, баллоны, верстак */
  [-24, 24].forEach(x => {
    const sh = new T.Group(); sh.position.set(x, -9, -16); g.add(sh);
    [-4, 4].forEach(px => box(.4, 18, .4, 'steel', px, 9, 0, sh));
    [3, 8, 13].forEach(y => { box(9, .3, 3, 'dark', 0, y, 0, sh); for (let i = 0; i < 3; i++) box(2.2, rnd(1, 2.4), 2.2, ['red', 'blue', 'green', 'alu'][(i + y) % 4], -2.8 + i * 2.8, y + 1.1, 0, sh); });
  });
  [-18, -15.5].forEach(x => { cyl(1, 10, x < -16 ? 'blue' : 'red', 'y', x, -4, -22, g); cyl(.35, 1, 'chrome', 'y', x, 1.4, -22, g); });
  const bench = new T.Group(); bench.position.set(22, -9, 4); g.add(bench);
  box(7, .5, 14, wood, 0, 6, 0, bench); [[-3, -6], [3, -6], [-3, 6], [3, 6]].forEach(p => box(.5, 6, .5, 'steel', p[0], 3, p[1], bench));
  box(1.8, 1, 1.4, 'blue', 0, 6.8, -4, bench); box(.3, 1.4, 1.8, 'steel', -.6, 7.6, -4, bench); box(.3, 1.4, 1.8, 'steel', .6, 7.6, -4, bench);
  cyl(1, 1.2, 'yellow', 'x', 0, 7.2, 1, bench); cyl(1.2, .2, 'dark', 'x', 1, 7.2, 1, bench);
  box(2.6, 1.6, 2, 'red', 0, 7, 5, bench);
  /* подвесные лампы */
  [-9, 9].forEach(x => { cyl(.08, 14, 'black', 'y', x, 24, -8, g); cyl(2.2, 1.4, 'dark', 'y', x, 16.6, -8, g, 24, .5); const b = new T.Mesh(new T.CircleGeometry(1.9, 24), new T.MeshBasicMaterial({ color: 0xfff1d0 })); b.rotation.x = Math.PI / 2; b.position.set(x, 15.88, -8); g.add(b); });
  return g;
};

RB.buildArena = function (scene) {
  const H = 42;
  scene.background = new T.Color(0x0a0a0c); scene.fog = new T.Fog(0x0a0a0c, 110, 230);
  scene.add(new T.HemisphereLight(0xdfe3ea, 0x26211c, .5));
  spot(scene, 25, 65, 30, 0xfff3e0, 1.0, true);
  spot(scene, -45, 45, -30, 0xd5e2f5, .65); spot(scene, 45, 40, -45, 0xffd9a8, .55); spot(scene, -40, 40, 45, 0xffffff, .35);
  const g = new T.Group(); scene.add(g);
  const ft = tex('floor').clone(); ft.needsUpdate = true; ft.repeat.set(7, 7);
  const floor = new T.Mesh(new T.PlaneGeometry(H * 2, H * 2), new T.MeshStandardMaterial({ map: ft, metalness: .55, roughness: .58 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const hz = tex('hazard').clone(); hz.needsUpdate = true; hz.repeat.set(30, 1);
  const hm = new T.MeshStandardMaterial({ map: hz, roughness: .6 });
  for (let i = 0; i < 4; i++) {
    const side = new T.Group(); side.rotation.y = i * Math.PI / 2; g.add(side);
    const strip = new T.Mesh(new T.PlaneGeometry(H * 2, 2.6), hm); strip.rotation.x = -Math.PI / 2; strip.position.set(0, .02, H - 1.3); strip.receiveShadow = true; side.add(strip);
    box(H * 2 + 2, 2, 1.2, 'steel', 0, 1, H + .6, side);
    box(H * 2 + 2, .7, .9, 'dark', 0, 13, H + .6, side);
    for (let x = -H; x <= H; x += 14) { box(1, 13, 1, 'dark', x, 6.5, H + .6, side); box(1.6, .5, 1.6, 'hazard', x, 2.3, H + .6, side); }
    const pane = new T.Mesh(new T.PlaneGeometry(H * 2, 11), new T.MeshStandardMaterial({ color: 0xbcd4e0, transparent: true, opacity: .07, roughness: .05, depthWrite: false, side: T.DoubleSide }));
    pane.position.set(0, 7.5, H + .4); side.add(pane);
    /* трибуны */
    const crowd = new T.InstancedMesh(new T.BoxGeometry(1.4, 2.4, 1), new T.MeshStandardMaterial({ roughness: 1 }), 180);
    const o = new T.Object3D(), c = new T.Color();
    for (let n = 0; n < 180; n++) { const row = n % 4, col = (n / 4) | 0; o.position.set(-H - 4 + col * 2.05 + rnd(-.4, .4), -1 + row * 2.4, H + 12 + row * 3.5); o.updateMatrix(); crowd.setMatrixAt(n, o.matrix); crowd.setColorAt(n, c.setHSL(rnd(0, 1), rnd(.1, .4), rnd(.05, .17))); }
    side.add(crowd);
  }
  /* фермы с софитами */
  [-H * .7, H * .7].forEach(z => {
    box(H * 2.2, .5, .5, 'dark', 0, 30, z, g); box(H * 2.2, .5, .5, 'dark', 0, 32, z, g);
    for (let x = -H; x <= H; x += 12) { box(.3, 2, .3, 'dark', x, 31, z, g); cyl(1.2, 1.4, 'black', 'y', x, 29, z, g); const l = new T.Mesh(new T.CircleGeometry(1, 16), new T.MeshBasicMaterial({ color: 0xfff4da })); l.rotation.x = Math.PI / 2; l.position.set(x, 28.2, z); g.add(l); }
  });
  const logo = new T.Mesh(new T.PlaneGeometry(26, 6.5), new T.MeshBasicMaterial({ map: textSprite('BATTLEBOX', 1024, 256, 'rgba(0,0,0,0)', 'rgba(235,190,60,.45)', 150), transparent: true, depthWrite: false }));
  logo.rotation.x = -Math.PI / 2; logo.position.y = .03; g.add(logo);
  return { half: H, group: g };
};

RB.makeSawSlot = function () {
  const g = new T.Group();
  box(1.2, .06, 7, 'black', 0, .03, 0, g); box(2.2, .04, 8, 'hazard', 0, .01, 0, g);
  const s = new T.Group(); toothDisk(s, 2.4, .25, 12, 'x'); s.position.y = -3; g.add(s);
  g.userData.saw = s; return g;
};
RB.makeDummy = function () {
  const g = new T.Group();
  cyl(1.2, .4, 'dark', 'y', 0, .2, 0, g);
  cyl(.3, 2, 'steel', 'y', 0, 1.3, 0, g);
  const torso = new T.Mesh(new T.CapsuleGeometry(.95, 1.4, 6, 14), mat('yellow')); torso.position.y = 3.3; torso.castShadow = true; g.add(torso);
  const head = new T.Mesh(new T.SphereGeometry(.65, 16, 12), mat('yellow')); head.position.y = 5.3; head.castShadow = true; g.add(head);
  cyl(.99, .35, 'black', 'y', 0, 3.5, 0, g);
  box(3, .4, .4, 'steel', 0, 3.9, 0, g);
  return g;
};
RB.makeGoblin = function (orc) {
  const g = new T.Group();
  const skin = new T.MeshStandardMaterial({ color: orc ? 0x4f6b33 : 0x79a23c, roughness: .8 });
  const cloth = new T.MeshStandardMaterial({ color: orc ? 0x4a2f22 : 0x6e5430, roughness: .95 });
  [-.4, .4].forEach(x => box(.38, .9, .42, skin, x, .45, 0, g));
  box(1.3, 1.25, .8, cloth, 0, 1.5, 0, g);
  box(1.36, .22, .86, 'black', 0, 1.0, 0, g);
  const head = new T.Mesh(new T.SphereGeometry(.56, 12, 10), skin); head.position.y = 2.6; head.scale.set(1, .9, .95); head.castShadow = true; g.add(head);
  [-1, 1].forEach(s => {
    const ear = new T.Mesh(new T.ConeGeometry(.17, .8, 6), skin); ear.position.set(s * .8, 2.75, 0); ear.rotation.z = -s * 1.25; g.add(ear);
    const eye = new T.Mesh(new T.SphereGeometry(.09, 8, 6), new T.MeshStandardMaterial({ color: 0x331100, emissive: 0xffaa00 })); eye.position.set(s * .2, 2.68, .5); g.add(eye);
    const tusk = new T.Mesh(new T.ConeGeometry(.06, .24, 5), new T.MeshStandardMaterial({ color: 0xe8ddc0 })); tusk.position.set(s * .18, 2.33, .5); g.add(tusk);
  });
  const nose = new T.Mesh(new T.ConeGeometry(.14, .42, 6), skin); nose.position.set(0, 2.52, .62); nose.rotation.x = Math.PI / 2; g.add(nose);
  if (orc) { const helm = new T.Mesh(new T.SphereGeometry(.6, 12, 6, 0, 6.283, 0, 1.35), mat('dark')); helm.position.y = 2.66; g.add(helm); box(1.6, .3, 1, 'dark', 0, 2.1, 0, g); }
  const armL = box(.3, 1.1, .3, skin, -.88, 1.55, .1, g); armL.rotation.z = -.2;
  const armR = new T.Group(); armR.position.set(.82, 2.0, 0); g.add(armR);
  box(.3, 1.0, .3, skin, .1, -.4, .2, armR);
  const club = new T.Group(); club.position.set(.15, -.8, .45); club.rotation.x = .55; armR.add(club);
  const wood = new T.MeshStandardMaterial({ map: tex('wood'), roughness: .9 });
  cyl(.1, 1.9, wood, 'y', 0, .7, 0, club, 8, .34);
  for (let i = 0; i < 4; i++) { const sp = new T.Mesh(new T.ConeGeometry(.08, .28, 5), mat('dark')); const a = i * 1.57; sp.position.set(Math.cos(a) * .35, 1.4, Math.sin(a) * .35); sp.rotation.set(Math.sin(a) * 1.57, 0, -Math.cos(a) * 1.57); club.add(sp); }
  g.userData.arm = armR;
  g.scale.setScalar(orc ? 1.35 : 1);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
};
})();
