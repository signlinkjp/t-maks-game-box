/* PENTO CATS — 3D world: the cat park island.
 *
 * One rolling garden carries six areas as real ground: a sun terrace with a
 * wooden deck, a plaza of cat towers, a bamboo path, a flower hill, a koi pond
 * and the rocky hill where the big cats live.  The terrain, the water, the sky
 * and every prop are built here; `park3d.js` mounts the camera, the cats and
 * the interface on top.
 *
 * Units are metres-ish: the park is ~180 across, a cat stands ~2 tall.
 */

const TAU = Math.PI * 2;

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
}
export function fbm(x, y) {
  return noise2(x, y) * 0.55 + noise2(x * 2.03 + 5.1, y * 2.03 - 3.2) * 0.3 +
    noise2(x * 4.07 - 1.7, y * 4.07 + 8.4) * 0.15;
}
function gauss(x, z, cx, cz, sigma) {
  const dx = x - cx, dz = z - cz;
  return Math.exp(-(dx * dx + dz * dz) / (2 * sigma * sigma));
}
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Areas                                                               */
/* ------------------------------------------------------------------ */

/* `cam` places the camera when the area chip is tapped. */
export const ZONES = [
  { key: 'terrace', x: -34, z: 26, r: 12, cam: { az: 1.97, polar: 1.28, dist: 34, ty: 3.4 } },
  { key: 'tower', x: 2, z: 2, r: 16, cam: { az: 0.30, polar: 1.30, dist: 42, ty: 4.6 } },
  { key: 'forest', x: -32, z: -24, r: 13, cam: { az: 1.00, polar: 1.30, dist: 36, ty: 4.0 } },
  { key: 'flower', x: 34, z: 22, r: 13, cam: { az: -2.13, polar: 1.29, dist: 34, ty: 3.2 } },
  { key: 'pond', x: 30, z: -20, r: 14, cam: { az: -0.90, polar: 1.26, dist: 36, ty: 2.6 } },
  { key: 'rock', x: -2, z: -50, r: 14, cam: { az: 0.08, polar: 1.18, dist: 48, ty: 7.0 } },
];
export const ZONE_BY_KEY = {};
ZONES.forEach((z) => { ZONE_BY_KEY[z.key] = z; });

/* Which garden a cat lives in: its region, and the big cats get the rock. */
const REGION_ZONE = {
  jp: 'terrace',
  asia: 'forest',
  europe: 'flower',
  north_america: 'tower',
  africa: 'pond',
  middle_east: 'pond',
  oceania: 'pond',
  south_america: 'pond',
  eurasia: 'pond',
};
export function zoneKeyFor(cat) {
  if (!cat) return 'tower';
  if (cat.big) return 'rock';
  return REGION_ZONE[cat.regionKey || cat.region] || 'tower';
}
export function zoneOf(key) { return ZONE_BY_KEY[key] || ZONES[1]; }

/* ------------------------------------------------------------------ */
/* Ground                                                              */
/* ------------------------------------------------------------------ */

/** Gravel walks that tie the plaza to every area. */
const PATHS = [
  [[2, 2], [-12, 12], [-25, 20], [-34, 24]],
  [[2, 2], [16, 8], [27, 16], [34, 21]],
  [[2, 2], [-14, -8], [-24, -16], [-32, -22]],
  [[2, 2], [16, -6], [24, -12], [28, -16]],
  [[2, 2], [0, -18], [-2, -34], [-2, -44]],
  [[-12, 12], [-24, 2], [-30, -12]],
];

function distToSegment(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const len = dx * dx + dz * dz;
  let t = len ? ((px - ax) * dx + (pz - az) * dz) / len : 0;
  t = clamp(t, 0, 1);
  const x = ax + dx * t, z = az + dz * t;
  return Math.hypot(px - x, pz - z);
}

/** 1 on a walk, 0 off it, with a soft edge. */
export function pathMask(x, z) {
  let best = 99;
  for (let i = 0; i < PATHS.length; i++) {
    const line = PATHS[i];
    for (let j = 1; j < line.length; j++) {
      const d = distToSegment(x, z, line[j - 1][0], line[j - 1][1], line[j][0], line[j][1]);
      if (d < best) best = d;
    }
  }
  return 1 - smoothstep(1.5, 3.1, best);
}

export function terrainHeight(x, z) {
  const r = Math.sqrt(x * x * 0.9 + z * z);
  let h = 1.35 + 1.15 * fbm(x * 0.034 + 3.1, z * 0.034 - 2.2);
  /* a ring of hills keeps the park in a green hollow */
  h += 10.5 * smoothstep(52, 80, r) * (0.62 + 0.7 * fbm(x * 0.05 + 1.3, z * 0.05 - 4.4));
  /* big-cat rock hill in the north */
  h += 15.5 * gauss(x, z, -2, -50, 11.5) * (0.78 + 0.5 * fbm(x * 0.12, z * 0.12));
  h += 7.0 * gauss(x, z, 9, -39, 7);
  h += 5.2 * gauss(x, z, -17, -45, 8);
  /* flower hill east, bamboo rise west */
  h += 3.4 * gauss(x, z, 34, 22, 13);
  h += 2.6 * gauss(x, z, -32, -24, 15);
  /* the deck and the plaza stay flat */
  h = lerp(h, 1.62, smoothstep(15, 7, Math.hypot(x + 34, z - 26)));
  h = lerp(h, 1.34, smoothstep(20, 11, Math.hypot(x - 2, z - 2)));
  /* koi pond basin, its rim nudged by noise so it is not a circle */
  const pd = Math.hypot(x - 30, z + 20) * (0.9 + 0.26 * (fbm(x * 0.09 + 5, z * 0.09 - 3) - 0.5));
  h = lerp(h, -2.4 + 0.4 * fbm(x * 0.2, z * 0.2), smoothstep(16, 6.5, pd));
  return h;
}

export function terrainNormal(x, z) {
  const e = 0.8;
  const hx = terrainHeight(x + e, z) - terrainHeight(x - e, z);
  const hz = terrainHeight(x, z + e) - terrainHeight(x, z - e);
  return [ -hx, 2 * e, -hz ];
}

/* ------------------------------------------------------------------ */
/* World                                                               */
/* ------------------------------------------------------------------ */

export function buildWorld(scene, renderer, env) {
  const T = window.THREE;
  const tr = env.tr || ((k) => k);
  const rnd = mulberry32(20261210);
  const anchors = {};
  ZONES.forEach((z) => { anchors[z.key] = []; });
  const decorGroups = {};
  const sunDir = [ -0.45, 0.66, 0.38 ];
  const sunLen = Math.hypot(sunDir[0], sunDir[1], sunDir[2]);
  const SUN = { x: sunDir[0] / sunLen, y: sunDir[1] / sunLen, z: sunDir[2] / sunLen };
  const HORIZON = 0xdcebe4;

  scene.fog = new T.Fog(HORIZON, 240, 620);

  /* --- lights ----------------------------------------------------- */
  const hemi = new T.HemisphereLight(0xbfe0ff, 0x51632f, 0.5);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff4dc, 2.1);
  sun.position.set(SUN.x * 140, SUN.y * 140, SUN.z * 140);
  sun.castShadow = true;
  const shadowSize = (window.innerWidth || 400) > 700 ? 2048 : 1024;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  sun.shadow.camera.left = -92;
  sun.shadow.camera.right = 92;
  sun.shadow.camera.top = 92;
  sun.shadow.camera.bottom = -92;
  sun.shadow.camera.near = 20;
  sun.shadow.camera.far = 320;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.06;
  scene.add(sun);
  scene.add(sun.target);
  const fill = new T.DirectionalLight(0x9ccfff, 0.22);
  fill.position.set(70, 40, -80);
  scene.add(fill);
  scene.add(new T.AmbientLight(0xfff3e4, 0.07));

  /* --- shared helpers --------------------------------------------- */
  const add = (mesh, cast = true, receive = true) => {
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    scene.add(mesh);
    return mesh;
  };
  const canvas2d = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  function mergeGeos(list) {
    let total = 0;
    const parts = list.map((g) => (g.index ? g.toNonIndexed() : g));
    parts.forEach((g) => { total += g.attributes.position.count; });
    const p = new Float32Array(total * 3), n = new Float32Array(total * 3), u = new Float32Array(total * 2);
    let o = 0;
    parts.forEach((g) => {
      p.set(g.attributes.position.array, o * 3);
      if (g.attributes.normal) n.set(g.attributes.normal.array, o * 3);
      if (g.attributes.uv) u.set(g.attributes.uv.array, o * 2);
      o += g.attributes.position.count;
    });
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(p, 3));
    out.setAttribute('normal', new T.BufferAttribute(n, 3));
    out.setAttribute('uv', new T.BufferAttribute(u, 2));
    return out;
  }
  const moved = (g, x, y, z, ry, s) => {
    const m = new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(0, ry || 0, 0)),
      new T.Vector3(s || 1, s || 1, s || 1)
    );
    g.applyMatrix4(m);
    return g;
  };
  function whiteColors(g) {
    if (!g.attributes.color) {
      const n = g.attributes.position.count;
      const c = new Float32Array(n * 3);
      for (let i = 0; i < n * 3; i++) c[i] = 1;
      g.setAttribute('color', new T.BufferAttribute(c, 3));
    }
    return g;
  }
  function instanceMatrix(x, y, z, ry, s, sy) {
    const m = new T.Matrix4();
    m.compose(new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(0, ry || 0, 0)),
      new T.Vector3(s || 1, sy === undefined ? (s || 1) : sy, s || 1));
    return m;
  }
  function instanced(geometry, material, items, opts) {
    opts = opts || {};
    if (!items.length) return null;
    const im = new T.InstancedMesh(geometry, material, items.length);
    const c = new T.Color();
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      im.setMatrixAt(i, instanceMatrix(it.x, it.y === undefined ? it.h : it.y, it.z, it.r, it.s, it.sy));
      if (opts.tint) {
        c.setHSL(
          opts.tint.h + (hash2(i, 7) - 0.5) * (opts.tint.hv || 0.03),
          opts.tint.s,
          opts.tint.l + (hash2(i, 3) - 0.5) * (opts.tint.lv || 0.12)
        );
        im.setColorAt(i, c);
      }
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = !!opts.cast;
    im.receiveShadow = !!opts.receive;
    im.frustumCulled = false;
    scene.add(im);
    return im;
  }

  function noiseTexture(size, repeat) {
    const c = canvas2d(size, size), g = c.getContext('2d');
    const img = g.createImageData(size, size);
    for (let i = 0; i < size * size; i++) {
      const x = i % size, y = Math.floor(i / size);
      const v = 200 + Math.floor(56 * (fbm(x * 0.09, y * 0.09)));
      img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const tex = new T.CanvasTexture(c);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeat || 60, repeat || 60);
    tex.encoding = T.sRGBEncoding;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  function woodTexture(base, dark) {
    const c = canvas2d(256, 256), g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? dark : base;
      g.fillRect(0, i * 32, 256, 30);
      g.fillStyle = 'rgba(80,55,35,.18)';
      g.fillRect(0, i * 32 + 30, 256, 2);
    }
    for (let i = 0; i < 220; i++) {
      g.strokeStyle = `rgba(90,60,38,${0.05 + rnd() * 0.12})`;
      g.lineWidth = 0.7 + rnd() * 1.1;
      const y = rnd() * 256;
      g.beginPath(); g.moveTo(rnd() * 60, y); g.lineTo(120 + rnd() * 136, y + (rnd() - 0.5) * 3); g.stroke();
    }
    const tex = new T.CanvasTexture(c);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.encoding = T.sRGBEncoding;
    return tex;
  }

  function pavingTexture() {
    const S = 512, c = canvas2d(S, S), g = c.getContext('2d');
    g.fillStyle = '#c9bda6';
    g.fillRect(0, 0, S, S);
    const cell = 40;
    for (let y = 0; y < S + cell; y += cell) {
      for (let x = 0; x < S + cell; x += cell) {
        const px = x + (rnd() - 0.5) * 8, py = y + (rnd() - 0.5) * 8;
        const r = cell * (0.36 + rnd() * 0.1);
        const l = 0.74 + rnd() * 0.18;
        g.fillStyle = `rgb(${Math.round(214 * l)},${Math.round(204 * l)},${Math.round(182 * l)})`;
        g.beginPath(); g.ellipse(px, py, r, r * (0.82 + rnd() * 0.2), rnd() * 3, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(120,108,90,.28)'; g.lineWidth = 1.6; g.stroke();
      }
    }
    const tex = new T.CanvasTexture(c);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(2.6, 2.6);
    tex.encoding = T.sRGBEncoding;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  /* --- sky -------------------------------------------------------- */
  const skyUniforms = {
    uZenith: { value: new T.Color(0x3a86cc) },
    uHorizon: { value: new T.Color(0xd6ecf7) },
    uGround: { value: new T.Color(0xc4d6bd) },
    uSunDir: { value: new T.Vector3(SUN.x, SUN.y, SUN.z) },
    uSunColor: { value: new T.Color(0xfff4d8) },
  };
  const sky = new T.Mesh(
    new T.SphereGeometry(520, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false, uniforms: skyUniforms,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'varying vec3 vDir;',
        'uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uGround; uniform vec3 uSunDir; uniform vec3 uSunColor;',
        'void main(){',
        '  vec3 d = normalize(vDir);',
        '  float y = d.y;',
        '  vec3 col = mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.62));',
        '  col = mix(uGround, col, smoothstep(-0.18, 0.03, y));',
        '  float s = max(dot(d, uSunDir), 0.0);',
        '  col += uSunColor * pow(s, 900.0) * 2.2;',
        '  col += uSunColor * pow(s, 22.0) * 0.24;',
        '  col += uSunColor * pow(s, 4.0) * 0.06;',
        '  gl_FragColor = vec4(col, 1.0);',
        '}',
      ].join('\n'),
    })
  );
  sky.frustumCulled = false;
  scene.add(sky);

  /* clouds */
  function cloudTexture() {
    const c = canvas2d(256, 128), g = c.getContext('2d');
    g.clearRect(0, 0, 256, 128);
    for (let i = 0; i < 24; i++) {
      const x = 40 + rnd() * 176, y = 46 + rnd() * 42, r = 20 + rnd() * 36;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, 'rgba(255,255,255,0.9)');
      grd.addColorStop(0.55, 'rgba(253,250,244,0.5)');
      grd.addColorStop(1, 'rgba(250,246,238,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    return t;
  }
  const cloudTex = cloudTexture();
  const clouds = [];
  for (let i = 0; i < 20; i++) {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.38, depthWrite: false, fog: false }));
    const ang = rnd() * TAU, rad = i < 11 ? 130 + rnd() * 170 : 170 + rnd() * 150;
    sp.position.set(Math.cos(ang) * rad, i < 11 ? 90 + rnd() * 60 : 56 + rnd() * 40, Math.sin(ang) * rad);
    sp.scale.set(52 + rnd() * 44, 20 + rnd() * 14, 1);
    sp.userData.speed = 0.5 + rnd() * 0.8;
    clouds.push(sp); scene.add(sp);
  }

  /* --- terrain ---------------------------------------------------- */
  const SIZE = 180, SEG = 190;
  const geo = new T.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cLawn = new T.Color(0x74ae3d), cLawnDark = new T.Color(0x4c7f2f);
  const cFloor = new T.Color(0x466d2c), cStone = new T.Color(0xc6b99f);
  const cGravel = new T.Color(0xd8c6a0), cSand = new T.Color(0xe2cf9b);
  const cMud = new T.Color(0x6d5c3d), cRock = new T.Color(0x8f8574);
  const cRockDark = new T.Color(0x655f53), cDry = new T.Color(0xa89a54);
  const cPath = new T.Color(0xd3c09a);
  const tmp = new T.Color();
  const pondX = 30, pondZ = -20;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const h = terrainHeight(x, z);
    pos.setY(i, h);
    const n = terrainNormal(x, z);
    const nl = Math.hypot(n[0], n[1], n[2]);
    const slope = 1 - Math.abs(n[1] / nl);
    const v = 0.94 + 0.14 * fbm(x * 0.19 + 5, z * 0.19 - 3);
    tmp.copy(cLawn).lerp(cLawnDark, fbm(x * 0.09 - 2, z * 0.09 + 7) * 0.9);
    /* bamboo floor */
    const forest = gauss(x, z, -32, -24, 15);
    tmp.lerp(cFloor, clamp(forest * 1.15, 0, 0.85));
    /* flower hill keeps bright grass */
    tmp.lerp(cLawn, gauss(x, z, 34, 22, 12) * 0.5);
    /* rocky hill, dry grass on its shoulders */
    const hillW = gauss(x, z, -2, -50, 17);
    const rockW = clamp(hillW * (0.6 + 0.8 * fbm(x * 0.14 + 2, z * 0.14 - 5)), 0, 0.95);
    tmp.lerp(cDry, clamp(rockW * 0.75, 0, 0.7));
    tmp.lerp(cRock, clamp(smoothstep(0.22, 0.5, slope) * 0.95 + rockW * 0.55, 0, 0.96));
    tmp.lerp(cRockDark, clamp(smoothstep(0.45, 0.75, slope) * 0.8, 0, 0.8));
    /* plaza paving */
    const plazaD = Math.hypot(x - 2, z - 2);
    tmp.lerp(cStone, smoothstep(10.5, 8.4, plazaD) * 0.92);
    /* walks */
    tmp.lerp(cPath, pathMask(x, z) * 0.85);
    /* pond shore, then the bed */
    const pd = Math.hypot(x - pondX, z - pondZ);
    tmp.lerp(cSand, smoothstep(1.6, 0.55, h) * smoothstep(19, 12, pd) * 0.9);
    if (h < 0.55) {
      const deep = smoothstep(0.5, 2.6, -h);
      tmp.lerp(cMud, clamp(0.5 + deep * 0.5, 0, 1));
      tmp.multiplyScalar(1 - deep * 0.35);
    }
    tmp.multiplyScalar(v);
    colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const terrain = new T.Mesh(geo, new T.MeshStandardMaterial({
    vertexColors: true, map: noiseTexture(256, 70), roughness: 0.96, metalness: 0,
  }));
  terrain.receiveShadow = true;
  scene.add(terrain);


  /* --- pond water ------------------------------------------------- */
  const WATER_Y = 0.28;
  const poolGeo = new T.CircleGeometry(22, 120, 0, TAU);
  poolGeo.rotateX(-Math.PI / 2);
  const ppos = poolGeo.attributes.position;
  const depths = new Float32Array(ppos.count);
  for (let i = 0; i < ppos.count; i++) {
    depths[i] = clamp(WATER_Y - terrainHeight(pondX + ppos.getX(i), pondZ + ppos.getZ(i)), 0, 4);
  }
  poolGeo.setAttribute('aDepth', new T.BufferAttribute(depths, 1));
  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new T.Vector3(SUN.x, SUN.y, SUN.z) },
    uSunColor: { value: new T.Color(0xfff0c8) },
    uDeep: { value: new T.Color(0x2b6f74) },
    uShallow: { value: new T.Color(0x63c0ae) },
    uSky: { value: new T.Color(0xcfeaf2) },
    uFoam: { value: new T.Color(0xf4fffb) },
  };
  const water = new T.Mesh(poolGeo, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: waterUniforms,
    vertexShader: [
      'attribute float aDepth;',
      'varying float vDepth; varying vec3 vWorld;',
      'void main(){ vDepth = aDepth; vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
    ].join('\n'),
    fragmentShader: [
      'precision highp float;',
      'varying float vDepth; varying vec3 vWorld;',
      'uniform float uTime; uniform vec3 uSunDir; uniform vec3 uSunColor;',
      'uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky; uniform vec3 uFoam;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
      'float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }',
      'void main(){',
      '  vec2 p = vWorld.xz;',
      '  float w1 = sin(p.x * 0.55 + uTime * 1.1) * cos(p.y * 0.48 + uTime * 0.8);',
      '  float w2 = sin((p.x + p.y) * 0.9 - uTime * 1.4);',
      '  float w3 = vnoise(p * 1.4 + uTime * 0.25) - 0.5;',
      '  vec3 n = normalize(vec3(-0.05 * w1 - 0.03 * w2 + 0.05 * w3, 1.0, -0.04 * w2 + 0.03 * w1));',
      '  vec3 v = normalize(cameraPosition - vWorld);',
      '  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);',
      '  vec3 col = mix(uShallow, uDeep, smoothstep(0.15, 2.2, vDepth));',
      '  col = mix(col, uSky, clamp(fres * 0.75, 0.0, 0.75));',
      '  vec3 hv = normalize(uSunDir + v);',
      '  col += uSunColor * pow(max(dot(n, hv), 0.0), 160.0) * 2.1;',
      '  col += uSunColor * pow(vnoise(p * 3.1 + uTime * 0.4), 24.0) * 0.7;',
      '  float rim = smoothstep(0.42, 0.02, vDepth);',
      '  float foam = rim * (0.4 + 0.6 * vnoise(p * 1.7 + vec2(uTime * 0.3, -uTime * 0.22)));',
      '  col = mix(col, uFoam, clamp(foam, 0.0, 0.85));',
      '  float alpha = mix(0.62, 0.94, smoothstep(0.0, 1.4, vDepth));',
      '  alpha = max(alpha, foam * 0.85);',
      '  gl_FragColor = vec4(col, alpha);',
      '}',
    ].join('\n'),
  }));
  water.position.set(pondX, WATER_Y, pondZ);
  water.renderOrder = 2;
  scene.add(water);

  /* --- materials -------------------------------------------------- */
  const woodTex = woodTexture('#b98450', '#a9743f');
  const woodMat = new T.MeshStandardMaterial({ map: woodTex, roughness: 0.82, metalness: 0 });
  const woodLightTex = woodTexture('#dcb684', '#cfab77');
  const woodLight = new T.MeshStandardMaterial({ map: woodLightTex, roughness: 0.8, metalness: 0 });
  const trunkMat = new T.MeshStandardMaterial({ color: 0x7a5433, roughness: 1, flatShading: true });
  const leafMat = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.9, flatShading: true });
  const pineMat = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.92, flatShading: true });
  const bambooMat = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.72, flatShading: true, side: T.DoubleSide });
  const rockMat = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.98, flatShading: true });
  const bushMat = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, flatShading: true });
  const flowerMat = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.75, flatShading: true });
  const stoneMat = new T.MeshStandardMaterial({ color: 0xbdb4a2, roughness: 0.95, flatShading: true });
  const darkStone = new T.MeshStandardMaterial({ color: 0x8d8778, roughness: 0.95, flatShading: true });
  const cushionMat = new T.MeshStandardMaterial({ color: 0xf2a0a8, roughness: 0.92 });
  const cushionMat2 = new T.MeshStandardMaterial({ color: 0x9fd0e0, roughness: 0.92 });
  const cushionMat3 = new T.MeshStandardMaterial({ color: 0xffd98a, roughness: 0.92 });
  const ropeMat = new T.MeshStandardMaterial({ color: 0xd8c7a4, roughness: 1 });
  const whiteMat = new T.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.8 });
  const roofMat = new T.MeshStandardMaterial({ color: 0xc45b4a, roughness: 0.8, flatShading: true });
  const glassMat = new T.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0x3a2c0e, roughness: 0.5 });

  /* the plaza floor: a stone disc laid over the flattened ground */
  const plaza = new T.Mesh(
    new T.CircleGeometry(9.7, 72).rotateX(-Math.PI / 2),
    new T.MeshStandardMaterial({ map: pavingTexture(), roughness: 0.92, metalness: 0 })
  );
  plaza.position.set(2, 1.365, 2);
  plaza.receiveShadow = true;
  scene.add(plaza);
  const plazaRim = new T.Mesh(new T.TorusGeometry(9.7, 0.22, 6, 72), stoneMat);
  plazaRim.rotation.x = Math.PI / 2;
  plazaRim.position.set(2, 1.34, 2);
  plazaRim.receiveShadow = true;
  scene.add(plazaRim);


  function grassBladeTexture() {
    const c = canvas2d(128, 128), g = c.getContext('2d');
    g.clearRect(0, 0, 128, 128);
    for (let i = 0; i < 30; i++) {
      const x = 8 + rnd() * 112, w = 2.5 + rnd() * 4;
      const h = 52 + rnd() * 70, bend = (rnd() - 0.5) * 28;
      const grd = g.createLinearGradient(0, 128, 0, 128 - h);
      grd.addColorStop(0, 'rgba(74,124,52,0.98)');
      grd.addColorStop(1, 'rgba(160,206,104,0.96)');
      g.strokeStyle = grd; g.lineWidth = w; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, 128);
      g.quadraticCurveTo(x + bend * 0.5, 128 - h * 0.6, x + bend, 128 - h);
      g.stroke();
    }
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    return t;
  }
  function leafTexture() {
    const c = canvas2d(128, 128), g = c.getContext('2d');
    g.clearRect(0, 0, 128, 128);
    g.strokeStyle = '#4f7f39'; g.lineWidth = 4;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU, len = 34 + rnd() * 24;
      g.save(); g.translate(64, 120); g.rotate(a * 0.35 + (i - 4) * 0.12);
      g.beginPath(); g.moveTo(0, 0);
      g.quadraticCurveTo(6, -len * 0.6, 0, -len); g.stroke();
      g.restore();
    }
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    return t;
  }
  const grassMat = new T.MeshStandardMaterial({
    map: grassBladeTexture(), alphaTest: 0.4, side: T.DoubleSide, roughness: 1, metalness: 0,
  });

  /* --- trees ------------------------------------------------------ */
  const broadTrunk = moved(new T.CylinderGeometry(0.22, 0.42, 2.6, 6), 0, 1.3, 0);
  const broadCrown = whiteColors(mergeGeos([
    moved(new T.IcosahedronGeometry(1.85, 1), 0, 3.5, 0),
    moved(new T.IcosahedronGeometry(1.25, 1), 1.15, 2.95, 0.5),
    moved(new T.IcosahedronGeometry(1.1, 1), -1.0, 3.05, -0.55),
    moved(new T.IcosahedronGeometry(0.95, 1), 0.2, 4.55, -0.2),
  ]));
  const pineTrunk = moved(new T.CylinderGeometry(0.14, 0.3, 1.8, 6), 0, 0.9, 0);
  const pineCrown = whiteColors(mergeGeos([
    moved(new T.ConeGeometry(1.5, 2.6, 7), 0, 2.3, 0),
    moved(new T.ConeGeometry(1.15, 2.2, 7), 0, 3.6, 0),
    moved(new T.ConeGeometry(0.75, 1.7, 7), 0, 4.7, 0),
  ]));
  /* bamboo: a tall stalk and a small leaf spray */
  const bambooStalk = whiteColors(moved(new T.CylinderGeometry(0.13, 0.19, 1, 6), 0, 0.5, 0));
  const bambooLeaf = whiteColors(mergeGeos([
    moved(new T.PlaneGeometry(1.5, 0.42), 0.55, 0, 0, 0.2),
    moved(new T.PlaneGeometry(1.4, 0.38), -0.5, -0.3, 0.2, -2.2),
    moved(new T.PlaneGeometry(1.2, 0.34), 0.2, 0.35, -0.4, 1.1),
  ]));
  /* acacia: a flat crown on a leaning trunk, for the rock hill */
  const acaciaTrunk = moved(new T.CylinderGeometry(0.16, 0.34, 3.2, 6), 0, 1.6, 0);
  const acaciaCrown = whiteColors(mergeGeos([
    moved(new T.SphereGeometry(2.6, 9, 5), 0, 3.6, 0),
    moved(new T.SphereGeometry(1.9, 8, 4), 1.5, 3.35, 0.6),
    moved(new T.SphereGeometry(1.7, 8, 4), -1.4, 3.4, -0.5),
  ]));

  const rocksGeo = whiteColors(new T.DodecahedronGeometry(1, 0));
  (function jitterRock() {
    const p = rocksGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 0.8 + hash2(i * 3.1, i * 1.7) * 0.45;
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.78, p.getZ(i) * k);
    }
    rocksGeo.computeVertexNormals();
  })();
  const grassGeo = mergeGeos([
    moved(new T.PlaneGeometry(1, 0.8), 0, 0.4, 0),
    moved(new T.PlaneGeometry(1, 0.8), 0, 0.4, 0, Math.PI / 3),
    moved(new T.PlaneGeometry(0.85, 0.68), 0, 0.36, 0, -Math.PI / 3),
  ]);
  grassGeo.computeVertexNormals();
  const bushGeo = whiteColors(new T.IcosahedronGeometry(0.95, 1));
  const flowerGeo = whiteColors(new T.IcosahedronGeometry(0.24, 0));

  /* --- scatter ---------------------------------------------------- */
  function blocked(x, z) {
    if (Math.hypot(x - 2, z - 2) < 8.6) return true;         /* plaza paving */
    if (Math.hypot(x + 34, z - 26) < 9.5) return true;        /* deck */
    if (Math.hypot(x - 30, z + 20) < 9.5) return true;        /* pond */
    if (pathMask(x, z) > 0.35) return true;
    return false;
  }
  function scatter(count, tries, test, out) {
    let placed = 0, attempt = 0;
    while (placed < count && attempt < tries) {
      attempt++;
      const a = rnd() * TAU, rr = Math.sqrt(rnd()) * 74;
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr * 0.96;
      const h = terrainHeight(x, z);
      const n = terrainNormal(x, z);
      const nl = Math.hypot(n[0], n[1], n[2]);
      const slope = 1 - Math.abs(n[1] / nl);
      const res = test(x, z, h, slope);
      if (!res) continue;
      out.push({ x, z, h, r: rnd() * TAU, s: res.s, sy: res.sy });
      placed++;
    }
  }

  const broad = [], pines = [], bamboo = [], rocks = [], grass = [], bushes = [], flowers = [], reeds = [], acacias = [];

  /* Each area keeps its own floor: the pines belong to the ring of hills, the
     bamboo to the bamboo path, the acacias to the big-cat rock, and the open
     middle stays open so the towers and the deck can breathe. */
  const AREA_CLEAR = [
    { x: 2, z: 2, r: 15 },
    { x: -34, z: 26, r: 17 },
    { x: 30, z: -20, r: 16 },
    { x: 34, z: 24, r: 14 },
    { x: -32, z: -24, r: 8 },
    { x: -2, z: -50, r: 10 },
  ];
  function inArea(x, z, extra) {
    for (const a of AREA_CLEAR) if (Math.hypot(x - a.x, z - a.z) < a.r + (extra || 0)) return true;
    return false;
  }
  /* Keep the view from each area camera to its area free of trees, so a chip
     never parks the camera behind a pine. */
  function inViewCorridor(x, z) {
    for (const zone of ZONES) {
      const cx = zone.x + zone.cam.dist * Math.sin(zone.cam.az) * Math.sin(zone.cam.polar);
      const cz = zone.z + zone.cam.dist * Math.cos(zone.cam.az) * Math.sin(zone.cam.polar);
      if (distToSegment(x, z, cx, cz, zone.x, zone.z) < 6.5) return true;
    }
    return false;
  }
  const forestW = (x, z) => gauss(x, z, -32, -24, 15);
  const flowerW = (x, z) => gauss(x, z, 34, 24, 15);
  const rockW = (x, z) => gauss(x, z, -2, -50, 20);
  const rimW = (x, z) => smoothstep(50, 70, Math.hypot(x, z));

  scatter(210, 30000, (x, z, h, slope) => {
    if (h < 1.0 || slope > 0.5 || blocked(x, z) || inArea(x, z, 1) || inViewCorridor(x, z)) return null;
    const density = 0.05 + forestW(x, z) * 0.75 + rimW(x, z) * 0.35 + flowerW(x, z) * 0.12;
    if (rnd() > density) return null;
    if (rockW(x, z) > 0.55) return null;
    return { s: 0.72 + rnd() * 0.7 };
  }, broad);
  scatter(260, 26000, (x, z, h, slope) => {
    if (h < 1.2 || slope > 0.55 || inArea(x, z, -2) || inViewCorridor(x, z)) return null;
    const density = 0.03 + rimW(x, z) * 1.25 + forestW(x, z) * 0.18;
    if (rnd() > density) return null;
    return { s: 0.8 + rnd() * 0.7 };
  }, pines);
  scatter(190, 24000, (x, z, h, slope) => {
    if (h < 1.0 || slope > 0.4 || blocked(x, z)) return null;
    const f = forestW(x, z);
    if (f < 0.3) return null;
    return { s: 0.9 + rnd() * 0.5, sy: 0.85 + rnd() * 0.75 };
  }, bamboo);
  scatter(120, 18000, (x, z, h, slope) => {
    if (h < 0.2 || h > 20) return null;
    if (h < 1.2 && rnd() > 0.3) return null;
    if (Math.hypot(x - 2, z - 2) < 18) return null;
    if (Math.hypot(x + 34, z - 26) < 14) return null;
    const extra = rockW(x, z) > 0.4 ? 1 : 0.1;
    if (rnd() > extra) return null;
    return { s: 0.3 + rnd() * 1.1 };
  }, rocks);
  scatter(3000, 34000, (x, z, h, slope) => {
    if (h < 0.85 || slope > 0.55 || h > 18) return null;
    if (Math.hypot(x - 2, z - 2) < 10) return null;
    if (Math.hypot(x + 34, z - 26) < 11) return null;
    if (Math.hypot(x - 30, z + 20) < 11) return null;
    if (pathMask(x, z) > 0.6) return null;
    return { s: 0.62 + rnd() * 0.8 };
  }, grass);
  scatter(190, 16000, (x, z, h, slope) => {
    if (h < 1.1 || slope > 0.45 || blocked(x, z) || inArea(x, z, -1)) return null;
    const density = 0.1 + forestW(x, z) * 0.55 + flowerW(x, z) * 0.3;
    if (rnd() > density) return null;
    return { s: 0.55 + rnd() * 0.7 };
  }, bushes);
  /* flowers grow in clumps rather than one by one */
  for (let c = 0; c < 120 && flowers.length < 520; c++) {
    const a = rnd() * TAU, rr = Math.sqrt(rnd()) * 17;
    const cx = 34 + Math.cos(a) * rr, cz = 24 + Math.sin(a) * rr * 0.85;
    if (blocked(cx, cz) || terrainHeight(cx, cz) < 1) continue;
    if (Math.hypot(cx - 2, cz - 2) < 10) continue;
    const n = 3 + Math.floor(rnd() * 5);
    for (let k = 0; k < n; k++) {
      const x = cx + (rnd() - 0.5) * 1.9, z = cz + (rnd() - 0.5) * 1.9;
      flowers.push({ x, z, h: terrainHeight(x, z) + 0.3, r: rnd() * TAU, s: 0.85 + rnd() * 0.75 });
    }
  }
  scatter(260, 14000, (x, z, h) => {
    const pd = Math.hypot(x - 30, z + 20);
    if (pd > 15 || pd < 4) return null;
    if (h > 1.15 || h < -0.7) return null;
    return { s: 0.6 + rnd() * 0.9 };
  }, reeds);
  scatter(30, 6000, (x, z, h, slope) => {
    if (h < 4 || slope > 0.5) return null;
    if (rockW(x, z) < 0.3) return null;
    return { s: 0.8 + rnd() * 0.6 };
  }, acacias);

  instanced(broadTrunk, trunkMat, broad.map((p) => ({ ...p, y: p.h })), { cast: true, receive: true });
  instanced(broadCrown, leafMat, broad.map((p) => ({ ...p, y: p.h })), {
    cast: true, receive: true, tint: { h: 0.25, s: 0.56, l: 0.22, hv: 0.05, lv: 0.09 },
  });
  instanced(pineTrunk, trunkMat, pines.map((p) => ({ ...p, y: p.h })), { cast: true, receive: true });
  instanced(pineCrown, pineMat, pines.map((p) => ({ ...p, y: p.h })), {
    cast: true, receive: true, tint: { h: 0.33, s: 0.5, l: 0.145, hv: 0.02, lv: 0.05 },
  });
  instanced(bambooStalk, bambooMat, bamboo.map((p) => ({ ...p, y: p.h, sy: p.sy * 5.4 })), {
    cast: true, receive: true, tint: { h: 0.29, s: 0.55, l: 0.32, hv: 0.02, lv: 0.07 },
  });
  instanced(bambooLeaf, bambooMat, bamboo.map((p) => ({ ...p, y: p.h + p.sy * 4.6 })), {
    cast: true, receive: true, tint: { h: 0.28, s: 0.5, l: 0.27, hv: 0.03, lv: 0.08 },
  });
  instanced(bambooLeaf, bambooMat, bamboo.map((p) => ({ ...p, y: p.h + p.sy * 2.9, s: 0.8 })), {
    cast: true, receive: true, tint: { h: 0.27, s: 0.52, l: 0.25, hv: 0.03, lv: 0.07 },
  });
  instanced(acaciaTrunk, trunkMat, acacias.map((p) => ({ ...p, y: p.h })), { cast: true, receive: true });
  instanced(acaciaCrown, leafMat, acacias.map((p) => ({ ...p, y: p.h })), {
    cast: true, receive: true, tint: { h: 0.2, s: 0.45, l: 0.19, hv: 0.02, lv: 0.05 },
  });
  instanced(rocksGeo, rockMat, rocks.map((p) => ({ ...p, y: p.h })), {
    cast: true, receive: true, tint: { h: 0.16, s: 0.12, l: 0.34, hv: 0.03, lv: 0.12 },
  });
  instanced(grassGeo, grassMat, grass, {});
  instanced(bushGeo, bushMat, bushes.map((p) => ({ ...p, y: p.h - 0.1 })), {
    cast: true, receive: true, tint: { h: 0.27, s: 0.52, l: 0.2, hv: 0.03, lv: 0.06 },
  });
  instanced(flowerGeo, flowerMat, flowers.map((p) => ({ ...p, y: p.h })), {
    tint: { h: 0.12, s: 0.9, l: 0.5, hv: 0.26, lv: 0.12 },
  });
  instanced(moved(new T.ConeGeometry(0.05, 1.5, 4), 0, 0.75, 0), new T.MeshStandardMaterial({ color: 0x7f9d4e, roughness: 1, flatShading: true }),
    reeds.map((p) => ({ ...p, y: p.h })), { cast: false, receive: true });

  /* --- lily pads + koi -------------------------------------------- */
  const pads = [];
  for (let i = 0; i < 26; i++) {
    const a = rnd() * TAU, rr = 3 + rnd() * 8;
    const x = pondX + Math.cos(a) * rr, z = pondZ + Math.sin(a) * rr;
    if (terrainHeight(x, z) > WATER_Y - 0.25) continue;
    pads.push({ x, z, r: rnd() * TAU, s: 0.5 + rnd() * 0.7 });
  }
  const padGeo = new T.CircleGeometry(0.62, 12, 0.5, TAU - 0.55);
  padGeo.rotateX(-Math.PI / 2);
  instanced(padGeo, new T.MeshStandardMaterial({ color: 0x6fae57, roughness: 0.9, side: T.DoubleSide }),
    pads.map((p) => ({ ...p, y: WATER_Y + 0.03 })), { receive: true });

  function koiTexture(body) {
    const c = canvas2d(96, 64), g = c.getContext('2d');
    g.translate(48, 32);
    g.fillStyle = body;
    g.beginPath(); g.ellipse(0, 0, 30, 15, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.beginPath(); g.ellipse(-4, -3, 12, 7, 0.4, 0, TAU); g.fill();
    g.fillStyle = 'rgba(40,30,24,.7)';
    g.beginPath(); g.ellipse(10, 5, 7, 4, -0.3, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(28, 0); g.lineTo(44, -12); g.lineTo(44, 12); g.closePath(); g.fill();
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    return t;
  }
  const koi = [];
  const koiMats = [koiTexture('#e8792f'), koiTexture('#f4f1ea'), koiTexture('#d9522f'), koiTexture('#e8b64a')];
  for (let i = 0; i < 6; i++) {
    const mesh = new T.Mesh(new T.PlaneGeometry(1.5, 1), new T.MeshBasicMaterial({
      map: koiMats[i % koiMats.length], transparent: true, depthWrite: false, opacity: 0.92,
    }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = 3;
    const rr = 2.6 + i * 1.1, sp = 0.16 + rnd() * 0.16, ph = rnd() * TAU;
    mesh.userData = { rr, sp, ph, cx: pondX + (rnd() - 0.5) * 3, cz: pondZ + (rnd() - 0.5) * 3 };
    koi.push(mesh);
    scene.add(mesh);
  }

  /* --- butterflies ------------------------------------------------- */
  function wingTexture(a, b) {
    const c = canvas2d(64, 64), g = c.getContext('2d');
    g.clearRect(0, 0, 64, 64);
    g.fillStyle = a;
    g.beginPath(); g.ellipse(20, 22, 16, 13, -0.4, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(44, 22, 16, 13, 0.4, 0, TAU); g.fill();
    g.fillStyle = b;
    g.beginPath(); g.ellipse(24, 44, 10, 9, 0.2, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(40, 44, 10, 9, -0.2, 0, TAU); g.fill();
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    return t;
  }
  const butterflies = [];
  const wingMats = [wingTexture('#ffd15c', '#ff9a3c'), wingTexture('#ff9ec4', '#e05f9a'), wingTexture('#a9d8ff', '#5fa8e0')];
  for (let i = 0; i < 16; i++) {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: wingMats[i % 3], transparent: true, depthWrite: false }));
    const zone = ZONES[3];
    sp.position.set(zone.x + (rnd() - 0.5) * 16, terrainHeight(zone.x, zone.z) + 1.6 + rnd() * 2.4, zone.z + (rnd() - 0.5) * 16);
    sp.scale.set(0.85, 0.85, 1);
    sp.userData = { ph: rnd() * TAU, rad: 1.6 + rnd() * 4.2, sp: 0.4 + rnd() * 0.7, h: sp.position.y };
    butterflies.push(sp);
    scene.add(sp);
  }

  /* --- petals ------------------------------------------------------ */
  const petalTexC = radialTex('rgba(255,214,224,0.95)', 'rgba(255,214,224,0)', 48);
  function radialTex(inner, outer, size) {
    const c = canvas2d(size, size), g = c.getContext('2d');
    const grd = g.createRadialGradient(size / 2, size / 2, size * 0.03, size / 2, size / 2, size / 2);
    grd.addColorStop(0, inner); grd.addColorStop(1, outer);
    g.fillStyle = grd; g.fillRect(0, 0, size, size);
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    return t;
  }
  const PETALS = 120;
  const petalGeo = new T.BufferGeometry();
  const petalPos = new Float32Array(PETALS * 3);
  for (let i = 0; i < PETALS; i++) {
    const zone = ZONES[3];
    petalPos[i * 3] = zone.x + (rnd() - 0.5) * 26;
    petalPos[i * 3 + 1] = terrainHeight(zone.x, zone.z) + 1 + rnd() * 7;
    petalPos[i * 3 + 2] = zone.z + (rnd() - 0.5) * 26;
  }
  petalGeo.setAttribute('position', new T.BufferAttribute(petalPos, 3));
  petalGeo.userData.base = petalPos.slice();
  const petals = new T.Points(petalGeo, new T.PointsMaterial({
    map: petalTexC, size: 0.5, sizeAttenuation: true, transparent: true, depthWrite: false, opacity: 0.85,
  }));
  scene.add(petals);

  /* --- contact shadow texture ------------------------------------- */
  const contactTex = radialTex('rgba(30,40,24,0.42)', 'rgba(30,40,24,0)', 64);

  /* ------------------------------------------------------------------ */
  /* Props                                                              */
  /* ------------------------------------------------------------------ */

  const box = (w, h, d, x, y, z, ry, material) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), material || woodMat);
    m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    return m;
  };
  const cyl = (r1, r2, h, x, y, z, material, seg) => {
    const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg || 10), material || woodMat);
    m.position.set(x, y, z);
    return m;
  };

  function perch(zone, x, y, z, face) {
    anchors[zone].push({ x, y, z, face: face === undefined ? rnd() * TAU : face });
  }

  /* --- the plaza: cat towers --------------------------------------- */
  const sisalTex = (function () {
    const c = canvas2d(64, 64), g = c.getContext('2d');
    g.fillStyle = '#d9c49a'; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = 'rgba(150,124,86,.55)'; g.lineWidth = 3;
    for (let i = -64; i < 128; i += 9) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke();
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(2, 5);
    t.encoding = T.sRGBEncoding;
    return t;
  })();
  const sisalMat = new T.MeshStandardMaterial({ map: sisalTex, roughness: 1 });
  const carpetMat = new T.MeshStandardMaterial({ color: 0x8ec5b0, roughness: 1 });

  function catTower(cx, cz, levels) {
    const baseY = terrainHeight(cx, cz);
    const group = new T.Group();
    scene.add(group);
    const base = box(4.6, 0.55, 4.6, cx, baseY + 0.28, cz, 0, carpetMat);
    base.castShadow = true; base.receiveShadow = true; group.add(base);
    perch('tower', cx + 1.1, baseY + 0.56, cz + 1.0, 1.2);
    perch('tower', cx - 1.0, baseY + 0.56, cz + 1.2, 2.2);
    let y = baseY + 0.55;
    let prevR = 2.2;
    for (let i = 0; i < levels.length; i++) {
      const lv = levels[i];
      const post = cyl(0.34, 0.34, lv.h, cx, y + lv.h / 2, cz, sisalMat, 10);
      post.castShadow = true; post.receiveShadow = true; group.add(post);
      y += lv.h;
      const plat = cyl(lv.r, lv.r, 0.24, cx, y + 0.12, cz, woodLight, 16);
      plat.castShadow = true; plat.receiveShadow = true; group.add(plat);
      const rim = new T.Mesh(new T.TorusGeometry(lv.r, 0.09, 6, 20), cushionMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(cx, y + 0.26, cz);
      group.add(rim);
      /* two cats per platform, facing out */
      for (let k = 0; k < 2; k++) {
        const a = (k / 2) * TAU + i * 0.8 + 0.4;
        perch('tower', cx + Math.cos(a) * lv.r * 0.55, y + 0.26, cz + Math.sin(a) * lv.r * 0.55, a + Math.PI / 2);
      }
      if (lv.house) {
        const house = box(2.0, 1.7, 2.0, cx, y + 1.1, cz, 0.3, new T.MeshStandardMaterial({ color: 0xe9b980, roughness: 0.9 }));
        house.castShadow = true; house.receiveShadow = true; group.add(house);
        const hole = new T.Mesh(new T.CircleGeometry(0.42, 16), new T.MeshBasicMaterial({ color: 0x3a2a20 }));
        hole.position.set(cx + Math.sin(0.3) * 1.01, y + 1.05, cz + Math.cos(0.3) * 1.01);
        hole.rotation.y = 0.3;
        group.add(hole);
        perch('tower', cx + 0.9, y + 1.98, cz + 0.7, 0.6);
      }
      prevR = lv.r;
    }
    /* a dangling toy from the top platform */
    const toyTop = y + 0.3;
    const string = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1.6, 4), new T.MeshStandardMaterial({ color: 0x775f45 }));
    string.position.set(cx + 1.6, toyTop - 0.8, cz + 0.4);
    group.add(string);
    const ball = new T.Mesh(new T.SphereGeometry(0.24, 10, 8), new T.MeshStandardMaterial({ color: 0xf2645e, roughness: 0.7 }));
    ball.position.set(cx + 1.6, toyTop - 1.62, cz + 0.4);
    ball.castShadow = true;
    group.add(ball);
    return { cx, cz, baseY, top: y, prevR };
  }

  const towers = [
    catTower(-3.5, 3.5, [{ h: 2.6, r: 2.5 }, { h: 2.2, r: 2.1 }, { h: 1.9, r: 1.7, house: true }]),
    catTower(7.5, -2.5, [{ h: 2.4, r: 2.3 }, { h: 2.0, r: 1.9 }]),
    catTower(6.0, 8.0, [{ h: 2.2, r: 2.0 }]),
  ];
  /* a plank bridge joins the two tall towers */
  (function bridge() {
    const a = towers[0], b = towers[1];
    const y = a.baseY + 5.2;
    const len = Math.hypot(b.cx - a.cx, b.cz - a.cz);
    const ang = Math.atan2(b.cz - a.cz, b.cx - a.cx);
    const deckB = box(len * 0.78, 0.16, 1.5, (a.cx + b.cx) / 2, y, (a.cz + b.cz) / 2, -ang, woodLight);
    deckB.castShadow = true; deckB.receiveShadow = true; scene.add(deckB);
    for (const t of [0.28, 0.72]) {
      const post = cyl(0.08, 0.08, 1.0, a.cx + (b.cx - a.cx) * t, y + 0.1, a.cz + (b.cz - a.cz) * t, woodMat, 6);
      scene.add(post);
    }
    perch('tower', (a.cx + b.cx) / 2, y + 0.1, (a.cz + b.cz) / 2 + 0.2, -ang);
    perch('tower', (a.cx + b.cx) / 2 - 1.2, y + 0.1, (a.cz + b.cz) / 2 - 0.3, -ang);
  })();
  /* small cat trees and a scratching post at the plaza edge */
  for (const [sx, sz, sh] of [[-9.5, -1.0, 1.8], [1.0, -8.8, 2.1], [11.5, 4.5, 1.6]]) {
    const baseY = terrainHeight(sx, sz);
    const post = cyl(0.22, 0.22, sh, sx, baseY + sh / 2, sz, sisalMat, 8);
    post.castShadow = true; scene.add(post);
    const plat = cyl(1.45, 1.45, 0.22, sx, baseY + sh + 0.11, sz, woodLight, 14);
    plat.castShadow = true; plat.receiveShadow = true; scene.add(plat);
    perch('tower', sx + 0.55, baseY + sh + 0.22, sz + 0.3, 0.8);
  }
  /* the plaza signpost */
  (function signpost() {
    const baseY = terrainHeight(-8.5, 8.5);
    const post = cyl(0.1, 0.1, 2.4, -8.5, baseY + 1.2, 8.5, woodMat, 6);
    post.castShadow = true; scene.add(post);
    const board = box(2.0, 0.7, 0.1, -8.5, baseY + 2.1, 8.5, 0.6, woodLight);
    board.castShadow = true; scene.add(board);
    const paw = new T.Mesh(new T.CircleGeometry(0.16, 10), new T.MeshBasicMaterial({ color: 0x7a5433 }));
    paw.position.set(-8.5 + Math.sin(0.6) * 0.07, baseY + 2.1, 8.5 + Math.cos(0.6) * 0.07);
    paw.rotation.y = 0.6;
    scene.add(paw);
  })();

  /* --- sun terrace -------------------------------------------------- */
  const deckY = 2.12;
  (function terrace() {
    const cx = -34, cz = 26;
    const deck = box(17, 0.55, 11.5, cx, deckY - 0.275, cz, 0.06, woodMat);
    deck.castShadow = true; deck.receiveShadow = true; scene.add(deck);
    /* steps down to the lawn */
    for (let i = 0; i < 3; i++) {
      const st = box(5.2, 0.18, 0.9, cx + 2.2, deckY - 0.2 - i * 0.22, cz + 6.0 + i * 0.85, 0.06, woodLight);
      st.castShadow = true; st.receiveShadow = true; scene.add(st);
    }
    /* cushions and low tables */
    const cushions = [
      [cx - 4.6, cz - 2.4, cushionMat], [cx - 1.4, cz - 3.2, cushionMat2],
      [cx + 2.2, cz - 2.0, cushionMat3], [cx + 4.8, cz - 3.0, cushionMat],
      [cx - 3.0, cz + 2.4, cushionMat2], [cx + 2.8, cz + 2.6, cushionMat3],
    ];
    cushions.forEach(([x, z, mat], i) => {
      const c = box(1.7, 0.34, 1.5, x, deckY + 0.17, z, (i % 3) * 0.25, mat);
      c.castShadow = true; c.receiveShadow = true; scene.add(c);
      perch('terrace', x, deckY + 0.34, z, (i * 1.4) % TAU);
    });
    const table = cyl(0.85, 0.85, 0.12, cx + 0.4, deckY + 0.72, cz + 0.4, woodLight, 14);
    table.castShadow = true; scene.add(table);
    const leg = cyl(0.12, 0.16, 0.7, cx + 0.4, deckY + 0.35, cz + 0.4, woodMat, 8);
    scene.add(leg);
    const cupMat = new T.MeshStandardMaterial({ color: 0xfdf7ec, roughness: 0.6 });
    const cup = cyl(0.16, 0.13, 0.2, cx + 0.2, deckY + 0.88, cz + 0.3, cupMat, 10);
    cup.castShadow = true; scene.add(cup);
    /* parasol */
    const pole = cyl(0.09, 0.09, 4.0, cx + 0.4, deckY + 2.0, cz + 0.4, woodLight, 8);
    pole.castShadow = true; scene.add(pole);
    const canopy = new T.Mesh(new T.ConeGeometry(4.2, 1.5, 12, 1, true), new T.MeshStandardMaterial({
      color: 0xf6e6c8, roughness: 0.85, side: T.DoubleSide,
    }));
    canopy.position.set(cx + 0.4, deckY + 4.2, cz + 0.4);
    canopy.castShadow = true; scene.add(canopy);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const stripe = new T.Mesh(new T.ConeGeometry(4.22, 1.52, 12, 1, true, a, TAU / 24), new T.MeshStandardMaterial({
        color: 0xef9a86, roughness: 0.85, side: T.DoubleSide,
      }));
      stripe.position.copy(canopy.position);
      scene.add(stripe);
    }
    /* potted plants at the deck edge */
    for (const [px, pz] of [[cx - 7.6, cz + 4.2], [cx - 7.4, cz - 4.6], [cx + 7.4, cz + 4.3], [cx + 7.6, cz - 4.4]]) {
      const pot = cyl(0.42, 0.32, 0.6, px, deckY + 0.3, pz, new T.MeshStandardMaterial({ color: 0xc07a58, roughness: 0.9 }), 10);
      pot.castShadow = true; scene.add(pot);
      const plant = new T.Mesh(new T.IcosahedronGeometry(0.55, 1), new T.MeshStandardMaterial({ color: 0x5f9a44, roughness: 0.9, flatShading: true }));
      plant.position.set(px, deckY + 0.95, pz);
      plant.castShadow = true; scene.add(plant);
    }
    /* the low veranda railing on the north side */
    for (let i = -8; i <= 8; i += 1.1) {
      const p = cyl(0.07, 0.07, 0.85, cx + i, deckY + 0.42, cz - 5.6, woodLight, 6);
      scene.add(p);
    }
    const rail = box(17, 0.1, 0.14, cx, deckY + 0.86, cz - 5.6, 0, woodLight);
    rail.castShadow = true; scene.add(rail);
    /* cats along the deck edge and on the rail */
    for (let i = 0; i < 6; i++) {
      perch('terrace', cx - 7 + i * 2.8, deckY + 0.02, cz - 4.4, Math.PI);
    }
    for (let i = 0; i < 3; i++) {
      perch('terrace', cx - 5 + i * 4.5, deckY + 0.92, cz - 5.6, Math.PI);
    }
  })();

  /* --- bamboo path: logs, stumps, a stone lantern ------------------- */
  (function forestPath() {
    const cx = -32, cz = -24;
    const logA = cyl(0.55, 0.55, 5.2, cx + 2.0, terrainHeight(cx + 2.0, cz + 3.0) + 0.55, cz + 3.0, trunkMat, 10);
    logA.rotation.z = Math.PI / 2;
    logA.rotation.y = 0.4;
    logA.castShadow = true; logA.receiveShadow = true; scene.add(logA);
    perch('forest', cx + 0.6, terrainHeight(cx + 0.6, cz + 1.6) + 1.1, cz + 1.6, 0.5);
    perch('forest', cx + 3.4, terrainHeight(cx + 3.4, cz + 4.4) + 1.1, cz + 4.4, 2.6);
    for (const [sx, sz] of [[cx - 3.5, cz + 1.0], [cx - 1.0, cz - 3.6], [cx + 4.6, cz - 2.2]]) {
      const by = terrainHeight(sx, sz);
      const stump = cyl(0.55, 0.62, 0.7, sx, by + 0.35, sz, trunkMat, 10);
      stump.castShadow = true; stump.receiveShadow = true; scene.add(stump);
      perch('forest', sx, by + 0.7, sz, rnd() * TAU);
    }
    /* stone lantern */
    const lx = cx - 4.5, lz = cz - 2.5, ly = terrainHeight(lx, lz);
    const foot = cyl(0.5, 0.62, 0.3, lx, ly + 0.15, lz, stoneMat, 8); foot.castShadow = true; scene.add(foot);
    const stem = cyl(0.22, 0.26, 1.0, lx, ly + 0.85, lz, stoneMat, 8); stem.castShadow = true; scene.add(stem);
    const cap = box(0.8, 0.55, 0.8, lx, ly + 1.6, lz, 0.3, stoneMat); cap.castShadow = true; scene.add(cap);
    const roof = new T.Mesh(new T.ConeGeometry(0.85, 0.45, 4), darkStone);
    roof.position.set(lx, ly + 2.1, lz);
    roof.rotation.y = 0.3;
    roof.castShadow = true; scene.add(roof);
  })();

  /* --- flower hill: picnic blanket, basket, bunting ----------------- */
  (function flowerHill() {
    const cx = 34, cz = 24;
    const by = terrainHeight(cx, cz);
    const blanket = box(5.2, 0.08, 4.0, cx, by + 0.06, cz, 0.35, new T.MeshStandardMaterial({ color: 0xf7d6cd, roughness: 1 }));
    blanket.receiveShadow = true; scene.add(blanket);
    for (let i = 0; i < 4; i++) {
      perch('flower', cx - 1.8 + (i % 2) * 2.6, by + 0.1, cz - 1.2 + Math.floor(i / 2) * 2.2, 2.4);
    }
    const basket = box(1.0, 0.6, 0.7, cx + 2.8, by + 0.34, cz + 1.2, 0.5, new T.MeshStandardMaterial({ color: 0xc59a62, roughness: 1 }));
    basket.castShadow = true; scene.add(basket);
    /* bunting between two poles */
    for (const [px, pz] of [[cx - 9, cz - 3], [cx + 9, cz + 5]]) {
      const pole = cyl(0.09, 0.11, 4.4, px, terrainHeight(px, pz) + 2.2, pz, woodLight, 6);
      pole.castShadow = true; scene.add(pole);
    }
    const flagColors = [0xf48c8c, 0xffd36e, 0x8fd0c0, 0x9db8ea, 0xf2a6cf];
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const px = lerp(cx - 9, cx + 9, t);
      const pz = lerp(cz - 3, cz + 5, t);
      const sag = Math.sin(t * Math.PI) * 1.1;
      const f = new T.Mesh(new T.ConeGeometry(0.4, 0.8, 3), new T.MeshStandardMaterial({ color: flagColors[i % 5], roughness: 0.9, side: T.DoubleSide }));
      f.position.set(px, terrainHeight(px, pz) + 4.0 - sag, pz);
      f.rotation.z = Math.PI;
      scene.add(f);
    }
  })();

  /* --- pond: stepping stones, little pier, reeds ------------------- */
  (function pondSide() {
    const stones = [
      [22.0, -15.0], [23.6, -17.2], [25.4, -18.6], [27.4, -19.4],
      [22.4, -22.6], [24.2, -24.2], [26.4, -25.2],
    ];
    stones.forEach(([sx, sz], i) => {
      const top = Math.max(terrainHeight(sx, sz), WATER_Y) + 0.22;
      const st = cyl(0.85 + (i % 3) * 0.15, 0.95 + (i % 3) * 0.15, 0.5, sx, top - 0.25, sz, stoneMat, 9);
      st.castShadow = true; st.receiveShadow = true; scene.add(st);
      perch('pond', sx, top, sz, rnd() * TAU);
    });
    /* a short wooden pier over the water */
    const px = 36.5, pz = -14.5;
    const py = WATER_Y + 0.5;
    const pier = box(6.4, 0.16, 2.4, px, py, pz, 0.5, woodLight);
    pier.castShadow = true; pier.receiveShadow = true; scene.add(pier);
    for (const [ox, oz] of [[-2.6, -0.9], [2.6, -0.9], [-2.6, 0.9], [2.6, 0.9]]) {
      const post = cyl(0.13, 0.13, 1.4, px + ox * Math.cos(0.5) - oz * Math.sin(0.5), py - 0.5, pz + ox * Math.sin(0.5) + oz * Math.cos(0.5), woodMat, 6);
      post.castShadow = true; scene.add(post);
    }
    perch('pond', px - 1.6, py + 0.08, pz, -0.5);
    perch('pond', px + 1.6, py + 0.08, pz + 0.4, -0.5);
    /* a bench on the shore */
    const bx = 20.5, bz = -26.5, by = terrainHeight(bx, bz);
    for (const ox of [-1.2, 1.2]) {
      const leg = box(0.16, 0.5, 0.5, bx + ox, by + 0.25, bz, 0.5, woodMat);
      leg.castShadow = true; scene.add(leg);
    }
    const seat = box(3.0, 0.14, 0.6, bx, by + 0.54, bz, 0.5, woodLight);
    seat.castShadow = true; seat.receiveShadow = true; scene.add(seat);
  })();

  /* --- big cat rock hill: slabs and ledges -------------------------- */
  (function rockHill() {
    const ledges = [
      [-8.0, -42.0, 4.2, 6.4, 3.4],
      [4.5, -44.0, 5.6, 6.0, 3.2],
      [-1.0, -49.0, 9.4, 5.6, 3.0],
      [8.0, -52.0, 11.2, 4.8, 2.8],
      [-9.0, -52.0, 12.4, 4.4, 2.6],
      [0.0, -57.0, 15.0, 4.0, 2.4],
    ];
    ledges.forEach(([lx, lz, ly, lw, ld], i) => {
      const slab = new T.Mesh(new T.CylinderGeometry(1, 1, 0.55, 7), rockMat);
      slab.scale.set(lw / 2, 1, ld / 2);
      slab.position.set(lx, ly, lz);
      slab.rotation.y = i * 0.7;
      slab.material = new T.MeshStandardMaterial({ color: 0xa39a89, roughness: 0.98, flatShading: true });
      slab.castShadow = true; slab.receiveShadow = true; scene.add(slab);
      const y = ly + 0.3;
      const count = i < 2 ? 4 : 3;
      for (let k = 0; k < count; k++) {
        const a = (k / count) * TAU + i;
        perch('rock', lx + Math.cos(a) * lw * 0.26, y, lz + Math.sin(a) * ld * 0.26, a + Math.PI / 2);
      }
      /* boulders under the slab */
      const b = new T.Mesh(rocksGeo, rockMat.clone());
      b.material.vertexColors = false;
      b.material.color = new T.Color(0x8f8778);
      b.position.set(lx + 1.2, ly - 1.6, lz - 0.8);
      b.scale.set(lw * 0.4, 2.2, ld * 0.4);
      b.castShadow = true; b.receiveShadow = true; scene.add(b);
    });
  })();

  /* ------------------------------------------------------------------ */
  /* Decorations earned in the park (existing game feature)              */
  /* ------------------------------------------------------------------ */
  function decorGroup(id) {
    const g = new T.Group();
    g.visible = false;
    scene.add(g);
    decorGroups[id] = g;
    return g;
  }
  function fillGroup(group, meshes) {
    meshes.forEach((m) => { m.castShadow = true; m.receiveShadow = true; group.add(m); });
  }

  (function decorations() {
    /* ✿ flower beds by the terrace */
    const flowerG = decorGroup('flower');
    const fx = -40, fz = 31;
    const bed = box(6.0, 0.22, 2.6, fx, terrainHeight(fx, fz) + 0.1, fz, 0.2, woodMat);
    fillGroup(flowerG, [bed]);
    for (let i = 0; i < 26; i++) {
      const bx = fx + (rnd() - 0.5) * 5.4, bz = fz + (rnd() - 0.5) * 2.2;
      const bloom = new T.Mesh(flowerGeo, new T.MeshStandardMaterial({
        color: new T.Color().setHSL(rnd(), 0.72, 0.62), roughness: 0.75, flatShading: true,
      }));
      bloom.position.set(bx, terrainHeight(fx, fz) + 0.35 + rnd() * 0.15, bz);
      bloom.scale.setScalar(1.5 + rnd());
      flowerG.add(bloom);
    }
    /* 🌳 the big shade tree at the plaza edge */
    const treeG = decorGroup('tree');
    const tx = -10.5, tz = 10.5, ty = terrainHeight(tx, tz);
    const trunk = cyl(0.55, 0.8, 5.2, tx, ty + 2.6, tz, trunkMat, 9);
    const crown = new T.Mesh(broadCrown, new T.MeshStandardMaterial({ color: 0x6faa4c, roughness: 0.9, flatShading: true }));
    crown.position.set(tx, ty + 0.6, tz);
    crown.scale.setScalar(2.1);
    crown.castShadow = true;
    fillGroup(treeG, [trunk]);
    treeG.add(crown);
    /* ▤ white picket fence around the flower hill */
    const fenceG = decorGroup('fence');
    const fenceParts = [];
    for (let i = 0; i < 30; i++) {
      const a = -0.4 + (i / 29) * 2.6;
      const fx2 = 34 + Math.cos(a) * 13.5, fz2 = 22 + Math.sin(a) * 12.0;
      const fy = terrainHeight(fx2, fz2);
      const post = new T.Mesh(new T.BoxGeometry(0.14, 1.0, 0.14), whiteMat);
      post.position.set(fx2, fy + 0.5, fz2);
      fenceParts.push(post);
      if (i < 29) {
        const an2 = -0.4 + ((i + 1) / 29) * 2.6;
        const gx = 34 + Math.cos(an2) * 13.5, gz = 22 + Math.sin(an2) * 12.0;
        const gy = terrainHeight(gx, gz);
        const rail = new T.Mesh(new T.BoxGeometry(Math.hypot(gx - fx2, gz - fz2), 0.1, 0.08), whiteMat);
        rail.position.set((fx2 + gx) / 2, fy + 0.72, (fz2 + gz) / 2);
        rail.rotation.y = -Math.atan2(gz - fz2, gx - fx2);
        fenceParts.push(rail);
      }
    }
    fillGroup(fenceG, fenceParts);
    /* ⛛ the little play set on the plaza */
    const playG = decorGroup('playset');
    const px2 = 11.5, pz2 = 7.0, py2 = terrainHeight(px2, pz2);
    const frame = cilFrame(px2, py2, pz2);
    fillGroup(playG, frame);
    const slide = box(1.0, 0.14, 3.4, px2 + 1.1, py2 + 1.6, pz2 + 1.6, 0.2, new T.MeshStandardMaterial({ color: 0x8fc9d8, roughness: 0.6 }));
    slide.rotation.x = 0.42;
    fillGroup(playG, [slide]);
    /* ▰ a bench under the big tree */
    const benchG = decorGroup('bench');
    const bx2 = -14.5, bz2 = 15.5, by2 = terrainHeight(bx2, bz2);
    const seat2 = box(3.4, 0.16, 0.8, bx2, by2 + 0.55, bz2, -0.8, woodLight);
    const back = box(3.4, 0.7, 0.12, bx2, by2 + 0.95, bz2 - 0.32, -0.8, woodLight);
    fillGroup(benchG, [seat2, back, box(0.16, 0.55, 0.7, bx2 - 1.3, by2 + 0.28, bz2 - 0.2, -0.8, woodMat),
      box(0.16, 0.55, 0.7, bx2 + 1.3, by2 + 0.28, bz2 + 0.2, -0.8, woodMat)]);
    /* ◉ a small koi pond by the plaza */
    const pondG = decorGroup('pond');
    const kx = -12.0, kz = -3.0, ky = terrainHeight(kx, kz);
    const basin = new T.Mesh(new T.CylinderGeometry(2.6, 2.4, 0.5, 18), stoneMat);
    basin.position.set(kx, ky + 0.1, kz);
    const disc = new T.Mesh(new T.CircleGeometry(2.3, 20), new T.MeshStandardMaterial({
      color: 0x5fb3ad, roughness: 0.15, metalness: 0.1,
    }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(kx, ky + 0.36, kz);
    fillGroup(pondG, [basin]);
    pondG.add(disc);
    /* ⌂ a cat cottage in the bamboo */
    const houseG = decorGroup('house');
    const hx = -29.0, hz = -33.0, hy = terrainHeight(hx, hz);
    const walls = box(5.0, 3.0, 4.2, hx, hy + 1.5, hz, 0.35, new T.MeshStandardMaterial({ color: 0xf3e2c4, roughness: 0.9 }));
    const roof2 = new T.Mesh(new T.ConeGeometry(4.4, 2.2, 4), roofMat);
    roof2.position.set(hx, hy + 4.0, hz);
    roof2.rotation.y = Math.PI / 4 + 0.35;
    const door = box(1.1, 1.7, 0.12, hx + Math.sin(0.35) * 2.1, hy + 0.85, hz + Math.cos(0.35) * 2.1, 0.35, new T.MeshStandardMaterial({ color: 0x8a5c3a, roughness: 0.9 }));
    const win = box(0.9, 0.9, 0.1, hx - 1.3, hy + 1.9, hz + 2.12, 0.35, glassMat);
    fillGroup(houseG, [walls, roof2, door, win]);
    const chimney = box(0.6, 1.4, 0.6, hx + 1.5, hy + 4.2, hz - 1.0, 0.35, stoneMat);
    fillGroup(houseG, [chimney]);
  })();

  function cilFrame(x, y, z) {
    const parts = [];
    for (const [ox, oz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) {
      const post = cyl(0.12, 0.12, 3.2, x + ox, y + 1.6, z + oz, woodLight, 6);
      parts.push(post);
    }
    const top = box(3.0, 0.2, 3.0, x, y + 3.2, z, 0, woodMat);
    parts.push(top);
    const roof3 = new T.Mesh(new T.ConeGeometry(2.4, 1.0, 4), roofMat);
    roof3.position.set(x, y + 3.7, z);
    roof3.rotation.y = Math.PI / 4;
    parts.push(roof3);
    return parts;
  }

  /* ------------------------------------------------------------------ */
  /* Reeds already scattered; add a soft dust of pollen on the terrace   */
  /* ------------------------------------------------------------------ */
  const pollen = (() => {
    const N = 70;
    const g = new T.BufferGeometry();
    const arr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      arr[i * 3] = -34 + (rnd() - 0.5) * 20;
      arr[i * 3 + 1] = 2 + rnd() * 5;
      arr[i * 3 + 2] = 26 + (rnd() - 0.5) * 16;
    }
    g.setAttribute('position', new T.BufferAttribute(arr, 3));
    g.userData.base = arr.slice();
    const p = new T.Points(g, new T.PointsMaterial({
      map: radialTex('rgba(255,246,206,0.95)', 'rgba(255,246,206,0)', 32),
      size: 0.32, sizeAttenuation: true, transparent: true, depthWrite: false, opacity: 0.8,
    }));
    scene.add(p);
    return p;
  })();

  /* --- light bokeh in the pond corner ------------------------------ */
  function radialBokeh(x, z, y, color) {
    const s = new T.Sprite(new T.SpriteMaterial({
      map: radialTex(color, color.replace(/,[0-9.]+\)$/, ',0)'), 64),
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.5,
    }));
    s.position.set(x, y, z);
    s.scale.set(3.2, 3.2, 1);
    scene.add(s);
    return s;
  }

  /* ------------------------------------------------------------------ */
  /* Animate                                                            */
  /* ------------------------------------------------------------------ */
  function update(t, dt) {
    waterUniforms.uTime.value = t;
    for (const c of clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 300) c.position.x = -300;
    }
    for (const b of butterflies) {
      const u = b.userData;
      const a = t * u.sp + u.ph;
      b.position.x = ZONES[3].x + Math.cos(a) * u.rad + Math.sin(a * 2.3) * 0.6;
      b.position.z = ZONES[3].z + Math.sin(a * 1.1) * u.rad;
      b.position.y = u.h + Math.sin(t * 2.4 + u.ph) * 0.35;
      b.scale.setScalar(0.7 + 0.25 * Math.abs(Math.sin(t * 9 + u.ph)));
    }
    for (const k of koi) {
      const u = k.userData;
      const a = t * u.sp + u.ph;
      k.position.set(u.cx + Math.cos(a) * u.rr, WATER_Y + 0.06, u.cz + Math.sin(a) * u.rr * 0.8);
      k.rotation.z = -a + Math.PI / 2;
    }
    const pp = petals.geometry.attributes.position;
    const base = petals.geometry.userData.base;
    for (let i = 0; i < pp.count; i++) {
      pp.array[i * 3] = base[i * 3] + Math.sin(t * 0.35 + i) * 2.4;
      pp.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.7 + i * 1.3) * 0.9;
      pp.array[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.3 + i * 0.7) * 1.6;
    }
    pp.needsUpdate = true;
    const qp = pollen.geometry.attributes.position;
    const qb = pollen.geometry.userData.base;
    for (let i = 0; i < qp.count; i++) {
      qp.array[i * 3] = qb[i * 3] + Math.sin(t * 0.25 + i * 0.9) * 1.6;
      qp.array[i * 3 + 1] = qb[i * 3 + 1] + Math.sin(t * 0.5 + i) * 0.5;
      qp.array[i * 3 + 2] = qb[i * 3 + 2] + Math.cos(t * 0.22 + i * 0.6) * 1.4;
    }
    qp.needsUpdate = true;
  }

  return {
    terrain, water, sky, sun, anchors, decorGroups, contactTex, update,
    sunDir: SUN,
    terrainHeight, zoneOf,
    setDecoration(id, shown) {
      const g = decorGroups[id];
      if (g) g.visible = Boolean(shown);
    },
    dispose() {
      /* the mount() teardown walks the scene; nothing extra is held here */
    },
  };
}
