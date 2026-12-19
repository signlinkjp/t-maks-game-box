/* PENTO DOGS — 3D dog park (Three.js).
 *
 * One dog run: a wide mown lawn that rolls into wooded hills, a pond with a
 * drinking fountain, a bench grove in the shade, an agility course, a pair of
 * doghouses under the trees and a lookout hill behind the fence. The dogs are
 * the app's own pixel mosaics, standing in the park as billboards with a soft
 * contact shadow, so the puzzle, the book and the park share one piece of art.
 *
 * Controls: one finger orbits, two fingers pan and pinch, the +/- buttons dolly,
 * an area chip flies the camera there, a tap on a dog opens its bubble and card.
 *
 * Units are metres-ish: the run is ~60 across, the meadow is 200.
 */
(function () {
  'use strict';

  if (typeof window === 'undefined') return;
  if (!window.THREE) {
    window.DogPark3D = { mount: function () { return null; }, unmount: function () {}, zones: function () { return []; } };
    return;
  }

  var T = window.THREE;
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;

  /* ------------------------------------------------------------------ */
  /* Areas                                                               */
  /* ------------------------------------------------------------------ */
  var ZONES = [
    { key: 'run',     ja: 'ドッグラン',   en: 'Dog run',        x: 5,   z: 8.7, r: 15, cam: { az: 0.55, polar: 1.04, dist: 25, tx: 5.0, ty: 1.1, tz: 8.7 } },
    { key: 'rest',    ja: '木かげのベンチ', en: 'Shady benches', x: -17, z: -10, r: 7,  cam: { az: -0.62, polar: 1.02, dist: 17, ty: 1.7 } },
    { key: 'pond',    ja: '池と水飲み場', en: 'Pond and fountain', x: -19, z: 14, r: 8, cam: { az: 0.86, polar: 1.04, dist: 18, ty: 1.4 } },
    { key: 'agility', ja: 'アジリティ',   en: 'Agility course', x: 18,  z: 8,   r: 7,  cam: { az: 0.16, polar: 1.02, dist: 18, ty: 1.7 } },
    { key: 'house',   ja: 'ドッグハウス', en: 'Doghouses',      x: 17,  z: -16, r: 6,  cam: { az: -1.02, polar: 1.06, dist: 22, ty: 1.6 } },
    { key: 'hill',    ja: '見はらしの丘', en: 'Lookout hill',   x: 0,   z: -33, r: 10, cam: { az: 0.3, polar: 0.92, dist: 26, ty: 6.5 } }
  ];
  var ZONE_BY_KEY = {};
  ZONES.forEach(function (z) { ZONE_BY_KEY[z.key] = z; });

  var POND = { x: -19.5, z: 14.5, r: 6.4 };
  var PS = 1.45;
  var HILL = { x: 0, z: -33, r: 10.5 };
  var FENCE = { a: 30, b: 27 };
  var WATER_Y = -0.12;

  /* ------------------------------------------------------------------ */
  /* Maths, deterministic noise                                          */
  /* ------------------------------------------------------------------ */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash2(x, y) {
    var s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function noise2(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
  }
  function fbm(x, y) {
    return noise2(x, y) * 0.55 + noise2(x * 2.03 + 5.1, y * 2.03 - 3.2) * 0.3 + noise2(x * 4.07 - 1.7, y * 4.07 + 8.4) * 0.15;
  }
  function gauss(x, z, cx, cz, sigma) {
    var dx = x - cx, dz = z - cz;
    return Math.exp(-(dx * dx + dz * dz) / (2 * sigma * sigma));
  }

  /* ------------------------------------------------------------------ */
  /* Paths (dirt ribbons through the run)                                */
  /* ------------------------------------------------------------------ */
  var PATH_DEFS = [
    [[0, 32], [1.5, 25], [-3, 19], [-10, 16], [-15.5, 14.5]],
    [[1.5, 25], [7, 20], [13, 15], [17, 10]],
    [[1.5, 25], [6, 12], [11, 2], [14.5, -7], [16, -15]],
    [[1.5, 25], [-3, 10], [-1, -4], [1.5, -18], [0.5, -27], [0.5, -33]]
  ];
  var PATH_SAMPLES = (function () {
    var out = [];
    for (var d = 0; d < PATH_DEFS.length; d++) {
      var pts = PATH_DEFS[d].map(function (p) { return new T.Vector3(p[0], 0, p[1]); });
      var curve = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
      var steps = 26 + pts.length * 5;
      var list = curve.getPoints(steps);
      var seg = [];
      for (var i = 0; i < list.length; i++) seg.push([list[i].x, list[i].z]);
      out.push(seg);
    }
    return out;
  })();
  var PATH_HALF = 1.25;

  function pathDistance(x, z) {
    var best = 1e9;
    for (var s = 0; s < PATH_SAMPLES.length; s++) {
      var seg = PATH_SAMPLES[s];
      for (var i = 0; i < seg.length - 1; i++) {
        var ax = seg[i][0], az = seg[i][1], bx = seg[i + 1][0], bz = seg[i + 1][1];
        if (x < Math.min(ax, bx) - 6 || x > Math.max(ax, bx) + 6) continue;
        if (z < Math.min(az, bz) - 6 || z > Math.max(az, bz) + 6) continue;
        var dx = bx - ax, dz = bz - az;
        var len = dx * dx + dz * dz;
        var t = len > 0 ? ((x - ax) * dx + (z - az) * dz) / len : 0;
        t = clamp(t, 0, 1);
        var px = ax + dx * t - x, pz = az + dz * t - z;
        var dist = Math.sqrt(px * px + pz * pz);
        if (dist < best) best = dist;
      }
    }
    return best;
  }

  /* ------------------------------------------------------------------ */
  /* Terrain                                                             */
  /* ------------------------------------------------------------------ */
  function terrainHeight(x, z) {
    var r = Math.sqrt(x * x + z * z * 0.94);
    var n = fbm(x * 0.045 + 11, z * 0.045 - 7);
    var h = 1.0 + 2.4 * fbm(x * 0.035 + 3.2, z * 0.035 + 9.1);
    var rise = smoothstep(32, 82, r + (n - 0.5) * 14);
    h += rise * (6.5 + 10 * fbm(x * 0.026 - 2, z * 0.026 + 5));
    /* a gentle swell so the middle of the run is not a billiard table */
    h += 0.9 * gauss(x, z, 6, 6, 16);
    /* the lookout hill behind the fence */
    h += 7.2 * gauss(x, z, HILL.x, HILL.z, HILL.r * 0.92);
    /* the mown run stays level and even */
    var flat = 0.34 + 0.2 * fbm(x * 0.09 + 5, z * 0.09 - 3);
    h = lerp(h, flat, smoothstep(29, 17, r) * 0.94);
    /* the pond basin */
    var wet = gauss(x, z, POND.x, POND.z, POND.r * 0.72);
    h = lerp(h, -1.55 + 0.45 * fbm(x * 0.16, z * 0.16), wet * 0.97);
    return h;
  }

  function terrainNormal(x, z) {
    var e = 0.8;
    var hx = terrainHeight(x + e, z) - terrainHeight(x - e, z);
    var hz = terrainHeight(x, z + e) - terrainHeight(x, z - e);
    return new T.Vector3(-hx, 2 * e, -hz).normalize();
  }

  function inRun(x, z) { return (x * x) / (FENCE.a * FENCE.a) + (z * z) / (FENCE.b * FENCE.b) < 1; }

  /* ------------------------------------------------------------------ */
  /* Mount                                                               */
  /* ------------------------------------------------------------------ */
  function mount(host, opts) {
    opts = opts || {};
    if (!host) return null;
    var tapTimer = 0, shadowTimers = [];
    var tr = opts.tr || function (ja) { return ja; };
    var onOpenBook = opts.onOpenBook || function () {};
    var onOpenPoses = opts.onOpenPoses || function () {};
    var reduce = !!opts.reduceMotion;
    try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) reduce = true; } catch (e) {}

    var renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(host.clientWidth || 360, host.clientHeight || 640, false);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.domElement.className = 'park3d-canvas';
    renderer.domElement.setAttribute('aria-label', tr('ドラッグで回せるドッグラン', 'A dog run you can drag to turn'));
    host.appendChild(renderer.domElement);

    var scene = new T.Scene();
    var HORIZON = 0xd6e4c4;
    scene.fog = new T.Fog(HORIZON, 210, 640);

    var camera = new T.PerspectiveCamera(56, (host.clientWidth || 360) / (host.clientHeight || 640), 0.4, 1100);

    var sunDir = new T.Vector3(-0.42, 0.68, 0.42).normalize();
    var sunColor = new T.Color(0xfff3d6);

    /* --- lights ------------------------------------------------------ */
    var hemi = new T.HemisphereLight(0xe4f2ff, 0x3f5c33, 0.46);
    scene.add(hemi);
    var sun = new T.DirectionalLight(0xfff0cc, 1.5);
    sun.position.copy(sunDir).multiplyScalar(140);
    sun.castShadow = true;
    var small = (host.clientWidth || 360) < 700;
    sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    sun.shadow.camera.left = -46; sun.shadow.camera.right = 46;
    sun.shadow.camera.top = 46; sun.shadow.camera.bottom = -46;
    sun.shadow.camera.near = 20; sun.shadow.camera.far = 300;
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.045;
    scene.add(sun);
    scene.add(sun.target);
    var fill = new T.DirectionalLight(0xa8d8ff, 0.24);
    fill.position.set(70, 36, -60);
    scene.add(fill);
    scene.add(new T.AmbientLight(0xfff2df, 0.16));

    /* --- small canvas helpers ---------------------------------------- */
    function canvas2d(w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
    }
    function noiseTexture(size) {
      var c = canvas2d(size, size), g = c.getContext('2d');
      var img = g.createImageData(size, size);
      for (var i = 0; i < size * size; i++) {
        var x = (i % size), y = Math.floor(i / size);
        var v = 205 + Math.floor(50 * fbm(x * 0.09, y * 0.09));
        img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      var tex = new T.CanvasTexture(c);
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      tex.repeat.set(52, 52);
      tex.encoding = T.sRGBEncoding;
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      return tex;
    }
    function radialTexture(inner, outer, size) {
      var c = canvas2d(size, size), g = c.getContext('2d');
      var grd = g.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size / 2);
      grd.addColorStop(0, inner); grd.addColorStop(1, outer);
      g.fillStyle = grd; g.fillRect(0, 0, size, size);
      var t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      return t;
    }
    function bladeTexture() {
      var c = canvas2d(128, 128), g = c.getContext('2d');
      g.clearRect(0, 0, 128, 128);
      for (var i = 0; i < 26; i++) {
        var x = 8 + Math.random() * 112, w = 3 + Math.random() * 4;
        var h = 54 + Math.random() * 70;
        var bend = (Math.random() - 0.5) * 26;
        var grd = g.createLinearGradient(0, 128, 0, 128 - h);
        grd.addColorStop(0, 'rgba(58,112,52,0.98)');
        grd.addColorStop(1, 'rgba(148,203,102,0.95)');
        g.strokeStyle = grd; g.lineWidth = w; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, 128);
        g.quadraticCurveTo(x + bend * 0.5, 128 - h * 0.6, x + bend, 128 - h);
        g.stroke();
      }
      var t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      return t;
    }
    function cloudTexture() {
      var c = canvas2d(256, 128), g = c.getContext('2d');
      g.clearRect(0, 0, 256, 128);
      for (var i = 0; i < 22; i++) {
        var x = 40 + Math.random() * 176, y = 46 + Math.random() * 40;
        var r = 22 + Math.random() * 34;
        var grd = g.createRadialGradient(x, y, 0, x, y, r);
        grd.addColorStop(0, 'rgba(255,255,255,0.86)');
        grd.addColorStop(0.6, 'rgba(253,255,255,0.46)');
        grd.addColorStop(1, 'rgba(248,254,255,0)');
        g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      var t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      return t;
    }
    function pawTexture() {
      var c = canvas2d(128, 128), g = c.getContext('2d');
      g.clearRect(0, 0, 128, 128);
      g.fillStyle = '#fff8e6';
      g.beginPath(); g.ellipse(64, 82, 27, 23, 0, 0, Math.PI * 2); g.fill();
      [[34, 52, 11], [58, 40, 12], [84, 42, 11], [103, 58, 10]].forEach(function (p) {
        g.beginPath(); g.ellipse(p[0], p[1], p[2], p[2] * 1.16, 0, 0, Math.PI * 2); g.fill();
      });
      var t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      return t;
    }
    function signTexture() {
      var c = canvas2d(512, 192), g = c.getContext('2d');
      g.fillStyle = '#7b5636'; g.fillRect(0, 0, 512, 192);
      g.strokeStyle = '#5b3d25'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 178);
      g.fillStyle = '#f4e8cf';
      g.font = '800 66px ui-rounded, "Hiragino Maru Gothic ProN", system-ui, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('DOG RUN', 256, 84);
      g.font = '700 30px ui-rounded, "Hiragino Maru Gothic ProN", system-ui, sans-serif';
      g.fillText('PENTO DOGS', 256, 146);
      var t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      return t;
    }

    /* --- sky --------------------------------------------------------- */
    var skyUniforms = {
      uZenith: { value: new T.Color(0x63a8dd) },
      uHorizon: { value: new T.Color(0xe4eed4) },
      uGround: { value: new T.Color(0xb7c9a2) },
      uSunDir: { value: sunDir.clone() },
      uSunColor: { value: new T.Color(0xfff3d0) }
    };
    var sky = new T.Mesh(
      new T.SphereGeometry(560, 32, 20),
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
          '  col = mix(uGround, col, smoothstep(-0.24, 0.04, y));',
          '  float s = max(dot(d, uSunDir), 0.0);',
          '  col += uSunColor * pow(s, 1400.0) * 2.2;',
          '  col += uSunColor * pow(s, 24.0) * 0.26;',
          '  col += uSunColor * pow(s, 5.0) * 0.06;',
          '  gl_FragColor = vec4(col, 1.0);',
          '}'
        ].join('\n')
      })
    );
    sky.frustumCulled = false;
    scene.add(sky);

    /* clouds */
    var rnd = mulberry32(20261210);
    var cloudTex = cloudTexture();
    var clouds = [];
    for (var ci = 0; ci < 20; ci++) {
      var sp = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.42, depthWrite: false, fog: false }));
      var ang = rnd() * Math.PI * 2, rad = 110 + rnd() * 190;
      sp.position.set(Math.cos(ang) * rad, ci < 11 ? 88 + rnd() * 56 : 54 + rnd() * 44, Math.sin(ang) * rad);
      sp.scale.set(50 + rnd() * 42, 19 + rnd() * 13, 1);
      sp.userData.speed = 0.5 + rnd() * 0.7;
      clouds.push(sp); scene.add(sp);
    }

    /* --- terrain ----------------------------------------------------- */
    var SIZE = 200, SEG = 156;
    var geo = new T.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position;
    var colors = new Float32Array(pos.count * 3);
    var cLawnA = new T.Color(0x7cc94a), cLawnB = new T.Color(0x58a331);
    var cMeadow = new T.Color(0x639f3d), cForestFloor = new T.Color(0x40702c);
    var cDirt = new T.Color(0xbb9a6b), cSand = new T.Color(0xdcc794), cMud = new T.Color(0x7f7448);
    var cRock = new T.Color(0x8c8677), cBed = new T.Color(0x35635a), cBedDeep = new T.Color(0x1f4744);
    var tmpColor = new T.Color();
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), z = pos.getZ(i);
      var h = terrainHeight(x, z);
      pos.setY(i, h);
      var n = terrainNormal(x, z);
      var slope = 1 - n.y;
      var r = Math.sqrt(x * x + z * z * 0.94);
      var lawn = smoothstep(31, 22, r);
      var variation = 0.93 + 0.16 * fbm(x * 0.2 + 5, z * 0.2 - 3);
      /* mown stripes run across the run, and the meadow outside is a duller green */
      var stripe = 0.5 + 0.5 * Math.sin(x * 0.62 + 0.8);
      tmpColor.copy(cLawnA).lerp(cLawnB, stripe * 0.55);
      tmpColor.lerp(cMeadow, 1 - lawn);
      tmpColor.lerp(cForestFloor, smoothstep(34, 62, r) * 0.7);
      /* dirt path */
      var pd = pathDistance(x, z);
      var onPath = smoothstep(PATH_HALF + 0.55, PATH_HALF - 0.45, pd);
      if (onPath > 0) tmpColor.lerp(cDirt, onPath * (0.72 + 0.24 * fbm(x * 0.3, z * 0.3)));
      /* sandy shore around the pond */
      var shore = smoothstep(1.5, 0.1, h + 0.35) * smoothstep(9.0, 6.2, Math.hypot(x - POND.x, z - POND.z));
      if (shore > 0) tmpColor.lerp(h < -0.2 ? cMud : cSand, shore * 0.85);
      /* rock on the steep hillside and the lookout */
      var rock = smoothstep(0.3, 0.58, slope) * 0.85 + smoothstep(9, 14, h) * 0.3;
      tmpColor.lerp(cRock, clamp(rock, 0, 0.85));
      if (h < 0.25) {
        tmpColor.lerp(cBed, clamp(smoothstep(0.2, -1.2, h), 0, 1) * 0.9);
        tmpColor.lerp(cBedDeep, smoothstep(-1.0, -1.7, h) * 0.8);
      }
      tmpColor.multiplyScalar(variation);
      colors[i * 3] = tmpColor.r; colors[i * 3 + 1] = tmpColor.g; colors[i * 3 + 2] = tmpColor.b;
    }
    geo.setAttribute('color', new T.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    var terrain = new T.Mesh(geo, new T.MeshStandardMaterial({
      vertexColors: true, map: noiseTexture(256), roughness: 0.97, metalness: 0
    }));
    terrain.receiveShadow = true;
    scene.add(terrain);

    /* --- water: the pond and the drinking fountain share one shader --- */
    var waterTime = { value: 0 };
    function waterMaterial(center, radius, deepCol, shallowCol) {
      return new T.ShaderMaterial({
        transparent: true, depthWrite: false, side: T.DoubleSide,
        uniforms: {
          uTime: waterTime,
          uSunDir: { value: sunDir.clone() },
          uSunColor: { value: sunColor.clone() },
          uDeep: { value: new T.Color(deepCol) },
          uShallow: { value: new T.Color(shallowCol) },
          uSky: { value: new T.Color(0xd8ecf0) },
          uCenter: { value: new T.Vector2(center.x, center.z) },
          uRadius: { value: radius || 1 },
          uFog: { value: new T.Color(HORIZON) },
          uFogNear: { value: 150 },
          uFogFar: { value: 540 }
        },
        vertexShader: [
          'attribute float aEdge;',
          'varying vec3 vWorld;',
          'varying float vEdge;',
          'void main(){ vEdge = aEdge; vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }'
        ].join('\n'),
        fragmentShader: [
          'precision highp float;',
          'varying vec3 vWorld;',
          'varying float vEdge;',
          'uniform float uTime; uniform vec3 uSunDir; uniform vec3 uSunColor;',
          'uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky;',
          'uniform vec2 uCenter; uniform float uRadius;',
          'uniform vec3 uFog; uniform float uFogNear; uniform float uFogFar;',
          'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
          'float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
          '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }',
          'void main(){',
          '  vec2 p = vWorld.xz;',
          '  float d = clamp(vEdge, 0.0, 1.0);',
          '  float w1 = sin(p.x * 1.1 + uTime * 1.1) * cos(p.y * 0.95 + uTime * 0.85);',
          '  float w2 = sin((p.x + p.y) * 1.9 - uTime * 1.5);',
          '  float w3 = vnoise(p * 2.4 + uTime * 0.4) - 0.5;',
          '  vec3 n = normalize(vec3(-0.05 * w1 - 0.03 * w2 + 0.06 * w3, 1.0, -0.04 * w2 + 0.03 * w1));',
          '  vec3 v = normalize(cameraPosition - vWorld);',
          '  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);',
          '  vec3 col = mix(uDeep, uShallow, smoothstep(0.1, 0.92, d));',
          '  col = mix(col, uSky, 0.12);',
          '  col *= 0.92 + 0.16 * vnoise(p * 1.7 + vec2(uTime * 0.25, -uTime * 0.18));',
          '  col = mix(col, uSky, clamp(fres * 0.62, 0.0, 0.6));',
          '  vec3 hv = normalize(uSunDir + v);',
          '  col += uSunColor * pow(max(dot(n, hv), 0.0), 150.0) * 1.7;',
          '  float band = smoothstep(0.88, 1.0, d);',
          '  float alpha0 = 0.0;',
          '  float foam = band * (0.4 + 0.6 * vnoise(p * 2.0 + vec2(uTime * 0.3, -uTime * 0.2)));',
          '  col = mix(col, vec3(0.96, 0.99, 0.98), clamp(foam * 0.8, 0.0, 0.85));',
          '  float alpha = mix(0.88, 0.34, smoothstep(0.9, 1.0, d));',
          '  alpha = max(alpha, foam * 0.85);',
          '  float fd = distance(cameraPosition, vWorld);',
          '  float fogF = smoothstep(uFogNear, uFogFar, fd);',
          '  gl_FragColor = vec4(mix(col, uFog, fogF * 0.9), alpha);',
          '}'
        ].join('\n')
      });
    }
    /* A fan whose rim sits exactly on the waterline, so the foam follows the
       real shoreline instead of a circle guessed from the basin. */
    function pondGeometry(cx, cz, level, segments, maxR) {
      var pos = [cx, level, cz], edge = [0], idx = [];
      for (var i = 0; i <= segments; i++) {
        var a = (i / segments) * Math.PI * 2;
        var lo = 0.3, hi = maxR;
        for (var k = 0; k < 20; k++) {
          var mid = (lo + hi) / 2;
          var hh = terrainHeight(cx + Math.cos(a) * mid, cz + Math.sin(a) * mid);
          if (hh > level) hi = mid; else lo = mid;
        }
        var r = (lo + hi) / 2;
        pos.push(cx + Math.cos(a) * r, level, cz + Math.sin(a) * r);
        edge.push(1);
        if (i > 0) idx.push(0, i, i + 1);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('aEdge', new T.Float32BufferAttribute(edge, 1));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    function discGeometry(radius, segments) {
      var pos = [0, 0, 0], edge = [0], idx = [];
      for (var i = 0; i <= segments; i++) {
        var a = (i / segments) * Math.PI * 2;
        pos.push(Math.cos(a) * radius, 0, Math.sin(a) * radius);
        edge.push(0.55 + 0.45 * Math.abs(Math.cos(a)));
        if (i > 0) idx.push(0, i, i + 1);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('aEdge', new T.Float32BufferAttribute(edge, 1));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    var pondWater = new T.Mesh(pondGeometry(POND.x, POND.z, WATER_Y, 56, POND.r * 2.4), waterMaterial(POND, POND.r, 0x2f9e94, 0x8fe2c6));
    pondWater.position.set(0, 0, 0);
    pondWater.renderOrder = 2;
    scene.add(pondWater);

    /* ------------------------------------------------------------------ */
    /* Geometry helpers                                                    */
    /* ------------------------------------------------------------------ */
    function mergeGeos(list) {
      var total = 0;
      var parts = list.map(function (g) { return g.index ? g.toNonIndexed() : g; });
      parts.forEach(function (g) { total += g.attributes.position.count; });
      var p = new Float32Array(total * 3), n = new Float32Array(total * 3), u = new Float32Array(total * 2);
      var o = 0;
      parts.forEach(function (g) {
        p.set(g.attributes.position.array, o * 3);
        if (g.attributes.normal) n.set(g.attributes.normal.array, o * 3);
        if (g.attributes.uv) u.set(g.attributes.uv.array, o * 2);
        o += g.attributes.position.count;
      });
      var out = new T.BufferGeometry();
      out.setAttribute('position', new T.BufferAttribute(p, 3));
      out.setAttribute('normal', new T.BufferAttribute(n, 3));
      out.setAttribute('uv', new T.BufferAttribute(u, 2));
      return out;
    }
    function transformed(g, m) { g.applyMatrix4(m); return g; }
    function whiteColors(g) {
      if (!g.attributes.color) {
        var n = g.attributes.position.count;
        var c = new Float32Array(n * 3);
        for (var i = 0; i < n * 3; i++) c[i] = 1;
        g.setAttribute('color', new T.BufferAttribute(c, 3));
      }
      return g;
    }
    function mat4(x, y, z, ry, s) {
      var m = new T.Matrix4();
      m.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry || 0, 0)), new T.Vector3(s || 1, s || 1, s || 1));
      return m;
    }
    function box(w, h, d, x, y, z, ry) {
      var g = new T.BoxGeometry(w, h, d);
      return transformed(g, mat4(x || 0, y || 0, z || 0, ry || 0, 1));
    }
    function cyl(rt, rb, h, seg, x, y, z, rx, rz) {
      var g = new T.CylinderGeometry(rt, rb, h, seg || 8);
      var m = new T.Matrix4();
      m.compose(new T.Vector3(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, 0, rz || 0)), new T.Vector3(1, 1, 1));
      return transformed(g, m);
    }

    /* ------------------------------------------------------------------ */
    /* Materials                                                           */
    /* ------------------------------------------------------------------ */
    var woodMat = new T.MeshStandardMaterial({ color: 0xa9773f, roughness: 0.92, metalness: 0 });
    var woodDarkMat = new T.MeshStandardMaterial({ color: 0x7d5730, roughness: 0.95, metalness: 0 });
    var paintMat = new T.MeshStandardMaterial({ color: 0xe2653f, roughness: 0.7, metalness: 0.05 });
    var paintBlue = new T.MeshStandardMaterial({ color: 0x3d86b8, roughness: 0.7, metalness: 0.05 });
    var paintWhite = new T.MeshStandardMaterial({ color: 0xf3efe2, roughness: 0.75, metalness: 0 });
    var metalMat = new T.MeshStandardMaterial({ color: 0x8d94a0, roughness: 0.4, metalness: 0.55 });
    var roofMat = new T.MeshStandardMaterial({ color: 0xb2452f, roughness: 0.85, metalness: 0 });
    var stoneMat = new T.MeshStandardMaterial({ color: 0x8d8578, roughness: 0.95, metalness: 0, flatShading: true });
    var darkMat = new T.MeshStandardMaterial({ color: 0x2b2622, roughness: 1, metalness: 0 });
    var barkMat = new T.MeshStandardMaterial({ color: 0x6b4a32, roughness: 1, metalness: 0, flatShading: true });
    var pineMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, flatShading: true, vertexColors: true });
    var leafMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0, flatShading: true, vertexColors: true });
    var rockMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.98, metalness: 0, flatShading: true, vertexColors: true });
    var bushMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, flatShading: true, vertexColors: true });
    var grassMat = new T.MeshStandardMaterial({ map: bladeTexture(), alphaTest: 0.42, transparent: false, side: T.DoubleSide, roughness: 1, metalness: 0 });
    var flowerMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, metalness: 0, flatShading: true, vertexColors: true });
    var pawMat = new T.MeshBasicMaterial({ map: pawTexture(), transparent: true, depthWrite: false });

    /* ------------------------------------------------------------------ */
    /* Ground the run and the path ribbons                                 */
    /* ------------------------------------------------------------------ */
    function ribbon(seg) {
      var verts = [], uvs = [], idx = [];
      var acc = 0;
      for (var i = 0; i < seg.length; i++) {
        var prev = seg[Math.max(0, i - 1)], next = seg[Math.min(seg.length - 1, i + 1)];
        var dx = next[0] - prev[0], dz = next[1] - prev[1];
        var len = Math.hypot(dx, dz) || 1;
        var nx = -dz / len, nz = dx / len;
        var ax = seg[i][0] + nx * PATH_HALF, az = seg[i][1] + nz * PATH_HALF;
        var bx = seg[i][0] - nx * PATH_HALF, bz = seg[i][1] - nz * PATH_HALF;
        verts.push(ax, terrainHeight(ax, az) + 0.055, az, bx, terrainHeight(bx, bz) + 0.055, bz);
        uvs.push(0, acc, 1, acc);
        if (i < seg.length - 1) {
          var o = i * 2;
          idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
          acc += Math.hypot(seg[i + 1][0] - seg[i][0], seg[i + 1][1] - seg[i][1]) * 0.35;
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    var pathMat = new T.MeshStandardMaterial({ color: 0xc6a473, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    PATH_SAMPLES.forEach(function (seg) {
      var m = new T.Mesh(ribbon(seg), pathMat);
      m.receiveShadow = true;
      scene.add(m);
    });

    /* ------------------------------------------------------------------ */
    /* The fence with its two gates                                        */
    /* ------------------------------------------------------------------ */
    (function fence() {
      var postGeo = new T.CylinderGeometry(0.085, 0.1, 1.05 * PS, 6);
      var posts = [], rails = [];
      var N = 84;
      for (var i = 0; i < N; i++) {
        var a = (i / N) * Math.PI * 2;
        /* leave the gate at the front and the opening to the hill clear */
        var front = Math.abs(a - Math.PI / 2) < 0.055;
        var back = Math.abs(a - Math.PI * 1.5) < 0.06;
        if (front || back) continue;
        var x = Math.cos(a) * FENCE.a, z = Math.sin(a) * FENCE.b;
        posts.push({ x: x, z: z, h: terrainHeight(x, z) });
      }
      var postMesh = new T.InstancedMesh(postGeo, woodDarkMat, posts.length);
      posts.forEach(function (p, i) { postMesh.setMatrixAt(i, mat4(p.x, p.h + 0.5 * PS, p.z, hash2(i, 3) * 0.4, PS)); });
      postMesh.instanceMatrix.needsUpdate = true;
      postMesh.castShadow = true; postMesh.receiveShadow = true; postMesh.frustumCulled = false;
      scene.add(postMesh);

      /* rails: short bars between neighbouring posts, two heights */
      var railGeo = new T.BoxGeometry(1, 0.09, 0.05);
      var bars = [];
      for (var j = 0; j < posts.length; j++) {
        var a1 = posts[j], b1 = posts[(j + 1) % posts.length];
        var dx = b1.x - a1.x, dz = b1.z - a1.z;
        var len = Math.hypot(dx, dz);
        if (len > 3.6) continue;
        var mx = (a1.x + b1.x) / 2, mz = (a1.z + b1.z) / 2;
        var my = (a1.h + b1.h) / 2;
        var ry = -Math.atan2(dz, dx);
        bars.push([mx, my + 0.9 * PS, mz, ry, len], [mx, my + 0.52 * PS, mz, ry, len]);
      }
      var railMesh = new T.InstancedMesh(railGeo, woodDarkMat, bars.length);
      bars.forEach(function (b, i) {
        var m = new T.Matrix4();
        m.compose(new T.Vector3(b[0], b[1], b[2]), new T.Quaternion().setFromEuler(new T.Euler(0, b[3], 0)), new T.Vector3(b[4], 1, 1));
        railMesh.setMatrixAt(i, m);
      });
      railMesh.instanceMatrix.needsUpdate = true;
      railMesh.castShadow = true; railMesh.frustumCulled = false;
      scene.add(railMesh);

      /* the entrance arch and its sign */
      var gateZ = FENCE.b - 0.4;
      var gateGeo = mergeGeos([
        box(0.16, 2.5, 0.16, -1.7 * PS, 1.25 * PS, 0), box(0.16, 2.5, 0.16, 1.7 * PS, 1.25 * PS, 0),
        box(3.9 * PS, 0.2, 0.18, 0, 2.6 * PS, 0)
      ]);
      var gate = new T.Mesh(gateGeo, woodMat);
      gate.position.set(0, terrainHeight(0, gateZ) + 0.1, gateZ);
      gate.castShadow = true;
      scene.add(gate);
      var sign = new T.Mesh(new T.PlaneGeometry(2.5 * PS, 0.94 * PS), new T.MeshStandardMaterial({ map: signTexture(), roughness: 0.85, metalness: 0 }));
      sign.position.set(0, terrainHeight(0, gateZ) + 2.0 * PS, gateZ + 0.12);
      sign.castShadow = true;
      scene.add(sign);
    })();

    /* ------------------------------------------------------------------ */
    /* Benches                                                             */
    /* ------------------------------------------------------------------ */
    var benchGeo = whiteColors(mergeGeos([
      box(2.2, 0.11, 0.62, 0, 0.62, 0),
      box(2.2, 0.5, 0.09, 0, 1.02, -0.3),
      box(0.12, 0.62, 0.12, -0.9, 0.31, 0.2), box(0.12, 0.62, 0.12, 0.9, 0.31, 0.2),
      box(0.12, 0.62, 0.12, -0.9, 0.31, -0.2), box(0.12, 0.62, 0.12, 0.9, 0.31, -0.2)
    ]));
    var benchMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0, flatShading: true, vertexColors: true });
    function addBench(x, z, ry) {
      var group = new T.Group();
      var m = new T.Mesh(benchGeo, benchMat.clone());
      m.material.color.set(0xc08a4e);
      m.castShadow = true; m.receiveShadow = true;
      group.add(m);
      group.position.set(x, terrainHeight(x, z), z);
      group.rotation.y = ry;
      group.scale.setScalar(PS);
      scene.add(group);
      return group;
    }
    addBench(-16.5, -11.6, 0.5);
    addBench(-20.2, -8.2, -0.4);
    addBench(9.5, -6.5, 2.4);
    addBench(-13.2, 21.6, 1.9);
    addBench(-1.2, -30.4, 0.2);

    /* ------------------------------------------------------------------ */
    /* The drinking fountain and its trough                                */
    /* ------------------------------------------------------------------ */
    (function fountain() {
      var fx = -14.6, fz = 13.2;
      var fy = terrainHeight(fx, fz);
      var fountainGroup = new T.Group();
      var base = new T.Mesh(mergeGeos([
        cyl(0.86, 0.95, 0.3, 16, 0, 0.15, 0),
        cyl(0.2, 0.26, 1.0, 10, 0, 0.7, 0),
        cyl(0.5, 0.26, 0.26, 16, 0, 1.28, 0),
        cyl(0.1, 0.1, 0.2, 6, 0, 1.24, 0.5)
      ]), stoneMat);
      base.castShadow = true; base.receiveShadow = true;
      var bowl = new T.Mesh(discGeometry(0.45, 24), waterMaterial({ x: fx, z: fz }, 1.2, 0x2f9e94, 0x8fe2c6));
      bowl.position.set(0, 1.36, 0);
      bowl.renderOrder = 2;
      var troughBox = new T.Mesh(mergeGeos([
        box(1.2, 0.3, 0.62, 0, 0.15, 0),
        box(1.3, 0.1, 0.72, 0, 0.32, 0)
      ]), stoneMat);
      troughBox.position.set(0, 0, 1.15);
      troughBox.castShadow = true; troughBox.receiveShadow = true;
      var trough = new T.Mesh(discGeometry(0.4, 18), waterMaterial({ x: fx, z: fz + 1.5 }, 0.7, 0x2f9e94, 0x8fe2c6));
      trough.position.set(0, 0.3, 1.15);
      trough.scale.z = 0.62;
      trough.renderOrder = 2;
      fountainGroup.add(base, bowl, troughBox, trough);
      fountainGroup.position.set(fx, fy, fz);
      fountainGroup.scale.setScalar(PS);
      scene.add(fountainGroup);
    })();

    /* ------------------------------------------------------------------ */
    /* Doghouses                                                           */
    /* ------------------------------------------------------------------ */
    function doghouse(x, z, ry, scale, color) {
      var group = new T.Group();
      var body = new T.Mesh(mergeGeos([
        box(1.9, 1.5, 1.8, 0, 0.75, 0),
        box(2.16, 0.16, 2.06, 0, 1.5, 0)
      ]), new T.MeshStandardMaterial({ color: color, roughness: 0.88, metalness: 0 }));
      body.castShadow = true; body.receiveShadow = true;
      /* a hip roof: a four-sided cone over the box, capped with a small ridge */
      var roof = new T.Mesh(new T.CylinderGeometry(0.16, 1.62, 0.95, 4), roofMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.set(0, 1.98, 0);
      roof.castShadow = true;
      var door = new T.Mesh(new T.CircleGeometry(0.36, 20), darkMat);
      door.position.set(0, 0.55, 0.905);
      group.add(body, roof, door);
      group.position.set(x, terrainHeight(x, z), z);
      group.rotation.y = ry;
      group.scale.setScalar(scale);
      scene.add(group);
      return group;
    }
    doghouse(17.5, -17.6, -0.5, PS * 1.25, 0xe0dcc6);
    doghouse(21.4, -12.4, -0.5, 1.05 * PS, 0xc9a97f);
    doghouse(-21.5, -13.6, 0.6, 0.95 * PS, 0xe6d3a8);

    /* ------------------------------------------------------------------ */
    /* Agility course                                                      */
    /* ------------------------------------------------------------------ */
    (function agility() {
      var G = new T.Group();
      var cx = 18, cz = 8;
      G.position.set(cx, terrainHeight(cx, cz), cz);
      G.scale.setScalar(PS);
      /* upright hoop */
      var hoop = new T.Mesh(new T.TorusGeometry(1.2, 0.12, 8, 28), paintMat);
      hoop.position.set(0.6, 1.45, 0.4);
      hoop.rotation.y = 0.28;
      hoop.castShadow = true;
      var hoopFeet = new T.Mesh(mergeGeos([box(0.14, 0.6, 0.14, -0.75, 0.3, 0), box(0.14, 0.6, 0.14, 0.75, 0.3, 0)]), woodDarkMat);
      hoopFeet.position.set(0.6, 0, 0.4);
      hoopFeet.rotation.y = 0.28;
      hoopFeet.castShadow = true;
      G.add(hoop, hoopFeet);
      /* hurdle */
      var hurdle = new T.Mesh(mergeGeos([
        box(0.11, 1.3, 0.11, -1.05, 0.65, 0), box(0.11, 1.3, 0.11, 1.05, 0.65, 0),
        box(2.2, 0.11, 0.11, 0, 1.02, 0), box(2.2, 0.11, 0.11, 0, 0.6, 0)
      ]), paintWhite);
      hurdle.position.set(2.4, 0, -4.2);
      hurdle.rotation.y = 0.5;
      hurdle.castShadow = true;
      G.add(hurdle);
      /* tunnel */
      var tunnel = new T.Mesh(new T.CylinderGeometry(0.72, 0.72, 3.0, 14, 1, true), new T.MeshStandardMaterial({ color: 0x4f9fc4, roughness: 0.7, metalness: 0, side: T.DoubleSide }));
      tunnel.position.set(-1.9, 0.74, 2.6);
      tunnel.rotation.set(0, 0.9, Math.PI / 2);
      tunnel.castShadow = true;
      var tunnelRib = new T.Mesh(new T.TorusGeometry(0.73, 0.05, 6, 18), paintWhite);
      tunnelRib.position.copy(tunnel.position);
      tunnelRib.rotation.copy(tunnel.rotation);
      G.add(tunnel, tunnelRib);
      /* weave poles */
      var poles = [];
      for (var i = 0; i < 6; i++) {
        var px = 3.2 + Math.sin(i * 1.1) * 0.6, pz = -1.4 + i * 1.0;
        poles.push(cyl(0.055, 0.055, 1.25, 6, px, 0.62, pz));
      }
      var weave = new T.Mesh(mergeGeos(poles), paintBlue);
      weave.castShadow = true;
      G.add(weave);
      /* seesaw ramp */
      var sxBase = new T.Mesh(new T.BoxGeometry(0.9, 0.45, 0.9), woodDarkMat);
      sxBase.position.set(3.6, 0.22, 3.4);
      var plank = new T.Mesh(new T.BoxGeometry(3.0, 0.12, 0.6), woodMat);
      plank.position.set(3.6, 0.48, 3.4);
      plank.rotation.z = -0.15;
      plank.castShadow = true;
      G.add(sxBase, plank);
      /* a low platform */
      var plat = new T.Mesh(mergeGeos([box(1.4, 0.45, 1.4, 0, 0.22, 0), box(1.05, 0.24, 1.05, 0, 0.56, 0)]), woodMat);
      plat.position.set(-4.2, 0, -2.2);
      plat.castShadow = true; plat.receiveShadow = true;
      G.add(plat);
      G.traverse(function (o) { if (o.isMesh) o.receiveShadow = true; });
      scene.add(G);
    })();

    /* ------------------------------------------------------------------ */
    /* Trees, bushes, grass, flowers, rocks                                */
    /* ------------------------------------------------------------------ */
    var pines = [], leaves = [], rocks = [], grass = [], bushes = [], reeds = [], flowers = [];

    function scatter(count, tries, test, out) {
      var placed = 0, attempt = 0;
      while (placed < count && attempt < tries) {
        attempt++;
        var x = (rnd() * 2 - 1) * 84, z = (rnd() * 2 - 1) * 84;
        var h = terrainHeight(x, z);
        var n = terrainNormal(x, z);
        var slope = 1 - n.y;
        var res = test(x, z, h, slope);
        if (!res) continue;
        out.push({ x: x, z: z, h: h, s: res.s, r: rnd() * Math.PI * 2 });
        placed++;
      }
    }
    function nearProp(x, z, list, pad) {
      for (var i = 0; i < list.length; i++) {
        if (Math.hypot(x - list[i][0], z - list[i][1]) < list[i][2] + (pad || 0)) return true;
      }
      return false;
    }
    var keepClear = [
      [POND.x, POND.z, POND.r + 1.6], [-14.6, 13.2, 2.6], [17.5, -17.6, 3.2], [19.6, -14.2, 2.6],
      [18.4, 8.4, 2.4], [20.6, 3.6, 1.8], [16.2, 11.4, 2.6], [21.5, 12.2, 2.2], [14.2, 5.2, 1.8],
      [-16.5, -11.6, 2.2], [-20.2, -8.2, 2.0], [9.5, -6.5, 2.0], [-13.2, 21.6, 2.0], [-1.2, -30.4, 2.2],
      [0, FENCE.b - 0.4, 3.0]
    ];

    scatter(150, 26000, function (x, z, h, slope) {
      if (h < 0.6 || slope > 0.6) return null;
      var outside = !inRun(x, z);
      var r = Math.hypot(x, z);
      if (outside && r < 34) return null;
      if (inRun(x, z) && !nearProp(x, z, keepClear, 1)) return null;
      if (pathDistance(x, z) < 2.6) return null;
      if (r < 24) return null;
      if (h > 16) return null;
      return { s: 0.78 + rnd() * 0.8 };
    }, pines);
    scatter(190, 28000, function (x, z, h, slope) {
      if (h < 0.7 || slope > 0.55) return null;
      if (pathDistance(x, z) < 2.8) return null;
      var r = Math.hypot(x, z);
      if (inRun(x, z)) {
        /* the shade trees around the benches are placed by hand; scatter only a few */
        if (r < 20 || nearProp(x, z, keepClear, 2)) return null;
        if (rnd() > 0.22) return null;
      } else if (r > 34) {
        if (rnd() > 0.5) return null;
      } else {
        return null;
      }
      return { s: 0.8 + rnd() * 0.9 };
    }, leaves);
    scatter(40, 14000, function (x, z, h, slope) {
      if (slope > 0.45) return null;
      if (pathDistance(x, z) < 2.8) return null;
      if (nearProp(x, z, keepClear, 1.6)) return null;
      if (Math.hypot(x, z) > 70) return null;
      if (Math.hypot(x, z) < 26) return null;
      if (Math.hypot(x - POND.x, z - POND.z) > 12 && rnd() > 0.3) return null;
      return { s: 0.22 + rnd() * 0.6 };
    }, rocks);
    scatter(2100, 34000, function (x, z, h, slope) {
      if (h < 0.75 || slope > 0.5) return null;
      if (pathDistance(x, z) < PATH_HALF) return null;
      if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 0.6) return null;
      return { s: 0.4 + rnd() * 0.55 };
    }, grass);
    scatter(120, 16000, function (x, z, h, slope) {
      if (h < 0.8 || slope > 0.45) return null;
      if (pathDistance(x, z) < 2.2 || nearProp(x, z, keepClear, 1.2)) return null;
      if (rnd() > 0.5) return null;
      return { s: 0.34 + rnd() * 0.4 };
    }, bushes);
    scatter(150, 16000, function (x, z, h, slope) {
      if (h > WATER_Y + 0.25 || h < WATER_Y - 0.6) return null;
      if (Math.hypot(x - POND.x, z - POND.z) > POND.r + 0.6) return null;
      return { s: 0.5 + rnd() * 0.5 };
    }, reeds);
    scatter(260, 16000, function (x, z, h, slope) {
      if (h < 0.8 || slope > 0.35) return null;
      if (pathDistance(x, z) < 2.0) return null;
      if (Math.hypot(x, z) > 40) return null;
      if (rnd() > 0.66) return null;
      return { s: 0.5 + rnd() * 0.7 };
    }, flowers);

    /* shapes */
    var pineTrunk = mergeGeos([transformed(new T.CylinderGeometry(0.13, 0.22, 1.2, 6), new T.Matrix4().makeTranslation(0, 0.6, 0))]);
    var pineCrown = whiteColors(mergeGeos([
      transformed(new T.ConeGeometry(1.05, 1.9, 7), new T.Matrix4().makeTranslation(0, 1.55, 0)),
      transformed(new T.ConeGeometry(0.8, 1.6, 7), new T.Matrix4().makeTranslation(0, 2.45, 0)),
      transformed(new T.ConeGeometry(0.52, 1.3, 7), new T.Matrix4().makeTranslation(0, 3.2, 0))
    ]));
    var leafTrunk = mergeGeos([transformed(new T.CylinderGeometry(0.15, 0.26, 1.5, 6), new T.Matrix4().makeTranslation(0, 0.75, 0))]);
    var leafCrown = whiteColors(mergeGeos([
      transformed(new T.IcosahedronGeometry(1.05, 1), new T.Matrix4().makeTranslation(0, 2.15, 0)),
      transformed(new T.IcosahedronGeometry(0.76, 1), new T.Matrix4().makeTranslation(0.66, 1.8, 0.26)),
      transformed(new T.IcosahedronGeometry(0.64, 1), new T.Matrix4().makeTranslation(-0.58, 1.9, -0.32))
    ]));
    var rockGeo = whiteColors(new T.DodecahedronGeometry(1, 0));
    (function jitter() {
      var p = rockGeo.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var k = 0.82 + hash2(i * 3.1, i * 1.7) * 0.4;
        p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.55, p.getZ(i) * k);
      }
      rockGeo.computeVertexNormals();
    })();
    var grassGeo = mergeGeos([
      transformed(new T.PlaneGeometry(1, 0.85), new T.Matrix4().makeTranslation(0, 0.42, 0)),
      transformed(new T.PlaneGeometry(1, 0.85), new T.Matrix4().makeRotationY(Math.PI / 3)),
      transformed(new T.PlaneGeometry(0.85, 0.7), new T.Matrix4().makeRotationY(-Math.PI / 3))
    ]);
    (function liftQuads() {
      var p = grassGeo.attributes.position;
      var half = p.count / 3;
      for (var i = half; i < p.count; i++) p.setY(i, p.getY(i) + 0.42);
    })();
    grassGeo.computeVertexNormals();
    var flowerGeo = whiteColors(new T.IcosahedronGeometry(0.17, 0));
    var reedGeo = mergeGeos([transformed(new T.ConeGeometry(0.03, 1.0, 4), new T.Matrix4().makeTranslation(0, 0.5, 0))]);
    var bushGeo = whiteColors(new T.IcosahedronGeometry(0.8, 1));

    function instanced(geometry, material, items, o) {
      o = o || {};
      if (!items.length) return null;
      var im = new T.InstancedMesh(geometry, material, items.length);
      var c = new T.Color();
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        im.setMatrixAt(i, mat4(it.x, it.h + (o.sink || 0), it.z, it.r, it.s));
        if (o.tint) {
          c.setHSL(o.tint.h + (hash2(i, 7) - 0.5) * (o.tint.hv || 0.03),
                   o.tint.s, o.tint.l + (hash2(i, 3) - 0.5) * (o.tint.lv || 0.12));
          im.setColorAt(i, c);
        }
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = !!o.cast;
      im.receiveShadow = !!o.receive;
      im.frustumCulled = false;
      scene.add(im);
      return im;
    }
    /* everything that stands on the ground grows with the props, so the dogs
       stay in proportion with the benches, the fence and the trees */
    pines.forEach(function (p) { p.s *= PS; });
    leaves.forEach(function (p) { p.s *= PS; });
    bushes.forEach(function (p) { p.s *= PS; });
    rocks.forEach(function (p) { p.s *= PS; });
    grass.forEach(function (p) { p.s *= PS; });
    reeds.forEach(function (p) { p.s *= PS; });
    flowers.forEach(function (p) { p.s *= 1.25; });
    instanced(pineTrunk, barkMat, pines, { cast: true, receive: true });
    instanced(pineCrown, pineMat, pines, { cast: true, receive: true, tint: { h: 0.3, s: 0.46, l: 0.175, hv: 0.02, lv: 0.05 } });
    instanced(leafTrunk, barkMat, leaves, { cast: true, receive: true });
    instanced(leafCrown, leafMat, leaves, { cast: true, receive: true, tint: { h: 0.27, s: 0.5, l: 0.235, hv: 0.035, lv: 0.06 } });
    instanced(rockGeo, rockMat, rocks, { cast: true, receive: true, tint: { h: 0.09, s: 0.12, l: 0.2, hv: 0.02, lv: 0.07 } });
    instanced(grassGeo, grassMat, grass, {});
    instanced(bushGeo, bushMat, bushes, { cast: true, receive: true, tint: { h: 0.27, s: 0.48, l: 0.21, hv: 0.02, lv: 0.05 } });
    instanced(reedGeo, new T.MeshStandardMaterial({ color: 0x8fa855, roughness: 1, flatShading: true }), reeds, {});
    instanced(flowerGeo, flowerMat, flowers, { tint: { h: 0.12, s: 0.66, l: 0.62, hv: 0.2, lv: 0.12 } });

    /* two hand-placed shade trees over the benches and one on the hill */
    (function bigTrees() {
      [[-18.6, -14.2, 2.5], [-22.6, -6.2, 2.2], [12.4, -9.2, 2.1], [-15.4, 24.2, 2.0], [-3.2, -34.6, 2.6], [11.6, 3.2, 1.9]].forEach(function (t, i) {
        var y = terrainHeight(t[0], t[1]);
        var trunk = new T.Mesh(leafTrunk, barkMat);
        trunk.position.set(t[0], y, t[1]);
        trunk.scale.setScalar(t[2] * PS * 0.78);
        trunk.castShadow = true;
        var crown = new T.Mesh(leafCrown, new T.MeshStandardMaterial({ color: new T.Color().setHSL(0.27, 0.5, 0.24 + (i % 3) * 0.02), roughness: 0.92, flatShading: true }));
        crown.position.set(t[0], y, t[1]);
        crown.scale.setScalar(t[2] * PS * 0.78);
        crown.castShadow = true; crown.receiveShadow = true;
        scene.add(trunk, crown);
      });
    })();

    /* distant forested hills for depth */
    (function farHills() {
      var mats = [new T.MeshStandardMaterial({ color: 0x5c8f63, roughness: 1, flatShading: true }),
                  new T.MeshStandardMaterial({ color: 0x6c9b6a, roughness: 1, flatShading: true }),
                  new T.MeshStandardMaterial({ color: 0x507f5c, roughness: 1, flatShading: true })];
      for (var i = 0; i < 9; i++) {
        var a = (i / 9) * Math.PI * 2 + 0.4, rad = 150 + (i % 4) * 34;
        var g = new T.SphereGeometry(30 + (i % 3) * 14, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2);
        var m = new T.Mesh(g, mats[i % 3]);
        m.position.set(Math.cos(a) * rad, -3, Math.sin(a) * rad);
        m.scale.set(1, 0.36 + (i % 2) * 0.18, 1);
        m.rotation.y = a;
        scene.add(m);
      }
    })();

    /* ------------------------------------------------------------------ */
    /* Butterflies                                                         */
    /* ------------------------------------------------------------------ */
    var flies = [];
    (function butterflies() {
      var wingTex = radialTexture('rgba(255,236,150,0.95)', 'rgba(255,214,90,0)', 48);
      for (var i = 0; i < 14; i++) {
        var s = new T.Sprite(new T.SpriteMaterial({ map: wingTex, transparent: true, depthWrite: false }));
        var bx = -8 + hash2(i, 3) * 26, bz = -6 + hash2(i, 9) * 26;
        s.position.set(bx, terrainHeight(bx, bz) + 1.1 + hash2(i, 4) * 1.4, bz);
        s.scale.set(0.5, 0.4, 1);
        s.userData = { bx: bx, bz: bz, by: s.position.y, ph: hash2(i, 11) * 6.28, sp: 0.5 + hash2(i, 7) * 0.6 };
        flies.push(s); scene.add(s);
      }
    })();

    /* ------------------------------------------------------------------ */
    /* Decorations the player places (left / centre / right)               */
    /* ------------------------------------------------------------------ */
    var DECOR_ANCHORS = {
      left: [-11.5, -20.5],
      center: [1.5, -13.5],
      right: [12.5, -21.5]
    };
    var decorGroups = {};
    function addDecor(key, anchorKey, group) {
      var a = DECOR_ANCHORS[anchorKey];
      group.position.set(a[0], terrainHeight(a[0], a[1]), a[1]);
      group.scale.setScalar(PS);
      group.visible = false;
      decorGroups[key] = decorGroups[key] || {};
      decorGroups[key][anchorKey] = group;
      scene.add(group);
    }
    function buildDecor(id, anchorKey) {
      var g = new T.Group();
      if (id === 'flower') {
        var bed = new T.Mesh(new T.CircleGeometry(2.2, 20).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x8c6a45, roughness: 1 }));
        bed.position.y = 0.03;
        g.add(bed);
        for (var i = 0; i < 26; i++) {
          var a = (i / 26) * Math.PI * 2, rr = 0.5 + (i % 5) * 0.35;
          var f = new T.Mesh(flowerGeo, new T.MeshStandardMaterial({ color: new T.Color().setHSL(0.08 + (i % 6) * 0.05, 0.7, 0.62), roughness: 0.7, flatShading: true }));
          f.position.set(Math.cos(a) * rr, 0.16, Math.sin(a) * rr);
          f.scale.setScalar(1.1);
          g.add(f);
        }
      } else if (id === 'tree') {
        var t = new T.Mesh(leafTrunk, barkMat); t.scale.setScalar(1.9); t.castShadow = true;
        var c = new T.Mesh(leafCrown, new T.MeshStandardMaterial({ color: 0x63a844, roughness: 0.92, flatShading: true })); c.scale.setScalar(1.9); c.castShadow = true;
        g.add(t, c);
      } else if (id === 'bench') {
        var b = new T.Mesh(benchGeo, new T.MeshStandardMaterial({ color: 0xc08a4e, roughness: 0.9, flatShading: true, vertexColors: true }));
        b.castShadow = true; g.add(b);
      } else if (id === 'pond') {
        var p = new T.Mesh(discGeometry(1.7, 26), waterMaterial({ x: 0, z: 0 }, 1.8, 0x2f7d74, 0x63c3ac));
        p.position.y = 0.1; p.renderOrder = 2;
        var rim = new T.Mesh(new T.TorusGeometry(1.75, 0.13, 6, 26).rotateX(-Math.PI / 2), stoneMat);
        rim.position.y = 0.08;
        g.add(p, rim);
      } else if (id === 'house') {
        var h = new T.Group();
        var body = new T.Mesh(box(1.5, 1.2, 1.4, 0, 0.6, 0), new T.MeshStandardMaterial({ color: 0xe3d9bd, roughness: 0.9 }));
        var ra = new T.Mesh(new T.BoxGeometry(1.86, 0.1, 0.98), roofMat); ra.position.set(0, 1.38, 0.36); ra.rotation.x = -0.6;
        var rb = new T.Mesh(new T.BoxGeometry(1.86, 0.1, 0.98), roofMat); rb.position.set(0, 1.38, -0.36); rb.rotation.x = 0.6;
        var dr = new T.Mesh(new T.CircleGeometry(0.33, 18), darkMat); dr.position.set(0, 0.5, 0.72);
        body.castShadow = ra.castShadow = rb.castShadow = true;
        h.add(body, ra, rb, dr);
        g.add(h);
      } else if (id === 'fence') {
        var parts = [];
        for (var k = 0; k < 6; k++) {
          parts.push(cyl(0.075, 0.09, 0.95, 6, -3 + k * 1.2, 0.47, 0));
          if (k < 5) parts.push(box(1.2, 0.075, 0.05, -3 + k * 1.2 + 0.6, 0.78, 0), box(1.2, 0.075, 0.05, -3 + k * 1.2 + 0.6, 0.45, 0));
        }
        var fenceMesh = new T.Mesh(mergeGeos(parts), woodDarkMat);
        fenceMesh.castShadow = true;
        g.add(fenceMesh);
      } else if (id === 'playset') {
        var hp = new T.Mesh(new T.TorusGeometry(0.85, 0.09, 8, 24), paintMat);
        hp.position.set(-1.1, 1.05, 0); hp.rotation.y = 0.3; hp.castShadow = true;
        var jp = new T.Mesh(mergeGeos([box(0.09, 0.9, 0.09, 0.9, 0.45, 0), box(0.09, 0.9, 0.09, 2.1, 0.45, 0), box(1.3, 0.09, 0.09, 1.5, 0.72, 0), box(1.3, 0.09, 0.09, 1.5, 0.42, 0)]), paintWhite);
        jp.castShadow = true;
        g.add(hp, jp);
      }
      g.traverse(function (o) { if (o.isMesh) { o.receiveShadow = true; } });
      return g;
    }
    ['flower', 'tree', 'bench', 'pond', 'house', 'fence', 'playset'].forEach(function (id) {
      ['left', 'center', 'right'].forEach(function (anchor) {
        addDecor(id, anchor, buildDecor(id, anchor));
      });
    });
    function setDecor(map) {
      map = map || {};
      Object.keys(decorGroups).forEach(function (id) {
        var where = map[id] || (id === 'flower' ? 'right' : 'off');
        Object.keys(decorGroups[id]).forEach(function (anchor) {
          decorGroups[id][anchor].visible = (where === anchor);
        });
      });
    }
    setDecor(opts.decor);

    /* ------------------------------------------------------------------ */
    /* Area pins (DOM, crisp at any zoom)                                  */
    /* ------------------------------------------------------------------ */
    var pins = [];
    ZONES.forEach(function (zone) {
      var el = document.createElement('button');
      el.className = 'p3-pin';
      el.type = 'button';
      el.dataset.zone = zone.key;
      el.innerHTML = '<b>' + tr(zone.ja, zone.en) + '</b>';
      el.addEventListener('click', function (ev) {
        ev.stopPropagation();
        hideCard();
        flyToZone(zone.key);
      });
      host.appendChild(el);
      pins.push({ el: el, zone: zone });
    });

    /* ------------------------------------------------------------------ */
    /* Dogs                                                                */
    /* ------------------------------------------------------------------ */
    var planeGeo = new T.PlaneGeometry(1, 1);
    var SIZE_SCALE = { Toy: 1.7, Small: 2.2, Medium: 2.6, 'Medium to large': 3.0, Large: 3.3, Giant: 3.7 };
    var dogMeshes = [];
    var dogLabels = [];
    var contactTex = radialTexture('rgba(24,60,32,0.5)', 'rgba(24,60,32,0)', 64);
    var contactMat = new T.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: 0.85 });
    var contacts = null;

    function artTexture(art) {
      var rows = art && art.image;
      if (!rows || !rows.length) return null;
      var w = rows[0].length, h = rows.length;
      var cell = Math.max(2, Math.round(560 / Math.max(w, h)));
      var c = canvas2d(w * cell, h * cell), g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      function filled(x, y) {
        if (y < 0 || y >= h || x < 0 || x >= w) return false;
        return rows[y][x] !== '.';
      }
      /* a one-pixel dark outline keeps light coats readable on the sunlit lawn */
      g.fillStyle = 'rgba(46,38,30,0.62)';
      for (var oy = 0; oy < h; oy++) {
        for (var ox = 0; ox < w; ox++) {
          if (filled(ox, oy)) continue;
          if (filled(ox - 1, oy) || filled(ox + 1, oy) || filled(ox, oy - 1) || filled(ox, oy + 1)) {
            g.fillRect(ox * cell, oy * cell, cell, cell);
          }
        }
      }
      for (var y = 0; y < h; y++) {
        var row = rows[y];
        for (var x = 0; x < w; x++) {
          var ch = row[x];
          if (ch === '.') continue;
          var col = art.palette[parseInt(ch, 36)];
          if (!col) continue;
          g.fillStyle = col;
          g.fillRect(x * cell, y * cell, cell, cell);
        }
      }
      var tex = new T.CanvasTexture(c);
      tex.magFilter = T.NearestFilter;
      tex.minFilter = T.LinearMipmapLinearFilter;
      tex.generateMipmaps = true;
      tex.encoding = T.sRGBEncoding;
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      return { tex: tex, w: c.width, h: c.height };
    }

    function dogGround(x, z) { return terrainHeight(x, z) + 0.02; }

    function buildDogs(list) {
      /* clear the previous set */
      dogMeshes.forEach(function (m) {
        scene.remove(m);
        if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); }
      });
      dogMeshes = [];
      dogLabels.forEach(function (l) { if (l.parentNode) l.parentNode.removeChild(l); });
      dogLabels = [];
      if (contacts) { scene.remove(contacts); contacts.geometry.dispose(); contacts.material.dispose(); contacts = null; }

      list = list || [];
      /* the first four dogs play on the run, the rest keep one area each, so
         every chip lands somewhere with a dog in it */
      var SPOTS = [
        { x: -15.4, z: -9.2, r: 1.3 },
        { x: -12.6, z: 11.4, r: 1.1 },
        { x: 15.6, z: -13.4, r: 1.4 },
        { x: 16.2, z: 5.4, r: 1.1 }
      ];
      var RUN_SPOTS = [[3.7, 11.3], [3.8, 8.3], [6.3, 9.1], [6.5, 6.1]];
      var inner = Math.max(1, Math.min(list.length, 4));
      list.forEach(function (d, i) {
        var x, z, ringR;
        if (i < inner) {
          /* spread across the opening view (see defaultView), so the pack reads
             at once instead of hiding behind the camera */
          var spot0 = RUN_SPOTS[i % RUN_SPOTS.length];
          x = spot0[0] + (hash2(d.id, 17) - 0.5) * 0.9;
          z = spot0[1] + (hash2(d.id, 31) - 0.5) * 0.9;
          ringR = 1.5 + hash2(d.id, 41) * 1.0;
        } else {
          var spot = SPOTS[(i - inner) % SPOTS.length];
          var a2 = hash2(d.id, 61) * Math.PI * 2;
          x = spot.x + Math.cos(a2) * spot.r;
          z = spot.z + Math.sin(a2) * spot.r * 0.8;
          ringR = 0.7 + hash2(d.id, 41) * 0.8;
        }
        var art = artTexture(d.art);
        var scale = SIZE_SCALE[d.size] || 1;
        var mesh;
        if (art) {
          /* unlit, so the pixel art keeps its own colours under any sun angle */
          mesh = new T.Mesh(planeGeo, new T.MeshBasicMaterial({
            map: art.tex, transparent: true, alphaTest: 0.38, side: T.DoubleSide
          }));
          mesh.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: art.tex, alphaTest: 0.38 });
          var hh = scale;
          var aspect = art.w / art.h;
          mesh.scale.set(hh * aspect, hh, 1);
          mesh.userData.halfH = hh / 2;
          mesh.userData.halfW = (hh * aspect) / 2;
        } else {
          mesh = new T.Mesh(planeGeo, new T.MeshBasicMaterial({ visible: false }));
          mesh.userData.halfH = 0.5; mesh.userData.halfW = 0.5;
        }
        mesh.castShadow = true;
        mesh.userData.dog = d;
        mesh.userData.home = { x: x, z: z };
        mesh.userData.orbit = { r: ringR, speed: 0.2 + hash2(d.id, 43) * 0.16, phase: hash2(d.id, 47) * 6.28, dir: hash2(d.id, 53) > 0.5 ? 1 : -1 };
        mesh.userData.phase = hash2(d.id, 59) * 6.28;
        mesh.userData.hop = 0;
        mesh.userData.angle = mesh.userData.orbit.phase;
        mesh.position.set(x, dogGround(x, z) + mesh.userData.halfH, z);
        scene.add(mesh);
        dogMeshes.push(mesh);

        var label = document.createElement('button');
        label.type = 'button';
        label.className = 'd3-label';
        label.dataset.dog = String(d.id);
        label.textContent = (d.fav ? '★ ' : '') + d.name;
        label.addEventListener('click', function (ev) { ev.stopPropagation(); select(d, mesh); });
        host.appendChild(label);
        dogLabels.push(label);
      });

      contacts = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), contactMat, Math.max(1, dogMeshes.length));
      contacts.instanceMatrix.setUsage(T.DynamicDrawUsage);
      contacts.frustumCulled = false;
      contacts.renderOrder = 3;
      scene.add(contacts);
      updateContacts();
    }

    function updateContacts() {
      if (!contacts) return;
      var m = new T.Matrix4();
      dogMeshes.forEach(function (mesh, i) {
        var w = (mesh.userData.halfW || 0.6) * 1.9;
        m.compose(
          new T.Vector3(mesh.position.x, dogGround(mesh.position.x, mesh.position.z) + 0.045, mesh.position.z),
          new T.Quaternion(),
          new T.Vector3(w, 1, w * 0.5)
        );
        contacts.setMatrixAt(i, m);
      });
      contacts.instanceMatrix.needsUpdate = true;
    }

    function patchDog(id, patch) {
      var mesh = dogMeshes.find(function (m) { return m.userData.dog.id === id; });
      if (!mesh) return;
      var dog = mesh.userData.dog;
      Object.keys(patch).forEach(function (k) { dog[k] = patch[k]; });
      if (patch.art) {
        var art = artTexture(patch.art);
        if (art) {
          if (mesh.material.map) mesh.material.map.dispose();
          mesh.material.map = art.tex;
          mesh.material.emissiveMap = art.tex;
          mesh.material.needsUpdate = true;
          mesh.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: art.tex, alphaTest: 0.38 });
          var hh = (SIZE_SCALE[dog.size] || 2.4);
          var aspect = art.w / art.h;
          mesh.scale.set(hh * aspect, hh, 1);
          mesh.userData.halfH = hh / 2;
          mesh.userData.halfW = (hh * aspect) / 2;
        }
      }
      var label = dogLabels.find(function (l) { return l.dataset.dog === String(id); });
      if (label) { label.textContent = (dog.fav ? '★ ' : '') + dog.name; label._w = 0; label._h = 0; }
      updateContacts();
    }

    buildDogs(opts.dogs);

    /* ------------------------------------------------------------------ */
    /* Camera rig                                                          */
    /* ------------------------------------------------------------------ */
    var cam = { az: 0.52, polar: 0.94, dist: 62, tx: 0, ty: 3.2, tz: 1 };
    var want = { az: cam.az, polar: cam.polar, dist: cam.dist, tx: cam.tx, ty: cam.ty, tz: cam.tz };
    var flying = false, userMoved = false;
    var flyT = 0, flyDur = 1.0, flyFrom = null, flyTo = null;

    function aspect() { return (host.clientWidth || 360) / (host.clientHeight || 640); }
    function fitWidth(widthUnits) {
      var halfV = Math.tan((camera.fov * Math.PI / 180) / 2);
      return (widthUnits / 2) / (halfV * aspect() * 0.96);
    }
    function defaultView() {
      /* the park opens at dog height, where a dog reads on a phone; the ⤢ button
         pulls back to the whole run for orientation */
      var d = aspect() < 0.72 ? 25 : 21;
      return { az: 0.55, polar: 1.04, dist: d, tx: 5.0, ty: 1.1, tz: 8.7 };
    }
    function overviewView() {
      var d = aspect() < 0.72 ? 54 : 44;
      return { az: 0.55, polar: 1.02, dist: d, tx: 0, ty: 3.0, tz: 1 };
    }
    (function initView() {
      var d = defaultView();
      cam.az = want.az = d.az; cam.polar = want.polar = d.polar; cam.dist = want.dist = d.dist;
      cam.tx = want.tx = d.tx; cam.ty = want.ty = d.ty; cam.tz = want.tz = d.tz;
    })();

    function applyCamera() {
      var sp = Math.sin(cam.polar), cp = Math.cos(cam.polar);
      camera.position.set(
        cam.tx + cam.dist * Math.sin(cam.az) * sp,
        cam.ty + cam.dist * cp,
        cam.tz + cam.dist * Math.cos(cam.az) * sp
      );
      camera.lookAt(cam.tx, cam.ty, cam.tz);
      sky.position.copy(camera.position);
      sun.target.position.set(cam.tx, cam.ty, cam.tz);
      sun.position.copy(sunDir).multiplyScalar(140).add(sun.target.position);
    }

    function flyToZone(key, instant) {
      var z = ZONE_BY_KEY[key];
      if (!z) return;
      userMoved = true;
      var tx = z.cam.tx === undefined ? z.x : z.cam.tx;
      var tz = z.cam.tz === undefined ? z.z : z.cam.tz;
      var ty = z.cam.ty === undefined ? terrainHeight(tx, tz) + 2.6 : z.cam.ty;
      var to = { az: z.cam.az, polar: z.cam.polar, dist: z.cam.dist, tx: tx, ty: ty, tz: tz };
      hideCard();
      if (instant || reduce) {
        cam.az = want.az = to.az; cam.polar = want.polar = to.polar; cam.dist = want.dist = to.dist;
        cam.tx = want.tx = to.tx; cam.ty = want.ty = to.ty; cam.tz = want.tz = to.tz;
        flying = false;
        return;
      }
      flyFrom = { az: want.az, polar: want.polar, dist: want.dist, tx: want.tx, ty: want.ty, tz: want.tz };
      var dAz = to.az - flyFrom.az;
      while (dAz > Math.PI) dAz -= Math.PI * 2;
      while (dAz < -Math.PI) dAz += Math.PI * 2;
      flyTo = { az: flyFrom.az + dAz, polar: to.polar, dist: to.dist, tx: to.tx, ty: to.ty, tz: to.tz };
      flyT = 0; flying = true;
    }
    function resetView() {
      userMoved = false;
      var d = overviewView();
      hideCard();
      flyFrom = { az: want.az, polar: want.polar, dist: want.dist, tx: want.tx, ty: want.ty, tz: want.tz };
      flyTo = { az: d.az, polar: d.polar, dist: d.dist, tx: d.tx, ty: d.ty, tz: d.tz };
      flyT = 0; flying = !reduce;
      if (reduce) { want.az = d.az; want.polar = d.polar; want.dist = d.dist; want.tx = d.tx; want.ty = d.ty; want.tz = d.tz; }
    }
    function zoomBy(factor) {
      flying = false; userMoved = true;
      want.dist = clamp(want.dist * factor, 8, 220);
    }

    /* ------------------------------------------------------------------ */
    /* Pointer controls                                                    */
    /* ------------------------------------------------------------------ */
    var el = renderer.domElement;
    el.style.touchAction = 'none';
    var pointers = {}, pCount = 0, dragState = null, pinchState = null, lastTap = 0;

    function pointerPos(e) {
      var r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
    }
    function setPointer(e) {
      var p = pointerPos(e);
      pointers[e.pointerId] = { x: p.x, y: p.y, w: p.w, h: p.h };
      pCount = Object.keys(pointers).length;
    }
    function dropPointer(e) { delete pointers[e.pointerId]; pCount = Object.keys(pointers).length; }

    el.addEventListener('pointerdown', function (e) {
      if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
      flying = false; userMoved = true;
      setPointer(e);
      if (pCount === 1) {
        dragState = { x: e.clientX, y: e.clientY, moved: 0, t: e.timeStamp };
        pinchState = null;
      } else if (pCount === 2) {
        var ids = Object.keys(pointers);
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinchState = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, dist: want.dist };
        dragState = null;
      }
    });
    el.addEventListener('pointermove', function (e) {
      if (!pointers[e.pointerId]) return;
      setPointer(e);
      if (pCount >= 2 && pinchState) {
        var ids = Object.keys(pointers);
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchState.d > 0) want.dist = clamp(pinchState.dist * (pinchState.d / Math.max(1, d)), 12, 260);
        var cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        var dx = cx - pinchState.cx, dy = cy - pinchState.cy;
        if (Math.abs(dx) + Math.abs(dy) > 0.5) {
          var sc = want.dist * 0.0017;
          want.tx -= (Math.cos(want.az) * dx + Math.sin(want.az) * dy) * sc;
          want.tz += (Math.sin(want.az) * dx - Math.cos(want.az) * dy) * sc;
          want.tx = clamp(want.tx, -40, 40); want.tz = clamp(want.tz, -40, 40);
          pinchState.cx = cx; pinchState.cy = cy;
        }
        pinchState.d = d;
        dragState = null;
        return;
      }
      if (dragState) {
        var ddx = e.clientX - dragState.x, ddy = e.clientY - dragState.y;
        dragState.moved += Math.abs(ddx) + Math.abs(ddy);
        dragState.x = e.clientX; dragState.y = e.clientY;
        want.az -= ddx * 0.006;
        want.polar = clamp(want.polar + ddy * 0.0045, 0.26, 1.34);
      }
    });
    function endPointer(e) {
      var wasDrag = dragState;
      var p = pointers[e.pointerId];
      dropPointer(e);
      if (pCount < 2) pinchState = null;
      if (pCount === 0 && wasDrag) {
        var now = e.timeStamp || performance.now();
        /* a tap is decided by distance only: on a slow frame the two events
           can arrive far apart even though the finger never moved */
        if (wasDrag.moved < 9) {
          if (now - lastTap < 320) {
            var hit = groundAt(p);
            if (hit) {
              want.tx = hit.x; want.tz = hit.z; want.ty = hit.y + 1.4;
              want.dist = clamp(want.dist * 0.6, 12, 260);
            }
            lastTap = 0;
          } else {
            lastTap = now;
            clearTimeout(tapTimer);
            tapTimer = setTimeout(function () { if (lastTap === now) tapAt(p); }, 260);
          }
        }
        dragState = null;
      }
    }
    el.addEventListener('pointerup', endPointer);
    el.addEventListener('pointercancel', endPointer);
    el.addEventListener('wheel', function (e) {
      e.preventDefault();
      zoomBy(e.deltaY < 0 ? 0.9 : 1.1);
    }, { passive: false });

    function ndcFrom(p) {
      return new T.Vector2((p.x / p.w) * 2 - 1, -(p.y / p.h) * 2 + 1);
    }
    var raycaster = new T.Raycaster();
    function groundAt(p) {
      raycaster.setFromCamera(ndcFrom(p), camera);
      var hits = raycaster.intersectObject(terrain, false);
      return hits.length ? hits[0].point : null;
    }
    var taps = 0, tapHits = 0, misses = 0;
    function tapAt(p) {
      taps++;
      if (!p) { misses++; return; }
      raycaster.setFromCamera(ndcFrom(p), camera);
      var visible = dogMeshes.filter(function (m) { return m.visible && m.material.map; });
      var hits = raycaster.intersectObjects(visible, false);
      if (hits.length) {
        tapHits++;
        select(hits[0].object.userData.dog, hits[0].object);
        return;
      }
      misses++;
      hideCard();
      hideBubble();
    }

    /* ------------------------------------------------------------------ */
    /* Bubble + card + labels                                              */
    /* ------------------------------------------------------------------ */
    var bubble = document.createElement('div');
    bubble.className = 'p3-bubble';
    bubble.hidden = true;
    host.appendChild(bubble);
    var bubbleTimer = 0;
    var selected = null;

    var card = document.createElement('div');
    card.className = 'p3-card';
    card.hidden = true;
    card.innerHTML = '<button class="p3-card-close" type="button" aria-label="' + escapeAttr(tr('閉じる', 'Close')) + '">×</button>' +
      '<div class="p3-card-body"><img class="p3-card-photo" alt=""><div class="p3-card-text"><small class="p3-card-place"></small><strong></strong><p></p><div class="p3-card-actions"><button class="p3-card-book" type="button"></button><button class="p3-card-poses" type="button"></button></div><small class="p3-card-hint"></small></div></div>';
    host.appendChild(card);
    card.querySelector('.p3-card-close').addEventListener('click', function () { hideCard(); });
    card.querySelector('.p3-card-book').addEventListener('click', function () {
      var d = selected;
      if (d) { hideCard(); onOpenBook(d.id); }
    });
    card.querySelector('.p3-card-poses').addEventListener('click', function () {
      var d = selected;
      if (d) { hideCard(); onOpenPoses(d.id); }
    });

    function escapeAttr(s) {
      return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
    }
    function showBubble(d) {
      bubble.innerHTML = '<b>' + escapeAttr(d.name) + '</b><em>' + escapeAttr(d.mood || '') + '</em>';
      bubble.hidden = false;
      clearTimeout(bubbleTimer);
      bubbleTimer = reduce ? 0 : setTimeout(hideBubble, 4600);
    }
    function hideBubble() { bubble.hidden = true; }
    function hideCard() { card.hidden = true; selected = null; }
    function select(d, mesh) {
      selected = d;
      showBubble(d);
      var photo = card.querySelector('.p3-card-photo');
      if (d.photo) { photo.src = d.photo; photo.style.display = ''; } else { photo.removeAttribute('src'); photo.style.display = 'none'; }
      photo.alt = d.breed || d.name;
      card.querySelector('.p3-card-place').textContent = d.place || '';
      card.querySelector('strong').textContent = d.name;
      card.querySelector('p').textContent = d.breed || '';
      card.querySelector('.p3-card-book').textContent = tr('図鑑で見る', 'View in Dog Book');
      card.querySelector('.p3-card-poses').textContent = tr('獲得ポーズを鑑賞', 'View collected poses');
      card.querySelector('.p3-card-hint').textContent = d.hint || '';
      card.hidden = false;
      if (mesh) mesh.userData.hop = 1;
      if (opts.onSelect) opts.onSelect(d.id);
    }
    function project(v3) {
      var p = v3.clone().project(camera);
      var w = host.clientWidth || 1, h = host.clientHeight || 1;
      return { x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h, visible: p.z < 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1 };
    }
    function placeBubble() {
      if (bubble.hidden || !selected) return;
      var mesh = dogMeshes.find(function (m) { return m.userData.dog === selected; });
      if (!mesh) return;
      var sc = project(new T.Vector3(mesh.position.x, mesh.position.y + mesh.userData.halfH + 0.3, mesh.position.z));
      var bw = host.clientWidth || 360, bh = host.clientHeight || 640;
      bubble.style.left = clamp(sc.x, 76, bw - 76) + 'px';
      bubble.style.top = clamp(sc.y, 96, bh - 190) + 'px';
      bubble.style.opacity = sc.visible ? '1' : '0';
    }
    var labelBoxes = [];
    function placeLabels() {
      var bw = host.clientWidth || 360, bh = host.clientHeight || 640;
      labelBoxes.length = 0;
      var shownLabels = 0;
      /* the nearest dog speaks first, then each name that still has room */
      var order = dogMeshes.map(function (m, i) { return i; }).sort(function (a, b) {
        return camera.position.distanceTo(dogMeshes[a].position) - camera.position.distanceTo(dogMeshes[b].position);
      });
      dogMeshes.forEach(function (mesh, i) {
        var label = dogLabels[i];
        if (label) { label.style.opacity = '0'; label.style.pointerEvents = 'none'; }
      });
      order.forEach(function (i) {
        var mesh = dogMeshes[i], label = dogLabels[i];
        if (!label) return;
        var dist = camera.position.distanceTo(mesh.position);
        if (dist > 34 || shownLabels >= 4) return;
        var top = project(new T.Vector3(mesh.position.x, mesh.position.y - mesh.userData.halfH + 0.05, mesh.position.z));
        if (!top.visible || top.x < 30 || top.x > bw - 30 || top.y < 90 || top.y > bh - 150) return;
        var w = label._w || (label._w = Math.max(38, label.offsetWidth || 48));
        var h = label._h || (label._h = Math.max(20, label.offsetHeight || 22));
        var lx = clamp(top.x, w / 2 + 5, bw - w / 2 - 5);
        var box = { l: lx - w / 2, r: lx + w / 2, t: top.y + 1, b: top.y + h };
        for (var k = 0; k < labelBoxes.length; k++) {
          var o = labelBoxes[k];
          if (box.l < o.r + 3 && box.r > o.l - 3 && box.t < o.b + 2 && box.b > o.t - 2) return;
        }
        labelBoxes.push(box);
        shownLabels++;
        label.style.opacity = String(dist < 38 ? 1 : clamp((46 - dist) / 8, 0, 1));
        label.style.pointerEvents = 'auto';
        label.style.left = box.l + w / 2 + 'px';
        label.style.top = top.y + 2 + 'px';
      });
    }
    function placePins() {
      var bw = host.clientWidth || 360, bh = host.clientHeight || 640;
      pins.forEach(function (pin) {
        var zone = pin.zone;
        var v = new T.Vector3(zone.x, terrainHeight(zone.x, zone.z) + 5.2, zone.z);
        var dist = camera.position.distanceTo(v);
        var sc = project(v);
        var show = sc.visible && dist > 44 && sc.y > 92 && sc.y < bh - 150;
        pin.el.style.opacity = show ? String(clamp((dist - 44) / 30, 0, 1)) : '0';
        pin.el.style.pointerEvents = show ? 'auto' : 'none';
        if (show) {
          var w = pin.el._w || (pin.el._w = Math.max(44, pin.el.offsetWidth || 60));
          pin.el.style.left = clamp(sc.x, w / 2 + 6, bw - w / 2 - 6) + 'px';
          pin.el.style.top = sc.y + 'px';
        }
      });
    }

    /* ------------------------------------------------------------------ */
    /* Animation                                                           */
    /* ------------------------------------------------------------------ */
    var clock = new T.Clock();
    var rafId = 0, running = true, time = 0, frames = 0, startedAt = performance.now();
    function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

    function animateDogs(dt) {
      var cp = camera.position;
      dogMeshes.forEach(function (mesh) {
        var u = mesh.userData, d = u.dog;
        var walking = d.activity === 3 || d.activity === 4;
        var runningDog = d.activity === 4;
        var baseY;
        if (walking && !reduce) {
          u.angle += u.orbit.speed * (runningDog ? 3.1 : 1) * u.orbit.dir * dt;
          var x = u.home.x + Math.cos(u.angle) * u.orbit.r;
          var z = u.home.z + Math.sin(u.angle) * u.orbit.r * 0.72;
          mesh.position.x = x;
          mesh.position.z = z;
          baseY = dogGround(x, z);
        } else {
          mesh.position.x = u.home.x;
          mesh.position.z = u.home.z;
          baseY = dogGround(u.home.x, u.home.z);
        }
        if (u.hop === undefined) u.hop = 0;
        if (u.hop > 0) u.hop = Math.max(0, u.hop - dt * 1.1);
        var bob;
        if (runningDog) bob = Math.abs(Math.sin(time * 8 + u.phase)) * 0.16;
        else if (walking) bob = Math.abs(Math.sin(time * 3.2 + u.phase)) * 0.06;
        else if (d.activity === 2) bob = Math.sin(time * 0.9 + u.phase) * 0.012;
        else bob = Math.sin(time * 1.5 + u.phase) * 0.035;
        bob += Math.sin(u.hop * Math.PI) * 0.7;
        mesh.position.y = baseY + u.halfH + bob;
        mesh.rotation.y = Math.atan2(cp.x - mesh.position.x, cp.z - mesh.position.z);
      });
      updateContacts();
    }

    function frame() {
      if (!running) return;
      rafId = requestAnimationFrame(frame);
      frames++;
      var raw = clock.getDelta();
      var dt = Math.min(raw, 0.05);
      time += dt;

      if (flying && flyFrom && flyTo) {
        flyT += raw / flyDur;
        var t = easeInOut(clamp(flyT, 0, 1));
        want.az = lerp(flyFrom.az, flyTo.az, t);
        want.polar = lerp(flyFrom.polar, flyTo.polar, t);
        want.dist = lerp(flyFrom.dist, flyTo.dist, t);
        want.tx = lerp(flyFrom.tx, flyTo.tx, t);
        want.ty = lerp(flyFrom.ty, flyTo.ty, t);
        want.tz = lerp(flyFrom.tz, flyTo.tz, t);
        if (flyT >= 1) flying = false;
      }

      var k = 1 - Math.exp(-dt * (flying ? 26 : 9));
      cam.az += (want.az - cam.az) * k;
      cam.polar += (want.polar - cam.polar) * k;
      cam.dist += (want.dist - cam.dist) * k;
      cam.tx += (want.tx - cam.tx) * k;
      cam.ty += (want.ty - cam.ty) * k;
      cam.tz += (want.tz - cam.tz) * k;
      applyCamera();

      waterTime.value = time;

      if (!reduce) {
        for (var i = 0; i < clouds.length; i++) {
          var c = clouds[i];
          c.position.x += c.userData.speed * dt;
          if (c.position.x > 310) c.position.x = -310;
        }
        for (var f = 0; f < flies.length; f++) {
          var fl = flies[f], u = fl.userData;
          var tt = time * u.sp + u.ph;
          fl.position.x = u.bx + Math.sin(tt * 0.7) * 1.9 + Math.sin(tt * 1.9) * 0.5;
          fl.position.z = u.bz + Math.cos(tt * 0.55) * 1.7;
          fl.position.y = u.by + Math.sin(tt * 2.4) * 0.28;
        }
      }

      animateDogs(dt);
      placeBubble();
      placeLabels();
      placePins();

      renderer.render(scene, camera);
    }
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    shadowTimers.push(setTimeout(function () { renderer.shadowMap.needsUpdate = true; }, 2200));
    shadowTimers.push(setTimeout(function () { renderer.shadowMap.needsUpdate = true; }, 5200));
    applyCamera();
    frame();

    /* ------------------------------------------------------------------ */
    /* Resize / visibility                                                 */
    /* ------------------------------------------------------------------ */
    var ro = null;
    function resize() {
      var w = host.clientWidth || 360, h = host.clientHeight || 640;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (!userMoved) {
        var d = defaultView();
        cam.az = want.az = d.az; cam.polar = want.polar = d.polar; cam.dist = want.dist = d.dist;
        cam.tx = want.tx = d.tx; cam.ty = want.ty = d.ty; cam.tz = want.tz = d.tz;
        applyCamera();
      }
    }
    if (window.ResizeObserver) { ro = new ResizeObserver(resize); ro.observe(host); }
    else window.addEventListener('resize', resize);

    function onVisibility() {
      if (document.hidden) { running = false; cancelAnimationFrame(rafId); }
      else if (!running) { running = true; clock.getDelta(); frame(); }
    }
    document.addEventListener('visibilitychange', onVisibility);

    /* ------------------------------------------------------------------ */
    /* Public controller                                                   */
    /* ------------------------------------------------------------------ */
    var api = {
      flyTo: function (key) { flyToZone(key); },
      zoom: zoomBy,
      resetView: resetView,
      resize: resize,
      setDogs: function (list) { selected = null; card.hidden = true; hideBubble(); buildDogs(list); },
      updateDog: patchDog,
      setDecor: setDecor,
      camera: cam,
      scene: scene,
      renderer: renderer,
      zones: function () { return ZONES.slice(); },
      dogs: function () { return dogMeshes.map(function (m) { return m.userData.dog; }); },
      visibleDogs: function () { return dogMeshes.filter(function (m) { return !!m.material.map; }).length; },
      screenOf: function (id) {
        var mesh = dogMeshes.find(function (m) { return m.userData.dog.id === id; });
        if (!mesh) return null;
        var sc = project(mesh.position);
        return { x: sc.x, y: sc.y, visible: sc.visible };
      },
      selectById: function (id) {
        var mesh = dogMeshes.find(function (m) { return m.userData.dog.id === id; });
        if (mesh) select(mesh.userData.dog, mesh);
      },
      debug: function () {
        return { running: running, flying: flying, frames: frames, taps: taps, hits: tapHits, misses: misses, seconds: (performance.now() - startedAt) / 1000, fps: frames / Math.max(0.001, (performance.now() - startedAt) / 1000) };
      },
      jumpTo: function (key) { flyToZone(key, true); },
      pause: function () { running = false; cancelAnimationFrame(rafId); },
      resume: function () { if (!running) { running = true; clock.getDelta(); frame(); } },
      renderOnce: function () {
        applyCamera();
        animateDogs(0);
        placeLabels(); placePins(); placeBubble();
        renderer.render(scene, camera);
      },
      dispose: function () {
        running = false;
        cancelAnimationFrame(rafId);
        clearTimeout(bubbleTimer);
        clearTimeout(tapTimer);
        shadowTimers.forEach(function (id) { clearTimeout(id); });
        document.removeEventListener('visibilitychange', onVisibility);
        if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
        scene.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            var ms = Array.isArray(o.material) ? o.material : [o.material];
            ms.forEach(function (mm) {
              Object.keys(mm).forEach(function (kk) { var vv = mm[kk]; if (vv && vv.isTexture) vv.dispose(); });
              mm.dispose();
            });
          }
        });
        /* release the WebGL context as well, so a park round trip (or a
           language change that remounts it) never runs out of contexts */
        if (renderer.forceContextLoss) renderer.forceContextLoss();
        renderer.dispose();
        if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
        [bubble, card].forEach(function (node) { if (node && node.parentNode) node.parentNode.removeChild(node); });
        pins.forEach(function (p) { if (p.el.parentNode) p.el.parentNode.removeChild(p.el); });
        dogLabels.forEach(function (l) { if (l.parentNode) l.parentNode.removeChild(l); });
      }
    };
    window.__dogPark = api;
    return api;
  }

  window.DogPark3D = {
    mount: mount,
    unmount: function () {
      if (window.__dogPark) { try { window.__dogPark.dispose(); } catch (e) {} window.__dogPark = null; }
    },
    zones: function () { return ZONES.map(function (z) { return { key: z.key, ja: z.ja, en: z.en }; }); }
  };
})();
