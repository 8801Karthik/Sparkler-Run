const $ = (id) => document.getElementById(id),
  cv = $('c'),
  ov = $('ov'),
  hud = $('hud');
// name, seconds to catch, seconds burning, points
const K = {
  pot: ['Chichubuddi', 2, 3.5, 60],
  ladi: ['Seema tapakayalu', 1, 2, 30],
  spin: ['Bhuchakram', 2, 4, 75],
  rocket: ['Taraajuvva', 3, 1.5, 80],
  bomb: ['Lakshmi bombu', 4, 0.8, 100],
  shot: ['Aakasa puvvulu', 5, 4, 190],
};
let save = { coins: 0, best: 0, up: {} };
try {
  Object.assign(save, JSON.parse(localStorage.getItem('sparklerRun')) || {});
} catch (e) {}
const keep = () => {
  try {
    localStorage.setItem('sparklerRun', JSON.stringify(save));
  } catch (e) {}
};
const lv = (k) => save.up[k] || 0,
  pts = (k) => Math.round(K[k][3] * (1 + 0.25 * lv(k))),
  life = () => 40 + 6 * lv('stick');
let AC;
function noise(dur, vol, f) {
  if (!AC) return;
  const b = AC.createBuffer(1, AC.sampleRate * dur, AC.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = AC.createBufferSource(),
    l = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = b;
  l.frequency.value = f;
  g.gain.value = vol;
  s.connect(l).connect(g).connect(AC.destination);
  s.start();
}
function screen(html, btns) {
  ov.hidden = false;
  ov.innerHTML = html;
  btns.forEach(([t, f, off]) => {
    const b = document.createElement('button');
    b.innerHTML = t;
    b.disabled = !!off;
    b.onclick = (e) => {
      e.stopPropagation();
      f();
    };
    ov.append(b);
  });
  ov.onclick = null;
}
function shop() {
  const rows = ['stick', ...Object.keys(K)].map((k) => {
    const stick = k === 'stick',
      level = lv(k),
      max = level >= 5,
      cost = (stick ? 40 : 25) * (level + 1),
      now = stick ? life() : pts(k),
      after = stick ? now + 6 : Math.round(K[k][3] * (1 + 0.25 * (level + 1))),
      unit = stick ? ' seconds' : ' points';
    return `<div class="item">
      <div>
        <b>${stick ? 'Kākarapuvvotthi' : K[k][0]}</b><br>
        ${stick ? 'Burn time' : 'Score'}: ${now}${max ? unit : ` → <span class="new">${after}${unit}</span>`}<br>
        <small>Level ${level} of 5</small>
      </div>
      <button class="up" data-k="${k}" data-cost="${cost}" ${max || save.coins < cost ? 'disabled' : ''}>
        ${max ? 'Fully upgraded' : `Upgrade<br><small>${cost} coins</small>`}
      </button>
    </div>`;
  });
  const scroll = ov.scrollTop;
  screen(
    `<h2 class="shop">Shop</h2>
     <p>Upgrade your crackers to score more, and your kākarapuvvotthi to run longer.</p>
     <p>Your coins: <b>${save.coins}</b></p>${rows.join('')}`,
    [['Back', () => back()]],
  );
  ov.querySelectorAll('.up').forEach((button) => {
    button.onclick = (e) => {
      e.stopPropagation();
      save.coins -= Number(button.dataset.cost);
      save.up[button.dataset.k] = lv(button.dataset.k) + 1;
      keep();
      shop();
    };
  });
  ov.scrollTop = scroll;
}
const R = (a, b) => a + Math.random() * (b - a),
  TAU = Math.PI * 2,
  LANE = 2.5,
  SPEED = 12;
const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true }),
  scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
ren.setPixelRatio(Math.min(2, devicePixelRatio));
scene.background = new THREE.Color('#1b1446');
scene.fog = new THREE.Fog('#3a2056', 35, 100);
scene.add(new THREE.HemisphereLight('#aab4ff', '#6a3a30', 0.8));
const sun = new THREE.DirectionalLight('#ffd9a0', 0.6);
sun.position.set(3, 8, 5);
scene.add(sun);
new ResizeObserver(() => {
  const w = cv.clientWidth,
    h = cv.clientHeight;
  ren.setSize(w, h, false);
  cam.aspect = w / h;
  cam.fov = w < h ? 78 : 60;
  cam.updateProjectionMatrix();
}).observe(cv);
const BOX = new THREE.BoxGeometry(1, 1, 1),
  BALL = new THREE.SphereGeometry(0.5, 10, 8),
  CONE = new THREE.ConeGeometry(0.5, 1, 12),
  RING = new THREE.TorusGeometry(0.5, 0.12, 6, 20),
  mats = {};
function mesh(g, c, sx, sy, sz, px, py, pz, parent = scene, glow) {
  const key = c + (glow ? 'g' : '');
  mats[key] =
    mats[key] || new (glow ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial)({ color: c });
  const m = new THREE.Mesh(g, mats[key]);
  m.scale.set(sx, sy, sz);
  m.position.set(px, py, pz);
  parent.add(m);
  return m;
}
mesh(BOX, '#5d4350', 9, 1, 200, 0, -0.5, -80);
for (const a of [-1, 1]) {
  mesh(BOX, '#e8a33d', 0.15, 0.05, 200, (a * LANE) / 2, 0.02, -80, scene, 1);
  mesh(BOX, '#7a4a3a', 12, 1, 200, a * 10.5, -0.5, -80);
}
mesh(BALL, '#fbeec1', 5, 5, 5, 18, 28, -90, scene, 1).material.fog = false;
const scenery = [];
for (let i = 0; i < 22; i++) {
  const g = new THREE.Group(),
    side = i % 2 ? 1 : -1,
    h = R(4, 8);
  mesh(BOX, ['#8a3f5a', '#b4583f', '#4a4a92', '#2f7a72'][i % 4], 4, h, 6, side * 7.5, h / 2, 0, g);
  mesh(BOX, '#e8a33d', 4.4, 0.3, 6.4, side * 7.5, h, 0, g);
  for (let y = 2.5; y < h - 0.5; y += 2)
    for (const z of [-1.5, 1.5]) mesh(BOX, '#ffc45c', 0.1, 1, 1, side * 5.48, y, z, g, 1);
  mesh(BOX, '#2a1330', 0.1, 1.8, 1.2, side * 5.48, 0.9, 0, g);
  for (let n = 0; n < 9; n++)
    mesh(
      BALL,
      n % 2 ? '#ff9d1e' : '#ffd23f',
      0.25,
      0.25,
      0.25,
      side * 5.4,
      2.2 - Math.sin((n / 8) * Math.PI) * 0.4,
      n * 0.6 - 2.4,
      g,
      1,
    );
  mesh(BALL, '#ffd25a', 0.18, 0.35, 0.18, side * 4.4, 0.3, 2, g, 1);
  mesh(BALL, '#b5562d', 0.45, 0.25, 0.45, side * 4.4, 0.12, 2, g);
  g.position.z = -Math.floor(i / 2) * 9;
  scene.add(g);
  scenery.push(g);
}
function person(shirt) {
  const g = new THREE.Group(),
    limb = (c, w, l, px, py) => {
      const p = new THREE.Group();
      p.position.set(px, py, 0);
      mesh(BOX, c, w, l, w, 0, -l / 2, 0, p);
      g.add(p);
      return p;
    };
  mesh(BOX, shirt, 0.7, 0.8, 0.4, 0, 1.2, 0, g);
  mesh(BALL, '#c68a62', 0.55, 0.55, 0.55, 0, 1.9, 0, g);
  mesh(BALL, '#1c1020', 0.6, 0.35, 0.6, 0, 2.1, 0.03, g);
  g.legs = [limb('#2b1d3d', 0.25, 0.8, -0.2, 0.8), limb('#2b1d3d', 0.25, 0.8, 0.2, 0.8)];
  g.arms = [limb(shirt, 0.18, 0.7, -0.46, 1.55), limb(shirt, 0.18, 0.7, 0.46, 1.55)];
  scene.add(g);
  return g;
}
const hero = person('#2f9e8f'),
  stick = new THREE.Group();
stick.position.set(0.6, 1.1, -0.3);
stick.rotation.x = -1;
hero.add(stick);
const rod = mesh(BOX, '#bbbbbb', 0.05, 1, 0.05, 0, 0.5, 0, stick),
  tipPos = new THREE.Vector3();
hero.arms[1].rotation.x = 1;
const N = 2500,
  pp = new Float32Array(N * 3),
  pc = new Float32Array(N * 3),
  P = [],
  geo = new THREE.BufferGeometry(),
  col = new THREE.Color();
geo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
geo.setAttribute('color', new THREE.BufferAttribute(pc, 3));
const pts3 = new THREE.Points(
  geo,
  new THREE.PointsMaterial({
    size: 0.22,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
  }),
);
pts3.frustumCulled = false;
scene.add(pts3);
function spark(x, y, z, vx, vy, vz, c, l, g = 6) {
  if (P.length < N) P.push({ x, y, z, vx, vy, vz, c, l, m: l, g });
}
function burst(x, y, z, n, v) {
  const c = `hsl(${R(0, 360) | 0},100%,65%)`;
  for (let i = 0; i < n; i++) {
    const a = R(0, TAU),
      u = R(-1, 1),
      r = Math.sqrt(1 - u * u),
      s = v * R(0.6, 1);
    spark(x, y, z, Math.cos(a) * r * s, u * s, Math.sin(a) * r * s, c, R(0.7, 1.5), 3);
  }
  noise(0.9, 0.7, 1000);
}
function fire(c, dt) {
  const t = c.t,
    k = c.k,
    { x, z } = c.g.position;
  if (k == 'pot')
    for (let i = 0; i < 10; i++)
      spark(
        x,
        1,
        z,
        R(-1.3, 1.3),
        R(4, 8),
        R(-1.3, 1.3),
        i % 4 ? '#ffc34d' : '#fff6d5',
        R(0.6, 1.1),
        9,
      );
  if (k == 'spin') {
    c.a = (c.a || 0) + dt * 20;
    const ox = x + Math.sin(t * 3) * 1.2;
    c.body.position.x = ox - x;
    c.body.rotation.y = c.a;
    for (let i = 0; i < 10; i++) {
      const a = c.a + (i % 2) * Math.PI + R(-0.2, 0.2),
        v = R(2, 6);
      spark(
        ox,
        0.2,
        z,
        Math.cos(a) * v,
        R(0, 1),
        Math.sin(a) * v,
        i % 3 ? '#ffb13b' : '#7dffb0',
        R(0.2, 0.5),
        3,
      );
    }
  }
  if (k == 'ladi' && t * 10 > (c.n || 0)) {
    c.n = (c.n || 0) + 1;
    burst(x + R(-1, 1), 0.4, z, 25, 3);
  }
  if (k == 'rocket') {
    const y = 1 + t * t * 4;
    c.body.position.y = y - 1;
    for (let i = 0; i < 5; i++)
      spark(x, y, z, R(-0.5, 0.5), -R(1, 4), R(-0.5, 0.5), '#ffb347', 0.4);
    if (t + dt >= K[k][2]) {
      c.body.visible = false;
      burst(x, y, z, 300, 6);
    }
  }
  if (k == 'bomb' && !c.n) {
    c.n = 1;
    c.body.visible = false;
    burst(x, 1, z, 500, 11);
  }
  if (k == 'shot' && t > (c.n || 0) * 0.8) {
    c.n = (c.n || 0) + 1;
    burst(x + R(-3, 3), R(6, 9), z + R(-3, 1), 220, 5);
  }
  if ((k == 'pot' || k == 'spin') && Math.random() < 0.3) noise(0.12, 0.12, 3000);
}
const g2 = (a, b) => new THREE.Vector2(a, b),
  CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 18),
  POT = new THREE.LatheGeometry(
    [
      g2(0, 0),
      g2(0.5, 0),
      g2(0.6, 0.12),
      g2(0.52, 0.34),
      g2(0.3, 0.66),
      g2(0.14, 0.9),
      g2(0.18, 0.98),
      g2(0, 0.98),
    ],
    22,
  ),
  HALO = new THREE.TorusGeometry(1.05, 0.035, 6, 32),
  SPIRAL = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(
      Array.from({ length: 60 }, (_, i) => {
        const a = i * 0.4,
          r = 0.08 + i * 0.012;
        return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      }),
    ),
    200,
    0.07,
    8,
  ),
  papers = {};
// printed wrapping paper: base colour, gold bands, zigzag and dots
function wrap(g, base, accent, sx, sy, sz, px, py, pz, parent) {
  const m = mesh(g, base, sx, sy, sz, px, py, pz, parent),
    key = base + accent;
  if (!papers[key]) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const q = c.getContext('2d');
    q.fillStyle = base;
    q.fillRect(0, 0, 256, 128);
    q.fillStyle = '#ffd23f';
    q.fillRect(0, 12, 256, 10);
    q.fillRect(0, 106, 256, 10);
    q.strokeStyle = accent;
    q.lineWidth = 9;
    q.beginPath();
    for (let i = 0; i <= 16; i++) q.lineTo(i * 16, i % 2 ? 44 : 84);
    q.stroke();
    q.fillStyle = '#fff';
    for (let i = 0; i < 8; i++) {
      q.beginPath();
      q.arc(i * 32 + 16, i % 2 ? 92 : 36, 5, 0, TAU);
      q.fill();
    }
    papers[key] = new THREE.MeshLambertMaterial({
      map: new THREE.CanvasTexture(c),
      emissive: '#221008',
    });
  }
  m.material = papers[key];
  return m;
}
function tag(a, b) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const q = c.getContext('2d');
  q.textAlign = 'center';
  q.lineWidth = 5;
  q.strokeStyle = '#000';
  q.font = 'bold 30px Georgia';
  [
    [a, 38, '#fff'],
    [b, 78, '#ffe27a'],
  ].forEach(([t, y, f]) => {
    q.fillStyle = f;
    q.strokeText(t, 128, y);
    q.fillText(t, 128, y);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
  s.scale.set(2.8, 1.05, 1);
  return s;
}
function make(k, lane) {
  const g = new THREE.Group(),
    b = new THREE.Group();
  g.add(b);
  g.position.x = lane * LANE;
  scene.add(g);
  const m = (...a) => mesh(...a, b);
  if (k == 'block') {
    m(BOX, '#8a5a3c', 1.8, 0.8, 0.8, 0, 0.4, 0);
    m(BOX, '#f2c14e', 1.9, 0.15, 0.9, 0, 0.7, 0);
    return { k, lane, g };
  }
  const fuse = (px, py) => {
    m(CYL, '#f4ead0', 0.05, 0.3, 0.05, px, py + 0.12, 0).rotation.z = -0.3;
    mesh(BALL, '#ff7a1a', 0.1, 0.1, 0.1, px + 0.05, py + 0.28, 0, b, 1);
  };
  if (k == 'pot') {
    wrap(POT, '#b9472a', '#2f9e8f', 1, 1.05, 1, 0, 0, 0, b);
    m(CYL, '#f2c14e', 0.4, 0.07, 0.4, 0, 1.04, 0);
    fuse(0, 1.05);
  }
  if (k == 'spin') {
    m(CYL, '#4a2430', 1.6, 0.04, 1.6, 0, 0.04, 0);
    wrap(SPIRAL, '#e0447a', '#ffe27a', 1, 1, 1, 0, 0.14, 0, b);
    m(CYL, '#f2c14e', 0.24, 0.18, 0.24, 0, 0.14, 0);
    fuse(0.78, 0.1);
  }
  if (k == 'ladi') {
    m(CYL, '#f4ead0', 0.05, 2.1, 0.05, 0, 0.14, 0).rotation.z = Math.PI / 2;
    for (let n = 0; n < 14; n++) {
      const t = wrap(
        CYL,
        '#d62f2f',
        '#ffd23f',
        0.14,
        0.5,
        0.14,
        n * 0.14 - 0.91,
        0.14,
        n % 2 ? 0.24 : -0.24,
        b,
      );
      t.rotation.x = n % 2 ? 1.3 : -1.3;
    }
    fuse(1.05, 0.1);
  }
  if (k == 'rocket') {
    m(CYL, '#d8b47a', 0.07, 1.7, 0.07, 0, 0.85, 0);
    wrap(CYL, '#7b2fa0', '#ff8a3d', 0.34, 0.8, 0.34, 0, 1.45, 0.16, b);
    m(CONE, '#f2c14e', 0.46, 0.5, 0.46, 0, 2.1, 0.16);
    m(CYL, '#d93a4a', 0.38, 0.08, 0.38, 0, 1.04, 0.16);
    fuse(0.15, 0.8);
  }
  if (k == 'bomb') {
    wrap(BALL, '#1f7a46', '#e23b3b', 0.85, 0.8, 0.85, 0, 0.4, 0, b);
    for (const r of [0, 1.05, 2.1]) {
      const t = m(RING, '#d8b47a', 0.76, 0.76, 0.3, 0, 0.4, 0);
      t.rotation.y = r;
    }
    fuse(0, 0.75);
  }
  if (k == 'shot') {
    wrap(BOX, '#2f3596', '#ff5c93', 1.1, 0.7, 1.1, 0, 0.35, 0, b);
    for (const px of [-0.3, 0, 0.3])
      for (const pz of [-0.3, 0, 0.3]) {
        m(CYL, '#d93a4a', 0.24, 0.35, 0.24, px, 0.85, pz);
        m(CYL, '#1c1020', 0.17, 0.04, 0.17, px, 1.04, pz);
      }
    fuse(0.55, 0.5);
  }
  mesh(HALO, '#ffd25a', 1, 1, 1, 0, 0.03, 0, g, 1).rotation.x = Math.PI / 2;
  const who = person(`hsl(${R(0, 360) | 0},60%,55%)`);
  g.add(who);
  who.position.set(lane > 0 ? -1.2 : 1.2, 0, -0.8);
  who.scale.setScalar(0.85);
  const label = tag(K[k][0], pts(k) + ' pts, ' + Math.ceil(K[k][1] + K[k][2]) + 's');
  label.position.y = 3;
  g.add(label);
  return { k, lane, g, body: b, who, label };
}
let run = false,
  dist = 0,
  left = 0,
  score = 0,
  list = [],
  next = 0,
  act = null,
  lane = 0,
  jump = 0,
  T = 0,
  note = '',
  noteT = 0;
function clear() {
  list.forEach((c) => scene.remove(c.g));
  list = [];
  P.length = 0;
  act = null;
}
let back;
function home(msg) {
  run = false;
  back = home;
  ov.className = '';
  clear();
  hud.textContent = '';
  screen(
    '<h1>Sparkler Run</h1><p>' +
      (msg ||
        'Steer into a cracker to light it, or dodge it. Swipe or use the arrow keys, and swipe up to jump.') +
      '</p><p>Coins: ' +
      save.coins +
      '. Best score: ' +
      save.best +
      '.</p><h2>Click anywhere to start</h2>',
    [['Shop', shop]],
  );
  ov.lastChild.id = 'shopbtn';
  const at = performance.now();
  ov.onclick = () => {
    if (performance.now() - at > 600) start();
  };
}
function add() {
  const d = dist,
    pool = ['ladi', 'pot', 'spin', 'block', 'block'].concat(
      d > 150 ? ['rocket', 'bomb'] : [],
      d > 350 ? ['shot'] : [],
    );
  const first = next == 30,
    c = make(
      first ? 'pot' : pool[(Math.random() * pool.length) | 0],
      first ? 0 : ((Math.random() * 3) | 0) - 1,
    );
  c.p = next;
  list.push(c);
  next += R(13, 19);
}
function start() {
  AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  AC.resume();
  ov.hidden = true;
  document.activeElement.blur();
  clear();
  run = true;
  dist = 0;
  score = 0;
  left = life();
  lane = 0;
  jump = 0;
  note = '';
  next = 30;
}
function move(d) {
  if (run && !act) lane = Math.max(-1, Math.min(1, lane + d));
}
function hop() {
  if (run && !act && jump <= 0) jump = 0.7;
}
addEventListener('keydown', (e) => {
  if (!run) return;
  const f = {
    ArrowLeft: () => move(-1),
    KeyA: () => move(-1),
    ArrowRight: () => move(1),
    KeyD: () => move(1),
    ArrowUp: hop,
    Space: hop,
  }[e.code];
  if (f) {
    e.preventDefault();
    f();
  }
});
let down;
cv.onpointerdown = (e) => (down = [e.clientX, e.clientY]);
cv.onpointerup = (e) => {
  if (!down) return;
  const dx = e.clientX - down[0],
    dy = e.clientY - down[1];
  if (dy < -30 && -dy > Math.abs(dx)) hop();
  else if (Math.abs(dx) > 30) move(Math.sign(dx));
  down = null;
};
function end(why) {
  const coins = Math.floor(score / 10);
  save.coins += coins;
  save.best = Math.max(save.best, score);
  keep();
  result(why, coins);
}
function result(why, coins) {
  run = false;
  clear();
  hud.textContent = '';
  ov.className = 'end';
  back = () => result(why, coins);
  screen(
    '<div class="card"><h2>' +
      why +
      '</h2><p>Score</p><p class="big">' +
      score +
      '</p><div class="row"><span>Coins earned</span><b>+' +
      coins +
      '</b></div><div class="row"><span>Total coins</span><b>' +
      save.coins +
      '</b></div><div class="row"><span>Best score</span><b>' +
      save.best +
      '</b></div></div>',
    [
      ['Run again', start],
      ['Shop', shop],
    ],
  );
  const [a, b] = ov.querySelectorAll('button');
  a.id = 'again';
  b.id = 'store';
  a.className = b.className = 'act';
  const at = performance.now();
  a.onclick = (e) => {
    e.stopPropagation();
    if (performance.now() - at > 600) start();
  };
}
const camPos = new THREE.Vector3(0, 4.5, 7),
  look = new THREE.Vector3(0, 1.5, -6),
  a = new THREE.Vector3(),
  b = new THREE.Vector3();
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  T += dt;
  noteT -= dt;
  const moving = run && !act,
    v = moving ? SPEED : 0;
  scenery.forEach((g) => {
    g.position.z += v * dt;
    if (g.position.z > 12) g.position.z -= 99;
  });
  if (run) {
    left = Math.max(0, left - dt);
    if (moving) dist += SPEED * dt;
    while (next < dist + 80) add();
    jump -= dt;
    for (const c of list) {
      c.g.position.z = dist - c.p;
      const gap = c.p - dist;
      if (!c.done && gap < 1.6) {
        c.done = 1;
        if (c.lane == lane && jump <= 0 && left > 0) {
          if (c.k == 'block') {
            c.hit = 1;
            noise(0.3, 0.8, 300);
          } else {
            act = c;
            c.t = 0;
            c.label.visible = false;
          }
        }
      }
    }
    if (act) {
      const c = act,
        [, f, burn] = K[c.k],
        before = c.t;
      c.t += dt;
      const { x, z } = c.g.position;
      if (c.t < f) {
        spark(x, 1, z, R(-1, 1), R(0, 2), R(-1, 1), '#ffe28a', 0.3);
        note = K[c.k][0] + ' catching: ' + Math.ceil(f - c.t);
        noteT = 0.1;
      } else {
        if (before < f) noise(0.5, 0.4, 1500);
        c.who.arms.forEach((m, i) => (m.rotation.z = (i ? 1 : -1) * 2.6));
        c.who.position.y = Math.abs(Math.sin(T * 10)) * 0.3;
        c.t -= f;
        fire(c, dt);
        c.t += f;
        if (c.t >= f + burn) {
          score += pts(c.k);
          note = '+' + pts(c.k);
          noteT = 1.2;
          c.body.visible = false;
          act = null;
        }
      }
    }
    list = list.filter((c) => {
      if (c.p > dist - 10 || c == act) return true;
      scene.remove(c.g);
      return false;
    });
    hud.textContent =
      'Score ' +
      score +
      '\nKākarapuvvotthi ' +
      Math.ceil(left) +
      's' +
      (noteT > 0 ? '\n' + note : '');
    const hit = list.some((c) => c.hit);
    if (hit || (left <= 0 && !act))
      end(hit ? 'You crashed into a barrier.' : 'Your sparkler burnt out.');
  }
  const hx = lane * LANE;
  hero.position.x += (hx - hero.position.x) * Math.min(1, dt * 12);
  hero.position.y = run && jump > 0 ? Math.sin((jump / 0.7) * Math.PI) * 1.8 : 0;
  const sw = moving ? Math.sin(T * 14) * 0.9 : 0;
  hero.legs[0].rotation.x = sw;
  hero.legs[1].rotation.x = -sw;
  hero.arms[0].rotation.x = -sw;
  const f = run ? left / life() : 1;
  rod.scale.y = 0.3 + f;
  rod.position.y = (0.3 + f) / 2;
  if (!run || left > 0) {
    hero.updateMatrixWorld();
    stick.localToWorld(tipPos.set(0, 0.3 + f, 0));
    for (let i = 0; i < 3; i++)
      spark(
        tipPos.x,
        tipPos.y,
        tipPos.z,
        R(-1.5, 1.5),
        R(-1.5, 1.5),
        R(-1.5, 1.5),
        i ? '#ffd86b' : '#ffffff',
        R(0.08, 0.2),
        0,
      );
  }
  if (act) {
    const p = act.g.position,
      high = act.t > K[act.k][1] && (act.k == 'rocket' || act.k == 'shot');
    a.set(p.x > 0 ? -3.5 : 4.5, 3.5, p.z + 7);
    b.set(p.x, high ? 6 : 1.2, p.z);
  } else {
    a.set(hero.position.x * 0.6, 4.5, 7);
    b.set(hero.position.x * 0.6, 1.5, -6);
  }
  const ease = Math.min(1, dt * 4);
  camPos.lerp(a, ease);
  look.lerp(b, ease);
  cam.position.copy(camPos);
  cam.lookAt(look);
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    if ((p.l -= dt) <= 0) {
      P.splice(i, 1);
      continue;
    }
    p.vy -= p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += (p.vz + v) * dt;
  }
  P.forEach((p, i) => {
    col.set(p.c);
    const k = p.l / p.m;
    pp.set([p.x, p.y, p.z], i * 3);
    pc.set([col.r * k, col.g * k, col.b * k], i * 3);
  });
  geo.setDrawRange(0, P.length);
  geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
  ren.render(scene, cam);
  requestAnimationFrame(frame);
}
home();
requestAnimationFrame(frame);
