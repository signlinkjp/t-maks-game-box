/* PENTO DINOS — 3D dinosaur park (Three.js).
 *
 * One island carries the seven habitats as real landforms: the sea with its
 * islands, a marsh, a forest, a wide plain, sand dunes, a smoking volcano and a
 * moonlit grove. The dinosaurs stay the app's 2D cut-outs and stand in their
 * habitat as billboards with a contact shadow, so the collection and the park
 * share exactly the same artwork as the opening and the win screen. The
 * encyclopedia itself uses the real photographs.
 *
 * Controls: one finger orbits, two fingers pan and pinch, +/- buttons dolly,
 * a habitat chip flies the camera to that habitat, a tap on a dinosaur opens
 * its life bubble and card.
 *
 * Units are metres-ish: the island is ~240 across, the sea plane is 900.
 */
(function () {
  'use strict';

  if (typeof window === 'undefined') return;
  if (!window.THREE) {
    window.DinoPark = { mount: function () { return null; }, unmount: function () {}, zones: function () { return []; } };
    return;
  }

  var T = window.THREE;
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;

  /* ------------------------------------------------------------------ */
  /* Habitats                                                            */
  /* ------------------------------------------------------------------ */
  var ZONES = [
    { key: 'sea',      ja: '海',     en: 'Sea',          x: -47, z: -31, r: 15, cam: { az: -2.02, polar: 1.02, dist: 70, ty: 3.5 } },
    { key: 'wetland',  ja: '水辺',   en: 'Wetland',      x: -10, z:  36, r: 13, cam: { az: -0.30, polar: 1.02, dist: 56, ty: 2.5 } },
    { key: 'forest',   ja: '森',     en: 'Forest',       x:  -2, z: -32, r: 15, cam: { az: -2.66, polar: 0.99, dist: 64, ty: 7.0 } },
    { key: 'plains',   ja: '草原',   en: 'Plains',       x:  18, z:  22, r: 14, cam: { az:  0.62, polar: 1.02, dist: 58, ty: 4.5 } },
    { key: 'volcano',  ja: '火山',   en: 'Volcano',      x:  34, z: -24, r: 15, bx: 26, bz: -14, cam: { az: -1.06, polar: 1.02, dist: 104, tx: 30, tz: -18, ty: 9.0 } },
    { key: 'desert',   ja: '砂漠',   en: 'Desert',       x:  45, z:  13, r: 13, cam: { az: -0.50, polar: 1.02, dist: 62, ty: 3.0 } },
    { key: 'night',    ja: '夜',     en: 'Night grove',  x: -30, z:  12, r: 13, cam: { az: 0.34, polar: 0.94, dist: 50, ty: 4.0 } }
  ];
  var ZONE_BY_KEY = {};
  ZONES.forEach(function (z) { ZONE_BY_KEY[z.key] = z; });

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
  function zoneWeight(x, z, zone) { return gauss(x, z, zone.x, zone.z, zone.r * 1.45); }

  /* ------------------------------------------------------------------ */
  /* Terrain height field                                                */
  /* ------------------------------------------------------------------ */
  function islet(x, z, cx, cz, sigma, height) {
    var dx = x - cx, dz = z - cz;
    var d = Math.sqrt(dx * dx + dz * dz) / sigma;
    if (d > 1.35) return 0;
    var edge = smoothstep(1.32, 0.72, d);
    return (height * (0.55 + 0.45 * fbm(x * 0.14 + 4, z * 0.14 - 2))) * edge;
  }

  function terrainHeight(x, z) {
    var r = Math.sqrt(x * x + z * z * 0.92);
    var coast = 1 - smoothstep(42, 61, r + (fbm(x * 0.045 + 11, z * 0.045 - 7) - 0.5) * 12);
    var seabed = -1.1 - 11 * smoothstep(56, 108, r);
    if (coast < 0.001) {
      var off = islet(x, z, -53, -35, 10, 5.4) + islet(x, z, -60, -6, 7, 3.2) + islet(x, z, 55, -42, 8, 4.2) + islet(x, z, 6, 62, 6, 2.6);
      return off > 0.05 ? Math.max(off, seabed) : seabed;
    }
    var h = 1.25 + 1.35 * fbm(x * 0.033 + 3.2, z * 0.033 + 9.1);
    /* mountains: a main peak and two shoulders in the north-east */
    h += (31 * gauss(x, z, 34, -24, 9.2) + 19 * gauss(x, z, 21, -33, 6.5) + 9 * gauss(x, z, 45, -14, 6)) * (0.72 + 0.58 * fbm(x * 0.13 + 4, z * 0.13 - 2));
    /* forest hills, grove, meadow swell, tropical shelf */
    h += 6.2 * gauss(x, z, -2, -32, 15) + 5.2 * gauss(x, z, -30, 12, 12) + 3.4 * gauss(x, z, 18, 22, 14);
    /* marsh basin */
    var wet = gauss(x, z, -10, 36, 11);
    h = lerp(h, -1.5 + 1.2 * fbm(x * 0.13, z * 0.13), wet * 0.92);
    /* tropical sand shelf */
    var trop = gauss(x, z, 44, 12, 12);
    h = lerp(h, 1.35 + 0.55 * fbm(x * 0.09 + 7, z * 0.09 + 2), trop * 0.72);
    /* coastal shelf + beach */
    h = h * coast - 1.0 * (1 - coast);
    h = lerp(seabed, h, smoothstep(0, 0.25, coast));
    return h;
  }

  function terrainNormal(x, z) {
    var e = 0.8;
    var hx = terrainHeight(x + e, z) - terrainHeight(x - e, z);
    var hz = terrainHeight(x, z + e) - terrainHeight(x, z - e);
    return new T.Vector3(-hx, 2 * e, -hz).normalize();
  }

  function dominantZone(x, z) {
    var best = null, bw = 0;
    for (var i = 0; i < ZONES.length; i++) {
      var w = zoneWeight(x, z, ZONES[i]);
      if (w > bw) { bw = w; best = ZONES[i]; }
    }
    return { zone: best, weight: bw };
  }

  /* ------------------------------------------------------------------ */
  /* Renderer / scene                                                    */
  /* ------------------------------------------------------------------ */
  function mount(host, opts) {
    opts = opts || {};
    if (!host) return null;
    var tapTimer = 0, shadowTimers = [];
    var tr = opts.tr || function (ja, en) { return ja; };
    var birds = opts.animals || opts.birds || [];
    var onOpenBook = opts.onOpenBook || function () {};

    var renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(host.clientWidth || 360, host.clientHeight || 640, false);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.domElement.className = 'park3d-canvas';
    renderer.domElement.setAttribute('aria-label', tr('ドラッグで回せるバードパーク', 'Bird park you can drag to turn'));
    host.appendChild(renderer.domElement);

    var scene = new T.Scene();
    var HORIZON = 0xcfe7f2;
    scene.fog = new T.Fog(HORIZON, 165, 620);

    var camera = new T.PerspectiveCamera(58, (host.clientWidth || 360) / (host.clientHeight || 640), 0.5, 1200);

    var sunDir = new T.Vector3(-0.46, 0.62, 0.46).normalize();
    var sunColor = new T.Color(0xfff1d2);

    /* --- lights ------------------------------------------------------ */
    var hemi = new T.HemisphereLight(0xe6f3ff, 0x435c3a, 0.5);
    scene.add(hemi);
    var sun = new T.DirectionalLight(0xffeccc, 1.55);
    sun.position.copy(sunDir).multiplyScalar(150);
    sun.castShadow = true;
    sun.shadow.mapSize.set(host.clientWidth < 700 ? 1024 : 2048, host.clientWidth < 700 ? 1024 : 2048);
    sun.shadow.camera.left = -78;
    sun.shadow.camera.right = 78;
    sun.shadow.camera.top = 78;
    sun.shadow.camera.bottom = -78;
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 300;
    sun.shadow.bias = -0.0009;
    sun.shadow.normalBias = 0.05;
    scene.add(sun);
    scene.add(sun.target);
    var fill = new T.DirectionalLight(0x9fd6ff, 0.22);
    fill.position.set(80, 40, -70);
    scene.add(fill);
    var amb = new T.AmbientLight(0xfff4e6, 0.2);
    scene.add(amb);
    /* the grove keeps a cool moonlit pool of its own */
    var grove = ZONE_BY_KEY.night;
    var groveLight = new T.PointLight(0x9ec8ff, 0.55, 34, 2);
    groveLight.position.set(grove.x, terrainHeight(grove.x, grove.z) + 8, grove.z);
    scene.add(groveLight);

    /* --- procedural textures ----------------------------------------- */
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
        var v = 205 + Math.floor(50 * (fbm(x * 0.09, y * 0.09) - 0.5 + 0.5));
        img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      var tex = new T.CanvasTexture(c);
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      tex.repeat.set(48, 48);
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
        var h = 55 + Math.random() * 68;
        var bend = (Math.random() - 0.5) * 26;
        var grd = g.createLinearGradient(0, 128, 0, 128 - h);
        grd.addColorStop(0, 'rgba(60,110,54,0.98)');
        grd.addColorStop(1, 'rgba(150,200,104,0.95)');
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
        grd.addColorStop(0, 'rgba(255,255,255,0.85)');
        grd.addColorStop(0.6, 'rgba(250,254,255,0.45)');
        grd.addColorStop(1, 'rgba(245,252,255,0)');
        g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      var t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      return t;
    }
    /* --- sky --------------------------------------------------------- */
    var skyUniforms = {
      uZenith: { value: new T.Color(0x3f86c9) },
      uHorizon: { value: new T.Color(0xd7ecf7) },
      uGround: { value: new T.Color(0xa9c6d4) },
      uSunDir: { value: sunDir.clone() },
      uSunColor: { value: new T.Color(0xfff3d0) }
    };
    var sky = new T.Mesh(
      new T.SphereGeometry(600, 32, 20),
      new T.ShaderMaterial({
        side: T.BackSide, depthWrite: false, fog: false, uniforms: skyUniforms,
        vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: [
          'varying vec3 vDir;',
          'uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uGround; uniform vec3 uSunDir; uniform vec3 uSunColor;',
          'void main(){',
          '  vec3 d = normalize(vDir);',
          '  float y = d.y;',
          '  vec3 col = mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.55));',
          '  col = mix(uGround, col, smoothstep(-0.22, 0.03, y));',
          '  float s = max(dot(d, uSunDir), 0.0);',
          '  col += uSunColor * pow(s, 1200.0) * 2.4;',
          '  col += uSunColor * pow(s, 26.0) * 0.30;',
          '  col += uSunColor * pow(s, 5.0) * 0.07;',
          '  gl_FragColor = vec4(col, 1.0);',
          '}'
        ].join('\n')
      })
    );
    sky.frustumCulled = false;
    scene.add(sky);

    /* clouds */
    var cloudTex = cloudTexture();
    var clouds = [];
    var rnd = mulberry32(20261209);
    var cloudCount = 22;
    for (var ci = 0; ci < cloudCount; ci++) {
      var sp = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.42, depthWrite: false, fog: false }));
      var ang = rnd() * Math.PI * 2, rad = ci < 12 ? 120 + rnd() * 190 : 150 + rnd() * 160;
      sp.position.set(Math.cos(ang) * rad, ci < 12 ? 96 + rnd() * 62 : 58 + rnd() * 46, Math.sin(ang) * rad);
      sp.scale.set(54 + rnd() * 46, 20 + rnd() * 14, 1);
      sp.userData.speed = 0.6 + rnd() * 0.8;
      clouds.push(sp); scene.add(sp);
    }

    /* --- terrain ----------------------------------------------------- */
    var SIZE = 240, SEG = 176;
    var geo = new T.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position;
    var colors = new Float32Array(pos.count * 3);
    var cSand = new T.Color(0xe4cf9c), cSandWet = new T.Color(0xc6b184);
    var cGrass = new T.Color(0x74b24c), cGrassDark = new T.Color(0x4f8a3c);
    var cForest = new T.Color(0x3d7a3a), cNight = new T.Color(0x1f3a2e);
    var cRock = new T.Color(0x6e6b62), cSnow = new T.Color(0xf2f6fa), cSnowShade = new T.Color(0xa9c3d8);
    var cMud = new T.Color(0x6e8a55), cDesert = new T.Color(0xdec287);
    var cVolcanoRock = new T.Color(0x5a4a45), cAsh = new T.Color(0x39302f);
    var cSeaFloor = new T.Color(0x27525c), cSeaFloorDeep = new T.Color(0x153b4a);
    var tmpColor = new T.Color();
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), z = pos.getZ(i);
      var h = terrainHeight(x, z);
      pos.setY(i, h);
      var n = terrainNormal(x, z);
      var slope = 1 - n.y;
      var dz = dominantZone(x, z);
      var d = dz.zone ? dz.zone.key : 'plains';
      var w = dz.weight;
      /* base ground colour by habitat */
      tmpColor.copy(cGrass);
      if (d === 'forest') tmpColor.lerp(cForest, 0.75);
      if (d === 'night') tmpColor.lerp(cNight, 1.0);
      if (d === 'volcano') tmpColor.lerp(cVolcanoRock, 0.8);
      if (d === 'desert') tmpColor.lerp(cDesert, 1.0);
      if (d === 'wetland') tmpColor.lerp(cMud, 0.7);
      /* the plain keeps a bright, warm green */
      tmpColor.lerp(cGrass, smoothstep(0.0, 1.0, 1 - w) * 0.25);
      /* beach ring near the water */
      var beach = smoothstep(2.1, 0.7, h) * (1 - smoothstep(0.55, 0.85, slope));
      tmpColor.lerp(h < 0.35 ? cSandWet : cSand, beach);
      if (d === 'desert') tmpColor.lerp(cDesert, smoothstep(4.5, 1.2, h) * 0.85);
      /* rock on steep faces and high ground */
      var rock = smoothstep(0.34, 0.62, slope) * 0.9 + smoothstep(15, 22, h) * 0.55;
      tmpColor.lerp(cRock, clamp(rock, 0, 0.92));
      /* bare rock bands under the snow line */
      if (h > 8) {
        var rocky = smoothstep(8, 15, h) * (0.35 + 0.62 * fbm(x * 0.19 + 2, z * 0.19 - 6));
        tmpColor.lerp(cRock, clamp(rocky, 0, 0.78));
      }
      /* snow above the tree line, dusted by noise */
      var snowLine = 19 + (fbm(x * 0.16, z * 0.16) - 0.5) * 7;
      var snow = smoothstep(snowLine, snowLine + 3.5, h) * (0.55 + 0.75 * fbm(x * 0.23 - 3, z * 0.23 + 5)) * (1 - smoothstep(0.55, 0.8, slope));
      if (snow > 0) {
        var lit = clamp(n.x * sunDir.x + n.y * sunDir.y + n.z * sunDir.z, 0, 1);
        if (d === 'volcano') {
          tmpColor.lerp(cAsh, clamp(snow, 0, 1) * 0.85);
        } else {
          tmpColor.lerp(cSnowShade, clamp(snow, 0, 1) * (1 - lit) * 0.55);
          tmpColor.lerp(cSnow, clamp(snow, 0, 1) * (0.35 + lit * 0.65));
        }
      }
      var variation = 0.9 + 0.2 * fbm(x * 0.21 + 5, z * 0.21 - 3);
      tmpColor.multiplyScalar(variation);
      /* marsh mud */
      if (h < 0.9 && d === 'wetland') tmpColor.lerp(cMud, 0.55);
      /* the sea floor: dark, so the water reads deep instead of showing sand */
      if (h < 0.2) {
        var deep = smoothstep(0.1, 6.5, -h);
        tmpColor.lerp(cSeaFloor, clamp(0.55 + deep * 0.45, 0, 1));
        tmpColor.lerp(cSeaFloorDeep, smoothstep(3.5, 11, -h) * 0.7);
      }
      colors[i * 3] = tmpColor.r; colors[i * 3 + 1] = tmpColor.g; colors[i * 3 + 2] = tmpColor.b;
    }
    geo.setAttribute('color', new T.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    var terrain = new T.Mesh(geo, new T.MeshStandardMaterial({
      vertexColors: true, map: noiseTexture(256), roughness: 0.95, metalness: 0
    }));
    terrain.receiveShadow = true;
    scene.add(terrain);

    /* --- volcano: crater, lava glow and smoke ------------------------- */
    var VOL = ZONE_BY_KEY.volcano;
    var crater = { x: VOL.bx === undefined ? VOL.x : VOL.bx, z: VOL.bz === undefined ? VOL.z : VOL.bz };
    (function () {
      var best = -1e9, bx = crater.x, bz = crater.z;
      for (var a = 0; a < 48; a++) {
        for (var rr = 0; rr < 10; rr++) {
          var ang = a / 48 * Math.PI * 2, rad = rr * 1.5;
          var x = crater.x + Math.cos(ang) * rad, z = crater.z + Math.sin(ang) * rad;
          var h = terrainHeight(x, z);
          if (h > best) { best = h; bx = x; bz = z; }
        }
      }
      crater.x = bx; crater.z = bz; crater.y = best;
    })();
    var lava = new T.Mesh(new T.CircleGeometry(3.4, 30).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: 0xff5a1a }));
    lava.position.set(crater.x, crater.y + 0.4, crater.z);
    scene.add(lava);
    var lavaGlow = new T.Sprite(new T.SpriteMaterial({
      map: radialTexture('rgba(255,150,60,0.9)', 'rgba(255,70,0,0)', 96),
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.9
    }));
    lavaGlow.scale.set(18, 18, 1);
    lavaGlow.position.set(crater.x, crater.y + 2.4, crater.z);
    scene.add(lavaGlow);
    var lavaLight = new T.PointLight(0xff7a2c, 1.7, 48, 2);
    lavaLight.position.set(crater.x, crater.y + 3, crater.z);
    scene.add(lavaLight);
    var smoke = [];
    for (var sm = 0; sm < 7; sm++) {
      var puff = new T.Sprite(new T.SpriteMaterial({
        map: cloudTex, transparent: true, opacity: 0.22, depthWrite: false, color: 0x6b5c57, fog: false
      }));
      var sc = 8 + hash2(sm, 3) * 10;
      puff.scale.set(sc, sc * 0.8, 1);
      puff.position.set(crater.x + (hash2(sm, 7) - 0.5) * 4, crater.y + 4 + sm * 3.2, crater.z + (hash2(sm, 9) - 0.5) * 4);
      puff.userData = { baseY: puff.position.y };
      scene.add(puff);
      smoke.push(puff);
    }

    /* height map for the water shader */
    var HM = 128, HM_MIN = -3, HM_RANGE = 30;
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

    /* --- sea --------------------------------------------------------- */
    var waterUniforms = {
      uTime: { value: 0 },
      uSunDir: { value: sunDir.clone() },
      uSunColor: { value: sunColor.clone() },
      uDeep: { value: new T.Color(0x1b5f7a) },
      uShallow: { value: new T.Color(0x3fb4ad) },
      uSky: { value: new T.Color(0xbfe4f2) },
      uHeight: { value: heightTex },
      uWorld: { value: SIZE },
      uMin: { value: HM_MIN },
      uRange: { value: HM_RANGE },
      uFog: { value: new T.Color(HORIZON) },
      uFogNear: { value: 165 },
      uFogFar: { value: 620 }
    };
    var water = new T.Mesh(
      new T.PlaneGeometry(900, 900, 1, 1).rotateX(-Math.PI / 2),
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
          '  float edge = smoothstep(0.0, 0.09, min(eu.x, eu.y));',
          '  float inMap = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);',
          '  float h = texture2D(uHeight, clamp(uv, 0.002, 0.998)).r * uRange + uMin;',
          '  float depth = mix(12.0, max(0.0, -h), inMap * edge);',
          '  vec2 p = vWorld.xz;',
          '  float w1 = sin(p.x * 0.19 + uTime * 0.85) * cos(p.y * 0.16 + uTime * 0.62);',
          '  float w2 = sin((p.x + p.y) * 0.32 - uTime * 1.15);',
          '  float w3 = vnoise(p * 0.5 + uTime * 0.18) - 0.5;',
          '  float w4 = sin(p.x * 0.61 + p.y * 0.37 + uTime * 1.7);',
          '  vec3 n = normalize(vec3(-0.045 * w1 - 0.028 * w2 + 0.05 * w3 + 0.018 * w4, 1.0, -0.034 * w2 + 0.022 * w1 - 0.018 * w4));',
          '  vec3 v = normalize(cameraPosition - vWorld);',
          '  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);',
          '  vec3 col = mix(uShallow, uDeep, smoothstep(0.35, 3.4, depth));',
          '  col = mix(col, uSky, clamp(fres * 0.7, 0.0, 0.7));',
          '  vec3 hv = normalize(uSunDir + v);',
          '  float spec = pow(max(dot(n, hv), 0.0), 170.0);',
          '  col += uSunColor * spec * 1.9;',
          '  float sparkle = pow(vnoise(p * 2.3 + uTime * 0.5), 20.0) * 0.5;',
          '  col += uSunColor * sparkle * smoothstep(1.4, 5.0, depth);',
          '  float band = smoothstep(0.42, 0.02, depth);',
          '  float foam = band * (0.42 + 0.58 * vnoise(p * 0.85 + vec2(uTime * 0.22, -uTime * 0.17)));',
          '  col = mix(col, vec3(0.97, 1.0, 1.0), clamp(foam * 0.85, 0.0, 0.9));',
          '  float alpha = mix(0.72, 0.97, smoothstep(0.0, 2.2, depth));',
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

    /* distant islands for depth */
    var farMats = [new T.MeshStandardMaterial({ color: 0x5d8f8c, roughness: 1, metalness: 0, flatShading: true }),
                   new T.MeshStandardMaterial({ color: 0x6f9d97, roughness: 1, metalness: 0, flatShading: true }),
                   new T.MeshStandardMaterial({ color: 0x517f80, roughness: 1, metalness: 0, flatShading: true })];
    for (var fi = 0; fi < 7; fi++) {
      var fa = (fi / 7) * Math.PI * 2 + 0.6, fr = 300 + (fi % 3) * 46;
      var fGeo = new T.SphereGeometry(24 + (fi % 3) * 12, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2);
      var fm = new T.Mesh(fGeo, farMats[fi % 3]);
      fm.position.set(Math.cos(fa) * fr, -2, Math.sin(fa) * fr);
      fm.scale.set(1, 0.34 + (fi % 2) * 0.16, 1);
      fm.rotation.y = fa;
      scene.add(fm);
    }

    /* --- shared geometry helpers ------------------------------------- */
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
    function mat(x, y, z, ry, s) {
      var m = new T.Matrix4();
      m.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry || 0, 0)), new T.Vector3(s || 1, s || 1, s || 1));
      return m;
    }

    /* pine: trunk + three cone tiers */
    var pineTrunk = mergeGeos([transformed(new T.CylinderGeometry(0.13, 0.22, 1.2, 6), new T.Matrix4().makeTranslation(0, 0.6, 0))]);
    var pineCrown = whiteColors(mergeGeos([
      transformed(new T.ConeGeometry(1.05, 1.9, 7), new T.Matrix4().makeTranslation(0, 1.55, 0)),
      transformed(new T.ConeGeometry(0.8, 1.6, 7), new T.Matrix4().makeTranslation(0, 2.45, 0)),
      transformed(new T.ConeGeometry(0.52, 1.3, 7), new T.Matrix4().makeTranslation(0, 3.2, 0))
    ]));
    /* broadleaf: trunk + two blob crowns */
    var leafTrunk = mergeGeos([transformed(new T.CylinderGeometry(0.15, 0.24, 1.4, 6), new T.Matrix4().makeTranslation(0, 0.7, 0))]);
    var leafCrown = whiteColors(mergeGeos([
      transformed(new T.IcosahedronGeometry(1.0, 1), new T.Matrix4().makeTranslation(0, 2.05, 0)),
      transformed(new T.IcosahedronGeometry(0.72, 1), new T.Matrix4().makeTranslation(0.62, 1.75, 0.25)),
      transformed(new T.IcosahedronGeometry(0.62, 1), new T.Matrix4().makeTranslation(-0.55, 1.85, -0.3))
    ]));
    /* palm: bent trunk + eight drooping fronds */
    var palmTrunkGeo = new T.CylinderGeometry(0.14, 0.3, 4.2, 6, 10);
    (function bend() {
      var p = palmTrunkGeo.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var y = p.getY(i) + 2.1;
        p.setX(i, p.getX(i) + Math.pow(y / 4.2, 2) * 1.5);
      }
      palmTrunkGeo.computeVertexNormals();
    })();
    var palmTrunk = mergeGeos([transformed(palmTrunkGeo, new T.Matrix4().makeTranslation(0, 2.1, 0))]);
    var frondList = [];
    for (var pf = 0; pf < 9; pf++) {
      var fg = new T.PlaneGeometry(2.5, 0.5, 6, 1);
      fg.rotateX(-Math.PI / 2);
      (function droop(g) {
        var p = g.attributes.position;
        for (var i = 0; i < p.count; i++) {
          var x = p.getX(i) + 1.25;
          p.setY(i, p.getY(i) - Math.pow(x / 2.5, 2) * 1.05);
        }
        g.computeVertexNormals();
      })(fg);
      var m = new T.Matrix4().makeTranslation(1.5, 4.05, 0);
      m.multiply(new T.Matrix4().makeRotationY((pf / 9) * Math.PI * 2));
      m.multiply(new T.Matrix4().makeRotationZ(-0.18));
      frondList.push(transformed(fg, m));
    }
    var palmFronds = whiteColors(mergeGeos(frondList));

    var rockGeo = whiteColors(new T.DodecahedronGeometry(1, 0));
    (function jitter() {
      var p = rockGeo.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var k = 0.82 + hash2(i * 3.1, i * 1.7) * 0.4;
        p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.82, p.getZ(i) * k);
      }
      rockGeo.computeVertexNormals();
    })();

    var grassGeo = mergeGeos([
      transformed(new T.PlaneGeometry(1, 0.85), new T.Matrix4().makeTranslation(0, 0.42, 0)),
      transformed(new T.PlaneGeometry(1, 0.85), new T.Matrix4().makeRotationY(Math.PI / 3)),
      transformed(new T.PlaneGeometry(0.85, 0.7), new T.Matrix4().makeRotationY(-Math.PI / 3))
    ]);
    /* the second/third quads need their own vertical offset */
    (function liftQuads() {
      var p = grassGeo.attributes.position;
      var half = p.count / 3;
      for (var i = half; i < p.count; i++) p.setY(i, p.getY(i) + 0.42);
    })();
    grassGeo.computeVertexNormals();

    /* --- scatter the vegetation -------------------------------------- */
    /* One formula lays out an animal in its habitat; the vegetation scatter
       reads the same positions so trees leave a clearing around each one. */
    function animalPosition(zone, i, n) {
      var cx = zone.bx === undefined ? zone.x : zone.bx;
      var cz = zone.bz === undefined ? zone.z : zone.bz;
      var R = Math.min((zone.r || 13) * 1.12, 3.4 + Math.sqrt(Math.max(1, n)) * 2.15);
      var ang = i * 2.39996 + hash2(i, 31) * 0.5;
      var rad = Math.sqrt((i + 0.55) / n) * R * (0.9 + 0.2 * hash2(i, 17));
      return { x: cx + Math.cos(ang) * rad, z: cz + Math.sin(ang) * rad };
    }
    var clearings = [];
    (function () {
      var byKey = {};
      (birds || []).forEach(function (b) { b.key = b.key || 'plains'; (byKey[b.key] = byKey[b.key] || []).push(b); });
      Object.keys(byKey).forEach(function (key) {
        var zone = ZONE_BY_KEY[key] || ZONE_BY_KEY.plains;
        var list = byKey[key];
        for (var i = 0; i < list.length; i++) clearings.push(animalPosition(zone, i, list.length));
      });
    })();
    function nearAnimal(x, z, r) {
      for (var i = 0; i < clearings.length; i++) {
        var dx = clearings[i].x - x, dz = clearings[i].z - z;
        if (dx * dx + dz * dz < r * r) return true;
      }
      return false;
    }

    function scatter(count, tries, test, out) {
      var placed = 0, attempt = 0;
      while (placed < count && attempt < tries) {
        attempt++;
        var x = (rnd() * 2 - 1) * 66, z = (rnd() * 2 - 1) * 66;
        var h = terrainHeight(x, z);
        var n = terrainNormal(x, z);
        var slope = 1 - n.y;
        var d = dominantZone(x, z);
        var res = test(x, z, h, slope, d);
        if (!res) continue;
        if (res.clear !== false && nearAnimal(x, z, 4.6)) continue;
        out.push({ x: x, z: z, h: h, s: res.s, r: rnd() * Math.PI * 2, c: res.c, kind: d.zone ? d.zone.key : 'plains' });
        placed++;
      }
    }

    var pines = [], leaves = [], palms = [], rocks = [], grass = [], bushes = [], reeds = [], flowers = [];
    scatter(560, 30000, function (x, z, h, slope, d) {
      if (h < 1.1 || slope > 0.55) return null;
      var k = d.zone ? d.zone.key : 'plains';
      var density = 0;
      if (k === 'forest') density = 0.55;
      else if (k === 'night') density = 0.7;
      else if (k === 'volcano') density = h < 14 ? 0.30 : 0.05;
      else if (k === 'plains') density = 0.12;
      else if (k === 'wetland') density = 0.08;
      else if (k === 'desert') density = 0.0;
      if (rnd() > density) return null;
      if (h > 19.5) return null;
      return { s: 0.75 + rnd() * 0.85 };
    }, pines);
    scatter(300, 22000, function (x, z, h, slope, d) {
      if (h < 1.2 || slope > 0.45) return null;
      var k = d.zone ? d.zone.key : 'plains';
      if (k === 'forest' || k === 'plains' || k === 'night') { if (rnd() > 0.55) return null; }
      else if (k === 'desert') { if (rnd() > 0.10) return null; }
      else return null;
      return { s: 0.7 + rnd() * 0.8 };
    }, leaves);
    /* no palms on this island: the desert gets dry scrub, spread by the bushes */
    scatter(22, 4000, function () { return null; }, palms);
    scatter(230, 12000, function (x, z, h, slope) {
      if (h < 0.2 || h > 24) return null;
      if (h < 1.4 && rnd() > 0.4) return null;
      return { s: 0.35 + rnd() * 1.5 };
    }, rocks);
    scatter(2400, 30000, function (x, z, h, slope, d) {
      var k = d.zone ? d.zone.key : 'plains';
      if (h < 1.0 || slope > 0.5 || h > 19) return null;
      var density = k === 'plains' ? 0.95 : k === 'forest' ? 0.4 : k === 'wetland' ? 0.45 : k === 'desert' ? 0.05 : k === 'night' ? 0.16 : 0.06;
      if (rnd() > density) return null;
      return { s: 0.6 + rnd() * 0.9 };
    }, grass);
    scatter(190, 12000, function (x, z, h, slope, d) {
      var k = d.zone ? d.zone.key : 'plains';
      if (h < 1.1 || slope > 0.45) return null;
      if (k === 'desert') { if (rnd() > 0.12) return null; return { s: 0.45 + rnd() * 0.5 }; }
      if (!(k === 'plains' || k === 'forest')) return null;
      if (rnd() > 0.4) return null;
      return { s: 0.5 + rnd() * 0.7 };
    }, bushes);
    scatter(420, 16000, function (x, z, h, slope, d) {
      var k = d.zone ? d.zone.key : 'plains';
      if (k !== 'wetland' || h > 1.8) return null;
      if (h < -0.6) return null;
      return { s: 0.55 + rnd() * 0.8 };
    }, reeds);
    scatter(340, 16000, function (x, z, h, slope, d) {
      var k = d.zone ? d.zone.key : 'plains';
      if (k !== 'plains' || h < 1.2 || slope > 0.35) return null;
      return { s: 0.6 + rnd() * 0.8 };
    }, flowers);

    function instanced(geometry, material, items, opts2) {
      opts2 = opts2 || {};
      if (!items.length) return null;
      var im = new T.InstancedMesh(geometry, material, items.length);
      var c = new T.Color();
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var y = it.h + (opts2.sink || 0);
        im.setMatrixAt(i, mat(it.x, y, it.z, it.r, it.s));
        if (opts2.tint) {
          c.setHSL(opts2.tint.h + (hash2(i, 7) - 0.5) * (opts2.tint.hv || 0.03),
                   opts2.tint.s, opts2.tint.l + (hash2(i, 3) - 0.5) * (opts2.tint.lv || 0.12));
          im.setColorAt(i, c);
        }
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = !!opts2.cast;
      im.receiveShadow = !!opts2.receive;
      im.frustumCulled = false;
      scene.add(im);
      return im;
    }

    var trunkMat = new T.MeshStandardMaterial({ color: 0x6b4a32, roughness: 1, metalness: 0, flatShading: true });
    var pineMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, flatShading: true, vertexColors: true });
    var leafMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0, flatShading: true, vertexColors: true });
    var palmLeafMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0, side: T.DoubleSide, flatShading: true, vertexColors: true });
    var rockMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.98, metalness: 0, flatShading: true, vertexColors: true });
    var bushMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, flatShading: true, vertexColors: true });
    var grassMat = new T.MeshStandardMaterial({ map: bladeTexture(), alphaTest: 0.42, transparent: false, side: T.DoubleSide, roughness: 1, metalness: 0 });
    var flowerGeo = whiteColors(new T.IcosahedronGeometry(0.16, 0));
    var flowerMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0, flatShading: true, vertexColors: true });
    var reedGeo = mergeGeos([transformed(new T.ConeGeometry(0.055, 1.6, 4), new T.Matrix4().makeTranslation(0, 0.8, 0))]);

    /* pines: darkest in the grove, blue-green on the ridge */
    var pineItems = pines.map(function (p) {
      var tint = p.kind === 'night' ? { h: 0.42, s: 0.36, l: 0.1 } : { h: 0.31, s: 0.52, l: 0.155 };
      return { x: p.x, z: p.z, h: p.h, r: p.r, s: p.s, c: tint };
    });
    instanced(pineTrunk, trunkMat, pineItems, { cast: true, receive: true });
    (function () {
      var im = new T.InstancedMesh(pineCrown, pineMat, pineItems.length);
      var c = new T.Color();
      for (var i = 0; i < pineItems.length; i++) {
        var it = pineItems[i];
        im.setMatrixAt(i, mat(it.x, it.h, it.z, it.r, it.s));
        c.setHSL(it.c.h + (hash2(i, 11) - 0.5) * 0.02, it.c.s, it.c.l + (hash2(i, 5) - 0.5) * 0.05);
        im.setColorAt(i, c);
      }
      im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
      scene.add(im);
    })();
    instanced(leafTrunk, trunkMat, leaves.map(function (p) { return { x: p.x, z: p.z, h: p.h, r: p.r, s: p.s }; }), { cast: true, receive: true });
    instanced(leafCrown, leafMat, leaves, { cast: true, receive: true, tint: { h: 0.28, s: 0.48, l: 0.215, hv: 0.04, lv: 0.06 } });
    instanced(palmTrunk, trunkMat, palms, { cast: true, receive: true });
    instanced(palmFronds, palmLeafMat, palms, { cast: true, receive: true, tint: { h: 0.26, s: 0.52, l: 0.225, hv: 0.02, lv: 0.045 } });
    instanced(rockGeo, rockMat, rocks, { cast: true, receive: true, tint: { h: 0.09, s: 0.07, l: 0.4, hv: 0.01, lv: 0.14 } });
    instanced(grassGeo, grassMat, grass, {});
    var dry = bushes.filter(function (b) { return b.kind === 'desert'; });
    var green = bushes.filter(function (b) { return b.kind !== 'desert'; });
    instanced(whiteColors(new T.IcosahedronGeometry(0.75, 1)), bushMat, green, { cast: true, receive: true, tint: { h: 0.27, s: 0.48, l: 0.2, hv: 0.02, lv: 0.05 } });
    if (dry.length) instanced(whiteColors(new T.IcosahedronGeometry(0.55, 1)), bushMat, dry, { cast: true, receive: true, tint: { h: 0.11, s: 0.32, l: 0.34, hv: 0.02, lv: 0.06 } });
    instanced(reedGeo, new T.MeshStandardMaterial({ color: 0x8aa75a, roughness: 1, flatShading: true }), reeds, {});
    instanced(flowerGeo, flowerMat, flowers, { tint: { h: 0.13, s: 0.62, l: 0.6, hv: 0.18, lv: 0.12 } });

    /* --- fireflies in the grove -------------------------------------- */
    var FF = 140;
    var ffGeo = new T.BufferGeometry();
    var ffPos = new Float32Array(FF * 3);
    for (var f = 0; f < FF; f++) {
      var a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 13;
      var fx = grove.x + Math.cos(a) * rr, fz = grove.z + Math.sin(a) * rr;
      ffPos[f * 3] = fx; ffPos[f * 3 + 1] = terrainHeight(fx, fz) + 0.7 + rnd() * 5.4; ffPos[f * 3 + 2] = fz;
    }
    ffGeo.setAttribute('position', new T.BufferAttribute(ffPos, 3));
    ffGeo.userData.base = ffPos.slice();
    var fireflies = new T.Points(ffGeo, new T.PointsMaterial({
      map: radialTexture('rgba(255,247,190,1)', 'rgba(255,220,120,0)', 64),
      size: 0.9, sizeAttenuation: true, transparent: true, depthWrite: false,
      blending: T.AdditiveBlending, opacity: 0.95
    }));
    scene.add(fireflies);

    /* --- habitat pins (DOM, so the names stay crisp at every zoom) ------ */
    var pins = [];
    function makePins() {
      ZONES.forEach(function (zone) {
        var n = birdsByZone(zone.key).length;
        var el = document.createElement('button');
        el.className = 'p3-pin' + (n ? ' has' : '');
        el.innerHTML = '<b>' + tr(zone.ja, zone.en) + '</b>';
        el.onclick = function (ev) { ev.stopPropagation(); hideCard(); flyToZone(zone.key); };
        host.appendChild(el);
        pins.push({ el: el, zone: zone });
      });
    }

    /* --- birds -------------------------------------------------------- */
    var birdsByKey = {};
    function birdsByZone(key) { return birdsByKey[key] || []; }
    var loader = new T.TextureLoader();
    var birdMeshes = [];
    var birdByMesh = {};
    var planeGeo = new T.PlaneGeometry(1, 1);
    var contactTex = radialTexture('rgba(17,48,37,0.5)', 'rgba(17,48,37,0)', 64);
    var contactMat = new T.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: 0.9 });

    function cutoutURL(id) {
      return (window.CUTOUT_DATA && window.CUTOUT_DATA[id]) || ('assets/cutouts/' + id + '.webp');
    }
    function photoURL(id) {
      return (window.PHOTO_DATA && window.PHOTO_DATA[id]) || ('assets/photos/' + id + '.webp');
    }

    /* lay one habitat's animals out with the shared spiral formula */
    function placeZone(zone, list) {
      var n = list.length;
      var cx = zone.bx === undefined ? zone.x : zone.bx;
      var cz = zone.bz === undefined ? zone.z : zone.bz;
      for (var i = 0; i < n; i++) {
        var p = animalPosition(zone, i, n);
        var x = p.x, z = p.z;
        var h = terrainHeight(x, z);
        if (zone.key === 'sea' && h < 0.4) {
          /* marine animals swim: the cut-out sits half in the water */
          list[i].position.set(x, 0.1 + list[i].userData.halfH * 0.2, z);
        } else {
          if (h < 0.7) { x = lerp(x, cx, 0.35); z = lerp(z, cz, 0.35); h = terrainHeight(x, z); }
          list[i].position.set(x, Math.max(h, terrainHeight(cx, cz) - 2) + list[i].userData.halfH, z);
        }
        list[i].userData.baseY = list[i].position.y;
        list[i].userData.phase = hash2(i, 53) * Math.PI * 2;
        list[i].userData.ring = 0;
      }
    }

    var instant = birds.slice();
    instant.forEach(function (b) { b.key = b.key || 'plains'; });
    instant.forEach(function (b) { (birdsByKey[b.key] = birdsByKey[b.key] || []).push(b); });

    makePins();

    instant.forEach(function (b, i) {
      var zone = ZONE_BY_KEY[b.key] || ZONE_BY_KEY.meadow;
      var list = birdsByZone(zone.key);
      b.slotIndex = list.indexOf(b);
      b.zone = zone;
    });
    Object.keys(birdsByKey).forEach(function (key) {
      var zone = ZONE_BY_KEY[key];
      var list = birdsByKey[key];
      var meshes = [];
      list.forEach(function (b) {
        var halfH = clamp(1.7 + (b.bodyLength || b.length || 6) / 6, 2.0, 6.4) * (b.key === 'sea' ? 0.78 : 1);
        var mesh = new T.Mesh(planeGeo, new T.MeshStandardMaterial({
          transparent: true, alphaTest: 0.4, side: T.DoubleSide, roughness: 0.9, metalness: 0,
          color: 0xffffff
        }));
        mesh.userData.bird = b;
        mesh.userData.halfH = halfH;
        mesh.scale.set(halfH * 0.9, halfH, 1);
        mesh.castShadow = true;
        mesh.receiveShadow = false;
        mesh.visible = false;
        scene.add(mesh);
        birdMeshes.push(mesh);
        birdByMesh[mesh.uuid] = b;
        meshes.push(mesh);
        loader.load(cutoutURL(b.id), function (tex) {
          tex.encoding = T.sRGBEncoding;
          tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
          var m = mesh.material;
          m.map = tex;
          m.emissive = new T.Color(0xffffff);
          m.emissiveMap = tex;
          m.emissiveIntensity = 0.16;
          m.needsUpdate = true;
          mesh.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.4 });
          mesh.visible = true;
          var ar = tex.image && tex.image.width ? tex.image.width / tex.image.height : 1;
          mesh.scale.set(halfH * 2 * ar, halfH * 2, 1);
          mesh.userData.halfW = halfH * ar;
          fitContact(mesh);
        }, undefined, function () { /* missing cut-out: stay hidden */ });
      });
      placeZone(zone, meshes);
    });

    /* contact shadows */
    var contacts = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), contactMat, Math.max(1, birdMeshes.length));
    contacts.instanceMatrix.setUsage(T.DynamicDrawUsage);
    contacts.frustumCulled = false;
    contacts.renderOrder = 3;
    scene.add(contacts);
    function fitContact(mesh) {
      var i = birdMeshes.indexOf(mesh);
      if (i < 0) return;
      var w = (mesh.userData.halfW || 1) * 2.1;
      var m = new T.Matrix4().compose(
        new T.Vector3(mesh.position.x, terrainHeight(mesh.position.x, mesh.position.z) + 0.05, mesh.position.z),
        new T.Quaternion(),
        new T.Vector3(w, 1, w * 0.55)
      );
      contacts.setMatrixAt(i, m);
      contacts.instanceMatrix.needsUpdate = true;
    }

    /* --- camera rig ---------------------------------------------------- */
    var cam = { az: 0.62, polar: 0.96, dist: 210, tx: 0, ty: 4, tz: 0 };
    var want = { az: cam.az, polar: cam.polar, dist: cam.dist, tx: cam.tx, ty: cam.ty, tz: cam.tz };
    var flying = false;
    var userMoved = false;
    var flyT = 0, flyDur = 1.1, flyFrom = null, flyTo = null;

    function aspect() { return (host.clientWidth || 360) / (host.clientHeight || 640); }
    function fitWidth(widthUnits) {
      var halfV = Math.tan((camera.fov * Math.PI / 180) / 2);
      return (widthUnits / 2) / (halfV * aspect() * 0.94);
    }
    function defaultView() {
      return { az: 0.62, polar: 0.9, dist: fitWidth(112), tx: 0, ty: 6, tz: 0 };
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
      var tx = z.cam.tx === undefined ? z.x : z.cam.tx;
      var tz = z.cam.tz === undefined ? z.z : z.cam.tz;
      var h = terrainHeight(tx, tz);
      var to = { az: z.cam.az, polar: z.cam.polar, dist: z.cam.dist, tx: tx, ty: z.cam.ty === undefined ? h + 3.5 : z.cam.ty, tz: tz };
      if (instant) {
        cam.az = want.az = to.az; cam.polar = want.polar = to.polar; cam.dist = want.dist = to.dist;
        cam.tx = want.tx = to.tx; cam.ty = want.ty = to.ty; cam.tz = want.tz = to.tz;
        flying = false;
        return;
      }
      flyFrom = { az: want.az, polar: want.polar, dist: want.dist, tx: want.tx, ty: want.ty, tz: want.tz };
      /* shortest way round */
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
      flyTo = { az: d.az, polar: d.polar, dist: d.dist, tx: d.tx, ty: d.ty, tz: d.tz };
      flyT = 0; flying = true;
    }
    function zoomBy(factor) {
      flying = false;
      userMoved = true;
      want.dist = clamp(want.dist * factor, 18, 380);
    }

    /* --- pointer controls ---------------------------------------------- */
    var el = renderer.domElement;
    el.style.touchAction = 'none';
    var pointers = {};
    var pCount = 0;
    var dragState = null;
    var pinchState = null;
    var lastTap = 0;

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
      try { el.setPointerCapture && el.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or lost pointer */ }
      flying = false;
      userMoved = true;
      setPointer(e);
      if (pCount === 1) {
        dragState = { x: e.clientX, y: e.clientY, moved: 0, t: performance.now() };
        pinchState = null;
      } else if (pCount === 2) {
        var ids = Object.keys(pointers);
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinchState = {
          d: Math.hypot(a.x - b.x, a.y - b.y),
          cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, dist: want.dist
        };
        dragState = null;
      }
    });
    el.addEventListener('pointermove', function (e) {
      if (!pointers[e.pointerId]) return;
      var prev = pointers[e.pointerId];
      setPointer(e);
      var p = pointers[e.pointerId];
      if (pCount >= 2 && pinchState) {
        var ids = Object.keys(pointers);
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchState.d > 0) want.dist = clamp(pinchState.dist * (pinchState.d / Math.max(1, d)), 18, 380);
        var cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        var dx = cx - pinchState.cx, dy = cy - pinchState.cy;
        if (Math.abs(dx) + Math.abs(dy) > 0.5) {
          var scale = want.dist * 0.0016;
          var sinA = Math.sin(want.az), cosA = Math.cos(want.az);
          /* right vector on the ground plane */
          want.tx -= (Math.cos(want.az) * dx + Math.sin(want.az) * dy) * scale;
          want.tz += (Math.sin(want.az) * dx - Math.cos(want.az) * dy) * scale;
          want.tx = clamp(want.tx, -62, 62); want.tz = clamp(want.tz, -62, 62);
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
        want.polar = clamp(want.polar + ddy * 0.0045, 0.28, 1.36);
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
          if (now - lastTap < 320) {
            /* double tap: dive toward the ground under the finger */
            var hit = groundAt(p);
            if (hit) {
              want.tx = hit.x; want.tz = hit.z; want.ty = hit.y + 2;
              want.dist = clamp(want.dist * 0.55, 18, 380);
            }
            lastTap = 0;
          } else {
            lastTap = now;
            clearTimeout(tapTimer);
            tapTimer = setTimeout(function () {
              if (lastTap === now) tapAt(p);
            }, 300);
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
    function tapAt(p) {
      raycaster.setFromCamera(ndcFrom(p), camera);
      var hits = raycaster.intersectObjects(birdMeshes.filter(function (m) { return m.visible; }), false);
      if (hits.length) {
        var b = hits[0].object.userData.bird;
        select(b, hits[0].object);
        return;
      }
      hideBubble();
    }

    /* --- bubble + card -------------------------------------------------- */
    var bubble = document.createElement('div');
    bubble.className = 'p3-bubble';
    bubble.hidden = true;
    host.appendChild(bubble);
    var bubbleTimer = 0;
    var selected = null;

    var card = document.createElement('div');
    card.className = 'p3-card';
    card.hidden = true;
    card.innerHTML = '<button class="p3-card-close" aria-label="' + tr('閉じる', 'Close') + '">×</button>' +
      '<div class="p3-card-body"><img class="p3-card-photo" alt=""><div class="p3-card-text"><small></small><strong></strong><p></p><button class="p3-card-book"></button><small class="p3-card-hint"></small></div></div>';
    host.appendChild(card);
    card.querySelector('.p3-card-close').onclick = function () { hideCard(); };
    card.querySelector('.p3-card-book').onclick = function () {
      var b = selected;
      if (b) { hideCard(); onOpenBook(b.id); }
    };

    function showBubble(b) {
      bubble.innerHTML = '<b>' + escapeHtml(b.name) + '</b><em>' + escapeHtml(b.job || '') + '</em>';
      bubble.hidden = false;
      bubble.classList.add('on');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(hideBubble, 4600);
    }
    function hideBubble() {
      bubble.classList.remove('on');
      bubble.hidden = true;
    }
    function hideCard() { card.hidden = true; selected = null; }
    function escapeHtml(s) {
      return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
    }
    function select(b, mesh) {
      selected = b;
      showBubble(b);
      card.querySelector('.p3-card-photo').src = photoURL(b.id);
      card.querySelector('.p3-card-photo').alt = b.name;
      card.querySelector('small').textContent = b.habitat || '';
      card.querySelector('strong').textContent = b.name;
      card.querySelector('p').textContent = b.job || '';
      card.querySelector('.p3-card-book').textContent = tr('図鑑で見る', 'View in book');
      card.querySelector('.p3-card-hint').textContent = b.scientific || '';
      card.hidden = false;
      if (opts.onSelect) opts.onSelect(b);
      /* a soft hop so the tapped bird answers */
      if (mesh) mesh.userData.hop = 1;
    }
    function placeBubble() {
      if (bubble.hidden || !selected) return;
      var mesh = birdMeshes.find(function (mm) { return mm.userData.bird === selected; });
      if (!mesh) return;
      var sc = project(mesh.position);
      var bw = host.clientWidth || 360, bh = host.clientHeight || 640;
      bubble.style.left = clamp(sc.x, 78, bw - 78) + 'px';
      bubble.style.top = clamp(sc.y - 14, 108, bh - 172) + 'px';
      bubble.style.opacity = sc.visible ? '1' : '0';
    }
    function project(v3) {
      var p = v3.clone().project(camera);
      var w = host.clientWidth || 1, h = host.clientHeight || 1;
      return { x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h, visible: p.z < 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1 };
    }

    /* --- animation ------------------------------------------------------ */
    var clock = new T.Clock();
    var rafId = 0;
    var running = true;
    var time = 0;
    var frames = 0;

    function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

    var pinVec = new T.Vector3();
    function sizeSigns() {
      var w = host.clientWidth || 360, h = host.clientHeight || 640;
      for (var si = 0; si < pins.length; si++) {
        var pin = pins[si], zone = pin.zone;
        pinVec.set(zone.x, terrainHeight(zone.x, zone.z) + 7, zone.z);
        var d = camera.position.distanceTo(pinVec);
        var sc = project(pinVec);
        var show = sc.visible && d > 120 && sc.x > 30 && sc.x < w - 30 && sc.y > 80 && sc.y < h - 140;
        pin.el.style.opacity = show ? String(clamp((d - 120) / 60, 0, 1)) : '0';
        pin.el.style.pointerEvents = show ? 'auto' : 'none';
        if (show) { pin.el.style.left = sc.x + 'px'; pin.el.style.top = sc.y + 'px'; }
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
      skyUniforms.uTime && (skyUniforms.uTime.value = time);

      for (var i = 0; i < clouds.length; i++) {
        var c = clouds[i];
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 320) c.position.x = -320;
      }

      for (var si2 = 0; si2 < smoke.length; si2++) {
        var puff2 = smoke[si2];
        puff2.position.y += dt * 1.15;
        puff2.position.x += Math.sin(time * 0.3 + si2) * dt * 0.4;
        var rise = (puff2.position.y - puff2.userData.baseY) / 24;
        puff2.material.opacity = 0.22 * Math.max(0, 1 - rise);
        if (rise >= 1) puff2.position.y = puff2.userData.baseY;
      }

      /* birds breathe, hop and turn to the camera */
      var cp = camera.position;
      for (var bi = 0; bi < birdMeshes.length; bi++) {
        var m = birdMeshes[bi];
        if (!m.visible) continue;
        var u = m.userData;
        if (u.hop === undefined) u.hop = 0;
        if (u.hop > 0) u.hop = Math.max(0, u.hop - dt * 1.1);
        var bob = Math.sin(time * 1.35 + u.phase) * 0.09 + Math.sin(u.hop * Math.PI) * 0.85;
        m.position.y = u.baseY + bob;
        m.rotation.y = Math.atan2(cp.x - m.position.x, cp.z - m.position.z);
      }
      sizeSigns();

      /* fireflies drift */
      var fp = fireflies.geometry.attributes.position;
      var base = fireflies.geometry.userData.base;
      for (var fi2 = 0; fi2 < fp.count; fi2++) {
        fp.array[fi2 * 3] = base[fi2 * 3] + Math.sin(time * 0.5 + fi2) * 0.7;
        fp.array[fi2 * 3 + 1] = base[fi2 * 3 + 1] + Math.sin(time * 0.8 + fi2 * 1.7) * 0.45;
        fp.array[fi2 * 3 + 2] = base[fi2 * 3 + 2] + Math.cos(time * 0.42 + fi2 * 0.9) * 0.7;
      }
      fp.needsUpdate = true;

      placeBubble();

      renderer.render(scene, camera);
    }
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    shadowTimers.push(setTimeout(function () { renderer.shadowMap.needsUpdate = true; }, 2500));
    shadowTimers.push(setTimeout(function () { renderer.shadowMap.needsUpdate = true; }, 6000));
    applyCamera();
    frame();

    /* --- resize ---------------------------------------------------------- */
    var ro = null;
    function resize() {
      var w = host.clientWidth || 360, h = host.clientHeight || 640;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      /* before the first touch, keep the whole island fitted as the layout settles */
      if (!userMoved) {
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
      birds: birdMeshes,
      zones: function () { return ZONES.slice(); },
      screenOf: function (id) {
        var mesh = birdMeshes.find(function (m) { return m.userData.bird && m.userData.bird.id === id; });
        if (!mesh) return null;
        var sc = project(mesh.position);
        return { x: sc.x, y: sc.y, visible: sc.visible };
      },
      selectById: function (id) {
        var mesh = birdMeshes.find(function (m) { return m.userData.bird && m.userData.bird.id === id; });
        if (mesh) select(mesh.userData.bird, mesh);
      },
      debug: function () { return { running: running, flying: flying, flyT: flyT, frames: frames, dt: clock.getDelta() }; },
      jumpTo: function (key) { flying = false; flyToZone(key, true); },
      pause: function () { running = false; cancelAnimationFrame(rafId); },
      renderOnce: function () {
        applyCamera(); sizeSigns(); placeBubble();
        var cp = camera.position;
        birdMeshes.forEach(function (m) { if (m.visible) m.rotation.y = Math.atan2(cp.x - m.position.x, cp.z - m.position.z); });
        renderer.render(scene, camera);
      },
      resume: function () { if (!running) { running = true; clock.getDelta(); frame(); } },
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
        renderer.dispose();
        if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
        if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
        if (card.parentNode) card.parentNode.removeChild(card);
      }
    };
    window.__park3d = api;
    return api;
  }

  window.DinoPark = {
    mount: mount,
    unmount: function () {
      if (window.__park3d) { try { window.__park3d.dispose(); } catch (e) {} window.__park3d = null; }
    },
    zones: function () { return ZONES.map(function (z) { return { key: z.key, ja: z.ja, en: z.en }; }); }
  };
})();
