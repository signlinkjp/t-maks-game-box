/* PENTO CATS — the 3D cat park.
 *
 * The island, its water and its props live in `park3d/world.js`; this module
 * mounts the camera, the cats, the tap card and the area pins on top of it.
 *
 * Each cat is the app's own vector art on a billboard that turns to the
 * camera, stands on a real perch (a tower platform, a rock ledge, the deck),
 * keeps a soft contact shadow and hops when tapped.  The whole park is one
 * canvas: one finger orbits, two fingers pan and pinch, the +/− buttons dolly,
 * an area chip flies the camera there, and a tap on a cat opens its card.
 *
 * Everything created here is released by dispose(): textures, geometries,
 * timers, listeners and the renderer.
 */

import {
  ZONES, ZONE_BY_KEY, zoneKeyFor, zoneOf, terrainHeight,
  clamp, lerp, hash2, buildWorld,
} from './park3d/world.js';
import { iconSVG } from './render/breed-icons.js';

const CAT_ASPECT = 192 / 170;
const FEET = [169, 167, 167, 169, 167, 169, 148, 167, 168, 168];

function footOffset(pose, h) {
  const row = FEET[pose] === undefined ? 169 : FEET[pose];
  return h * (0.5 - (170 - row) / 170);
}

const catHeight = (cat) => {
  if (cat.big) return 3.15;
  const size = String(cat.size || '');
  if (size === 'Toy') return 1.55;
  if (size === 'Small') return 1.85;
  if (size === 'Large') return 2.35;
  if (size === 'Medium to large') return 2.2;
  return 2.05;
};

export function zones() {
  return ZONES.map((z) => ({ key: z.key, x: z.x, z: z.z }));
}

export function zoneFor(cat) { return zoneKeyFor(cat); }

/* ------------------------------------------------------------------ */
/* Mount                                                              */
/* ------------------------------------------------------------------ */

export function mount(host, opts) {
  opts = opts || {};
  if (!host) return null;
  const T = window.THREE;
  const tr = opts.tr || ((key) => key);
  const zoneLabel = (key) => (opts.zoneKey ? tr(opts.zoneKey(key)) : key);
  if (!T) {
    host.innerHTML = '<div class="park3d-fallback">' + tr('parkNoWebgl') + '</div>';
    return null;
  }

  const timers = [];
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };

  /* --- renderer + scene -------------------------------------------- */
  /* Colours in this app are authored as sRGB hex; without this three.js would
     read them as linear and wash the whole park out. */
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(host.clientWidth || 360, host.clientHeight || 640, false);
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.domElement.className = 'park3d-canvas';
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', tr('parkAria'));
  host.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(52, (host.clientWidth || 360) / (host.clientHeight || 640), 0.4, 900);
  const world = buildWorld(scene, renderer, { tr });

  const sun = world.sun;
  const contactTex = world.contactTex;

  /* --- cats --------------------------------------------------------- */
  const catList = [];
  const meshes = [];
  const meshById = new Map();
  const texCache = new Map();
  const queue = [];
  const planeGeo = new T.PlaneGeometry(1, 1);

  const groundGeo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const contacts = new T.InstancedMesh(groundGeo, new T.MeshBasicMaterial({
    map: contactTex, transparent: true, depthWrite: false, opacity: 0.75,
  }), 1);
  contacts.count = 0;
  contacts.instanceMatrix.setUsage(T.DynamicDrawUsage);
  contacts.frustumCulled = false;
  contacts.renderOrder = 1;
  scene.add(contacts);

  const ring = new T.Mesh(
    new T.RingGeometry(0.85, 1.15, 32).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.85, depthWrite: false })
  );
  ring.visible = false;
  ring.renderOrder = 2;
  scene.add(ring);

  function catTexture(id, pose) {
    const key = id + ':' + pose;
    let entry = texCache.get(key);
    if (entry) return entry;
    const svg = iconSVG(id, false, pose);
    entry = { tex: null, ready: false, failed: !svg };
    texCache.set(key, entry);
    if (!svg) return entry;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 192; c.height = 170;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 192, 184);
      const tex = new T.CanvasTexture(c);
      tex.encoding = T.sRGBEncoding;
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      entry.tex = tex;
      entry.ready = true;
      if (entry.pending) entry.pending.forEach((fn) => fn(tex));
      entry.pending = null;
    };
    img.onerror = () => { entry.failed = true; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return entry;
  }

  function applyTexture(mesh, entry) {
    const tex = entry.tex;
    if (!tex) return;
    const mat = mesh.material;
    mat.map = tex;
    mat.needsUpdate = true;
    mesh.customDepthMaterial = new T.MeshDepthMaterial({
      depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.35,
    });
    mesh.visible = true;
  }

  function groundRing(zone, count, startIndex) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const ringIndex = Math.floor(i / 10);
      const inRing = Math.min(count - ringIndex * 10, 10);
      const k = i - ringIndex * 10;
      const a = (k / Math.max(1, inRing)) * Math.PI * 2 + ringIndex * 0.6 + hash2(startIndex + i, 13) * 0.3;
      const rad = zone.r * (0.42 + ringIndex * 0.34) + (hash2(startIndex + i, 29) - 0.5) * 2.4;
      let x = zone.x + Math.cos(a) * rad;
      let z = zone.z + Math.sin(a) * rad;
      let y = terrainHeight(x, z);
      if (y < 0.9) {
        x = lerp(x, zone.x, 0.45); z = lerp(z, zone.z, 0.45);
        y = terrainHeight(x, z);
      }
      out.push({ x, y: y + 0.03, z, face: a + Math.PI / 2 });
    }
    return out;
  }

  function buildCats(list) {
    const byZone = {};
    list.forEach((cat) => {
      const key = cat.zone || zoneKeyFor(cat);
      (byZone[key] = byZone[key] || []).push(cat);
    });
    const placed = [];
    Object.keys(byZone).forEach((key) => {
      const zone = zoneOf(key);
      const pool = (world.anchors[key] || []).slice();
      const cats = byZone[key];
      const extra = Math.max(0, cats.length - pool.length);
      const ringSpots = groundRing(zone, extra + 4, key.length * 7);
      let r = 0;
      cats.forEach((cat, i) => {
        const spot = i < pool.length ? pool[i] : ringSpots[r++ % ringSpots.length];
        placed.push({ cat, spot, key });
      });
    });
    return placed;
  }

  function makeCatMesh(entry) {
    const mesh = new T.Mesh(planeGeo, new T.MeshBasicMaterial({
      transparent: true, alphaTest: 0.38, side: T.DoubleSide, color: 0xfdfaf2,
    }));
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    mesh.visible = false;
    mesh.userData = {
      cat: entry.cat,
      anchor: entry.spot,
      h: catHeight(entry.cat),
      pose: entry.pose,
      hop: 0,
      phase: hash2(entry.cat.id.length + entry.cat.id.charCodeAt(0), 71) * Math.PI * 2,
      baseY: entry.spot.y,
      halfW: 0,
    };
    const h = mesh.userData.h;
    mesh.scale.set(h * CAT_ASPECT, h, 1);
    mesh.position.set(entry.spot.x, entry.spot.y + footOffset(entry.pose, h), entry.spot.z);
    mesh.rotation.y = Math.atan2(camera.position.x - entry.spot.x, camera.position.z - entry.spot.z);
    scene.add(mesh);
    const tex = catTexture(entry.cat.id, entry.pose);
    if (tex.ready) applyTexture(mesh, tex);
    else if (!tex.failed) {
      tex.pending = tex.pending || [];
      tex.pending.push((t) => applyTexture(mesh, { tex: t }));
      queue.push(mesh);
    }
    return mesh;
  }

  function rebuildCats() {
    meshes.forEach((mesh) => {
      scene.remove(mesh);
      mesh.material.dispose();
      mesh.customDepthMaterial = null;
    });
    meshes.length = 0;
    meshById.clear();
    catList.length = 0;
    const placed = buildCats(opts.cats || []);
    placed.forEach((entry) => {
      const pose = entry.cat.pose === undefined ? 0 : entry.cat.pose;
      const mesh = makeCatMesh({ cat: entry.cat, spot: entry.spot, pose });
      meshes.push(mesh);
      meshById.set(entry.cat.id, mesh);
      catList.push(mesh.userData);
    });
    contacts.count = meshes.length;
    contacts.instanceMatrix.needsUpdate = true;
    layoutContacts();
  }

  function layoutContacts() {
    const m = new T.Matrix4();
    for (let i = 0; i < meshes.length; i++) {
      const u = meshes[i].userData;
      const w = u.h * (u.cat.big ? 0.62 : 0.5);
      m.compose(
        new T.Vector3(u.anchor.x, u.anchor.y + 0.04, u.anchor.z),
        new T.Quaternion(),
        new T.Vector3(w, 1, w * 0.62)
      );
      contacts.setMatrixAt(i, m);
    }
    contacts.instanceMatrix.needsUpdate = true;
  }

  /* --- camera ------------------------------------------------------- */
  const cam = { az: 0.5, polar: 0.95, dist: 200, tx: 0, ty: 6, tz: 0 };
  const want = { ...cam };
  let flying = false, flyT = 0, flyFrom = null, flyTo = null, flyDur = 1.15;
  let userMoved = false;

  const aspect = () => (host.clientWidth || 360) / (host.clientHeight || 640);
  function fitWidth(widthUnits) {
    const halfV = Math.tan((camera.fov * Math.PI / 180) / 2);
    return (widthUnits / 2) / (halfV * aspect() * 0.94);
  }
  /* Opening shot: the tower plaza from the south, with the deck, the flower
     hill and the pond all in view.  The ⤢ button pulls back to the whole map. */
  function heroView() {
    return { az: 0.52, polar: 0.99, dist: clamp(fitWidth(84), 92, 140), tx: 0, ty: 6, tz: -2 };
  }
  function mapView() {
    return { az: 0.52, polar: 1.0, dist: clamp(fitWidth(190), 260, 460), tx: 0, ty: 9, tz: -6 };
  }
  const defaultView = heroView;
  function applyView(v) {
    cam.az = want.az = v.az; cam.polar = want.polar = v.polar; cam.dist = want.dist = v.dist;
    cam.tx = want.tx = v.tx; cam.ty = want.ty = v.ty; cam.tz = want.tz = v.tz;
  }
  applyView(defaultView());

  function applyCamera() {
    const sp = Math.sin(cam.polar), cp = Math.cos(cam.polar);
    camera.position.set(
      cam.tx + cam.dist * Math.sin(cam.az) * sp,
      cam.ty + cam.dist * cp,
      cam.tz + cam.dist * Math.cos(cam.az) * sp
    );
    camera.lookAt(cam.tx, cam.ty, cam.tz);
    world.sky.position.copy(camera.position);
  }

  function flyToZone(key, instant) {
    const z = ZONE_BY_KEY[key];
    if (!z) return;
    userMoved = true;
    const to = {
      az: z.cam.az, polar: z.cam.polar, dist: z.cam.dist,
      tx: z.x, ty: z.cam.ty === undefined ? terrainHeight(z.x, z.z) + 3 : z.cam.ty, tz: z.z,
    };
    if (instant) { applyView(to); flying = false; applyCamera(); return; }
    flyFrom = { ...want };
    let dAz = to.az - flyFrom.az;
    while (dAz > Math.PI) dAz -= Math.PI * 2;
    while (dAz < -Math.PI) dAz += Math.PI * 2;
    flyTo = { ...to, az: flyFrom.az + dAz };
    flyT = 0;
    flying = true;
  }
  function resetView() {
    userMoved = false;
    flyFrom = { ...want };
    flyTo = mapView();
    flyT = 0;
    flying = true;
  }
  function zoomBy(factor) {
    flying = false;
    userMoved = true;
    want.dist = clamp(want.dist * factor, 12, 320);
  }

  /* --- pointers ------------------------------------------------------ */
  const el = renderer.domElement;
  el.style.touchAction = 'none';
  const pointers = {};
  let pCount = 0, dragState = null, pinchState = null, lastTap = 0, tapTimer = 0;

  const localPoint = (e) => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
  };
  function setPointer(e) {
    const p = localPoint(e);
    pointers[e.pointerId] = { x: p.x, y: p.y, w: p.w, h: p.h };
    pCount = Object.keys(pointers).length;
  }
  function dropPointer(e) {
    delete pointers[e.pointerId];
    pCount = Object.keys(pointers).length;
  }

  function onDown(e) {
    if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
    flying = false;
    userMoved = true;
    setPointer(e);
    if (pCount === 1) {
      dragState = { x: e.clientX, y: e.clientY, moved: 0, t: performance.now() };
      pinchState = null;
    } else if (pCount === 2) {
      const ids = Object.keys(pointers);
      const a = pointers[ids[0]], b = pointers[ids[1]];
      pinchState = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, dist: want.dist };
      dragState = null;
    }
  }
  function onMove(e) {
    if (!pointers[e.pointerId]) return;
    setPointer(e);
    if (pCount >= 2 && pinchState) {
      const ids = Object.keys(pointers);
      const a = pointers[ids[0]], b = pointers[ids[1]];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchState.d > 0) want.dist = clamp(pinchState.dist * (pinchState.d / Math.max(1, d)), 12, 320);
      const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      const dx = cx - pinchState.cx, dy = cy - pinchState.cy;
      if (Math.abs(dx) + Math.abs(dy) > 0.5) {
        const scale = want.dist * 0.0017;
        want.tx -= (Math.cos(want.az) * dx + Math.sin(want.az) * dy) * scale;
        want.tz += (Math.sin(want.az) * dx - Math.cos(want.az) * dy) * scale;
        want.tx = clamp(want.tx, -70, 70);
        want.tz = clamp(want.tz, -70, 70);
        pinchState.cx = cx; pinchState.cy = cy;
      }
      pinchState.d = d;
      dragState = null;
      return;
    }
    if (dragState) {
      const dx = e.clientX - dragState.x, dy = e.clientY - dragState.y;
      dragState.moved += Math.abs(dx) + Math.abs(dy);
      dragState.x = e.clientX; dragState.y = e.clientY;
      want.az -= dx * 0.0062;
      want.polar = clamp(want.polar + dy * 0.0044, 0.26, 1.34);
    }
  }
  function endPointer(e) {
    const wasDrag = dragState;
    const p = pointers[e.pointerId];
    dropPointer(e);
    if (pCount < 2) pinchState = null;
    if (pCount === 0 && wasDrag) {
      const now = performance.now();
      if (wasDrag.moved < 9 && now - wasDrag.t < 520) {
        if (now - lastTap < 320) {
          const hit = groundAt(p);
          if (hit) {
            want.tx = hit.x; want.tz = hit.z; want.ty = hit.y + 2;
            want.dist = clamp(want.dist * 0.55, 12, 320);
          }
          lastTap = 0;
        } else {
          lastTap = now;
          clearTimeout(tapTimer);
          tapTimer = setTimeout(() => { if (lastTap === now) tapAt(p); }, 280);
          timers.push(tapTimer);
        }
      }
      dragState = null;
    }
  }
  function onWheel(e) {
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 0.9 : 1.1);
  }
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', endPointer);
  el.addEventListener('pointercancel', endPointer);
  el.addEventListener('wheel', onWheel, { passive: false });

  function ndc(p) { return new T.Vector2((p.x / p.w) * 2 - 1, -(p.y / p.h) * 2 + 1); }
  const raycaster = new T.Raycaster();
  function groundAt(p) {
    if (!p) return null;
    raycaster.setFromCamera(ndc(p), camera);
    const hits = raycaster.intersectObject(world.terrain, false);
    return hits.length ? hits[0].point : null;
  }
  function tapAt(p) {
    raycaster.setFromCamera(ndc(p), camera);
    const visible = meshes.filter((m) => m.visible);
    const hits = raycaster.intersectObjects(visible, false);
    if (hits.length) {
      const mesh = hits[0].object;
      select(mesh.userData.cat, mesh);
      return;
    }
    hideCard();
  }

  /* --- pins ---------------------------------------------------------- */
  const pins = [];
  function makePins() {
    ZONES.forEach((zone) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'p3-pin';
      btn.innerHTML = '<b></b><i></i>';
      btn.addEventListener('click', (e) => { e.stopPropagation(); hideCard(); flyToZone(zone.key); });
      host.appendChild(btn);
      pins.push({ el: btn, zone });
    });
  }
  function paintPins() {
    const counts = {};
    meshes.forEach((m) => {
      const key = m.userData.zoneKey;
      counts[key] = (counts[key] || 0) + 1;
    });
    pins.forEach(({ el: node, zone }) => {
      node.querySelector('b').textContent = zoneLabel(zone.key);
      const n = counts[zone.key] || 0;
      node.querySelector('i').textContent = n ? String(n) : '';
      node.classList.toggle('has', n > 0);
    });
  }

  /* --- bubble + card -------------------------------------------------- */
  const bubble = document.createElement('div');
  bubble.className = 'p3-bubble';
  bubble.hidden = true;
  host.appendChild(bubble);
  let bubbleTimer = 0;

  const card = document.createElement('div');
  card.className = 'p3-card';
  card.hidden = true;
  card.innerHTML =
    '<button class="p3-card-close" type="button" aria-label="' + tr('close') + '">×</button>' +
    '<div class="p3-card-body"><img class="p3-card-photo" alt="">' +
    '<div class="p3-card-text"><small class="p3-card-region"></small><strong class="p3-card-name"></strong>' +
    '<p class="p3-card-line"></p><div class="p3-card-actions">' +
    '<button class="p3-card-book" type="button"></button>' +
    '<button class="p3-card-fav" type="button"></button></div></div></div>';
  host.appendChild(card);
  card.querySelector('.p3-card-close').addEventListener('click', () => hideCard());
  card.querySelector('.p3-card-book').addEventListener('click', () => {
    const cat = selected && selected.cat;
    if (cat) { hideCard(); if (opts.onOpenBook) opts.onOpenBook(cat.id); }
  });
  card.querySelector('.p3-card-fav').addEventListener('click', () => {
    const cat = selected && selected.cat;
    if (!cat) return;
    const on = !cat.favorite;
    cat.favorite = on;
    if (opts.onFavorite) opts.onFavorite(cat.id, on);
    paintCard(selected.cat);
  });

  let selected = null;
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  function paintCard(cat) {
    card.querySelector('.p3-card-photo').src = cat.photo || '';
    card.querySelector('.p3-card-photo').alt = cat.name || '';
    card.querySelector('.p3-card-region').textContent = cat.region || '';
    card.querySelector('.p3-card-name').textContent = cat.nickname || cat.name || '';
    card.querySelector('.p3-card-line').textContent = cat.line || '';
    card.querySelector('.p3-card-book').textContent = tr('openBook');
    card.querySelector('.p3-card-fav').textContent = (cat.favorite ? '★ ' : '☆ ') + tr('favorite');
    card.querySelector('.p3-card-fav').setAttribute('aria-pressed', String(Boolean(cat.favorite)));
  }
  function showBubble(cat) {
    bubble.innerHTML = '<b>' + escapeHtml(cat.nickname || cat.name || '') + '</b><em>' + escapeHtml(cat.line || '') + '</em>';
    bubble.hidden = false;
    bubble.classList.add('on');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(hideBubble, 4200);
    timers.push(bubbleTimer);
  }
  function hideBubble() { bubble.classList.remove('on'); bubble.hidden = true; }
  function hideCard() {
    card.hidden = true;
    selected = null;
    ring.visible = false;
    hideBubble();
  }
  function select(cat, mesh) {
    selected = { cat, mesh };
    showBubble(cat);
    paintCard(cat);
    card.hidden = false;
    if (mesh) {
      mesh.userData.hop = 1;
      ring.visible = true;
      ring.position.set(mesh.userData.anchor.x, mesh.userData.anchor.y + 0.06, mesh.userData.anchor.z);
      ring.scale.setScalar(mesh.userData.h * 0.55);
    }
    if (opts.onSelect) opts.onSelect(cat);
  }
  function placeOverlays() {
    if (bubble.hidden || !selected) return;
    const mesh = selected.mesh;
    if (!mesh || !mesh.visible) { bubble.style.opacity = '0'; return; }
    const sc = project(new T.Vector3(mesh.position.x, mesh.position.y + mesh.userData.h * 0.6, mesh.position.z));
    const bw = host.clientWidth || 360, bh = host.clientHeight || 640;
    bubble.style.left = clamp(sc.x, 84, bw - 84) + 'px';
    bubble.style.top = clamp(sc.y - 10, 96, bh - 220) + 'px';
    bubble.style.opacity = sc.visible ? '1' : '0';
  }
  function project(v3) {
    const p = v3.clone().project(camera);
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    return {
      x: (p.x * 0.5 + 0.5) * w,
      y: (-p.y * 0.5 + 0.5) * h,
      visible: p.z < 1 && Math.abs(p.x) < 1.2 && Math.abs(p.y) < 1.2,
    };
  }

  /* --- animation ------------------------------------------------------ */
  const clock = new T.Clock();
  let rafId = 0, running = true, time = 0;
  let frames = 0, fps = 0, fpsT = 0, fpsCount = 0;
  const reduced = Boolean(opts.reducedMotion);
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const pinVec = new T.Vector3();

  function sizePins() {
    const w = host.clientWidth || 360, h = host.clientHeight || 640;
    for (const pin of pins) {
      const zone = pin.zone;
      pinVec.set(zone.x, terrainHeight(zone.x, zone.z) + 7, zone.z);
      const d = camera.position.distanceTo(pinVec);
      const sc = project(pinVec);
      const show = sc.visible && d > 118 && sc.x > 40 && sc.x < w - 40 && sc.y > 96 && sc.y < h - 176;
      pin.el.style.opacity = show ? String(clamp((d - 118) / 60, 0, 1)) : '0';
      pin.el.style.pointerEvents = show ? 'auto' : 'none';
      if (show) { pin.el.style.left = sc.x + 'px'; pin.el.style.top = sc.y + 'px'; }
    }
  }

  function frame() {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    const raw = clock.getDelta();
    const dt = Math.min(raw, 0.05);
    time += dt;
    frames++;
    fpsCount++;
    if (time - fpsT > 1) { fps = Math.round(fpsCount / (time - fpsT)); fpsT = time; fpsCount = 0; }

    if (flying && flyFrom && flyTo) {
      flyT += raw / flyDur;
      const t = ease(clamp(flyT, 0, 1));
      want.az = lerp(flyFrom.az, flyTo.az, t);
      want.polar = lerp(flyFrom.polar, flyTo.polar, t);
      want.dist = lerp(flyFrom.dist, flyTo.dist, t);
      want.tx = lerp(flyFrom.tx, flyTo.tx, t);
      want.ty = lerp(flyFrom.ty, flyTo.ty, t);
      want.tz = lerp(flyFrom.tz, flyTo.tz, t);
      if (flyT >= 1) flying = false;
    }
    const k = 1 - Math.exp(-dt * (flying ? 30 : 9));
    cam.az += (want.az - cam.az) * k;
    cam.polar += (want.polar - cam.polar) * k;
    cam.dist += (want.dist - cam.dist) * k;
    cam.tx += (want.tx - cam.tx) * k;
    cam.ty += (want.ty - cam.ty) * k;
    cam.tz += (want.tz - cam.tz) * k;
    applyCamera();

    world.update(time, dt);

    const cp = camera.position;
    for (let i = 0; i < meshes.length; i++) {
      const m = meshes[i];
      if (!m.visible) continue;
      const u = m.userData;
      if (u.hop > 0) u.hop = Math.max(0, u.hop - dt * 1.35);
      const bob = reduced ? 0 : Math.sin(time * 1.25 + u.phase) * 0.035 * u.h;
      const hop = Math.sin(u.hop * Math.PI) * 0.42 * u.h;
      m.position.y = u.baseY + footOffset(u.pose, u.h) + bob + hop;
      m.rotation.y = Math.atan2(cp.x - m.position.x, cp.z - m.position.z);
    }
    if (ring.visible && selected && selected.mesh) {
      const pulse = 1 + Math.sin(time * 3) * 0.06;
      ring.scale.setScalar(selected.mesh.userData.h * 0.55 * pulse);
    }
    if (card.hidden) sizePins(); else {
      for (const pin of pins) pin.el.style.opacity = '0';
    }
    placeOverlays();

    /* cats bob and hop, so refresh the shadow map about once a second */
    if (frames % 60 === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }

  /* --- first paint ---------------------------------------------------- */
  makePins();
  rebuildCats();
  paintPins();
  meshes.forEach((m) => {
    const key = zoneKeyFor(m.userData.cat);
    m.userData.zoneKey = key;
    const zone = ZONE_BY_KEY[key];
    m.rotation.y = Math.atan2(zone.x - m.position.x, zone.z - m.position.z);
  });
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  later(() => { renderer.shadowMap.needsUpdate = true; }, 1800);
  later(() => { renderer.shadowMap.needsUpdate = true; }, 5200);
  applyCamera();
  frame();

  /* --- resize / visibility --------------------------------------------- */
  let ro = null;
  function resize() {
    const w = host.clientWidth || 360, h = host.clientHeight || 640;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!userMoved) applyView(defaultView());
    applyCamera();
  }
  if (window.ResizeObserver) { ro = new ResizeObserver(resize); ro.observe(host); }
  else window.addEventListener('resize', resize);

  function onVisibility() {
    if (document.hidden) { running = false; cancelAnimationFrame(rafId); }
    else if (!running) { running = true; clock.getDelta(); frame(); }
  }
  document.addEventListener('visibilitychange', onVisibility);

  /* --- public controller ------------------------------------------------ */
  const api = {
    flyTo: (key) => { hideCard(); flyToZone(key); },
    zoom: zoomBy,
    resetView,
    resize,
    zones,
    anchors: (key) => (world.anchors[key] || []).map((a) => ({ x: a.x, y: a.y, z: a.z })),
    catPositions: () => meshes.map((m) => ({
      id: m.userData.cat.id, key: m.userData.zoneKey,
      x: m.position.x, y: m.position.y, z: m.position.z, foot: m.userData.anchor.y, h: m.userData.h,
    })),
    groundAt: (x, z) => terrainHeight(x, z),
    counts() {
      const out = {};
      ZONES.forEach((z) => { out[z.key] = 0; });
      meshes.forEach((m) => {
        const key = zoneKeyFor(m.userData.cat);
        out[key] = (out[key] || 0) + 1;
      });
      return out;
    },
    stats: () => ({
      fps, frames, cats: meshes.length, visible: meshes.filter((m) => m.visible).length,
      calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
      camera: { ...cam },
    }),
    screenOf(id) {
      const mesh = meshById.get(id);
      if (!mesh || !mesh.visible) return null;
      const sc = project(mesh.position);
      return { x: sc.x, y: sc.y, visible: sc.visible };
    },
    selectById(id) {
      const mesh = meshById.get(id);
      if (!mesh) return false;
      select(mesh.userData.cat, mesh);
      return true;
    },
    selected: () => (selected ? selected.cat.id : null),
    hasCard: () => !card.hidden,
    setCats(cats) {
      const next = cats || [];
      /* A rename, a favourite or a pose that is already showing needs no new
         meshes: hand the fresh record to the cat that is already standing. */
      const same = next.length === meshes.length && next.every((cat) => {
        const mesh = meshById.get(cat.id);
        return mesh && mesh.userData.pose === (cat.pose === undefined ? 0 : cat.pose);
      });
      opts.cats = next;
      if (same) {
        next.forEach((cat) => { meshById.get(cat.id).userData.cat = cat; });
        paintPins();
        return;
      }
      rebuildCats();
      paintPins();
    },
    setDecorations(list) {
      (list || []).forEach((d) => world.setDecoration(d.id, d.shown));
    },
    playAll() {
      meshes.forEach((m, i) => { later(() => { m.userData.hop = 1; }, i * 26); });
      if (opts.onPlayAll) opts.onPlayAll();
    },
    debug() { return { running, flying, flyT, frames, fps, cats: meshes.length }; },
    pause() { running = false; cancelAnimationFrame(rafId); },
    resume() { if (!running) { running = true; clock.getDelta(); frame(); } },
    dispose() {
      running = false;
      cancelAnimationFrame(rafId);
      timers.forEach((id) => clearTimeout(id));
      timers.length = 0;
      clearTimeout(bubbleTimer);
      clearTimeout(tapTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', endPointer);
      el.removeEventListener('pointercancel', endPointer);
      el.removeEventListener('wheel', onWheel);
      if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
      meshes.forEach((m) => { m.material.dispose(); if (m.customDepthMaterial) m.customDepthMaterial.dispose(); });
      texCache.forEach((entry) => { if (entry.tex) entry.tex.dispose(); });
      texCache.clear();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const list = Array.isArray(o.material) ? o.material : [o.material];
          list.forEach((mm) => {
            Object.keys(mm).forEach((key) => {
              const v = mm[key];
              if (v && v.isTexture && v !== contactTex) v.dispose();
            });
            mm.dispose();
          });
        }
      });
      if (contactTex) contactTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
      [bubble, card, ...pins.map((p) => p.el)].forEach((node) => {
        if (node && node.parentNode) node.parentNode.removeChild(node);
      });
      if (window.__park3d === api) window.__park3d = null;
    },
  };
  window.__park3d = api;
  return api;
}

let current = null;

export function mountOnce(host, opts) {
  if (current) { try { current.dispose(); } catch (e) { /* already gone */ } current = null; }
  current = mount(host, opts);
  return current;
}

export function unmount() {
  if (current) { try { current.dispose(); } catch (e) { /* already gone */ } current = null; }
}
