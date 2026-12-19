/* PENTO VEHICLES — 3D vehicle park (Three.js).
 *
 * One seaside town carries the seven districts as real places: a downtown of
 * towers and avenues, the low houses of the residential streets, a fenced
 * construction site with a tower crane, the station with its three tracks and
 * yard, the airport with runway, apron and terminal, the harbour with quay,
 * containers and gantry cranes, and the spaceport with its pads and gantry.
 *
 * The vehicles stay the app's own 2D cut-outs and stand in their district as
 * billboards with a contact shadow, so the park and the collection share
 * exactly the same artwork. A tap on a vehicle opens its name and job and plays
 * its work once: driving along the avenue, departing the station, taking off
 * from the runway, leaving the harbour, lifting from the pad.
 *
 * Controls: one finger orbits, two fingers pan and pinch, +/- buttons dolly,
 * a district chip or pin flies the camera there, and Reduce Motion is honoured.
 *
 * Units are metres-ish: the island is ~200 across, the sea plane is 1200.
 */
(function () {
  'use strict';

  if (typeof window === 'undefined') return;
  if (!window.THREE) {
    window.Park3D = {
      mount: function () { return null; },
      unmount: function () {},
      zones: function () { return []; },
      available: false
    };
    return;
  }
  var T = window.THREE;
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;

  /* ------------------------------------------------------------------ */
  /* Districts                                                           */
  /* ------------------------------------------------------------------ */
  var ZONES = [
    { key: 'city',    ja: 'まちなか',   en: 'Downtown',  x: -6, z: 6,   cam: { az: 0.5, polar: 0.78, dist: 78,  ty: 6 } },
    { key: 'homes',   ja: 'くらしの街', en: 'Homes',     x: -54, z: -10, cam: { az: -0.9, polar: 0.95, dist: 64, ty: 6 } },
    { key: 'works',   ja: '建設現場',   en: 'Works',     x: 33,  z: -24, cam: { az: 1.18, polar: 0.96, dist: 62,  ty: 6 } },
    { key: 'rail',    ja: '駅と鉄道',   en: 'Station',   x: 6,   z: 50,  cam: { az: 0.14, polar: 0.96, dist: 86, ty: 5 } },
    { key: 'harbor',  ja: '港',         en: 'Harbor',    x: 56,  z: 58,  cam: { az: 0.66, polar: 0.93, dist: 82, ty: 6 } },
    { key: 'airport', ja: '空港',       en: 'Airport',   x: 14,  z: -60, cam: { az: 3.02, polar: 0.94, dist: 104, ty: 6 } },
    { key: 'space',   ja: '宇宙基地',   en: 'Spaceport', x: -54, z: -60, cam: { az: -2.45, polar: 0.93, dist: 68, ty: 6 } }
  ];
  var ZONE_BY_KEY = {};
  ZONES.forEach(function (z) { ZONE_BY_KEY[z.key] = z; });

  /* Where the vehicles of each district stand: [x, z, driftAxis].
     driftAxis is the way a vehicle moves when its work is played. */
  var SLOTS = {
    city:   [[-38, 6.2, 'x'], [-30, 6.2, 'x'], [-22, 6.2, 'x'], [-14, 6.2, 'x'], [7, 6.2, 'x'],
             [15, 6.2, 'x'], [23, 6.2, 'x'], [31, 6.2, 'x'], [39, 6.2, 'x'],
             [-8.6, 18, 'z'], [-8.6, 24.5, 'z'], [4.6, 18, 'z'], [4.6, 24.5, 'z']],
    homes:  [[-70, -14.6, 'x'], [-64, -14.6, 'x'], [-58, -14.6, 'x'], [-44, -14.6, 'x'], [-38, -14.6, 'x'],
             [-70, -5.4, 'x'], [-64, -5.4, 'x'], [-58, -5.4, 'x'], [-44, -5.4, 'x'], [-38, -5.4, 'x']],
    works:  [[26, -30, 'x'], [30, -30, 'x'], [34, -30, 'x'], [38, -30, 'x'], [41.5, -30, 'x'],
             [26, -24, 'x'], [30, -24, 'x'], [34, -24, 'x'], [38, -24, 'x'], [41.5, -24, 'x'],
             [26, -18, 'x'], [30, -18, 'x'], [34, -18, 'x'], [38, -18, 'x'], [41.5, -18, 'x']],
    rail:   [[-30, 46, 'x'], [2, 46, 'x'], [30, 46, 'x'],
             [-30, 51, 'x'], [2, 51, 'x'], [30, 51, 'x'],
             [-30, 56, 'x'], [2, 56, 'x'], [30, 56, 'x'],
             [-2, 62, 'x'], [10, 62, 'x'], [22, 62, 'x'], [34, 62, 'x'],
             [-2, 68, 'x'], [10, 68, 'x']],
    airport:[[-28, -50, 'x'], [-12, -50, 'x'], [4, -50, 'x'], [20, -50, 'x'], [36, -50, 'x'],
             [-24, -58, 'x'], [-6, -58, 'x'], [12, -58, 'x'], [30, -58, 'x'], [48, -58, 'x'],
             [-12, -70, 'x'], [8, -70, 'x'], [28, -70, 'x'],
             [32, -46, 'x'], [44, -46, 'x']],
    harbor: [[44, 56, 'z'], [58, 56, 'z'], [72, 56, 'z'], [86, 56, 'z'],
             [51, 64, 'z'], [65, 64, 'z'], [79, 64, 'z'],
             [44, 72, 'z'], [58, 72, 'z'], [72, 72, 'z'], [86, 72, 'z'],
             [51, 80, 'z'], [65, 80, 'z'], [79, 80, 'z'], [93, 80, 'z']],
    space:  [[-63, -60, 'z'], [-56, -57, 'z'], [-49, -60, 'z'],
             [-63, -70, 'z'], [-56, -69, 'z'], [-49, -70, 'z'],
             [-40, -60, 'z'], [-40, -70, 'z'],
             [-36, -60, 'z'], [-30, -70, 'z']]
  };

  /* Rectangles kept free of ordinary buildings (districts and works). */
  var RESERVED = [
    [23, 43, -36, -12],    /* works */
    [-34, 46, 37, 70],     /* station and yard */
    [0, 56, -76, -40],     /* airport */
    [-70, -30, -74, -50],  /* spaceport */
    [40, 84, 42, 72]       /* harbour */
  ];

  /* ------------------------------------------------------------------ */
  /* Small maths + deterministic noise                                   */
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
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* ------------------------------------------------------------------ */
  /* Terrain: a flat town plateau, a bay carved for the harbour          */
  /* ------------------------------------------------------------------ */
  var COAST_X = 94, COAST_Z = 90;
  function coastAt(x, z) {
    var d = Math.sqrt((x / COAST_X) * (x / COAST_X) + (z / COAST_Z) * (z / COAST_Z));
    return 1 - smoothstep(0.84, 1.0, d + (fbm(x * 0.02 + 5, z * 0.02 - 3) - 0.5) * 0.09);
  }
  function bayAt(x, z) {
    var bx = x + (fbm(x * 0.045 + 1, z * 0.045 + 7) - 0.5) * 7;
    var bz = z + (fbm(z * 0.045 + 3, x * 0.045 - 2) - 0.5) * 7;
    return smoothstep(40, 50, bx) * smoothstep(47, 55, bz);
  }
  function terrainHeight(x, z) {
    var coast = coastAt(x, z);
    var r = Math.sqrt(x * x + z * z);
    var edge = smoothstep(62, 84, r);
    var h = 2.55;
    /* low headlands at the quiet edges of the island */
    h += edge * (6.2 * gauss(x, z, -70, -76, 21) + 4.6 * gauss(x, z, 78, -70, 19) + 3.6 * gauss(x, z, -80, 52, 20));
    h += 1.1 * gauss(x, z, -30, -20, 46) * (1 - edge);
    /* a flat concrete headland carries the spaceport right up to the water */
    var spaceport = 1 - smoothstep(0, 7, rectDist(x, z, [-74, -26, -74, -46]));
    h = lerp(h, 2.6, spaceport * 0.96);
    h = lerp(h, -4.6, bayAt(x, z) * 0.97);
    return lerp(-7, h, smoothstep(0, 0.15, coast));
  }
  function terrainNormal(x, z) {
    var e = 1.1;
    var hx = terrainHeight(x + e, z) - terrainHeight(x - e, z);
    var hz = terrainHeight(x, z + e) - terrainHeight(x, z - e);
    return new T.Vector3(-hx, 2 * e, -hz).normalize();
  }

  /* ------------------------------------------------------------------ */
  /* Roads, used both for geometry and for keeping buildings off them    */
  /* ------------------------------------------------------------------ */
  /* {axis:'x'|'z', at:<z or x>, a, b, w} */
  var ROADS = [
    { axis: 'x', at: 12,  a: -70, b: 66, w: 10 },   /* main avenue       */
    { axis: 'x', at: -10, a: -72, b: -36, w: 7 },   /* homes lane        */
    { axis: 'x', at: 34,  a: -44, b: 58, w: 8 },    /* station avenue    */
    { axis: 'z', at: -2,  a: -42, b: 30, w: 10 },   /* central boulevard */
    { axis: 'z', at: -52, a: -48, b: 26, w: 7 },    /* west street       */
    { axis: 'z', at: 46,  a: -44, b: 40, w: 7 },    /* east street       */
    { axis: 'x', at: -48, a: -70, b: -8, w: 7 },    /* spaceport road    */
    { axis: 'x', at: -38, a: -16, b: 50, w: 7 },    /* airport road      */
    { axis: 'x', at: 42,  a: 44,  b: 70, w: 7 }     /* quay road         */
  ];
  function roadDist(x, z) {
    var best = 1e9;
    for (var i = 0; i < ROADS.length; i++) {
      var r = ROADS[i], d;
      if (r.axis === 'x') {
        var cx = clamp(x, r.a, r.b);
        d = Math.hypot(x - cx, z - r.at) - r.w / 2;
      } else {
        var cz = clamp(z, r.a, r.b);
        d = Math.hypot(x - r.at, z - cz) - r.w / 2;
      }
      if (d < best) best = d;
    }
    return best;
  }
  function rectDist(x, z, r) {
    var dx = Math.max(r[0] - x, 0, x - r[1]);
    var dz = Math.max(r[2] - z, 0, z - r[3]);
    return Math.hypot(dx, dz);
  }
  function inReserved(x, z, margin) {
    for (var i = 0; i < RESERVED.length; i++) if (rectDist(x, z, RESERVED[i]) < (margin || 0)) return true;
    return false;
  }
  function nearSlot(x, z, d) {
    for (var k in SLOTS) {
      var list = SLOTS[k];
      for (var i = 0; i < list.length; i++) {
        if (Math.hypot(x - list[i][0], z - list[i][1]) < d) return true;
      }
    }
    return false;
  }

  /* ------------------------------------------------------------------ */
  /* Renderer / scene                                                    */
  /* ------------------------------------------------------------------ */
  function mount(host, opts) {
    opts = opts || {};
    if (!host) return null;
    var tr = opts.tr || function (ja, en) { return ja; };
    var vehicles = opts.vehicles || [];
    var reduceMotion = !!opts.reduceMotion;
    var onOpenBook = opts.onOpenBook || function () {};
    var tapTimer = 0, shadowTimers = [];
    var rnd = mulberry32(20261210);

    var renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(host.clientWidth || 360, host.clientHeight || 640, false);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.domElement.addEventListener('webglcontextlost', function (e) { e.preventDefault(); }, false);
    renderer.domElement.addEventListener('webglcontextrestored', function () { renderer.shadowMap.needsUpdate = true; }, false);
    renderer.domElement.className = 'park3d-canvas';
    renderer.domElement.setAttribute('aria-label', tr('ドラッグで回せる3Dののりものパーク', 'A 3D vehicle park you can drag to turn'));
    host.appendChild(renderer.domElement);

    var scene = new T.Scene();
    var HORIZON = 0xcfe7f2;
    scene.fog = new T.Fog(HORIZON, 280, 820);

    var camera = new T.PerspectiveCamera(55, (host.clientWidth || 360) / (host.clientHeight || 640), 0.6, 1600);

    var sunDir = new T.Vector3(-0.42, 0.66, 0.42).normalize();
    var sunColor = new T.Color(0xfff2d6);

    var hemi = new T.HemisphereLight(0xeaf6ff, 0x5d7350, 0.82);
    scene.add(hemi);
    var sun = new T.DirectionalLight(0xfff0cf, 1.42);
    sun.position.copy(sunDir).multiplyScalar(210);
    sun.castShadow = true;
    sun.shadow.mapSize.set(host.clientWidth < 700 ? 1024 : 2048, host.clientWidth < 700 ? 1024 : 2048);
    sun.shadow.camera.left = -118;
    sun.shadow.camera.right = 118;
    sun.shadow.camera.top = 118;
    sun.shadow.camera.bottom = -118;
    sun.shadow.camera.near = 60;
    sun.shadow.camera.far = 420;
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.06;
    scene.add(sun);
    scene.add(sun.target);
    var fill = new T.DirectionalLight(0xb7dcff, 0.36);
    fill.position.set(90, 50, -80);
    scene.add(fill);
    scene.add(new T.AmbientLight(0xfff6e8, 0.3));

    /* --- canvas helpers ---------------------------------------------- */
    function canvas2d(w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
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
    function noiseTexture(size) {
      var c = canvas2d(size, size), g = c.getContext('2d');
      var img = g.createImageData(size, size);
      for (var i = 0; i < size * size; i++) {
        var x = i % size, y = Math.floor(i / size);
        var v = 214 + Math.floor(42 * (fbm(x * 0.11, y * 0.11) - 0.2));
        img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      var t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(60, 60);
      t.encoding = T.sRGBEncoding;
      t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      return t;
    }
    function cloudTexture() {
      var c = canvas2d(256, 128), g = c.getContext('2d');
      g.clearRect(0, 0, 256, 128);
      for (var i = 0; i < 22; i++) {
        var x = 40 + rnd() * 176, y = 46 + rnd() * 40, r = 22 + rnd() * 34;
        var grd = g.createRadialGradient(x, y, 0, x, y, r);
        grd.addColorStop(0, 'rgba(255,255,255,0.9)');
        grd.addColorStop(0.6, 'rgba(250,254,255,0.5)');
        grd.addColorStop(1, 'rgba(245,252,255,0)');
        g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      var t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      return t;
    }
    /* a bright facade with one window grid, tinted per building */
    function facadeTexture(cols, rows, lit) {
      var cw = 26, ch = 30;
      var c = canvas2d(cols * cw, rows * ch), g = c.getContext('2d');
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
      var grd = g.createLinearGradient(0, 0, 0, c.height);
      grd.addColorStop(0, 'rgba(255,255,255,0)');
      grd.addColorStop(1, 'rgba(0,40,70,0.10)');
      g.fillStyle = grd; g.fillRect(0, 0, c.width, c.height);
      for (var r = 0; r < rows; r++) {
        for (var k = 0; k < cols; k++) {
          var x = k * cw + 6, y = r * ch + 8, w = cw - 12, h = ch - 15;
          var glowing = rnd() < 0.16;
          g.fillStyle = glowing ? 'rgba(255,228,150,0.96)' : (rnd() < 0.5 ? 'rgba(86,128,158,0.95)' : 'rgba(116,158,182,0.95)');
          g.fillRect(x, y, w, h);
          g.fillStyle = 'rgba(255,255,255,0.35)';
          g.fillRect(x, y, w, 3);
        }
      }
      var t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      return t;
    }
    function dirtTexture(size) {
      var c = canvas2d(size, size), g = c.getContext('2d');
      var img = g.createImageData(size, size);
      for (var i = 0; i < size * size; i++) {
        var x = i % size, y = Math.floor(i / size);
        var n = fbm(x * 0.09 + 2, y * 0.09 - 4);
        img.data[i * 4] = 168 + Math.floor(48 * n);
        img.data[i * 4 + 1] = 140 + Math.floor(42 * n);
        img.data[i * 4 + 2] = 108 + Math.floor(34 * n);
        img.data[i * 4 + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      var t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(10, 10);
      t.encoding = T.sRGBEncoding;
      return t;
    }

    /* --- sky ---------------------------------------------------------- */
    var skyUniforms = {
      uZenith: { value: new T.Color(0x3d86cc) },
      uHorizon: { value: new T.Color(0xd9eef9) },
      uGround: { value: new T.Color(0xa9c6d4) },
      uSunDir: { value: sunDir.clone() },
      uSunColor: { value: new T.Color(0xfff4d5) }
    };
    var sky = new T.Mesh(
      new T.SphereGeometry(760, 32, 20),
      new T.ShaderMaterial({
        side: T.BackSide, depthWrite: false, fog: false, uniforms: skyUniforms,
        vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: [
          'varying vec3 vDir;',
          'uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uGround; uniform vec3 uSunDir; uniform vec3 uSunColor;',
          'void main(){',
          '  vec3 d = normalize(vDir);',
          '  float y = d.y;',
          '  vec3 col = mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.5));',
          '  col = mix(uGround, col, smoothstep(-0.24, 0.03, y));',
          '  float s = max(dot(d, uSunDir), 0.0);',
          '  col += uSunColor * pow(s, 1400.0) * 2.2;',
          '  col += uSunColor * pow(s, 30.0) * 0.28;',
          '  col += uSunColor * pow(s, 6.0) * 0.07;',
          '  gl_FragColor = vec4(col, 1.0);',
          '}'
        ].join('\n')
      })
    );
    sky.frustumCulled = false;
    scene.add(sky);

    var cloudTex = cloudTexture();
    var clouds = [];
    for (var ci = 0; ci < 20; ci++) {
      var sp = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.4, depthWrite: false, fog: false }));
      var ang = rnd() * Math.PI * 2, rad = ci < 11 ? 150 + rnd() * 200 : 190 + rnd() * 170;
      sp.position.set(Math.cos(ang) * rad, ci < 11 ? 105 + rnd() * 62 : 64 + rnd() * 46, Math.sin(ang) * rad);
      sp.scale.set(62 + rnd() * 54, 24 + rnd() * 16, 1);
      sp.userData.speed = 0.6 + rnd() * 0.9;
      clouds.push(sp); scene.add(sp);
    }

    /* --- terrain ------------------------------------------------------ */
    var SIZE = 220, SEG = 132;
    var geo = new T.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position;
    var colors = new Float32Array(pos.count * 3);
    var cGrass = new T.Color(0x86c65c), cGrassDark = new T.Color(0x6aa74a);
    var cSand = new T.Color(0xe9d8a8), cSandWet = new T.Color(0xcdb887);
    var cDirt = new T.Color(0xa88b62), cSea = new T.Color(0x1e6b78), cSeaDeep = new T.Color(0x14505f);
    var tmpColor = new T.Color();
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), z = pos.getZ(i);
      var h = terrainHeight(x, z);
      pos.setY(i, h);
      var n = terrainNormal(x, z);
      var slope = 1 - n.y;
      tmpColor.copy(cGrass);
      tmpColor.lerp(cGrassDark, 0.5 * fbm(x * 0.05 + 4, z * 0.05 - 2));
      /* the construction site is bare earth */
      var works = 1 - smoothstep(0, 5, rectDist(x, z, [22, 48, -36, -10]));
      tmpColor.lerp(cDirt, works * 0.85);
      /* beaches on the slopes to the water */
      var beach = smoothstep(3.4, 2.2, h) * (1 - smoothstep(0.5, 0.8, slope));
      tmpColor.lerp(h < 1.1 ? cSandWet : cSand, beach);
      /* a dry strip around the airport and the pads */
      var dry = (1 - smoothstep(0, 6, rectDist(x, z, [-34, 52, -72, -36]))) * 0.35;
      tmpColor.lerp(cSand, dry * 0.35);
      if (h < 0.4) {
        var deep = smoothstep(0.2, 8, -h);
        tmpColor.lerp(cSea, clamp(0.55 + deep * 0.45, 0, 1));
        tmpColor.lerp(cSeaDeep, smoothstep(4, 12, -h) * 0.7);
      }
      var variation = 0.94 + 0.12 * fbm(x * 0.22 + 5, z * 0.22 - 3);
      tmpColor.multiplyScalar(variation);
      colors[i * 3] = tmpColor.r; colors[i * 3 + 1] = tmpColor.g; colors[i * 3 + 2] = tmpColor.b;
    }
    geo.setAttribute('color', new T.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    var terrain = new T.Mesh(geo, new T.MeshStandardMaterial({
      vertexColors: true, map: noiseTexture(256), roughness: 0.98, metalness: 0
    }));
    terrain.receiveShadow = true;
    scene.add(terrain);

    /* height map for the water shader */
    var HM = 128, HM_MIN = -6, HM_RANGE = 26;
    var hmData = new Uint8Array(HM * HM * 4);
    for (var hz = 0; hz < HM; hz++) {
      for (var hx2 = 0; hx2 < HM; hx2++) {
        var wx = (hx2 / (HM - 1) - 0.5) * SIZE, wz = (hz / (HM - 1) - 0.5) * SIZE;
        var hh = clamp((terrainHeight(wx, wz) - HM_MIN) / HM_RANGE, 0, 1);
        var idx = (hz * HM + hx2) * 4;
        hmData[idx] = Math.round(hh * 255); hmData[idx + 1] = 0; hmData[idx + 2] = 0; hmData[idx + 3] = 255;
      }
    }
    var heightTex = new T.DataTexture(hmData, HM, HM, T.RGBAFormat);
    heightTex.magFilter = T.LinearFilter;
    heightTex.minFilter = T.LinearFilter;
    heightTex.needsUpdate = true;

    var waterUniforms = {
      uTime: { value: 0 },
      uSunDir: { value: sunDir.clone() },
      uSunColor: { value: sunColor.clone() },
      uDeep: { value: new T.Color(0x2b8ba4) },
      uShallow: { value: new T.Color(0x63cfc0) },
      uSky: { value: new T.Color(0xd6f0fa) },
      uHeight: { value: heightTex },
      uWorld: { value: SIZE },
      uMin: { value: HM_MIN },
      uRange: { value: HM_RANGE },
      uFog: { value: new T.Color(HORIZON) },
      uFogNear: { value: 260 },
      uFogFar: { value: 820 }
    };
    var water = new T.Mesh(
      new T.PlaneGeometry(1200, 1200, 1, 1).rotateX(-Math.PI / 2),
      new T.ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: waterUniforms,
        vertexShader: [
          'varying vec3 vWorld;',
          'void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }'
        ].join('\n'),
        fragmentShader: [
          'precision highp float;',
          'varying vec3 vWorld;',
          'uniform float uTime; uniform vec3 uSunDir; uniform vec3 uSunColor;',
          'uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky;',
          'uniform sampler2D uHeight; uniform float uWorld; uniform float uMin; uniform float uRange; uniform vec3 uFog; uniform float uFogNear; uniform float uFogFar;',
          'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
          'float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
          '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }',
          'void main(){',
          '  vec2 uv = vWorld.xz / uWorld + 0.5;',
          '  vec2 eu = min(uv, 1.0 - uv);',
          '  float edge = smoothstep(0.0, 0.08, min(eu.x, eu.y));',
          '  float inMap = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);',
          '  float h = texture2D(uHeight, clamp(uv, 0.002, 0.998)).r * uRange + uMin;',
          '  float depth = mix(14.0, max(0.0, -h), inMap * edge);',
          '  vec2 p = vWorld.xz;',
          '  float w1 = sin(p.x * 0.21 + uTime * 0.8) * cos(p.y * 0.17 + uTime * 0.6);',
          '  float w2 = sin((p.x + p.y) * 0.34 - uTime * 1.1);',
          '  float w3 = vnoise(p * 0.55 + uTime * 0.18) - 0.5;',
          '  float w4 = sin(p.x * 0.63 + p.y * 0.39 + uTime * 1.6);',
          '  vec3 n = normalize(vec3(-0.045 * w1 - 0.028 * w2 + 0.05 * w3 + 0.018 * w4, 1.0, -0.034 * w2 + 0.022 * w1 - 0.018 * w4));',
          '  vec3 v = normalize(cameraPosition - vWorld);',
          '  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);',
          '  vec3 col = mix(uShallow, uDeep, smoothstep(0.4, 3.6, depth));',
          '  col = mix(col, uSky, clamp(fres * 0.65, 0.0, 0.62));',
          '  vec3 hv = normalize(uSunDir + v);',
          '  float spec = pow(max(dot(n, hv), 0.0), 160.0);',
          '  col += uSunColor * spec * 1.8;',
          '  float sparkle = pow(vnoise(p * 2.4 + uTime * 0.5), 20.0) * 0.5;',
          '  col += uSunColor * sparkle * smoothstep(1.4, 5.0, depth);',
          '  float band = smoothstep(0.55, 0.02, depth);',
          '  float foam = band * (0.4 + 0.6 * vnoise(p * 0.9 + vec2(uTime * 0.22, -uTime * 0.17)));',
          '  col = mix(col, vec3(0.97, 1.0, 1.0), clamp(foam * 0.85, 0.0, 0.9));',
          '  float alpha = mix(0.74, 0.98, smoothstep(0.0, 2.2, depth));',
          '  alpha = max(alpha, foam * 0.9);',
          '  float fd = distance(cameraPosition, vWorld);',
          '  float fogF = smoothstep(uFogNear, uFogFar, fd);',
          '  col = mix(col, uFog, fogF * 0.95);',
          '  alpha = mix(alpha, 1.0, fogF);',
          '  gl_FragColor = vec4(col, alpha);',
          '}'
        ].join('\n')
      })
    );
    water.position.y = 0;
    water.renderOrder = 2;
    scene.add(water);

    /* distant headlands so the horizon is not empty */
    var farMats = [
      new T.MeshStandardMaterial({ color: 0x6f9d97, roughness: 1, metalness: 0, flatShading: true }),
      new T.MeshStandardMaterial({ color: 0x5d8f8c, roughness: 1, metalness: 0, flatShading: true }),
      new T.MeshStandardMaterial({ color: 0x517f80, roughness: 1, metalness: 0, flatShading: true })
    ];
    for (var fi = 0; fi < 8; fi++) {
      var fa = (fi / 8) * Math.PI * 2 + 0.35, fr = 330 + (fi % 3) * 54;
      var fGeo = new T.SphereGeometry(30 + (fi % 3) * 14, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2);
      var fm = new T.Mesh(fGeo, farMats[fi % 3]);
      fm.position.set(Math.cos(fa) * fr, -2, Math.sin(fa) * fr);
      fm.scale.set(1, 0.3 + (fi % 2) * 0.18, 1);
      fm.rotation.y = fa;
      scene.add(fm);
    }

    /* --- shared helpers ----------------------------------------------- */
    var boxGeo = new T.BoxGeometry(1, 1, 1);
    var matCache = {};
    function colorMat(c, extra) {
      var key = c + '|' + (extra ? JSON.stringify(extra) : '');
      if (!matCache[key]) {
        var o = { color: c, roughness: 0.88, metalness: 0.02 };
        if (extra) for (var k in extra) o[k] = extra[k];
        matCache[key] = new T.MeshStandardMaterial(o);
      }
      return matCache[key];
    }
    function addBox(parent, w, h, d, x, y, z, color, extra) {
      var m = new T.Mesh(boxGeo, colorMat(color, extra));
      m.scale.set(w, h, d);
      m.position.set(x, y, z);
      if (extra && extra.rotY) m.rotation.y = extra.rotY;
      m.castShadow = !(extra && extra.shadow === false);
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }
    function addCyl(parent, rt, rb, h, seg, x, y, z, color, extra) {
      var g = new T.CylinderGeometry(rt, rb, h, seg);
      var m = new T.Mesh(g, colorMat(color, extra));
      m.position.set(x, y, z);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    }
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
    function instanced(geometry, material, items, o2) {
      o2 = o2 || {};
      if (!items.length) return null;
      var im = new T.InstancedMesh(geometry, material, items.length);
      var c = new T.Color();
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        im.setMatrixAt(i, mat4(it.x, it.y === undefined ? it.h : it.y, it.z, it.r, it.s));
        if (o2.tint) {
          c.setHSL(o2.tint.h + (hash2(i, 7) - 0.5) * (o2.tint.hv || 0.03),
                   o2.tint.s, o2.tint.l + (hash2(i, 3) - 0.5) * (o2.tint.lv || 0.12));
          im.setColorAt(i, c);
        }
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = !!o2.cast;
      im.receiveShadow = !!o2.receive;
      im.frustumCulled = false;
      scene.add(im);
      return im;
    }

    /* a straight ribbon that follows the terrain */
    function ribbon(x0, z0, x1, z1, width, lift, segs) {
      segs = segs || Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 5));
      var dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz) || 1;
      var nx = -dz / len, nz = dx / len;
      var p = [], uv = [], idx = [];
      for (var i = 0; i <= segs; i++) {
        var t = i / segs, cx = x0 + dx * t, cz = z0 + dz * t;
        for (var s = -1; s <= 1; s += 2) {
          var px = cx + nx * width / 2 * s, pz = cz + nz * width / 2 * s;
          p.push(px, terrainHeight(px, pz) + lift, pz);
          uv.push((s + 1) / 2, t * len / 6);
        }
      }
      for (i = 0; i < segs; i++) {
        var a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    function addRibbon(x0, z0, x1, z1, width, lift, color, extra) {
      var m = new T.Mesh(ribbon(x0, z0, x1, z1, width, lift), colorMat(color, { roughness: 0.95, metalness: 0 }));
      m.receiveShadow = true;
      m.castShadow = false;
      if (extra && extra.order !== undefined) m.renderOrder = extra.order;
      scene.add(m);
      return m;
    }

    /* ================================================================== */
    /* Roads and street furniture                                          */
    /* ================================================================== */
    var ROAD_C = 0x5c6672, WALK_C = 0xd7dbdd;
    ROADS.forEach(function (r) {
      var x0, z0, x1, z1;
      if (r.axis === 'x') { x0 = r.a; x1 = r.b; z0 = z1 = r.at; }
      else { z0 = r.a; z1 = r.b; x0 = x1 = r.at; }
      addRibbon(x0, z0, x1, z1, r.w + 3.4, 0.02, WALK_C);       /* pavement */
      addRibbon(x0, z0, x1, z1, r.w, 0.08, ROAD_C);           /* asphalt  */
    });

    /* lane dashes and zebra crossings */
    var dashItems = [], zebraItems = [];
    ROADS.forEach(function (r) {
      var len = Math.abs(r.b - r.a);
      var n = Math.floor(len / 6);
      for (var i = 0; i < n; i++) {
        var t = r.a + (i + 0.5) * (len / n);
        var x = r.axis === 'x' ? t : r.at;
        var z = r.axis === 'x' ? r.at : t;
        dashItems.push({ x: x, y: terrainHeight(x, z) + 0.14, z: z, r: r.axis === 'x' ? 0 : Math.PI / 2, s: 1 });
      }
    });
    var dashGeo = new T.BoxGeometry(2.2, 0.05, 0.34);
    instanced(dashGeo, colorMat(0xf5f7f2), dashItems, {});

    /* zebra crossings just outside the busiest corners */
    [[-2, 12], [-52, 12], [46, 12], [-2, 34], [46, 34]].forEach(function (p) {
      var cx = p[0], cz = p[1];
      for (var side = -1; side <= 1; side += 2) {
        for (var i = -4; i <= 4; i++) {
          var ex = cx + side * 9.5, ez = cz + i * 1.5;
          zebraItems.push({ x: ex, y: terrainHeight(ex, ez) + 0.15, z: ez, r: Math.PI / 2, s: 1 });
          var nx = cx + i * 1.5, nz = cz + side * 9.5;
          zebraItems.push({ x: nx, y: terrainHeight(nx, nz) + 0.15, z: nz, r: 0, s: 1 });
        }
      }
    });
    instanced(new T.BoxGeometry(0.6, 0.05, 4.2), colorMat(0xf7f8f4), zebraItems, {});

    /* street lights: one pole, two arms, two lamps */
    var lampGeo = (function () {
      var parts = [
        transformed(new T.CylinderGeometry(0.14, 0.2, 7.6, 6), new T.Matrix4().makeTranslation(0, 3.8, 0)),
        transformed(new T.BoxGeometry(1.9, 0.16, 0.16), new T.Matrix4().makeTranslation(0.95, 7.5, 0)),
        transformed(new T.BoxGeometry(1.9, 0.16, 0.16), new T.Matrix4().makeTranslation(-0.95, 7.5, 0)),
        transformed(new T.BoxGeometry(0.85, 0.22, 0.42), new T.Matrix4().makeTranslation(1.72, 7.35, 0)),
        transformed(new T.BoxGeometry(0.85, 0.22, 0.42), new T.Matrix4().makeTranslation(-1.72, 7.35, 0))
      ];
      return whiteColors(mergeGeos(parts));
    })();
    var lampItems = [];
    ROADS.forEach(function (r) {
      var len = Math.abs(r.b - r.a);
      var n = Math.max(1, Math.floor(len / 22));
      for (var i = 0; i < n; i++) {
        var t = r.a + (i + 0.5) * (len / n);
        for (var side = -1; side <= 1; side += 2) {
          var x = r.axis === 'x' ? t : r.at + side * (r.w / 2 + 1.6);
          var z = r.axis === 'x' ? r.at + side * (r.w / 2 + 1.6) : t;
          lampItems.push({ x: x, y: terrainHeight(x, z), z: z, r: r.axis === 'x' ? 0 : Math.PI / 2, s: 1 });
        }
      }
    });
    instanced(lampGeo, new T.MeshStandardMaterial({ vertexColors: true, color: 0x8d99a6, roughness: 0.7, metalness: 0.25 }), lampItems, { cast: true });

    /* traffic lights at the busiest corners */
    var tlGeo = whiteColors(mergeGeos([
      transformed(new T.CylinderGeometry(0.1, 0.12, 4.2, 5), new T.Matrix4().makeTranslation(0, 2.1, 0)),
      transformed(new T.BoxGeometry(0.5, 1.15, 0.34), new T.Matrix4().makeTranslation(0, 4.5, 0))
    ]));
    var tlItems = [];
    [[-2, 12], [-52, 12], [46, 12], [-2, 34]].forEach(function (p) {
      tlItems.push({ x: p[0] + 7.6, y: terrainHeight(p[0] + 7.6, p[1] + 7.6), z: p[1] + 7.6, r: 0.6, s: 1 });
      tlItems.push({ x: p[0] - 7.6, y: terrainHeight(p[0] - 7.6, p[1] - 7.6), z: p[1] - 7.6, r: -0.6, s: 1 });
    });
    instanced(tlGeo, new T.MeshStandardMaterial({ vertexColors: true, color: 0x3c4652, roughness: 0.7, metalness: 0.2 }), tlItems, { cast: true });

    /* ================================================================== */
    /* Downtown, houses and ordinary blocks                                */
    /* ================================================================== */
    var buildings = [], houses = [], roofItems = [], yardItems = [];
    var PASTELS = [0xf7e0bd, 0xf8ccb0, 0xd3e9f8, 0xc4e7d6, 0xf7cfe0, 0xd9cdf0, 0xfae6a8, 0xd4e1f3, 0xf2dcc0, 0xc9e9ec];
    function pick(a) { return a[Math.floor(rnd() * a.length) % a.length]; }
    function addBuilding(x, z, w, d, h, color, ry) {
      buildings.push({ x: x, z: z, w: w, d: d, h: h, color: color, r: ry || 0 });
      roofItems.push({ x: x, z: z, w: w + 0.7, d: d + 0.7, h: h, r: ry || 0, s: 1 });
    }
    function addHouse(x, z, w, d, h, color, roofColor, ry) {
      houses.push({ x: x, z: z, w: w, d: d, h: h, color: color, roofColor: roofColor, r: ry || 0 });
      yardItems.push({ x: x, z: z, w: w + 3.4, d: d + 3.4, h: h, r: ry || 0, roof: roofColor });
    }

    /* A plot is usable when every corner is on open land, clear of the roads,
       leaves the vehicles visible and does not touch the plot before it. */
    var plots = [];
    function canPlace(x, z, w, d) {
      var hw = w / 2, hd = d / 2;
      var pts = [[x - hw, z - hd], [x + hw, z - hd], [x - hw, z + hd], [x + hw, z + hd], [x, z]];
      for (var i = 0; i < pts.length; i++) {
        var px = pts[i][0], pz = pts[i][1];
        if (terrainHeight(px, pz) < 2.2) return false;
        if (bayAt(px, pz) > 0.02) return false;
        if (inReserved(px, pz, 0.5)) return false;
        if (roadDist(px, pz) < 1.0) return false;
      }
      if (coastAt(x, z) < 0.95) return false;
      for (var k in SLOTS) {
        var list = SLOTS[k];
        for (var j = 0; j < list.length; j++) {
          if (rectDist(list[j][0], list[j][1], [x - hw, x + hw, z - hd, z + hd]) < 2.4) return false;
        }
      }
      var r = { x0: x - hw - 0.5, x1: x + hw + 0.5, z0: z - hd - 0.5, z1: z + hd + 0.5 };
      for (i = 0; i < plots.length; i++) {
        var b = plots[i];
        if (r.x0 < b.x1 && r.x1 > b.x0 && r.z0 < b.z1 && r.z1 > b.z0) return false;
      }
      plots.push(r);
      return true;
    }

    /* a continuous street front along every avenue: this is what makes the
       town read as a town, with the parked vehicles standing at the kerb */
    function streetRow(road) {
      var dir = road.b >= road.a ? 1 : -1;
      var pos = road.a;
      var guard = 0;
      while (dir * (pos - road.b) < 0 && guard++ < 90) {
        var bw = 5.0 + rnd() * 1.8;      /* width along the road  */
        var bd = 5.0 + rnd() * 1.6;      /* depth away from it    */
        var gap = 0.9 + rnd() * 1.1;
        var centre = pos + dir * (bw / 2);
        pos += dir * (bw + gap);
        for (var side = -1; side <= 1; side += 2) {
          if (rnd() < 0.16) continue;
          var off = road.w / 2 + 1.3 + bd / 2;
          var bx, bz, w, d;
          if (road.axis === 'x') { bx = centre; bz = road.at + side * off; w = bw; d = bd; }
          else { bx = road.at + side * off; bz = centre; w = bd; d = bw; }
          var homesSide = bx < -26 && bz > -28 && bz < 12;
          if (homesSide) {
            var hw = Math.min(w, d) * 0.92, hd = Math.min(w, d) * 0.8;
            if (!canPlace(bx, bz, hw, hd)) continue;
            addHouse(bx, bz, hw, hd, 4.2 + rnd() * 2.0, pick([0xfdf6e8, 0xf9e6d4, 0xe8f1f7, 0xf2e9f4, 0xfff3d9]),
              pick([0xc0553f, 0x4a6f94, 0x7d5641, 0x50796a, 0xa8603f]), rnd() < 0.5 ? 0 : Math.PI / 2);
            continue;
          }
          var h = (road.at === 12 || road.axis === 'z') && rnd() < 0.28 ? 12 + rnd() * 12 : 5.5 + rnd() * 5.5;
          if (!canPlace(bx, bz, w, d)) continue;
          addBuilding(bx, bz, w, d, h, pick(PASTELS), 0);
        }
      }
    }
    ROADS.forEach(streetRow);

    /* downtown: a dense ring of towers and mid-rise blocks */
    for (var gx = -60; gx <= 60; gx += 9) {
      for (var gz = -40; gz <= 46; gz += 9) {
        var bx = gx + (rnd() - 0.5) * 3, bz = gz + (rnd() - 0.5) * 3;
        var dc = Math.hypot(bx + 4, bz - 8);
        if (dc > 60) continue;
        var tw, td, th;
        if (dc < 34 && rnd() < 0.7) {
          tw = 6.0 + rnd() * 1.8; td = 6.0 + rnd() * 1.8;
          th = 18 + rnd() * 24 * (1 - dc / 52);
        } else {
          tw = 5.4 + rnd() * 1.8; td = 5.4 + rnd() * 1.8;
          th = 7 + rnd() * 9;
        }
        if (!canPlace(bx, bz, tw, td)) continue;
        addBuilding(bx, bz, tw, td, Math.max(7, th), pick(PASTELS), 0);
        /* a taller crown on some towers */
        if (th > 22 && rnd() < 0.6) {
          addBuilding(bx + (rnd() - 0.5) * 1.6, bz + (rnd() - 0.5) * 1.6, tw * 0.56, td * 0.56, th + 5 + rnd() * 8, pick(PASTELS), 0);
        }
      }
    }
    /* the rest of the town: houses near the residential streets, low blocks elsewhere */
    for (var ox = -86; ox <= 86; ox += 12) {
      for (var oz = -86; oz <= 86; oz += 12) {
        var qx = ox + (rnd() - 0.5) * 6, qz = oz + (rnd() - 0.5) * 6;
        var inHomes = qx < -24 && qz > -28 && qz < 14;
        var dCity = Math.hypot(qx + 4, qz - 10);
        if (inHomes || (dCity > 52 && rnd() < 0.5)) {
          var hw = 5.6 + rnd() * 1.7, hd = 5.0 + rnd() * 1.3, hh = 4.2 + rnd() * 1.9;
          if (!canPlace(qx, qz, hw, hd)) continue;
          addHouse(qx, qz, hw, hd, hh, pick([0xfdf6e8, 0xf9e6d4, 0xe8f1f7, 0xf2e9f4, 0xfff3d9]),
            pick([0xc0553f, 0x4a6f94, 0x7d5641, 0x50796a, 0xa8603f]), rnd() < 0.5 ? 0 : Math.PI / 2);
          if (rnd() < 0.55) {
            var hx2 = qx + 7.4, hz2 = qz + (rnd() - 0.5) * 2.0;
            var hw2 = 6.2 + rnd() * 2.2, hd2 = 5.2 + rnd() * 1.5;
            if (canPlace(hx2, hz2, hw2, hd2)) {
              addHouse(hx2, hz2, hw2, hd2, 4.2 + rnd() * 1.7, pick([0xfdf6e8, 0xebf3f8, 0xf7e7d8]),
                pick([0xc0553f, 0x4a6f94, 0x50796a, 0x8a5a3c]), rnd() < 0.5 ? 0 : Math.PI / 2);
            }
          }
        } else {
          var bw = 5.4 + rnd() * 1.8, bd = 5.2 + rnd() * 1.6;
          if (!canPlace(qx, qz, bw, bd)) continue;
          addBuilding(qx, qz, bw, bd, 5 + rnd() * 8, pick(PASTELS), 0);
        }
      }
    }

    /* infill: a last pass of small shops and houses in the leftover pockets,
       so the blocks join up instead of showing lawns between towers */
    for (var ix = -84; ix <= 84; ix += 6) {
      for (var iz = -84; iz <= 84; iz += 6) {
        var fx2 = ix + (rnd() - 0.5) * 1.4, fz2 = iz + (rnd() - 0.5) * 1.4;
        var fw = 3.9 + rnd() * 0.9, fd = 3.9 + rnd() * 0.9;
        if (!canPlace(fx2, fz2, fw, fd)) continue;
        if (rnd() < 0.22) {
          addHouse(fx2, fz2, fw, fd, 3.6 + rnd() * 2.2, pick([0xfdf6e8, 0xf9e6d4, 0xe8f1f7, 0xf2e9f4]),
            pick([0xc0553f, 0x4a6f94, 0x7d5641, 0x50796a, 0xa8603f]), rnd() < 0.5 ? 0 : Math.PI / 2);
        } else {
          addBuilding(fx2, fz2, fw, fd, 3.8 + rnd() * 4.2, pick(PASTELS), 0);
        }
      }
    }

    var boxBase = new T.BoxGeometry(1, 1, 1);
    boxBase.translate(0, 0.5, 0);
    var facade = facadeTexture(4, 7, true);
    var bMat = new T.MeshStandardMaterial({ map: facade, roughness: 0.82, metalness: 0.04 });
    var bMesh = new T.InstancedMesh(boxBase, bMat, Math.max(1, buildings.length));
    var tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), tmpS = new T.Vector3(), tmpP = new T.Vector3();
    var col = new T.Color();
    buildings.forEach(function (b, i) {
      tmpP.set(b.x, terrainHeight(b.x, b.z) - 0.5, b.z);
      tmpS.set(b.w, b.h + 0.5, b.d);
      tmpQ.setFromEuler(new T.Euler(0, b.r, 0));
      tmpM.compose(tmpP, tmpQ, tmpS);
      bMesh.setMatrixAt(i, tmpM);
      col.setHex(b.color).offsetHSL(0, 0, (hash2(i, 5) - 0.5) * 0.05);
      bMesh.setColorAt(i, col);
      b.cx = b.x; b.cz = b.z;
    });
    bMesh.instanceMatrix.needsUpdate = true;
    if (bMesh.instanceColor) bMesh.instanceColor.needsUpdate = true;
    bMesh.castShadow = true; bMesh.receiveShadow = true; bMesh.frustumCulled = false;
    scene.add(bMesh);

    /* flat roofs in a cooler tone */
    var roofGeo = new T.BoxGeometry(1, 1, 1);
    roofGeo.translate(0, 0.5, 0);
    var roofMesh = new T.InstancedMesh(new T.BoxGeometry(1, 0.35, 1), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), Math.max(1, roofItems.length));
    roofItems.forEach(function (b, i) {
      tmpP.set(b.x, terrainHeight(b.x, b.z) + b.h - 0.1, b.z);
      tmpS.set(b.w, 1, b.d);
      tmpQ.setFromEuler(new T.Euler(0, b.r, 0));
      tmpM.compose(tmpP, tmpQ, tmpS);
      roofMesh.setMatrixAt(i, tmpM);
      var rc = [0x93a1ad, 0xa89c8c, 0x7f8f9c, 0xb0a291, 0x8d9aa3, 0xc2b6a4][i % 6];
      col.setHex(rc);
      roofMesh.setColorAt(i, col);
    });
    roofMesh.instanceMatrix.needsUpdate = true;
    roofMesh.castShadow = true; roofMesh.receiveShadow = true; roofMesh.frustumCulled = false;
    scene.add(roofMesh);

    /* houses: bright walls and pitched roofs */
    var houseMat = new T.MeshStandardMaterial({ roughness: 0.9, metalness: 0.02 });
    var houseMesh = new T.InstancedMesh(boxBase.clone(), houseMat, Math.max(1, houses.length));
    houses.forEach(function (b, i) {
      tmpP.set(b.x, terrainHeight(b.x, b.z) - 0.4, b.z);
      tmpS.set(b.w, b.h + 0.4, b.d);
      tmpQ.setFromEuler(new T.Euler(0, b.r, 0));
      tmpM.compose(tmpP, tmpQ, tmpS);
      houseMesh.setMatrixAt(i, tmpM);
      col.setHex(b.color);
      houseMesh.setColorAt(i, col);
    });
    houseMesh.instanceMatrix.needsUpdate = true;
    if (houseMesh.instanceColor) houseMesh.instanceColor.needsUpdate = true;
    houseMesh.castShadow = true; houseMesh.receiveShadow = true; houseMesh.frustumCulled = false;
    scene.add(houseMesh);

    var roofHouseGeo = new T.ConeGeometry(1, 1, 4);
    roofHouseGeo.rotateY(Math.PI / 4);
    roofHouseGeo.translate(0, 0.5, 0);
    var hpMesh = new T.InstancedMesh(roofHouseGeo, new T.MeshStandardMaterial({ roughness: 0.9 }), Math.max(1, houses.length));
    houses.forEach(function (b, i) {
      tmpP.set(b.x, terrainHeight(b.x, b.z) + b.h - 0.4, b.z);
      tmpS.set(b.w * 1.03, 2.1 + b.w * 0.22, b.d * 1.03);
      tmpQ.setFromEuler(new T.Euler(0, b.r, 0));
      tmpM.compose(tmpP, tmpQ, tmpS);
      hpMesh.setMatrixAt(i, tmpM);
      col.setHex(b.roofColor || 0xc0553f);
      hpMesh.setColorAt(i, col);
    });
    hpMesh.instanceMatrix.needsUpdate = true;
    if (hpMesh.instanceColor) hpMesh.instanceColor.needsUpdate = true;
    hpMesh.castShadow = true; hpMesh.receiveShadow = true; hpMesh.frustumCulled = false;
    scene.add(hpMesh);

    /* front gardens: a soft green pad under each house */
    var gardenItems = yardItems.map(function (b) {
      return { x: b.x, y: terrainHeight(b.x, b.z) + 0.12, z: b.z, r: b.r, s: 1, w: b.w, d: b.d };
    });
    var gardenGeo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    if (gardenItems.length) {
      var gardens = new T.InstancedMesh(gardenGeo, new T.MeshStandardMaterial({ color: 0x7fbf58, roughness: 1 }), gardenItems.length);
      gardenItems.forEach(function (g, i) {
        tmpP.set(g.x, g.y, g.z);
        tmpS.set(g.w, 1, g.d);
        tmpQ.setFromEuler(new T.Euler(0, g.r, 0));
        tmpM.compose(tmpP, tmpQ, tmpS);
        gardens.setMatrixAt(i, tmpM);
      });
      gardens.instanceMatrix.needsUpdate = true;
      gardens.receiveShadow = true; gardens.frustumCulled = false;
      scene.add(gardens);
    }

    /* ================================================================== */
    /* Construction site                                                   */
    /* ================================================================== */
    (function works() {
      var g = new T.Group();
      var dirt = new T.Mesh(new T.PlaneGeometry(22, 24).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: dirtTexture(128), roughness: 1 }));
      dirt.position.set(33, terrainHeight(33, -24) + 0.1, -24);
      dirt.receiveShadow = true;
      scene.add(dirt);

      /* an unfinished concrete frame */
      var fx = 29, fz = -30;
      for (var f = 1; f <= 3; f++) {
        addBox(scene, 14, 0.5, 10, fx, terrainHeight(fx, fz) + f * 3.6, fz, 0xb9b3a6);
      }
      for (var cxp = -2; cxp <= 2; cxp++) {
        for (var czp = -1; czp <= 1; czp++) {
          addBox(scene, 0.55, 11, 0.55, fx + cxp * 3.5, terrainHeight(fx, fz) + 5.4, fz + czp * 4.2, 0xc6c0b3);
        }
      }
      /* a partly built wall and scaffolding */
      addBox(scene, 9, 3.2, 0.4, fx - 3, terrainHeight(fx, fz) + 1.9, fz + 5.2, 0xcac4b7);
      for (var s = 0; s < 4; s++) {
        addBox(scene, 0.16, 7, 0.16, fx - 7 + s * 3.4, terrainHeight(fx, fz) + 3.5, fz + 5.9, 0x8f9aa5);
      }
      addBox(scene, 11, 0.18, 0.6, fx - 2, terrainHeight(fx, fz) + 7, fz + 5.9, 0x8f9aa5);

      /* tower crane */
      var cx = 39.5, cz = -34, base = terrainHeight(cx, cz);
      addBox(scene, 1.5, 24, 1.5, cx, base + 12, cz, 0xe8b53c);
      addBox(scene, 16, 0.7, 0.8, cx - 6.5, base + 24, cz, 0xe8b53c);
      addBox(scene, 5, 0.6, 1, cx + 3.4, base + 24, cz, 0xe8b53c);
      addBox(scene, 1.3, 1.3, 1.6, cx - 0.6, base + 24.4, cz, 0xf2d68c);
      addBox(scene, 0.14, 9, 0.14, cx - 13, base + 19.4, cz, 0x8d949c);
      addBox(scene, 0.7, 0.5, 0.7, cx - 13, base + 14.8, cz, 0x596470);

      /* piles and materials */
      var cone1 = new T.Mesh(new T.ConeGeometry(3.4, 2.6, 12), colorMat(0xa89a86));
      cone1.position.set(25, terrainHeight(25, -34) + 1.3, -34); cone1.castShadow = true; scene.add(cone1);
      var cone2 = new T.Mesh(new T.ConeGeometry(2.8, 2.1, 12), colorMat(0xd8c79a));
      cone2.position.set(29.5, terrainHeight(29.5, -34) + 1, -34); cone2.castShadow = true; scene.add(cone2);
      for (var p = 0; p < 4; p++) {
        var pipe = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 7, 8), colorMat(0x8d8f8a));
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(39, terrainHeight(39, -14) + 0.5 + p * 0.9, -14);
        pipe.castShadow = true; scene.add(pipe);
      }
      /* site office and barriers */
      addBox(scene, 6, 3, 4, 25, terrainHeight(25, -14) + 1.5, -14, 0xeef3f6);
      addBox(scene, 6.4, 0.3, 4.4, 25, terrainHeight(25, -14) + 3.1, -14, 0x3f7fa6);
      for (var b = 0; b < 10; b++) {
        addBox(scene, 2.4, 1.1, 0.25, 24 + b * 2.0, terrainHeight(24 + b * 2.0, -12.4) + 0.55, -12.4, b % 2 ? 0xe8622f : 0xf4f1e8);
      }
      scene.add(g);
    })();

    /* ================================================================== */
    /* Station, tracks and yard                                            */
    /* ================================================================== */
    (function railway() {
      var RAIL_Z = [46, 51, 56], X0 = -58, X1 = 44;
      RAIL_Z.forEach(function (rz) {
        [-0.72, 0.72].forEach(function (off) {
          addBox(scene, X1 - X0, 0.26, 0.3, (X0 + X1) / 2, terrainHeight((X0 + X1) / 2, rz + off) + 0.16, rz + off, 0x8794a0);
        });
      });
      /* sleepers */
      var sleepers = [];
      RAIL_Z.forEach(function (rz) {
        for (var x = X0; x < X1; x += 2.4) {
          sleepers.push({ x: x, y: terrainHeight(x, rz) + 0.07, z: rz, r: 0, s: 1 });
        }
      });
      instanced(new T.BoxGeometry(0.7, 0.16, 3.2), colorMat(0x8a7a66), sleepers, { receive: true });

      /* ballast under all three tracks */
      addRibbon(X0, 46, X1, 46, 15, 0.04, 0x9a9489);
      addRibbon(-2, 62, 34, 62, 13, 0.03, 0x9a9489);
      addRibbon(-2, 68, 34, 68, 13, 0.03, 0x9a9489);

      /* island platforms with canopies */
      [48.5, 53.5].forEach(function (pz) {
        addBox(scene, 34, 0.9, 3.4, 3, terrainHeight(3, pz) + 0.45, pz, 0xded8c9);
        addBox(scene, 34, 0.1, 3.5, 3, terrainHeight(3, pz) + 0.94, pz, 0xeee9da);
        for (var px = -12; px <= 18; px += 6) {
          addBox(scene, 0.2, 4.0, 0.2, px, terrainHeight(px, pz) + 2.9, pz, 0x6f7c88);
        }
        addBox(scene, 36, 0.18, 4.2, 3, terrainHeight(3, pz) + 5.0, pz, 0xdff1ee);
        addBox(scene, 36, 0.22, 4.4, 3, terrainHeight(3, pz) + 5.16, pz, 0x2f7f86);
        addBox(scene, 36, 0.06, 4.6, 3, terrainHeight(3, pz) + 5.32, pz, 0xf3faf8);
      });

      /* station building */
      var sx = 0, sz = 43;
      addBox(scene, 26, 9, 5.6, sx, terrainHeight(sx, sz) + 4.5, sz, 0xf7ecda);
      addBox(scene, 20, 3.4, 0.4, sx, terrainHeight(sx, sz) + 2.4, sz - 2.95, 0x5f9fc0, { roughness: 0.35, metalness: 0.3 });
      addBox(scene, 27, 0.5, 6.4, sx, terrainHeight(sx, sz) + 9.2, sz, 0x486a82);
      addBox(scene, 10, 1.6, 0.5, sx - 3, terrainHeight(sx, sz) + 8, sz - 3, 0xffffff);
      /* the clock tower at the south-west corner */
      addBox(scene, 5.4, 16, 5.4, sx - 11, terrainHeight(sx - 11, sz) + 8, sz, 0xf3e6d2);
      addBox(scene, 6.0, 0.6, 6.0, sx - 11, terrainHeight(sx - 11, sz) + 16.2, sz, 0x486a82);
      addBox(scene, 4.2, 1.2, 0.4, sx - 11, terrainHeight(sx - 11, sz) + 13.2, sz - 2.8, 0x5f9fc0);
      /* the clock */
      var clock = new T.Mesh(new T.CircleGeometry(1.5, 24), colorMat(0xffffff, { roughness: 0.5 }));
      clock.position.set(sx - 11, terrainHeight(sx, sz) + 11.4, sz - 2.9);
      scene.add(clock);
      addBox(scene, 0.16, 1.1, 0.1, sx - 11, terrainHeight(sx, sz) + 11.8, sz - 3.0, 0x2b3b48);
      addBox(scene, 1.4, 0.16, 0.1, sx - 10.5, terrainHeight(sx, sz) + 11.4, sz - 3.0, 0x2b3b48);
      /* entrance canopy */
      addBox(scene, 12, 0.35, 3.6, sx, terrainHeight(sx, sz - 4) + 4.4, sz - 4, 0xf0b23c);
      addBox(scene, 0.3, 4.3, 0.3, sx - 5.6, terrainHeight(sx, sz - 4) + 2.2, sz - 5.6, 0x6f7c88);
      addBox(scene, 0.3, 4.3, 0.3, sx + 5.6, terrainHeight(sx, sz - 4) + 2.2, sz - 5.6, 0x6f7c88);

      /* catenary masts beside the outer tracks */
      var masts = [];
      for (var mx = -54; mx <= 42; mx += 14) {
        masts.push({ x: mx, y: terrainHeight(mx, 43), z: 43, r: 0, s: 1 });
        masts.push({ x: mx, y: terrainHeight(mx, 59), z: 59, r: Math.PI, s: 1 });
      }
      var mastGeo = whiteColors(mergeGeos([
        transformed(new T.CylinderGeometry(0.16, 0.22, 8, 6), new T.Matrix4().makeTranslation(0, 4, 0)),
        transformed(new T.BoxGeometry(0.18, 0.18, 5.4), new T.Matrix4().makeTranslation(0, 7.6, 2.6)),
        transformed(new T.BoxGeometry(0.16, 0.9, 0.16), new T.Matrix4().makeTranslation(0, 7.1, 5.2))
      ]));
      instanced(mastGeo, new T.MeshStandardMaterial({ vertexColors: true, color: 0x7c8794, roughness: 0.8 }), masts, { cast: true });

      /* rail yard shed */
      addBox(scene, 12, 5, 8, 24, terrainHeight(24, 65) + 2.5, 65, 0xb9c2c8);
      addBox(scene, 13, 0.4, 9, 24, terrainHeight(24, 65) + 5.1, 65, 0x6f7f8c);
    })();

    /* ================================================================== */
    /* Airport                                                             */
    /* ================================================================== */
    (function airport() {
      /* runway with threshold bars and a dashed centre line */
      addRibbon(-22, -70, 58, -70, 21, 0.06, 0x4b5661);
      addRibbon(-22, -70, 58, -70, 0.7, 0.1, 0xf4f6f2);
      var rwDashes = [];
      for (var x = -18; x <= 54; x += 6) rwDashes.push({ x: x, y: terrainHeight(x, -70) + 0.13, z: -70, r: 0, s: 1 });
      instanced(new T.BoxGeometry(3, 0.05, 0.5), colorMat(0xf7f9f5), rwDashes, {});
      var thr = [];
      [-19, 55].forEach(function (tx) {
        for (var i = -3; i <= 3; i++) thr.push({ x: tx, y: terrainHeight(tx, -70 + i * 1.8) + 0.13, z: -70 + i * 1.8, r: Math.PI / 2, s: 1 });
      });
      instanced(new T.BoxGeometry(0.9, 0.05, 5.6), colorMat(0xf7f9f5), thr, {});
      /* taxiway and connectors */
      addRibbon(-22, -58, 58, -58, 7, 0.06, 0x5a6570);
      [-14, 16, 46].forEach(function (cx) { addRibbon(cx, -66, cx, -54, 5, 0.055, 0x5a6570); });
      /* apron */
      var apron = new T.Mesh(new T.PlaneGeometry(58, 10).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x9aa3ab, roughness: 0.95 }));
      apron.position.set(-4, terrainHeight(-4, -50) + 0.07, -50);
      apron.receiveShadow = true;
      scene.add(apron);
      addBox(scene, 57, 0.06, 0.35, -4, terrainHeight(-4, -55) + 0.14, -55, 0xf0c94b);
      /* terminal + jet bridges */
      addBox(scene, 48, 7.5, 5, -6, terrainHeight(-6, -44) + 3.75, -44, 0xf2f5f7);
      addBox(scene, 44, 2.6, 0.4, -6, terrainHeight(-6, -44) + 3.4, -46.6, 0x6ba6c4, { roughness: 0.3, metalness: 0.35 });
      addBox(scene, 50, 0.5, 6.4, -6, terrainHeight(-6, -44) + 7.7, -44, 0x5b7385);
      [-16, 6].forEach(function (jx) {
        addBox(scene, 2.6, 2.2, 6, jx, terrainHeight(jx, -48) + 2.6, -48, 0xcfd7dc);
      });
      /* control tower */
      addCyl(scene, 2.2, 2.6, 15, 12, 26, terrainHeight(26, -44) + 7.5, -44, 0xeef2f4);
      addCyl(scene, 3.2, 3.2, 3.2, 12, 26, terrainHeight(26, -44) + 16.4, -44, 0x5d94b4, { roughness: 0.25, metalness: 0.4 });
      addCyl(scene, 3.5, 3.5, 0.5, 12, 26, terrainHeight(26, -44) + 18.2, -44, 0x48697e);
      /* hangars: a dome over each */
      [32, 44].forEach(function (hx) {
        addBox(scene, 11, 3.2, 9, hx, terrainHeight(hx, -49) + 1.6, -49, 0xd3d9dd);
        addBox(scene, 7.6, 2.8, 0.3, hx, terrainHeight(hx, -49) + 1.6, -53.6, 0x6f8794);
        var dome = new T.Mesh(new T.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), colorMat(0xc9d2d8, { roughness: 0.6, metalness: 0.15 }));
        dome.scale.set(5.4, 4.2, 4.6);
        dome.position.set(hx, terrainHeight(hx, -49) + 3.2, -49);
        dome.castShadow = true; dome.receiveShadow = true;
        scene.add(dome);
      });
      /* windsock */
      addBox(scene, 0.2, 6, 0.2, -30, terrainHeight(-30, -60) + 3, -60, 0xdfe4e8);
      var sock = new T.Mesh(new T.ConeGeometry(0.7, 2.4, 8, 1, true), colorMat(0xf06a35, { side: T.DoubleSide }));
      sock.rotation.z = -Math.PI / 2;
      sock.position.set(-31.4, terrainHeight(-30, -60) + 5.7, -60);
      scene.add(sock);
      /* airport name board */
      addBox(scene, 10, 2.4, 0.4, -4, terrainHeight(-4, -39) + 3.4, -39, 0x1c7c86);
      addBox(scene, 10.4, 0.3, 0.6, -4, terrainHeight(-4, -39) + 4.7, -39, 0xf0b23c);
    })();

    /* ================================================================== */
    /* Harbour: quay, cranes, containers, lighthouse                       */
    /* ================================================================== */
    (function harbor() {
      var qy = terrainHeight(56, 48) + 1.1;
      addBox(scene, 28, 5.6, 7, 56, qy - 1.35, 48.5, 0xc9c6bd);
      addBox(scene, 28.4, 0.3, 7.4, 56, qy + 1.55, 48.5, 0xb9b6ad);
      /* bollards */
      var boll = [];
      for (var x = 43; x <= 69; x += 4.2) boll.push({ x: x, y: qy + 1.7, z: 51.6, r: 0, s: 1 });
      instanced(new T.CylinderGeometry(0.28, 0.34, 0.9, 8), colorMat(0x4c5a66), boll, { cast: true });
      /* container stacks */
      var boxCols = [0xb8442f, 0x2c6285, 0xc79a35, 0x35704f, 0x8f4459, 0x437386];
      for (var r2 = 0; r2 < 3; r2++) {
        for (var c2 = 0; c2 < 4; c2++) {
          var cx = 44 + c2 * 7.2, cz = 45.6 + r2 * 2.7;
          var stack = 1 + Math.floor(rnd() * 3);
          for (var sy = 0; sy < stack; sy++) {
            addBox(scene, 6.6, 2.5, 2.5, cx, qy + 1.8 + sy * 2.6, cz, boxCols[(r2 * 4 + c2 + sy) % boxCols.length], { roughness: 0.7, metalness: 0.15 });
          }
        }
      }
      /* gantry cranes over the quay */
      [46, 62].forEach(function (gx) {
        var gz = 49, top = qy + 16;
        [[-4.5, -2.4], [4.5, -2.4], [-4.5, 2.4], [4.5, 2.4]].forEach(function (o) {
          addBox(scene, 0.7, 16, 0.7, gx + o[0], qy + 8, gz + o[1], 0xe2b23c);
        });
        addBox(scene, 11.4, 0.8, 0.8, gx, top, gz - 2.4, 0xe2b23c);
        addBox(scene, 11.4, 0.8, 0.8, gx, top, gz + 2.4, 0xe2b23c);
        addBox(scene, 11.4, 0.8, 5.7, gx, top + 0.6, gz, 0xe2b23c);
        addBox(scene, 22, 0.7, 0.9, gx + 4, top + 0.4, gz, 0xd8a532);
        addBox(scene, 2.2, 1.6, 2.2, gx + 5, top - 1.4, gz, 0x5d6b78);
        addBox(scene, 0.14, 7, 0.14, gx + 12, top - 4.4, gz, 0x6d7a86);
        addBox(scene, 2.4, 1.2, 2.4, gx + 12, top - 8.4, gz, 0x3f74a0);
      });
      /* warehouse */
      addBox(scene, 12, 6, 8, 44, qy + 4.6, 46, 0xdfe4e6);
      addBox(scene, 13, 0.5, 9, 44, qy + 7.8, 46, 0x50707f);
      /* piers into the water */
      [[47, 0], [63, 0]].forEach(function (p) {
        addBox(scene, 3.4, 0.5, 15, p[0], 1.5, 59.4, 0xb68f63);
        for (var pz = 53.5; pz <= 65; pz += 2.6) {
          addBox(scene, 0.36, 3, 0.36, p[0] - 1.4, 0, pz, 0x8a6a48);
          addBox(scene, 0.36, 3, 0.36, p[0] + 1.4, 0, pz, 0x8a6a48);
        }
      });
      /* lighthouse on the end of the quay */
      var lx = 69.5, lz = 46.5;
      addCyl(scene, 2.2, 2.6, 4, 12, lx, terrainHeight(lx, lz) + 2, lz, 0xd8d2c4);
      addCyl(scene, 1.5, 1.9, 10, 12, lx, terrainHeight(lx, lz) + 9, lz, 0xf6f7f4);
      addCyl(scene, 1.7, 1.7, 2.6, 12, lx, terrainHeight(lx, lz) + 15.2, lz, 0xd4493d);
      addCyl(scene, 2, 2, 0.4, 12, lx, terrainHeight(lx, lz) + 16.7, lz, 0x3f4d59);
    })();

    /* ================================================================== */
    /* Spaceport                                                           */
    /* ================================================================== */
    (function spaceport() {
      var pads = [[-56, -62, 10], [-40, -62, 6.5]];
      pads.forEach(function (p) {
        var pad = new T.Mesh(new T.CylinderGeometry(p[2], p[2], 0.5, 32), colorMat(0xcdd2d6, { roughness: 0.8 }));
        pad.position.set(p[0], terrainHeight(p[0], p[1]) + 0.25, p[1]);
        pad.receiveShadow = true; pad.castShadow = false;
        scene.add(pad);
        var ring = new T.Mesh(new T.TorusGeometry(p[2] - 1.2, 0.16, 6, 40), colorMat(0xf0c341));
        ring.rotation.x = Math.PI / 2;
        ring.position.set(p[0], terrainHeight(p[0], p[1]) + 0.52, p[1]);
        scene.add(ring);
        addBox(scene, p[2] * 1.7, 0.06, 0.5, p[0], terrainHeight(p[0], p[1]) + 0.53, p[1], 0xf0c341);
        addBox(scene, 0.5, 0.06, p[2] * 1.7, p[0], terrainHeight(p[0], p[1]) + 0.53, p[1], 0xf0c341);
      });
      /* service gantry */
      var gx = -70, gz = -68, base = terrainHeight(gx, gz);
      [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].forEach(function (o) {
        addBox(scene, 0.6, 26, 0.6, gx + o[0], base + 13, gz + o[1], 0xd8dde2);
      });
      for (var y = 4; y <= 24; y += 4) {
        addBox(scene, 5, 0.3, 0.3, gx, base + y, gz - 2.2, 0xb9c2c9);
        addBox(scene, 0.3, 0.3, 5, gx - 2.2, base + y, gz, 0xb9c2c9);
      }
      addBox(scene, 5.4, 0.6, 5.4, gx, base + 26.5, gz, 0xd8dde2);
      addBox(scene, 0.35, 6, 0.35, gx, base + 30, gz, 0xe0512f);
      /* service arms reaching out over the pad */
      addBox(scene, 8.4, 0.6, 0.6, gx + 6.4, base + 18, gz, 0xc8ced4);
      addBox(scene, 7.4, 0.6, 0.6, gx + 6, base + 12.5, gz, 0xc8ced4);
      /* fuel spheres and pipes */
      [[-68, -54], [-62, -54]].forEach(function (p) {
        addCyl(scene, 1.1, 1.4, 2.4, 10, p[0], terrainHeight(p[0], p[1]) + 1.2, p[1], 0xdfe3e6);
        var s = new T.Mesh(new T.SphereGeometry(2.6, 16, 12), colorMat(0xf2f4f5, { roughness: 0.55 }));
        s.position.set(p[0], terrainHeight(p[0], p[1]) + 4.8, p[1]);
        s.castShadow = true; scene.add(s);
      });
      /* control room, floodlights */
      addBox(scene, 9, 5, 7, -38, terrainHeight(-38, -56) + 2.5, -56, 0xe9eef1);
      addBox(scene, 9.6, 2.2, 0.4, -38, terrainHeight(-38, -56) + 3.6, -59.5, 0x6aa3c1);
      addBox(scene, 10, 0.35, 8, -38, terrainHeight(-38, -56) + 5.2, -56, 0x476272);
      [[-70, -58], [-46, -58], [-70, -70], [-46, -70]].forEach(function (p) {
        addBox(scene, 0.3, 13, 0.3, p[0], terrainHeight(p[0], p[1]) + 6.5, p[1], 0x93a0ab);
        addBox(scene, 1.6, 1, 1.2, p[0], terrainHeight(p[0], p[1]) + 13.2, p[1], 0xf5f2df);
      });
    })();

    /* ================================================================== */
    /* Vegetation, a small city park and benches                          */
    /* ================================================================== */
    (function green() {
      var trunkGeo = mergeGeos([transformed(new T.CylinderGeometry(0.22, 0.34, 2.6, 6), new T.Matrix4().makeTranslation(0, 1.3, 0))]);
      var crownGeo = whiteColors(mergeGeos([
        transformed(new T.IcosahedronGeometry(1.9, 1), new T.Matrix4().makeTranslation(0, 4, 0)),
        transformed(new T.IcosahedronGeometry(1.3, 1), new T.Matrix4().makeTranslation(1.1, 3.3, 0.4)),
        transformed(new T.IcosahedronGeometry(1.15, 1), new T.Matrix4().makeTranslation(-0.9, 3.5, -0.5))
      ]));
      var trees = [];
      function treeOK(x, z) {
        if (terrainHeight(x, z) < 2.3) return false;
        if (bayAt(x, z) > 0.02) return false;
        if (inReserved(x, z, 1.2)) return false;
        if (roadDist(x, z) < 4.2) return false;
        if (nearSlot(x, z, 4.5)) return false;
        for (var i = 0; i < buildings.length; i++) {
          var b = buildings[i];
          if (Math.abs(x - b.x) < b.w / 2 + 3.4 && Math.abs(z - b.z) < b.d / 2 + 3.4) return false;
        }
        for (var j = 0; j < houses.length; j++) {
          var h = houses[j];
          if (Math.abs(x - h.x) < h.w / 2 + 5 && Math.abs(z - h.z) < h.d / 2 + 5) return false;
        }
        return true;
      }
      /* lines of street trees, then loose groups in the open ground */
      ROADS.forEach(function (r) {
        var len = Math.abs(r.b - r.a);
        var n = Math.floor(len / 16);
        for (var i = 0; i < n; i++) {
          var t = r.a + (i + 0.5) * (len / n);
          for (var side = -1; side <= 1; side += 2) {
            if (rnd() < 0.42) continue;
            var x = r.axis === 'x' ? t : r.at + side * (r.w / 2 + 3.4);
            var z = r.axis === 'x' ? r.at + side * (r.w / 2 + 3.4) : t;
            if (!treeOK(x, z)) continue;
            trees.push({ x: x, z: z, h: terrainHeight(x, z), r: rnd() * 6.28, s: 0.75 + rnd() * 0.5 });
          }
        }
      });
      var placed = 0, tries = 0;
      while (placed < 380 && tries < 12000) {
        tries++;
        var x = (rnd() * 2 - 1) * 88, z = (rnd() * 2 - 1) * 84;
        if (!treeOK(x, z)) continue;
        if (rnd() < 0.35) continue;
        trees.push({ x: x, z: z, h: terrainHeight(x, z), r: rnd() * 6.28, s: 0.7 + rnd() * 0.7 });
        placed++;
      }
      var trunkMat = new T.MeshStandardMaterial({ color: 0x7a5638, roughness: 1 });
      var crownMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true, vertexColors: true });
      instanced(trunkGeo, trunkMat, trees, { cast: true, receive: true });
      var crowns = trees.map(function (t) { return { x: t.x, z: t.z, h: t.h, r: t.r, s: t.s }; });
      instanced(crownGeo, crownMat, crowns, { cast: true, receive: true, tint: { h: 0.27, s: 0.56, l: 0.215, hv: 0.028, lv: 0.055 } });

      /* the little downtown park */
      var px = -24, pz = -24;
      var lawn = new T.Mesh(new T.PlaneGeometry(18, 14).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x83c85e, roughness: 1 }));
      lawn.position.set(px, terrainHeight(px, pz) + 0.14, pz);
      lawn.receiveShadow = true;
      scene.add(lawn);
      addBox(scene, 18, 0.12, 0.9, px, terrainHeight(px, pz) + 0.2, pz, 0xe8e2cf);
      addBox(scene, 0.9, 0.12, 14, px, terrainHeight(px, pz) + 0.2, pz, 0xe8e2cf);
      var fountain = new T.Mesh(new T.CylinderGeometry(2, 2.2, 0.6, 18), colorMat(0xcfd6da));
      fountain.position.set(px, terrainHeight(px, pz) + 0.3, pz);
      scene.add(fountain);
      var fwater = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 0.2, 18), colorMat(0x64c3d8, { roughness: 0.2, metalness: 0.1 }));
      fwater.position.set(px, terrainHeight(px, pz) + 0.62, pz);
      scene.add(fwater);
      /* benches */
      for (var b = 0; b < 4; b++) {
        var bx2 = px + (b % 2 ? 6 : -6), bz2 = pz + (b < 2 ? 4 : -4);
        addBox(scene, 2.4, 0.2, 0.7, bx2, terrainHeight(bx2, bz2) + 0.7, bz2, 0xb98a5c);
        addBox(scene, 2.4, 0.5, 0.16, bx2, terrainHeight(bx2, bz2) + 1, bz2 - 0.3, 0xb98a5c);
      }
      /* bus shelter on the main avenue */
      addBox(scene, 5.4, 0.25, 2.2, -22, terrainHeight(-22, 20.4) + 3, 20.4, 0x9fb4c1);
      addBox(scene, 5.2, 1.4, 0.2, -22, terrainHeight(-22, 20.4) + 2.2, 21.4, 0xbfe2ea, { roughness: 0.2, metalness: 0.3 });
      [-2.4, 2.4].forEach(function (o) { addBox(scene, 0.18, 3, 0.18, -22 + o, terrainHeight(-22, 20.4) + 1.5, 21.2, 0x7c8a96); });
    })();

    /* ================================================================== */
    /* Vehicles                                                            */
    /* ================================================================== */
    var VEH_BASE = { '陸': 5.8, '鉄道': 14, '空': 12, '海': 11.5, '宇宙': 6.6 };
    var byZone = {};
    vehicles.forEach(function (v) {
      var key = ZONE_BY_KEY[v.zone] ? v.zone : 'city';
      (byZone[key] = byZone[key] || []).push(v);
    });
    var loader = new T.TextureLoader();
    var planeGeo = new T.PlaneGeometry(1, 1);
    var contactTex = radialTexture('rgba(20,42,32,0.42)', 'rgba(20,42,32,0)', 64);
    var contactMat = new T.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: 0.85 });
    var vehicleMeshes = [];
    var vehicleByMesh = {};
    var page = {};
    Object.keys(SLOTS).forEach(function (k) { page[k] = 0; });

    function cutoutURL(id) {
      return (window.CUTOUT_DATA && window.CUTOUT_DATA[id]) || ('assets/cutouts/' + id + '.webp');
    }
    function groundFor(zoneKey, x, z) {
      if (zoneKey === 'harbor') return 0.06;
      return terrainHeight(x, z) + 0.06;
    }
    function vehicleWidth(v) {
      var base = VEH_BASE[v.category] || 7;
      return base * (v.size || 1);
    }

    Object.keys(byZone).forEach(function (key) {
      byZone[key].forEach(function (v, idx) {
        var mesh = new T.Mesh(planeGeo, new T.MeshStandardMaterial({
          transparent: true, alphaTest: 0.42, side: T.DoubleSide, roughness: 0.9, metalness: 0,
          color: 0xffffff
        }));
        mesh.userData.vehicle = v;
        mesh.userData.zoneKey = key;
        mesh.userData.baseW = vehicleWidth(v);
        mesh.userData.idx = idx;
        mesh.userData.phase = hash2(idx + 3, key.length) * Math.PI * 2;
        mesh.userData.act = null;
        mesh.visible = false;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        mesh.scale.set(mesh.userData.baseW, mesh.userData.baseW, 1);
        scene.add(mesh);
        vehicleMeshes.push(mesh);
        vehicleByMesh[mesh.uuid] = v;
        loader.load(cutoutURL(v.id), function (tex) {
          tex.encoding = T.sRGBEncoding;
          tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
          var m = mesh.material;
          m.map = tex;
          m.emissive = new T.Color(0xffffff);
          m.emissiveMap = tex;
          m.emissiveIntensity = 0.12;
          m.needsUpdate = true;
          var ar = tex.image && tex.image.width ? tex.image.width / tex.image.height : 1.6;
          var w = mesh.userData.baseW, h = w / ar;
          if (h > w * 3.4) h = w * 3.4;
          mesh.userData.h = h;
          mesh.userData.w = w;
          mesh.scale.set(w, h, 1);
          mesh.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.42 });
          layout();
        }, undefined, function () { /* missing cut-out: stay hidden */ });
      });
    });

    var contacts = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), contactMat, Math.max(1, vehicleMeshes.length));
    contacts.instanceMatrix.setUsage(T.DynamicDrawUsage);
    contacts.frustumCulled = false;
    contacts.renderOrder = 3;
    scene.add(contacts);

    /* place the current page of each district into its slots */
    function layout() {
      var c = new T.Color();
      Object.keys(SLOTS).forEach(function (key) {
        var slots = SLOTS[key], list = byZone[key] || [];
        if (!list.length) return;
        var n = Math.min(slots.length, list.length);
        var start = list.length > slots.length ? (page[key] * slots.length) % list.length : 0;
        for (var i = 0; i < list.length; i++) {
          var v = list[i];
          var mesh = vehicleMeshes.find(function (mm) { return mm.userData.vehicle === v; });
          if (!mesh) continue;
          var si = i - start;
          if (si < 0) si += list.length;
          if (si >= n) { mesh.visible = false; continue; }
          var slot = slots[si];
          var gy = groundFor(key, slot[0], slot[1]);
          var h = mesh.userData.h || mesh.userData.baseW * 0.7;
          mesh.position.set(slot[0], gy + h / 2, slot[1]);
          mesh.userData.baseX = slot[0];
          mesh.userData.baseZ = slot[1];
          mesh.userData.baseY = gy + h / 2;
          mesh.userData.groundY = gy;
          mesh.userData.drift = slot[2] || 'x';
          mesh.userData.slot = si;
          mesh.visible = true;
          var ci = vehicleMeshes.indexOf(mesh);
          var cw = (mesh.userData.w || 4) * 0.95;
          var m = new T.Matrix4().compose(
            new T.Vector3(slot[0], gy + 0.03, slot[1]),
            new T.Quaternion(),
            new T.Vector3(cw, 1, cw * 0.34)
          );
          contacts.setMatrixAt(ci, m);
        }
      });
      contacts.instanceMatrix.needsUpdate = true;
    }

    /* --- district pins (DOM, so names stay crisp at every distance) ---- */
    var pins = [];
    ZONES.forEach(function (zone) {
      var n = (byZone[zone.key] || []).length;
      var el = document.createElement('button');
      el.className = 'p3-pin' + (n ? ' has' : '');
      el.innerHTML = '<b>' + tr(zone.ja, zone.en) + '</b>' + (n ? '<span>' + n + '</span>' : '');
      el.onclick = function (ev) { ev.stopPropagation(); hideCard(); flyToZone(zone.key); };
      host.appendChild(el);
      pins.push({ el: el, zone: zone });
    });

    /* --- camera ------------------------------------------------------- */
    var cam = { az: 0.72, polar: 0.95, dist: 330, tx: 0, ty: 6, tz: 0 };
    var want = { az: cam.az, polar: cam.polar, dist: cam.dist, tx: cam.tx, ty: cam.ty, tz: cam.tz };
    var flying = false, userMoved = false;
    var flyT = 0, flyDur = 1.15, flyFrom = null, flyTo = null;

    function aspect() { return (host.clientWidth || 360) / (host.clientHeight || 640); }
    function fitWidth(widthUnits) {
      var halfV = Math.tan((camera.fov * Math.PI / 180) / 2);
      return (widthUnits / 2) / (halfV * aspect() * 0.94);
    }
    function defaultView() {
      return { az: 0.55, polar: 0.93, dist: clamp(fitWidth(160), 190, 250), tx: 3, ty: 5, tz: -1 };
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
    }
    function flyToZone(key, instant) {
      var z = ZONE_BY_KEY[key];
      if (!z) return;
      userMoved = true;
      var to = {
        az: z.cam.az, polar: z.cam.polar, dist: clamp(z.cam.dist, 40, 460),
        tx: z.x, ty: z.cam.ty === undefined ? 6 : z.cam.ty, tz: z.z
      };
      if (instant) {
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
      var d = defaultView();
      flyFrom = { az: want.az, polar: want.polar, dist: want.dist, tx: want.tx, ty: want.ty, tz: want.tz };
      flyTo = d;
      flyT = 0; flying = true;
    }
    function zoomBy(factor) {
      flying = false;
      userMoved = true;
      want.dist = clamp(want.dist * factor, 34, 520);
    }

    /* --- pointer controls --------------------------------------------- */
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
      el.setPointerCapture && el.setPointerCapture(e.pointerId);
      flying = false;
      userMoved = true;
      setPointer(e);
      if (pCount === 1) {
        dragState = { x: e.clientX, y: e.clientY, moved: 0, t: performance.now() };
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
      var p = pointers[e.pointerId];
      if (pCount >= 2 && pinchState) {
        var ids = Object.keys(pointers);
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchState.d > 0) want.dist = clamp(pinchState.dist * (pinchState.d / Math.max(1, d)), 34, 520);
        var cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        var dx = cx - pinchState.cx, dy = cy - pinchState.cy;
        if (Math.abs(dx) + Math.abs(dy) > 0.5) {
          var scale = want.dist * 0.0017;
          want.tx -= (Math.cos(want.az) * dx + Math.sin(want.az) * dy) * scale;
          want.tz += (Math.sin(want.az) * dx - Math.cos(want.az) * dy) * scale;
          want.tx = clamp(want.tx, -86, 86); want.tz = clamp(want.tz, -86, 86);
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
        want.polar = clamp(want.polar + ddy * 0.0045, 0.3, 1.32);
      }
    });
    function endPointer(e) {
      var wasDrag = dragState;
      var p = pointers[e.pointerId];
      dropPointer(e);
      if (pCount < 2) pinchState = null;
      if (pCount === 0 && wasDrag) {
        var now = performance.now();
        if (wasDrag.moved < 9 && now - wasDrag.t < 520) {
          if (now - lastTap < 330) {
            var hit = groundAt(p);
            if (hit) {
              want.tx = hit.x; want.tz = hit.z; want.ty = hit.y + 2;
              want.dist = clamp(want.dist * 0.55, 34, 520);
            }
            lastTap = 0;
          } else {
            lastTap = now;
            clearTimeout(tapTimer);
            tapTimer = setTimeout(function () { if (lastTap === now) tapAt(p); }, 300);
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

    var raycaster = new T.Raycaster();
    function ndcFrom(p) { return new T.Vector2((p.x / p.w) * 2 - 1, -(p.y / p.h) * 2 + 1); }
    function groundAt(p) {
      raycaster.setFromCamera(ndcFrom(p), camera);
      var hits = raycaster.intersectObject(terrain, false);
      return hits.length ? hits[0].point : null;
    }
    function pickVehicle(p) {
      raycaster.setFromCamera(ndcFrom(p), camera);
      var visible = vehicleMeshes.filter(function (m) { return m.visible; });
      var hits = raycaster.intersectObjects(visible, false);
      if (!hits.length) return null;
      return hits[0].object;
    }
    function tapAt(p) {
      var mesh = pickVehicle(p);
      if (mesh) { select(mesh.userData.vehicle, mesh); return; }
      hideBubble();
    }

    /* --- bubble + card ------------------------------------------------- */
    var bubble = document.createElement('div');
    bubble.className = 'p3-bubble';
    bubble.hidden = true;
    host.appendChild(bubble);
    var bubbleTimer = 0, selected = null;

    var card = document.createElement('div');
    card.className = 'p3-card';
    card.hidden = true;
    card.innerHTML = '<button class="p3-card-close" aria-label="' + tr('閉じる', 'Close') + '">×</button>' +
      '<div class="p3-card-body"><span class="p3-card-photo"><img alt=""></span><div class="p3-card-text"><small></small><strong></strong><p></p><button class="p3-card-book"></button><small class="p3-card-hint"></small></div></div>';
    host.appendChild(card);
    card.querySelector('.p3-card-close').onclick = function () { hideCard(); };
    card.querySelector('.p3-card-book').onclick = function () {
      var b = selected;
      if (b) { hideCard(); onOpenBook(b.id); }
    };

    function escapeHtml(s) {
      return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
    }
    function showBubble(b) {
      bubble.innerHTML = '<b>' + escapeHtml(b.name) + '</b><em>' + escapeHtml(b.job || '') + '</em>';
      bubble.hidden = false;
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(hideBubble, 4800);
    }
    function hideBubble() { bubble.hidden = true; }
    function hideCard() { card.hidden = true; selected = null; }
    function select(b, mesh) {
      selected = b;
      showBubble(b);
      var img = card.querySelector('.p3-card-photo img');
      img.src = cutoutURL(b.id);
      img.alt = b.name;
      card.querySelector('.p3-card-text small').textContent = b.habitat || '';
      card.querySelector('.p3-card-text strong').textContent = b.name;
      card.querySelector('.p3-card-text p').textContent = b.job || '';
      card.querySelector('.p3-card-book').textContent = tr('図鑑で見る', 'View in book');
      card.querySelector('.p3-card-hint').textContent = tr('タップで仕事をします', 'Tap to see it at work');
      card.hidden = false;
      if (mesh) perform(mesh);
      if (opts.onSelect) opts.onSelect(b);
    }
    function placeBubble() {
      if (bubble.hidden || !selected) return;
      var mesh = vehicleMeshes.find(function (mm) { return mm.userData.vehicle === selected; });
      if (!mesh || !mesh.visible) return;
      var sc = project(mesh.position);
      var bw = host.clientWidth || 360, bh = host.clientHeight || 640;
      bubble.style.left = clamp(sc.x, 82, bw - 82) + 'px';
      bubble.style.top = clamp(sc.y - (mesh.userData.h || 4) * 6, 104, bh - 168) + 'px';
      bubble.style.opacity = sc.visible ? '1' : '0';
    }
    function project(v3) {
      var p = v3.clone().project(camera);
      var w = host.clientWidth || 1, h = host.clientHeight || 1;
      return { x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h, visible: p.z < 1 && Math.abs(p.x) < 1.2 && Math.abs(p.y) < 1.2 };
    }

    /* --- one round of work per tap ------------------------------------- */
    var dustTex = radialTexture('rgba(214,201,175,0.95)', 'rgba(214,201,175,0)', 64);
    function perform(mesh) {
      var v = mesh.userData.vehicle;
      if (reduceMotion) return;
      var dur = 2.6;
      if (v.mode === 'rail') dur = 3.2;
      if (v.mode === 'fly') dur = 3.8;
      if (v.mode === 'launch') dur = 3.6;
      if (v.mode === 'sail') dur = 3.4;
      mesh.userData.act = { t: 0, dur: dur, kind: v.mode || 'drive' };
      if (v.mode === 'build' && !mesh.userData.dust) {
        var s = new T.Sprite(new T.SpriteMaterial({ map: dustTex, transparent: true, opacity: 0, depthWrite: false }));
        s.scale.set(6, 4, 1);
        s.position.set(mesh.userData.baseX, mesh.userData.groundY + 1.4, mesh.userData.baseZ);
        scene.add(s);
        mesh.userData.dust = s;
      }
    }

    /* --- animation ------------------------------------------------------ */
    var clock = new T.Clock();
    var rafId = 0, running = true, time = 0, frames = 0;
    var pinVec = new T.Vector3();

    function sizeSigns() {
      var w = host.clientWidth || 360, h = host.clientHeight || 640;
      for (var i = 0; i < pins.length; i++) {
        var pin = pins[i], zone = pin.zone;
        pinVec.set(zone.x, terrainHeight(zone.x, zone.z) + 6, zone.z);
        var d = camera.position.distanceTo(pinVec);
        var sc = project(pinVec);
        var show = sc.visible && d > 150 && sc.x > 34 && sc.x < w - 34 && sc.y > 74 && sc.y < h - 132;
        pin.el.style.opacity = show ? String(clamp((d - 150) / 60, 0, 1)) : '0';
        pin.el.style.pointerEvents = show ? 'auto' : 'none';
        if (show) { pin.el.style.left = sc.x + 'px'; pin.el.style.top = sc.y + 'px'; }
      }
    }

    function animateVehicles(dt) {
      var cp = camera.position;
      for (var i = 0; i < vehicleMeshes.length; i++) {
        var m = vehicleMeshes[i];
        if (!m.visible) continue;
        var u = m.userData;
        var bob = reduceMotion ? 0 : Math.sin(time * 1.1 + u.phase) * 0.06;
        var x = u.baseX, y = u.baseY + bob, z = u.baseZ;
        var tilt = 0;
        if (u.act) {
          var a = u.act;
          a.t += dt;
          var p = clamp(a.t / a.dur, 0, 1);
          var e = Math.sin(Math.PI * p);
          var dirX = u.drift === 'z' ? 0 : 1, dirZ = u.drift === 'z' ? 1 : 0;
          if (a.kind === 'drive' || a.kind === 'bus') {
            x += dirX * e * 9; z += dirZ * e * 6;
          } else if (a.kind === 'emergency') {
            x += dirX * e * 16; z += dirZ * e * 8;
            var blink = Math.sin(time * 26) > 0;
            m.material.emissive.setHex(blink ? 0xff3b2f : 0x2f6cff);
            m.material.emissiveIntensity = 0.85;
          } else if (a.kind === 'rail') {
            x += dirX * e * 22;
          } else if (a.kind === 'sail') {
            z += e * 9; y += (reduceMotion ? 0 : Math.sin(time * 1.6 + u.phase) * 0.35); tilt = Math.sin(time * 1.2 + u.phase) * 0.03;
          } else if (a.kind === 'fly') {
            x += e * 34; z -= e * 4;
            y += Math.pow(Math.sin(Math.PI * Math.min(1, p * 1.1)), 0.8) * 15;
            tilt = -e * 0.12;
          } else if (a.kind === 'hover') {
            x += dirX * e * 9; y += e * 7;
          } else if (a.kind === 'launch') {
            y += Math.pow(p, 1.9) * 46;
            m.material.opacity = p > 0.86 ? Math.max(0, 1 - (p - 0.86) / 0.14) : 1;
            tilt = -0.05 * p;
          } else if (a.kind === 'build') {
            x += Math.sin(p * 42) * 0.28 * (1 - p);
            if (u.dust) {
              u.dust.material.opacity = e * 0.7;
              u.dust.scale.set(4 + e * 7, 2.4 + e * 4, 1);
              u.dust.position.set(u.baseX + dirX * 1.4, u.groundY + 1.2 + e * 1.4, u.baseZ);
            }
          }
          if (a.kind !== 'emergency' && m.material.emissive.getHex() !== 0xffffff) {
            m.material.emissive.setHex(0xffffff);
            m.material.emissiveIntensity = 0.12;
          }
          if (a.t >= a.dur) {
            u.act = null;
            m.material.emissive.setHex(0xffffff);
            m.material.emissiveIntensity = 0.12;
            if (a.kind === 'launch') m.material.opacity = 1;
            if (u.dust) u.dust.material.opacity = 0;
          }
        }
        m.position.set(x, y, z);
        m.rotation.y = Math.atan2(cp.x - x, cp.z - z);
        if (tilt) m.rotation.z = -tilt; else if (!reduceMotion && m.userData.zoneKey === 'harbor') m.rotation.z = Math.sin(time * 0.9 + u.phase) * 0.02;
      }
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
      var k = 1 - Math.exp(-dt * (flying ? 30 : 9));
      cam.az += (want.az - cam.az) * k;
      cam.polar += (want.polar - cam.polar) * k;
      cam.dist += (want.dist - cam.dist) * k;
      cam.tx += (want.tx - cam.tx) * k;
      cam.ty += (want.ty - cam.ty) * k;
      cam.tz += (want.tz - cam.tz) * k;
      applyCamera();

      waterUniforms.uTime.value = time;
      for (var i = 0; i < clouds.length; i++) {
        var c = clouds[i];
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 360) c.position.x = -360;
      }
      animateVehicles(dt);
      sizeSigns();
      placeBubble();
      renderer.render(scene, camera);
    }
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    layout();
    applyCamera();
    frame();

    /* --- resize ---------------------------------------------------------- */
    var ro = null, fitted = false;
    function resize() {
      var w = host.clientWidth || 360, h = host.clientHeight || 640;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (!userMoved && !fitted) {
        fitted = true;
        var d = defaultView();
        cam.az = want.az = d.az; cam.polar = want.polar = d.polar; cam.dist = want.dist = d.dist;
        cam.tx = want.tx = d.tx; cam.ty = want.ty = d.ty; cam.tz = want.tz = d.tz;
        applyCamera();
      }
    }
    if (window.ResizeObserver) { ro = new ResizeObserver(resize); ro.observe(host); }
    else window.addEventListener('resize', resize);

    function onVisibility() { if (document.hidden) { running = false; } else if (!running) { running = true; clock.getDelta(); frame(); } }
    document.addEventListener('visibilitychange', onVisibility);

    /* --- public controller ---------------------------------------------- */
    var api = {
      flyTo: function (key) { hideCard(); flyToZone(key); },
      zoom: zoomBy,
      resetView: resetView,
      resize: resize,
      camera: cam,
      renderer: renderer,
      scene: scene,
      vehicles: vehicleMeshes,
      zones: function () { return ZONES.slice(); },
      cycle: function () {
        var moved = 0;
        Object.keys(SLOTS).forEach(function (key) {
          var list = byZone[key] || [];
          if (list.length > SLOTS[key].length) { page[key] = (page[key] + 1) % Math.ceil(list.length / SLOTS[key].length); moved++; }
        });
        layout();
        return moved;
      },
      screenOf: function (id) {
        var mesh = vehicleMeshes.find(function (m) { return m.userData.vehicle && m.userData.vehicle.id === id && m.visible; });
        if (!mesh) return null;
        var sc = project(mesh.position);
        return { x: sc.x, y: sc.y, visible: sc.visible };
      },
      selectById: function (id) {
        var mesh = vehicleMeshes.find(function (m) { return m.userData.vehicle && m.userData.vehicle.id === id && m.visible; });
        if (mesh) select(mesh.userData.vehicle, mesh);
        return !!mesh;
      },
      debug: function () { return { running: running, flying: flying, flyT: flyT, frames: frames, visible: vehicleMeshes.filter(function (m) { return m.visible; }).length, buildings: buildings.length, houses: houses.length, plots: plots.length }; },
      jumpTo: function (key) { flying = false; flyToZone(key, true); },
      setView: function (v) {
        flying = false;
        ['az', 'polar', 'dist', 'tx', 'ty', 'tz'].forEach(function (k) { if (v[k] !== undefined) { cam[k] = v[k]; want[k] = v[k]; } });
        applyCamera();
      },
      pause: function () { running = false; cancelAnimationFrame(rafId); },
      resume: function () { if (!running) { running = true; clock.getDelta(); frame(); } },
      renderOnce: function () { applyCamera(); animateVehicles(0); sizeSigns(); placeBubble(); renderer.render(scene, camera); },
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
        Object.keys(matCache).forEach(function (kk) { matCache[kk].dispose(); });
        renderer.dispose();
        if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
        if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
        if (card.parentNode) card.parentNode.removeChild(card);
        pins.forEach(function (p) { if (p.el.parentNode) p.el.parentNode.removeChild(p.el); });
      }
    };
    window.__park3d = api;
    return api;
  }

  window.Park3D = {
    mount: mount,
    unmount: function () {
      if (window.__park3d) { try { window.__park3d.dispose(); } catch (e) {} window.__park3d = null; }
    },
    zones: function () { return ZONES.map(function (z) { return { key: z.key, ja: z.ja, en: z.en }; }); },
    available: true
  };
})();
