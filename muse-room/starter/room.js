// Starter for a Muse Room. The frame around the room is ready to use: camera, walls that go down, buttons, clock, saving, frame pacing.
// The furniture and the character are PLACEHOLDERS (boxes and balls). Replace them, stage by stage, with the real design.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createLoop } from './lib/loop.js';
import { createSky } from './lib/sky.js';

const $ = q => document.querySelector(q), V = (...a) => new THREE.Vector3(...a), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const Q = new URLSearchParams(location.search), KEY = 'muse-room-v1';
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ weather: S.weather, byHand: S.byHand, sky: weatherOf.last })); } catch { /* a Space may forbid saving: the page still works */ } };

// ---------- 1. setting: change these first
const SIZE = 10, HIGH = 7, BG = 0xece2dc;
const HOME = null;   // the user's city: run `node place.mjs 上海` and paste the line here. null = the phone's own time, weather by hand, no network
const WEATHER = { sunny: '晴', cloudy: '多云', rain: '雨', snow: '雪' };   // the starter only dims the sun: falling rain and snow outside the window are stage 2 work
const PLACE = { work: [2.7, 7], rest: [5.2, 5.4], sleep: [7.6, 2.4], hi: [5.6, 6.2] };   // floor position for every activity
const FACING = { work: -Math.PI / 2, rest: Math.PI / 4, sleep: Math.PI / 4, hi: Math.PI / 4 };
const SAY = { work: '在书桌前工作', rest: '在休息', sleep: '睡着了', hi: '跟你打招呼' };
const LINES = { work: ['马上写完这一行。'], rest: ['坐一会儿吧。'], sleep: ['呼……'], hi: ['你来啦！'] };
const LIGHT = { // sky colour and strength, sun colour and strength
  morning: [0xfff0dc, 2.2, 0xffd9a0, 2.6], day: [0xffffff, 2.4, 0xfff2dc, 3], evening: [0xffe2c4, 1.9, 0xffb67a, 2.4], night: [0x7f95d8, 1.0, 0x9db8ff, .8],
};
const habit = h => h >= 23 || h < 6 ? 'sleep' : h >= 17 ? 'rest' : 'work';
const S = { act: 'work', weather: WEATHER[saved.weather] ? saved.weather : 'sunny', byHand: !HOME || saved.byHand === true, asked: 0 };
const weatherOf = createSky({ place: HOME, last: saved.sky, changed: () => { real(); save(); marks(); } }), segment = weatherOf.segment;   // real time, sunrise, sunset and weather of HOME
const real = () => { if (!S.byHand && weatherOf.last) S.weather = weatherOf.last.kind; }; real(); if (WEATHER[Q.get('weather')]) { S.weather = Q.get('weather'); S.byHand = true; }

// ---------- 2. renderer and light
const R = new THREE.WebGLRenderer({ antialias: true }); R.setPixelRatio(Math.min(2, devicePixelRatio));
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; document.body.prepend(R.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(BG);
const sky = new THREE.HemisphereLight(0xffffff, 0xd8c4b0, 2), sun = new THREE.DirectionalLight(0xffffff, 3);
sun.position.set(12, 16, 9); sun.target.position.set(5, 0, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .04;
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); scene.add(sky, sun, sun.target);

// ---------- 3. room: corner at the origin, left wall x=0, right wall z=0, open towards the viewer
const box = (w, h, d, c, x, y, z, parent = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: .85 })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
box(SIZE + .6, .5, SIZE + .6, 0xb98a5e, SIZE / 2, -.25, SIZE / 2);
const wall = { L: new THREE.Group(), R: new THREE.Group() }; scene.add(wall.L, wall.R);      // everything that hangs on a wall goes into its group
box(.3, HIGH, SIZE, 0xe9dcc8, -.15, HIGH / 2, SIZE / 2, wall.L).castShadow = false;
box(SIZE, HIGH, .3, 0xe9dcc8, SIZE / 2, HIGH / 2, -.15, wall.R).castShadow = false;
box(.1, 2.6, 2.6, 0x9ec9d8, .05, 4.2, 4.2, wall.L);                                           // placeholder window
box(1.6, .15, 3, 0x8a5a34, 1.1, 1.4, 7); box(.2, 1.4, .2, 0x8a5a34, .5, .7, 5.7); box(.2, 1.4, .2, 0x8a5a34, 1.7, .7, 8.3); // placeholder desk
box(2.4, .8, 3.8, 0x7d6aa0, 7.6, .4, 2.1);                                                    // placeholder bed

// ---------- 4. character: placeholder. Origin between the feet, looks along +z
const me = new THREE.Group(), fur = new THREE.MeshStandardMaterial({ color: 0xfaf4ec, roughness: 1 }), ink = new THREE.MeshStandardMaterial({ color: 0x17171a, roughness: .3 });
const ball = (r, m, x, y, z, s = [1, 1, 1]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), m); b.position.set(x, y, z); b.scale.set(...s); b.castShadow = true; me.add(b); return b; };
ball(.55, fur, 0, .6, 0, [1, 1.1, 1]); const head = ball(.62, fur, 0, 1.6, 0); for (const s of [-1, 1]) { ball(.07, ink, s * .2, 1.62, .6); ball(.18, fur, s * .4, 2.12, 0); }
scene.add(me); me.position.set(PLACE.work[0], 0, PLACE.work[1]);

// ---------- 5. camera: whole room, near, or his face. Two fingers (right mouse button) move the picture
const cam = new THREE.PerspectiveCamera(17, 1, 5, 220), ctl = new OrbitControls(cam, R.domElement), MID = V(SIZE / 2, HIGH * .42, SIZE / 2);
Object.assign(ctl, { enableDamping: true, zoomToCursor: true, minPolarAngle: .5, maxPolarAngle: 1.5, minAzimuthAngle: -1.6, maxAzimuthAngle: Math.PI / 2 + 1.1, minDistance: 9 });
const pad = { t: 0, b: 0 }, whole = () => { const w = innerWidth || 390, h = innerHeight || 780; return 56 * Math.max(h / Math.max(200, h - pad.t - pad.b), h / w); };
const goal = { d: null, az: null }, sph = new THREE.Spherical(), o = V(), at = V(); let view = 'room', free = false;
const look = k => { view = k; free = false; goal.d = k === 'room' ? whole() : k === 'near' ? whole() * .55 : clamp(3.6 / (.3 * Math.min(1, innerWidth / innerHeight)), 12, whole()); goal.az = Math.PI / 4; marks(); };
const size = () => { const w = innerWidth, h = innerHeight; if (!w || !h) return false; pad.t = $('#top').offsetHeight; pad.b = $('#bar').offsetHeight; R.setSize(w, h); cam.aspect = w / h; cam.setViewOffset(w, h, 0, (pad.b - pad.t) / 2, w, h); cam.updateProjectionMatrix(); ctl.maxDistance = whole() * 1.1; if (view === 'room' && !free) goal.d = whole(); return true; };
addEventListener('resize', size);
const follow = dt => {
  const k = 1 - Math.exp(-dt * 3); if (view === 'room') at.copy(MID); else at.set(me.position.x, 1.2, me.position.z);
  if (!free) { o.copy(at).sub(ctl.target).multiplyScalar(k); ctl.target.add(o); cam.position.add(o); }
  else { o.copy(ctl.target); ctl.target.clamp(V(.5, .4, .5), V(SIZE, HIGH, SIZE)); o.subVectors(ctl.target, o); cam.position.add(o); }  // never out of the room
  if (view === 'face' && S.phase === 'stay') goal.az = clamp(FACING[S.act], ctl.minAzimuthAngle + .05, ctl.maxAzimuthAngle - .05);
  if (goal.d == null && goal.az == null) return;
  sph.setFromVector3(o.copy(cam.position).sub(ctl.target));
  if (goal.d != null) { sph.radius += (goal.d - sph.radius) * k; if (Math.abs(goal.d - sph.radius) < .05) goal.d = null; }
  if (goal.az != null) { sph.theta += (goal.az - sph.theta) * k; if (Math.abs(goal.az - sph.theta) < .004) goal.az = null; }
  cam.position.copy(ctl.target).add(o.setFromSpherical(sph));
};
const walls = () => { wall.L.visible = cam.position.x > 0; wall.R.visible = cam.position.z > 0; };   // the wall in the way disappears

// ---------- 6. what he does. dt is real time, so the speed is the same at any frame rate
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); let time = 0, bubble = 0;
const speak = t => { $('#bubble').textContent = t; $('#bubble').classList.add('on'); bubble = 3; };
const go = (a, hold = 0) => { S.act = a; S.asked = hold; S.phase = 'walk'; $('#say').textContent = SAY[a]; marks(); };
const life = dt => {
  time += dt; const [x, z] = PLACE[S.act], dx = x - me.position.x, dz = z - me.position.z, far = Math.hypot(dx, dz), walking = far > .03;
  const want = walking ? Math.atan2(dx, dz) : FACING[S.act], turn = wrap(want - me.rotation.y); me.rotation.y += clamp(turn, -6 * dt, 6 * dt);
  if (walking && Math.abs(turn) < .4) { const s = Math.min(far, 1.5 * dt); me.position.x += dx / far * s; me.position.z += dz / far * s; }
  me.position.y = walking ? Math.abs(Math.sin(time * 9)) * .06 : S.act === 'sleep' ? .8 : 0; head.scale.setScalar(1 + .008 * Math.sin(time * 2));
  const phase = walking ? 'walk' : 'stay'; if (phase !== S.phase) { S.phase = phase; if (phase === 'stay') speak(LINES[S.act][0]); }
  if (S.asked > 0 && (S.asked -= dt) <= 0) go(habit(hour()));
};

// ---------- 7. page
const now = () => { const d = weatherOf.now(), t = Q.get('time'); if (t && /^\d+:\d+$/.test(t)) d.setHours(...t.split(':').map(Number)); return d; }, hour = () => now().getHours() + now().getMinutes() / 60;
let shown = ''; const clock = () => { const d = now(), t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); if (t === shown) return; shown = t; $('#clock').textContent = t; $('#date').textContent = `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')} 周${'日一二三四五六'[d.getDay()]}`; if (!(S.asked > 0) && S.act !== habit(hour())) go(habit(hour())); };
const c0 = new THREE.Color(), light = k => { const [a, b, c, d] = LIGHT[segment(hour())]; sky.color.lerp(c0.set(a), k); sky.intensity += (b - sky.intensity) * k; sun.color.lerp(c0.set(c), k); sun.intensity += (d * (S.weather === 'sunny' ? 1 : S.weather === 'cloudy' ? .5 : .25) - sun.intensity) * k; };
const marks = () => { const w = weatherOf.last, at = w && weatherOf.now(new Date(w.at)); $('#weather').textContent = (HOME ? HOME.name + ' ' : '') + WEATHER[S.weather]; $('#from').textContent = !HOME ? '' : S.byHand ? '手动' : w ? `Open-Meteo ${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}` : '还没查到天气'; for (const b of document.querySelectorAll('[data-do]')) { const n = b.dataset.do; b.setAttribute('aria-pressed', n === view || n === S.act || (n === 'rest' && S.act === 'sleep')); } };
const DO = { hi: () => go('hi', 6), work: () => go('work', 300), rest: () => go(habit(hour()) === 'sleep' ? 'sleep' : 'rest', 300), now: () => { S.byHand = !HOME; real(); save(); go(habit(hour())); }, weather: () => { S.byHand = true; const k = Object.keys(WEATHER); S.weather = k[(k.indexOf(S.weather) + 1) % k.length]; save(); marks(); }, face: () => look('face'), near: () => look('near'), room: () => look('room') };
for (const b of document.querySelectorAll('[data-do]')) b.onclick = () => DO[b.dataset.do]();
const ray = new THREE.Raycaster(); let down = null, fingers = 0;
R.domElement.addEventListener('pointerdown', e => { fingers++; down = fingers === 1 && [e.clientX, e.clientY]; if (fingers > 1 || e.button === 2) { free = true; goal.d = goal.az = null; } });
R.domElement.addEventListener('pointermove', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 9) { down = null; goal.az = null; if (view === 'face') { view = 'near'; marks(); } } });
R.domElement.addEventListener('wheel', () => { free = true; goal.d = goal.az = null; }, { passive: true });
addEventListener('pointercancel', () => { fingers = Math.max(0, fingers - 1); down = null; });
addEventListener('pointerup', e => { fingers = Math.max(0, fingers - 1); if (!down) return; down = null; ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); if (ray.intersectObject(me, true).length) speak(LINES[S.act][0]); });

// ---------- 8. run
size(); cam.position.copy(MID).add(o.setFromSpherical(sph.set(whole(), Math.PI / 2 - .59, Math.PI / 4))); ctl.target.copy(MID); ctl.update();
S.act = habit(hour()); me.position.set(PLACE[S.act][0], 0, PLACE[S.act][1]); me.rotation.y = FACING[S.act]; $('#say').textContent = SAY[S.act]; light(1); marks();
const frame = dt => {
  for (let n = Math.ceil(dt / .034), i = 0; i < n; i++) life(dt / n);
  clock(); weatherOf.check(); light(1 - Math.exp(-dt * 2)); follow(dt); ctl.update(); walls(); R.render(scene, cam);
  if (bubble > 0) { if ((bubble -= dt) <= 0) $('#bubble').classList.remove('on'); o.set(me.position.x, me.position.y + 2.5, me.position.z).project(cam); const b = $('#bubble'); b.style.transform = `translate(${clamp((o.x + 1) / 2 * innerWidth - b.offsetWidth / 2, 10, innerWidth - b.offsetWidth - 10)}px,${Math.max(pad.t + 4, (1 - o.y) / 2 * innerHeight - b.offsetHeight)}px)`; }
};
const loop = createLoop({
  R, frame, size, active: () => true, restored: () => {},          // restored: make environment maps and other render targets again here
  rate: () => goal.d != null || goal.az != null ? 60 : S.phase === 'walk' || bubble > 0 || S.weather === 'rain' || S.weather === 'snow' ? 30 : 15,
  back: away => { shown = ''; if (away > 2 && !(S.asked > away)) { S.asked = 0; const a = habit(hour()); if (a !== S.act) { go(a); me.position.set(PLACE[a][0], 0, PLACE[a][1]); } light(1); } },
});
window.MuseRoom = loop.api; window.ready = true;
