/* 雨夜便利店 · 街角  ——  三渲二微缩场景 */
(function () {
  'use strict';
  var T = window.THREE;
  if (!T) return;
  var PI = Math.PI, TAU = PI * 2;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var JP = '"Yu Gothic UI","Yu Gothic","Hiragino Kaku Gothic ProN","Meiryo","Noto Sans JP","MS PGothic",sans-serif';

  /* ================= 基础常量 ================= */
  var WALK = 0.26;                       // 人行道标高
  var SX0 = -6.0, SX1 = 2.0;             // 便利店外轮廓
  var SZ0 = -7.4, SZ1 = 1.8;
  var H1 = 3.30, H2 = 5.55, H3 = 5.86;   // 一层顶 / 二层顶 / 女儿墙
  var CURB_Z = 5.2, CURB_X = 5.2;        // 路缘
  var AX = -8.65;                        // 小巷左墙（邻栋右墙）

  /* ================= 渲染器 ================= */
  var host = document.getElementById('app');
  if (T.ColorManagement) {
    if ('legacyMode' in T.ColorManagement) T.ColorManagement.legacyMode = false;
    T.ColorManagement.enabled = true;
  }
  var renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  if ('outputEncoding' in renderer) renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.NoToneMapping;
  renderer.toneMappingExposure = 1.0;
  host.appendChild(renderer.domElement);

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.5, 220);
  var world = new T.Group();
  scene.add(world);

  /* ================= 天空 ================= */
  var skyMat = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: {
      cTop: { value: new T.Color(0x080c16) },
      cMid: { value: new T.Color(0x121b30) },
      cBot: { value: new T.Color(0x2a3750) },
      cGlow: { value: new T.Color(0x3b4a66) },
      uStars: { value: 1.0 }
    },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: [
      'uniform vec3 cTop; uniform vec3 cMid; uniform vec3 cBot; uniform vec3 cGlow; uniform float uStars;',
      'varying vec3 vP;',
      'float h21(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }',
      'void main(){',
      '  float h = vP.y;',
      '  vec3 c = mix(cBot, cMid, smoothstep(-0.25, 0.10, h));',
      '  c = mix(c, cTop, smoothstep(0.06, 0.75, h));',
      '  float g = smoothstep(0.30, -0.02, length(vP.xz));',
      '  c += cGlow * g * 0.22;',
      '  if (uStars > 0.001) {',
      '    vec3 d = normalize(vP);',
      '    vec3 cell = floor(d * 150.0);',
      '    float r = h21(cell);',
      '    vec3 f = fract(d * 150.0) - 0.5;',
      '    float core = smoothstep(0.55, 0.17, length(f));',
      '    float tw = 0.65 + 0.35 * h21(cell + 7.0);',
      '    c += vec3(0.88, 0.94, 1.0) * step(0.986, r) * core * tw * uStars;',
      '  }',
      '  gl_FragColor = vec4(c, 1.0);',
      '}'
    ].join('\n')
  });
  scene.add(new T.Mesh(new T.SphereGeometry(100, 28, 18), skyMat));

  /* ================= 光 ================= */
  var hemi = new T.HemisphereLight(0x4d6394, 0x191420, 0.46);
  scene.add(hemi);
  var amb = new T.AmbientLight(0x2c3654, 0.24);
  scene.add(amb);

  var moon = new T.DirectionalLight(0xa9bdf2, 0.42);
  moon.position.set(-17, 21, 12);
  moon.castShadow = true;
  moon.shadow.mapSize.width = 2048;
  moon.shadow.mapSize.height = 2048;
  var scm = moon.shadow.camera;
  scm.left = -16; scm.right = 16; scm.top = 16; scm.bottom = -16; scm.near = 2; scm.far = 74;
  moon.shadow.bias = -0.0006;
  moon.shadow.normalBias = 0.022;
  scene.add(moon);
  var fill = new T.DirectionalLight(0x6f8fc8, 0.16);
  fill.position.set(14, 9, -16);
  scene.add(fill);

  var INDOOR = [], OUTDOOR = [];
  function pt(c, i, d, x, y, z) {
    var l = new T.PointLight(c, i, d, 1.35);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  }
  INDOOR.push(pt(0xffdcb2, 1.95, 5.4, -3.30, 2.28, 0.70));   // 店内·入口左
  INDOOR.push(pt(0xffdcb2, 1.85, 5.2, -0.70, 2.28, 0.30));   // 店内·入口右
  INDOOR.push(pt(0xffdcb2, 1.80, 5.2, -3.90, 2.28, -2.40));  // 店内·中左
  INDOOR.push(pt(0xffdcb2, 1.80, 5.2, -0.90, 2.28, -3.10));  // 店内·中右
  INDOOR.push(pt(0xffdcb2, 1.75, 5.0, -4.20, 2.28, -5.90));  // 店内·后左
  INDOOR.push(pt(0xffdcb2, 1.75, 5.0, -1.30, 2.28, -6.30));  // 店内·后右
  for (var li = 0; li < INDOOR.length; li++) INDOOR[li].userData.base = INDOOR[li].intensity;
  OUTDOOR.push(pt(0xffc78d, 0.55, 4.5, -2.8, 2.95, 2.6));   // 雨棚
  OUTDOOR.push(pt(0xfff3e2, 0.62, 5, 3.3, 1.25, -3.0));     // 自动售货机
  OUTDOOR.push(pt(0xffc98a, 1.25, 12, 4.72, 4.5, -7.4));    // 路灯
  OUTDOOR.push(pt(0xff5f9e, 0.68, 5.5, -7.7, 2.35, 0.7));   // 小巷霓虹
  for (var oi = 0; oi < OUTDOOR.length; oi++) OUTDOOR[oi].userData.base = OUTDOOR[oi].intensity;

  /* ================= 贴图 ================= */
  function cvs(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function toTex(c, rx, ry) {
    var t = new T.CanvasTexture(c);
    t.anisotropy = 8;
    if ('colorSpace' in t) { t.colorSpace = T.SRGBColorSpace; } else { t.encoding = T.sRGBEncoding; }
    if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry || rx); }
    return t;
  }

  /* 沥青噪点 */
  var asphaltTex = (function () {
    var c = cvs(256, 256), g = c.getContext('2d');
    g.fillStyle = '#f2f4f8'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 5200; i++) {
      var v = 150 + Math.random() * 105 | 0;
      g.fillStyle = 'rgba(' + v + ',' + v + ',' + (v + 6) + ',' + (0.25 + Math.random() * 0.5).toFixed(2) + ')';
      var s = Math.random() * 2.2 + 0.6;
      g.fillRect(Math.random() * 256, Math.random() * 256, s, s);
    }
    return toTex(c, 7);
  })();

  /* 人行道铺装 */
  var paveTex = (function () {
    var c = cvs(256, 256), g = c.getContext('2d');
    g.fillStyle = '#eef1f6'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 2600; i++) {
      var v = 195 + Math.random() * 60 | 0;
      g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.45)';
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    g.strokeStyle = 'rgba(120,132,152,0.55)'; g.lineWidth = 2;
    for (var k = 0; k <= 4; k++) {
      g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke();
      g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke();
    }
    return toTex(c, 9);
  })();

  /* 柔和径向（加色发光） */
  var softTex = (function () {
    var c = cvs(128, 128), g = c.getContext('2d');
    var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.22, 'rgba(255,255,255,0.72)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0.22)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return toTex(c);
  })();

  /* 灰度径向（alphaMap） */
  var grayTex = (function () {
    var c = cvs(128, 128), g = c.getContext('2d');
    var gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.55, '#cfcfcf');
    gr.addColorStop(1, '#000000');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return toTex(c);
  })();

  /* 海报 */
  var posterTex = (function () {
    var c = cvs(256, 384), g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 384);
    gr.addColorStop(0, '#1b2f5c'); gr.addColorStop(1, '#4a2a5e');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
    g.fillStyle = '#f6e2a8'; g.beginPath(); g.arc(180, 96, 46, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.14)';
    for (var i = 0; i < 8; i++) g.fillRect(0, 210 + i * 12, 256, 4);
    g.fillStyle = '#e2543d'; g.fillRect(0, 0, 256, 46);
    g.fillStyle = '#fff'; g.font = '800 34px ' + JP;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('夏祭り', 128, 24);
    g.fillStyle = '#fff'; g.font = '700 30px ' + JP;
    g.fillText('八月二十日', 128, 296);
    g.font = '500 20px ' + JP; g.fillStyle = '#c9c2e2';
    g.fillText('星見町 商店街', 128, 336);
    return toTex(c);
  })();

  /* 店内地面砖 */
  var floorTex = (function () {
    var c = cvs(256, 256), g = c.getContext('2d');
    g.fillStyle = '#f6f2e9'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 1400; i++) {
      var v = 208 + Math.random() * 46 | 0;
      g.fillStyle = 'rgba(' + v + ',' + (v - 4) + ',' + (v - 12) + ',0.5)';
      g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
    }
    g.strokeStyle = 'rgba(152,144,128,0.5)'; g.lineWidth = 2;
    for (var k = 0; k <= 4; k++) {
      g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke();
      g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke();
    }
    return toTex(c, 3, 2);
  })();

  /* 悬挂导视牌 */
  var aisleTex = (function () {
    var c = cvs(512, 160), g = c.getContext('2d');
    g.fillStyle = '#125a52'; g.fillRect(0, 0, 512, 160);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 74px ' + JP; g.fillText('飲料・お酒', 256, 78);
    g.fillStyle = '#f0c04a'; g.fillRect(0, 148, 512, 12);
    return toTex(c);
  })();

  /* 湿路面噪声蒙版 */
  var wetTex = (function () {
    var c = cvs(512, 512), g = c.getContext('2d');
    g.fillStyle = '#000000'; g.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 90; i++) {
      var x = Math.random() * 512, y = Math.random() * 512, r = 40 + Math.random() * 120;
      var gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,' + (0.08 + Math.random() * 0.26).toFixed(2) + ')');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,0.30)'; g.fillRect(0, 0, 512, 512);
    return toTex(c);
  })();

  /* ================= 渐变色阶（三渲二） ================= */
  var RAMP = (function () {
    var steps = [0.30, 0.55, 0.78, 0.94, 1.0];
    var c = cvs(steps.length, 1), g = c.getContext('2d');
    for (var i = 0; i < steps.length; i++) {
      var v = Math.round(steps[i] * 255);
      g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      g.fillRect(i, 0, 1, 1);
    }
    var t = new T.CanvasTexture(c);
    t.minFilter = t.magFilter = T.NearestFilter;
    t.generateMipmaps = false;
    if ('colorSpace' in t) { t.colorSpace = T.NoColorSpace; } else { t.encoding = T.LinearEncoding; }
    return t;
  })();

  function toon(col, o) {
    o = o || {};
    o.color = new T.Color(col);
    o.gradientMap = RAMP;
    return new T.MeshToonMaterial(o);
  }
  function basic(col, o) {
    o = o || {};
    o.color = new T.Color(col);
    return new T.MeshBasicMaterial(o);
  }

  /* ================= 材质 ================= */
  var MAT = {
    asphalt: toon(0x39415a, { map: asphaltTex }),
    pave: toon(0x6d768e, { map: paveTex }),
    curb: toon(0x8d96ab),
    plinth: toon(0x1a1f2e),
    plinthRim: toon(0x3b465e),
    concrete: toon(0x7b849a),
    concreteDark: toon(0x4c5468),
    tile: toon(0x99a2b4),
    wall: toon(0xd7d0c1),
    wall2: toon(0xc4bdad),
    frame: toon(0x2b3040),
    frameLight: toon(0xcdd3de),
    metal: toon(0xa3abbe),
    metalDark: toon(0x5a6377),
    white: toon(0xe9edf4),
    rubber: toon(0x2f3444),
    wood: toon(0x8b6b4e),
    red: toon(0xd9503f),
    green: toon(0x4f9c7a),
    blue: toon(0x4479c4),
    yellow: toon(0xd9b64a),
    interiorFloor: toon(0xd6cfbe),
    shelf: toon(0xcdc7b8),
    glass: basic(0xc2dae4, { transparent: true, opacity: 0.075, depthWrite: false, side: T.DoubleSide }),
    glassDim: basic(0x8fbdd2, { transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide }),
    neonWhite: basic(0xf2fff9),
    lampWarm: basic(0xffe0ae),
    lampCool: basic(0xd8ecff)
  };

  /* ================= 几何工具 ================= */
  var OL_LIST = [];
  function addBox(w, h, d, m, cx, by, cz, opt) {
    opt = opt || {};
    var mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    mesh.position.set(cx, by + h / 2, cz);
    if (opt.rx) mesh.rotation.x = opt.rx;
    if (opt.ry) mesh.rotation.y = opt.ry;
    if (opt.rz) mesh.rotation.z = opt.rz;
    mesh.castShadow = opt.cast !== false;
    mesh.receiveShadow = opt.recv !== false;
    (opt.p || world).add(mesh);
    if (opt.ol !== false) { mesh.userData.ol = true; mesh.userData.ola = opt.ola || 24; }
    return mesh;
  }
  function addMesh(geo, m, x, y, z, opt) {
    opt = opt || {};
    var mesh = new T.Mesh(geo, m);
    mesh.position.set(x, y, z);
    if (opt.rx) mesh.rotation.x = opt.rx;
    if (opt.ry) mesh.rotation.y = opt.ry;
    if (opt.rz) mesh.rotation.z = opt.rz;
    mesh.castShadow = opt.cast !== false;
    mesh.receiveShadow = opt.recv !== false;
    (opt.p || world).add(mesh);
    if (opt.ol) { mesh.userData.ol = true; mesh.userData.ola = opt.ola || 24; }
    return mesh;
  }
  function addCyl(rt, rb, h, seg, m, cx, by, cz, opt) {
    opt = opt || {};
    var mesh = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg, 1, !!opt.open), m);
    mesh.position.set(cx, by + h / 2, cz);
    if (opt.rx) mesh.rotation.x = opt.rx;
    if (opt.ry) mesh.rotation.y = opt.ry;
    if (opt.rz) mesh.rotation.z = opt.rz;
    mesh.castShadow = opt.cast !== false;
    mesh.receiveShadow = opt.recv !== false;
    (opt.p || world).add(mesh);
    if (opt.ol) { mesh.userData.ol = true; }
    return mesh;
  }
  var _v1 = new T.Vector3(), _v2 = new T.Vector3(), _up = new T.Vector3(0, 1, 0);
  function rod(a, b, r, m, seg, p) {
    _v1.set(a[0], a[1], a[2]); _v2.set(b[0], b[1], b[2]);
    var d = new T.Vector3().subVectors(_v2, _v1);
    var len = d.length();
    var mesh = new T.Mesh(new T.CylinderGeometry(r, r, len, seg || 8), m);
    mesh.position.copy(_v1).addScaledVector(d, 0.5);
    mesh.quaternion.setFromUnitVectors(_up, d.normalize());
    mesh.castShadow = true; mesh.receiveShadow = true;
    (p || world).add(mesh);
    return mesh;
  }
  function plane(w, h, m, x, y, z, rx, ry, opt) {
    var mesh = new T.Mesh(new T.PlaneGeometry(w, h), m);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx || 0, ry || 0, 0);
    mesh.receiveShadow = false; mesh.castShadow = false;
    (opt && opt.p || world).add(mesh);
    return mesh;
  }
  var GLOWS = [], POOLS = [];
  function glow(x, y, z, size, col, op) {
    var s = new T.Sprite(new T.SpriteMaterial({
      map: softTex, color: new T.Color(col), transparent: true, opacity: op,
      blending: T.AdditiveBlending, depthWrite: false, depthTest: true
    }));
    s.position.set(x, y, z);
    s.scale.set(size, size, 1);
    world.add(s);
    GLOWS.push({ s: s, o: op });
    return s;
  }
  function pool(x, z, w, d, col, op, y, ry) {
    var m = new T.MeshBasicMaterial({
      map: softTex, color: new T.Color(col), transparent: true, opacity: op,
      blending: T.AdditiveBlending, depthWrite: false
    });
    var mesh = new T.Mesh(new T.PlaneGeometry(w, d), m);
    mesh.rotation.x = -PI / 2;
    if (ry) mesh.rotation.z = ry;
    mesh.position.set(x, y, z);
    mesh.renderOrder = 3;
    world.add(mesh);
    POOLS.push({ m: m, o: op, wet: 0 });
    return mesh;
  }

  /* ================= 平面反射（水洼 / 湿路面） ================= */
  var GROUND = new T.Group();
  var PUDDLE_MESHES = [], WET_MESH = null;
  world.add(GROUND);

  var REFL = {
    rt: null, cam: new T.PerspectiveCamera(35, 16 / 9, 0.5, 220),
    tex: new T.Matrix4(), every: 2, cnt: 0, ready: false
  };
  function resizeRefl() {
    var a = window.innerWidth / Math.max(1, window.innerHeight);
    var w = 512, h = Math.max(224, Math.min(512, Math.round(512 / a)));
    if (!REFL.rt) {
      REFL.rt = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true });
      REFL.rt.texture.generateMipmaps = false;
    } else {
      REFL.rt.setSize(w, h);
    }
    REFL.cam.aspect = w / h;
    REFL.cam.updateProjectionMatrix();
  }
  resizeRefl();

  var WATER_MATS = [];
  function waterMat(mask, op, tint, dist, fres) {
    var m = new T.ShaderMaterial({
      uniforms: {
        tRefl: { value: REFL.rt.texture },
        tMask: { value: mask },
        uTexM: { value: REFL.tex },
        uTime: { value: 0 },
        uTint: { value: new T.Color(tint) },
        uOp: { value: op },
        uDist: { value: dist },
        uFres: { value: fres },
        uBlur: { value: 0.003 }
      },
      transparent: true, depthWrite: false,
      vertexShader: [
        'uniform mat4 uTexM;',
        'varying vec4 vR; varying vec2 vUv; varying vec3 vW;',
        'void main(){',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vW = wp.xyz;',
        '  vR = uTexM * wp;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D tRefl; uniform sampler2D tMask;',
        'uniform float uTime; uniform vec3 uTint; uniform float uOp; uniform float uDist; uniform float uFres; uniform float uBlur;',
        'varying vec4 vR; varying vec2 vUv; varying vec3 vW;',
        'void main(){',
        '  float mask = texture2D(tMask, vUv).r;',
        '  vec2 p = vR.xy / max(vR.w, 0.0001);',
        '  vec2 d = vec2(',
        '    sin(vW.x * 3.3 + uTime * 1.7) + sin(vW.z * 5.1 - uTime * 2.3),',
        '    cos(vW.z * 3.9 + uTime * 2.0) + sin(vW.x * 6.3 + uTime * 1.5)',
        '  ) * uDist;',
        '  d += vec2(sin(vW.x * 21.0 + uTime * 7.0), cos(vW.z * 17.0 + uTime * 6.0)) * uDist * 0.22;',
        '  vec2 uv = clamp(p + d, vec2(0.002), vec2(0.998));',
        '  vec3 refl = texture2D(tRefl, uv).rgb * 0.66 + texture2D(tRefl, clamp(uv + vec2(0.0, uBlur), vec2(0.002), vec2(0.998))).rgb * 0.34;',
        '  vec3 V = normalize(cameraPosition - vW);',
        '  float fres = pow(1.0 - clamp(V.y, 0.0, 1.0), 2.0);',
        '  float k = mix(0.34, uFres, fres);',
        '  vec3 col = mix(uTint, refl, k) + refl * 0.18;',
        '  gl_FragColor = vec4(col, mask * uOp);',
        '  #include <encodings_fragment>',
        '}'
      ].join('\n')
    });
    WATER_MATS.push(m);
    return m;
  }
  var puddleMat = waterMat(grayTex, 0.97, 0x0a1420, 0.0030, 1.0);
  puddleMat.uniforms.uBlur.value = 0.0016;
  var wetMat = waterMat(wetTex, 0.80, 0x0b1322, 0.0016, 0.86);
  wetMat.uniforms.uBlur.value = 0.0055;

  var _rfDir = new T.Vector3(), _rfTgt = new T.Vector3(), _rfRot = new T.Matrix4();
  function updateReflection() {
    var rc = REFL.cam;
    camera.updateMatrixWorld();
    camera.getWorldDirection(_rfDir);
    _rfRot.extractRotation(camera.matrixWorld);
    rc.position.set(camera.position.x, -camera.position.y, camera.position.z);
    _rfTgt.copy(camera.position).addScaledVector(_rfDir, 10);
    _rfTgt.y = -_rfTgt.y;
    rc.up.set(0, 1, 0).applyMatrix4(_rfRot);
    rc.up.y = -rc.up.y;
    rc.lookAt(_rfTgt);
    rc.near = camera.near; rc.far = camera.far; rc.fov = camera.fov;
    rc.updateMatrixWorld();
    REFL.tex.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    REFL.tex.multiply(rc.projectionMatrix);
    REFL.tex.multiply(rc.matrixWorldInverse);

    GROUND.visible = false;
    if (rainMesh) rainMesh.visible = false;
    renderer.setRenderTarget(REFL.rt);
    renderer.clear();
    renderer.render(scene, rc);
    renderer.setRenderTarget(null);
    GROUND.visible = true;
    if (rainMesh) rainMesh.visible = true;
    REFL.ready = true;
  }

  /* ================= 底座 ================= */
  function buildGround() {
    addBox(20.7, 0.62, 20.7, MAT.plinth, 0, -0.88, 0, { ol: true });
    addBox(20.36, 0.07, 20.36, MAT.plinthRim, 0, -0.27, 0, { ol: true });
    addBox(20, 0.22, 20, MAT.asphalt, 0, -0.22, 0, { ol: true, cast: false });

    // 人行道（L 形）
    addBox(15.2, WALK, 3.4, MAT.pave, -2.4, 0, 3.5, { ol: true, cast: false, ola: 40 });
    addBox(3.2, WALK, 11.8, MAT.pave, 3.6, 0, -4.1, { ol: true, cast: false, ola: 40 });
    // 小巷地面
    addBox(2.65, WALK, 11.5, MAT.pave, -7.325, 0, -3.95, { ol: true, cast: false, ola: 40 });
    // 后场地面
    addBox(8, WALK, 2.6, MAT.pave, -2.0, 0, -8.7, { ol: true, cast: false, ola: 40 });

    // 路缘石
    addBox(15.04, 0.30, 0.16, MAT.curb, -2.48, 0, CURB_Z - 0.08, { ol: true, ola: 40 });
    addBox(0.16, 0.30, 15.04, MAT.curb, CURB_X - 0.08, 0, -2.48, { ol: true, ola: 40 });
    addBox(0.16, 0.30, 0.16, MAT.curb, CURB_X - 0.08, 0, CURB_Z - 0.08, { ol: true });

    // 排水沟
    addBox(15.0, 0.02, 0.30, MAT.concreteDark, -2.5, 0, 5.42, { ol: false, cast: false });
    addBox(0.30, 0.02, 15.0, MAT.concreteDark, 5.42, 0, -2.5, { ol: false, cast: false });
    for (var i = 0; i < 5; i++) {
      addBox(0.62, 0.035, 0.30, MAT.metalDark, -8.2 + i * 3.3, 0.005, 5.42, { ol: true });
    }
    for (var j = 0; j < 4; j++) {
      addBox(0.30, 0.035, 0.62, MAT.metalDark, 5.42, 0.005, -8.4 + j * 4.2, { ol: true });
    }
    addBox(0.46, 0.04, 0.46, MAT.metalDark, 5.42, 0.004, 5.42, { ol: true });

    // 斑马线
    var zebra = basic(0xd9e2e6, { transparent: true, opacity: 0.92 });
    for (var z = 0; z < 5; z++) {
      addBox(3.0, 0.014, 0.44, zebra, 3.3, 0.001, 5.78 + z * 0.93, { ol: false, cast: false });
    }
    // 停止线 / 边线
    addBox(11.2, 0.013, 0.13, zebra, -4.4, 0.001, 5.78, { ol: false, cast: false });

    // 停车位
    for (var k = 0; k < 2; k++) {
      var zz = -6.4 + k * 3.1;
      addBox(2.45, 0.013, 0.11, zebra, 6.72, 0.002, zz, { ol: false, cast: false });
      addBox(2.45, 0.013, 0.11, zebra, 6.72, 0.002, zz + 3.0, { ol: false, cast: false });
      addBox(2.6, 0.014, 0.1, zebra, 6.6, 0.002, zz + 0.45, { ol: false, cast: false });
    }
    addBox(0.11, 0.013, 6.1, zebra, 7.98, 0.002, -3.45, { ol: false, cast: false });

    // 井盖
    var mh = addCyl(0.34, 0.34, 0.03, 18, MAT.metalDark, 1.4, 0, 7.0, { ol: true, cast: false });
    addCyl(0.34, 0.34, 0.035, 18, MAT.concreteDark, -6.2, 0, 6.6, { ol: false, cast: false });

    // 水洼 [x, z, 宽, 深, 旋转, 标高]
    var pud = [
      [3.55, 8.25, 2.5, 1.55, -0.3, 0.008],
      [-1.15, 6.35, 1.9, 1.05, 0.2, 0.008],
      [7.55, 2.35, 2.1, 1.25, 0.5, 0.008],
      [0.55, 9.4, 1.7, 0.95, -0.15, 0.008],
      [-7.2, -2.1, 1.5, 0.9, 0.1, WALK + 0.008],
      [8.3, 7.6, 1.9, 1.05, 0.4, 0.008],
      [-4.6, 3.15, 1.25, 0.7, 0.25, WALK + 0.008]
    ];
    // 湿路面（湿光层）
    WET_MESH = new T.Mesh(new T.PlaneGeometry(20, 20), wetMat);
    WET_MESH.rotation.x = -PI / 2;
    WET_MESH.position.set(0, 0.006, 0);
    WET_MESH.renderOrder = 1;
    world.add(WET_MESH);

    for (var p = 0; p < pud.length; p++) {
      var q = pud[p];
      var mesh = new T.Mesh(new T.CircleGeometry(0.5, 22), puddleMat);
      mesh.rotation.x = -PI / 2;
      mesh.rotation.z = q[4];
      mesh.scale.set(q[2], q[3], 1);
      mesh.position.set(q[0], q[5], q[1]);
      mesh.renderOrder = 2;
      world.add(mesh);
      PUDDLE_MESHES.push(mesh);
    }
    PUDDLES = pud;

    // 水洼涟漪
    for (var r = 0; r < 22; r++) {
      var src = pud[r % pud.length];
      var rm = new T.MeshBasicMaterial({
        color: 0xbfe6ff, transparent: true, opacity: 0.3,
        blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide
      });
      var ring = new T.Mesh(new T.RingGeometry(0.62, 0.78, 18), rm);
      ring.rotation.x = -PI / 2;
      ring.position.set(src[0] + rnd(-0.55, 0.55) * src[2], src[5] + 0.006 + r * 0.0002, src[1] + rnd(-0.35, 0.35) * src[3]);
      ring.renderOrder = 4;
      world.add(ring);
      RIPPLES.push({ m: ring, mat: rm, ph: Math.random(), sp: rnd(0.55, 0.95) });
    }
  }
  var PUDDLES = [], RIPPLES = [];

  /* ================= 便利店 ================= */
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  function star(g, cx, cy, R, r, col) {
    g.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -PI / 2 + i * PI / 5;
      var rr = (i % 2 === 0) ? R : r;
      var px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fillStyle = col; g.fill();
  }

  function buildStore() {
    /* ---------- 招牌贴图 ---------- */
    var signTex = (function () {
      var c = cvs(2048, 192), g = c.getContext('2d');
      g.fillStyle = '#f7fcfa'; g.fillRect(0, 0, 2048, 192);
      g.fillStyle = '#0d5b55'; g.fillRect(0, 166, 2048, 26);
      g.fillStyle = '#e2543d'; g.fillRect(0, 0, 2048, 11);
      g.fillStyle = '#0d5b55'; roundRect(g, 34, 26, 140, 140, 20); g.fill();
      star(g, 104, 96, 46, 20, '#f7fcfa');
      g.fillStyle = '#0b4a45'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.font = '700 106px ' + JP;
      g.fillText('ホシノマート', 206, 96);
      g.font = '500 34px ' + JP; g.fillStyle = '#5d8b86';
      g.fillText('ATM・コーヒー・コピー・宅配便', 212, 152);
      g.fillStyle = '#e2543d'; roundRect(g, 1330, 40, 300, 112, 16); g.fill();
      g.fillStyle = '#fff'; g.font = '800 84px ' + JP; g.textAlign = 'center';
      g.fillText('24H', 1480, 98);
      g.fillStyle = '#0d5b55'; g.font = '700 46px ' + JP;
      g.fillText('OPEN', 1790, 100);
      return toTex(c);
    })();

    /* ---------- 竖招牌贴图 ---------- */
    var bladeTex = (function () {
      var c = cvs(256, 800), g = c.getContext('2d');
      g.fillStyle = '#0e6159'; g.fillRect(0, 0, 256, 800);
      g.strokeStyle = '#eafaf5'; g.lineWidth = 9;
      g.strokeRect(11, 11, 234, 778);
      g.fillStyle = '#eafaf5'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '700 118px ' + JP;
      var s = 'ホシノマート';
      for (var i = 0; i < s.length; i++) g.fillText(s[i], 128, 92 + i * 112);
      star(g, 128, 762, 26, 11, '#f4c04a');
      return toTex(c);
    })();

    /* ---------- 自动门小贴纸 ---------- */
    var stickerTex = (function () {
      var c = cvs(256, 72), g = c.getContext('2d');
      g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(0, 0, 256, 72);
      g.fillStyle = '#2b3a44'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '700 40px ' + JP; g.fillText('自動ドア', 128, 38);
      return toTex(c);
    })();

    /* ---------- 冷藏柜 ---------- */
    var fridgeTex = (function () {
      var c = cvs(256, 420), g = c.getContext('2d');
      g.fillStyle = '#1b2634'; g.fillRect(0, 0, 256, 420);
      var cols = ['#f4f7fa', '#ffd9e2', '#cfe9ff', '#d6f5cf', '#ffe7b8', '#e6d6ff'];
      for (var d = 0; d < 2; d++) {
        var x0 = 8 + d * 124;
        g.fillStyle = '#eef8ff'; g.fillRect(x0, 10, 116, 400);
        for (var s = 0; s < 6; s++) {
          var y0 = 26 + s * 64;
          g.fillStyle = '#c9d8e6'; g.fillRect(x0, y0 + 48, 116, 5);
          for (var b = 0; b < 5; b++) {
            g.fillStyle = cols[(s * 5 + b + d * 3) % cols.length];
            g.fillRect(x0 + 6 + b * 22, y0 + 12, 16, 34);
            g.fillStyle = 'rgba(0,0,0,.16)';
            g.fillRect(x0 + 6 + b * 22, y0 + 12, 16, 8);
          }
        }
        g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x0 + 4, 10, 6, 400);
      }
      return toTex(c);
    })();

    /* ---------- 货架商品 ---------- */
    var shelfTex = (function () {
      var c = cvs(256, 256), g = c.getContext('2d');
      g.fillStyle = '#8e99a6'; g.fillRect(0, 0, 256, 256);
      var pal = ['#e8534a', '#f2a93b', '#3f8fd0', '#4faa72', '#a86bc0', '#e2688c', '#f0d24a', '#5cc0c8'];
      for (var r = 0; r < 4; r++) {
        var y0 = 6 + r * 62;
        g.fillStyle = 'rgba(44,54,66,0.55)'; g.fillRect(0, y0, 256, 44);
        for (var i = 0; i < 8; i++) {
          var w = 22 + (i % 3) * 5, h = 33 + (i % 4) * 3;
          var x = 4 + i * 31, yb = y0 + 44;
          g.fillStyle = pal[(r * 3 + i) % pal.length];
          g.fillRect(x, yb - h, w, h);
          g.fillStyle = 'rgba(255,255,255,0.72)';
          g.fillRect(x + 4, yb - h + 8, w - 8, 6);
          g.fillStyle = 'rgba(0,0,0,0.16)';
          g.fillRect(x + 3, yb - h + 20, w - 6, 3);
          g.fillRect(x + 3, yb - 7, w - 6, 4);
        }
        // 层板 + 价签条
        g.fillStyle = '#6f7a86'; g.fillRect(0, y0 + 44, 256, 9);
        g.fillStyle = '#aab4c0'; g.fillRect(0, y0 + 44, 256, 2);
        for (var t = 0; t < 8; t++) {
          g.fillStyle = (t % 3 === 0) ? '#e8422f' : '#ffd23f';
          g.fillRect(6 + t * 31, y0 + 48, 15, 5);
        }
      }
      return toTex(c);
    })();

    var shelfTexC = shelfTex.clone();
    shelfTexC.wrapS = shelfTexC.wrapT = T.RepeatWrapping;
    shelfTexC.repeat.set(5, 1);
    shelfTexC.needsUpdate = true;

    var shelfTexB = shelfTex.clone();
    shelfTexB.wrapS = shelfTexB.wrapT = T.RepeatWrapping;
    shelfTexB.repeat.set(2.8, 1);
    shelfTexB.needsUpdate = true;

    /* ---------- 杂志架 ---------- */
    var magTex = (function () {
      var c = cvs(256, 128), g = c.getContext('2d');
      g.fillStyle = '#dfe6ee'; g.fillRect(0, 0, 256, 128);
      var pal = ['#e85c7b', '#f0b93f', '#4fa8d8', '#7ac48a', '#b06fc0', '#e8834a'];
      for (var i = 0; i < 6; i++) {
        g.fillStyle = pal[i];
        g.fillRect(6 + i * 42, 10, 34, 100);
        g.fillStyle = 'rgba(255,255,255,.85)';
        g.fillRect(10 + i * 42, 20, 26, 12);
        g.fillStyle = 'rgba(0,0,0,.18)';
        g.fillRect(10 + i * 42, 66, 26, 4);
        g.fillRect(10 + i * 42, 76, 20, 4);
      }
      return toTex(c);
    })();

    /* ---------- OPEN 灯牌 ---------- */
    var openTex = (function () {
      var c = cvs(256, 128), g = c.getContext('2d');
      g.clearRect(0, 0, 256, 128);
      g.fillStyle = '#e33f5c'; roundRect(g, 6, 6, 244, 116, 18); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '800 62px ' + JP; g.fillText('OPEN', 128, 66);
      star(g, 34, 34, 16, 7, '#ffe08a');
      star(g, 222, 34, 16, 7, '#ffe08a');
      return toTex(c);
    })();

    var openMat = basic(0xffffff, { map: openTex, transparent: true });

    /* ================= 一层墙体 ================= */
    addBox(0.50, H1 - 0.26, 0.50, MAT.frame, 1.75, 0.26, 1.75);
    addBox(0.38, H1 - 0.26, 0.36, MAT.frame, -5.81, 0.26, 1.79);
    addBox(7.12, 0.38, 0.34, MAT.tile, -2.06, 0.26, 1.79);
    addBox(8.0, 0.34, 0.40, MAT.frame, -2.0, 2.96, 1.79);
    // 右立面
    addBox(0.36, 0.38, 1.40, MAT.tile, 1.82, 0.26, 0.80);
    addBox(0.40, 0.34, 2.00, MAT.frame, 1.82, 2.96, 0.72);
    addBox(0.30, 3.04, 7.50, MAT.concrete, 1.85, 0.26, -3.65);
    // 左墙 / 后墙
    addBox(0.30, 3.04, 9.20, MAT.concrete, -5.85, 0.26, -2.80);
    addBox(8.00, 3.04, 0.30, MAT.concrete, -2.00, 0.26, -7.25);

    // 右立面细节
    addBox(0.09, 2.02, 0.96, toon(0x59616e), 2.02, 0.28, -6.40, { ol: true });
    addBox(0.11, 0.13, 1.04, MAT.metalDark, 2.02, 2.30, -6.40, { ol: true });
    addBox(0.10, 0.09, 0.10, MAT.metal, 2.07, 1.12, -5.98, { ol: false });
    addBox(0.22, 0.06, 0.22, MAT.metalDark, 2.12, 2.44, -6.40, { ol: true });
    addBox(0.12, 0.14, 0.12, basic(0xffd9a4), 2.12, 2.28, -6.40, { ol: false, cast: false });
    glow(2.18, 2.30, -6.40, 2.2, 0xffc78d, 0.30);
    // 卷帘贴海报
    var wallPoster = basic(0xffffff, { map: posterTex });
    addBox(0.05, 1.02, 0.72, MAT.frameLight, 2.03, 1.10, -5.15, { ol: true });
    plane(0.66, 0.94, wallPoster, 2.065, 1.61, -5.15, 0, PI / 2, {});
    // 通风口
    addBox(0.06, 0.40, 0.58, MAT.metalDark, 2.03, 2.50, -1.10, { ol: true });
    plane(0.50, 0.32, basic(0x343b49), 2.07, 2.70, -1.10, 0, PI / 2, {});
    // 明管
    rod([2.03, 2.96, 0.05], [2.03, 2.96, -7.25], 0.028, MAT.metalDark, 6);

    /* ================= 左上角与门口的细节 ================= */
    plane(1.07, 2.34, MAT.glass, -5.085, 1.79, 1.79, 0, 0, {});
    plane(3.85, 2.34, MAT.glass, -0.425, 1.79, 1.79, 0, 0, {});
    plane(1.40, 2.34, MAT.glass, 1.98, 1.79, 0.80, 0, PI / 2, {});
    // 竖梃
    addBox(0.06, 2.34, 0.10, MAT.frameLight, -1.02, 0.62, 1.79, { ol: false });
    addBox(0.06, 2.34, 0.10, MAT.frameLight, 0.26, 0.62, 1.79, { ol: false });
    addBox(0.10, 2.34, 0.06, MAT.frameLight, 1.98, 0.62, 0.80, { ol: false });

    /* ================= 自动门 ================= */
    function slidingDoor(cx, w) {
      var by = 0.30, hg = 2.62, z = 1.79;
      addBox(0.07, hg + 0.05, 0.10, MAT.frameLight, cx - w / 2, by, z);
      addBox(0.07, hg + 0.05, 0.10, MAT.frameLight, cx + w / 2, by, z);
      addBox(w + 0.07, 0.07, 0.10, MAT.frameLight, cx, by + hg, z);
      addBox(w + 0.07, 0.10, 0.10, MAT.frameLight, cx, by, z);
      plane(w - 0.10, hg - 0.14, MAT.glass, cx, by + hg / 2, z + 0.03, 0, 0, {});
      addBox(0.04, 0.05, 0.07, MAT.frameLight, cx, by + hg * 0.42, z + 0.02, { ol: false });
      addBox(w - 0.22, 0.05, 0.03, MAT.frameLight, cx, 1.10, z + 0.055, { ol: false });
    }
    slidingDoor(-4.00, 1.10);
    slidingDoor(-2.90, 1.10);
    // 门框
    addBox(0.09, 2.70, 0.34, MAT.frameLight, -4.58, 0.28, 1.79);
    addBox(0.09, 2.70, 0.34, MAT.frameLight, -2.32, 0.28, 1.79);
    addBox(2.36, 0.10, 0.34, MAT.frameLight, -3.45, 2.90, 1.79);
    // 贴纸
    plane(0.60, 0.17, basic(0xffffff, { map: stickerTex, transparent: true }), -2.90, 2.15, 1.845, 0, 0, {});
    // 感应器
    addBox(0.34, 0.10, 0.16, MAT.frame, -3.45, 2.80, 1.96, { ol: true });

    /* ================= 门口地垫 ================= */
    addBox(2.30, 0.035, 1.02, toon(0x39414f), -3.45, WALK, 2.30, { ol: true });
    addBox(2.10, 0.012, 0.10, toon(0x6d7a8e), -3.45, WALK + 0.035, 1.93, { ol: false });
    addBox(2.10, 0.012, 0.10, toon(0x6d7a8e), -3.45, WALK + 0.035, 2.68, { ol: false });

    /* ================= 店内（贯穿房屋全长 8.86m） ================= */
    var IZ0 = -7.10, IZ1 = 1.76, IZC = (IZ0 + IZ1) / 2, IZL = IZ1 - IZ0;
    // 地面 / 天花
    addBox(7.42, 0.05, IZL, toon(0xbdb6a4, { map: floorTex }), -2.0, 0.26, IZC, { ol: false, cast: false });
    addBox(7.42, 0.06, IZL, toon(0xb2a893), -2.0, 2.94, IZC, { ol: false, cast: false });
    // 天花灯带：3 列 × 2 段
    for (var ci = 0; ci < 3; ci++) {
      for (var cj = 0; cj < 2; cj++) {
        addBox(0.20, 0.05, 3.55, MAT.lampWarm, -4.40 + ci * 2.20, 2.90, -0.95 - cj * 4.05,
          { ol: false, cast: false });
      }
    }
    // 侧墙饰面（右墙只到 z=0.10，保留转角玻璃通透）
    addBox(0.06, 2.68, IZL, toon(0xa79e8b), -5.70, 0.30, IZC, { ol: false });
    addBox(0.06, 2.68, 7.20, toon(0xa79e8b), 1.70, 0.30, -3.50, { ol: false });
    // 后墙
    addBox(7.42, 2.68, 0.10, toon(0x6b6257), -2.0, 0.30, IZ0 + 0.05, { ol: false });
    // 冷藏柜 ×5（后墙满铺）
    for (var f = 0; f < 5; f++) {
      var fx = -4.95 + f * 1.31;
      addBox(1.22, 2.10, 0.62, toon(0xece4d4), fx, 0.30, IZ0 + 0.42, { ol: true });
      plane(1.08, 2.00, basic(0xffffff, { map: fridgeTex }), fx, 1.36, IZ0 + 0.735, 0, 0, {});
    }
    addBox(6.45, 0.24, 0.66, toon(0x1d6a61), -2.33, 2.40, IZ0 + 0.42, { ol: true });
    // 后墙右角：冰淇淋冷柜
    addBox(0.86, 0.92, 0.80, toon(0xe4e8ee), 1.24, 0.30, IZ0 + 0.50, { ol: true });
    addBox(0.76, 0.06, 0.70, basic(0xbfe6ff), 1.24, 1.22, IZ0 + 0.50, { ol: false, cast: false });
    // 中岛货架 ×3（贯穿进深）
    var gondolaX = [-4.24, -2.44, -0.64];
    for (var gi = 0; gi < 3; gi++) {
      var gx = gondolaX[gi];
      addBox(0.72, 1.32, 5.30, MAT.shelf, gx, 0.30, -2.55, { ol: true });
      plane(5.20, 1.20, basic(0xffffff, { map: shelfTexC }), gx + 0.365, 0.96, -2.55, 0, PI / 2, {});
      plane(5.20, 1.20, basic(0xffffff, { map: shelfTexC }), gx - 0.365, 0.96, -2.55, 0, -PI / 2, {});
      addBox(0.74, 0.05, 5.32, toon(0x8f9a92), gx, 1.62, -2.55, { ol: false });
      addBox(0.76, 0.11, 5.34, toon(0x5d6b62), gx, 0.30, -2.55, { ol: false });
      addBox(0.76, 0.03, 5.34, toon(0x1d6a61), gx, 1.67, -2.55, { ol: false });
      // 悬挂导视牌 ×2
      for (var sj = 0; sj < 2; sj++) {
        var sz0 = -0.95 - sj * 3.45;
        addBox(0.62, 0.20, 0.05, basic(0xffffff, { map: aisleTex }), gx, 2.42, sz0, { ol: false, cast: false });
        addBox(0.02, 0.32, 0.02, MAT.metalDark, gx - 0.21, 2.62, sz0, { ol: false, cast: false });
        addBox(0.02, 0.32, 0.02, MAT.metalDark, gx + 0.21, 2.62, sz0, { ol: false, cast: false });
      }
    }
    // 左侧靠墙货架
    addBox(0.46, 1.90, 5.60, MAT.shelf, -5.47, 0.30, -3.10, { ol: true });
    plane(5.50, 1.70, basic(0xffffff, { map: shelfTexC }), -5.23, 1.25, -3.10, 0, PI / 2, {});
    // 右侧靠墙货架
    addBox(0.46, 1.90, 3.20, MAT.shelf, 1.47, 0.30, -4.20, { ol: true });
    plane(3.10, 1.70, basic(0xffffff, { map: shelfTexC }), 1.23, 1.25, -4.20, 0, -PI / 2, {});
    // 复印机（右墙）
    addBox(0.56, 1.04, 0.62, toon(0xdfe3e8), 1.40, 0.30, -1.90, { ol: true });
    addBox(0.44, 0.09, 0.05, basic(0x8fe6ff), 1.40, 1.22, -1.60, { ol: false, cast: false });
    // ATM（右墙近门口）
    addBox(0.56, 1.64, 0.62, toon(0xbfb8a8), 1.42, 0.30, 0.98, { ol: true });
    addBox(0.42, 0.46, 0.045, basic(0x63d4ff), 1.126, 1.52, 0.98, { ol: false, cast: false });
    addBox(0.42, 0.16, 0.05, basic(0x223040), 1.124, 1.02, 0.98, { ol: false, cast: false });
    plane(0.30, 0.10, basic(0x2a3646), 1.122, 1.34, 0.98, 0, -PI / 2, {});
    // 柜台（门口左侧）
    addBox(1.72, 1.00, 0.78, toon(0xcdc1a9), -4.60, 0.30, 0.80, { ol: true });
    addBox(1.82, 0.07, 0.88, MAT.white, -4.60, 1.30, 0.80, { ol: true });
    addBox(0.34, 0.32, 0.28, MAT.frameLight, -3.96, 1.37, 0.86, { ol: true });
    plane(0.22, 0.15, basic(0x8fe6ff), -3.96, 1.60, 1.005, 0, 0, {});
    // 咖啡机
    addBox(0.42, 0.54, 0.42, toon(0x3d4450), -5.14, 1.37, 0.78, { ol: true });
    addBox(0.30, 0.10, 0.06, basic(0x6fe0c8), -5.14, 1.72, 0.78, { ol: false, cast: false });
    // 热食柜
    addBox(0.52, 0.38, 0.44, toon(0xd9a24e), -4.50, 1.37, 0.80, { ol: true });
    addBox(0.46, 0.26, 0.38, basic(0xffcf8a), -4.50, 1.42, 0.80, { ol: false, cast: false });
    // 柜台后侧矮架
    addBox(1.60, 0.90, 0.34, MAT.shelf, -4.62, 0.30, 0.16, { ol: true });
    // 杂志架（临窗）
    addBox(1.30, 0.80, 0.34, MAT.shelf, -1.30, 0.30, 1.56, { ol: true });
    plane(1.24, 0.52, basic(0xffffff, { map: magTex }), -1.30, 0.74, 1.735, 0, 0, {});
    // 门内垃圾桶
    addCyl(0.20, 0.17, 0.62, 10, toon(0x8d95a3), -5.36, 0.30, 1.52, { ol: true });
    // 玻璃内侧海报
    plane(0.62, 0.92, basic(0xffffff, { map: posterTex }), 0.42, 1.62, 1.772, 0, 0, {});
    // OPEN 吊牌
    plane(0.66, 0.34, openMat, -2.95, 2.58, 1.70, 0, 0, {});
    addBox(0.02, 0.20, 0.02, MAT.metalDark, -2.95, 2.75, 1.70, { ol: false, cast: false });

    /* ================= 店内增补陈设 ================= */
    // 收银 POS + 刷卡机
    addBox(0.38, 0.26, 0.30, toon(0x2f3742), -4.04, 1.37, 0.74, { ol: true });
    plane(0.30, 0.20, basic(0x9fe8ff), -4.04, 1.62, 0.60, -0.45, 0, {});
    addBox(0.14, 0.05, 0.10, MAT.frameLight, -4.32, 1.33, 0.97, { ol: false });
    addBox(0.10, 0.02, 0.08, basic(0x6fe0c8), -4.32, 1.38, 0.97, { ol: false, cast: false });
    // 关东煮锅
    addBox(0.34, 0.15, 0.26, MAT.metal, -4.84, 1.34, 0.72, { ol: true });
    for (var kd = 0; kd < 3; kd++) {
      addBox(0.08, 0.03, 0.08, toon(0xd9a24e), -4.97 + kd * 0.12, 1.36, 0.72, { ol: false, cast: false });
    }
    // 购物篮堆（门口）
    for (var bk2 = 0; bk2 < 4; bk2++) {
      addBox(0.46, 0.15, 0.34, toon(bk2 % 2 ? 0x3f8fd0 : 0x4faa72), -0.12, 0.34 + bk2 * 0.16, 1.02, { ol: true });
      addBox(0.38, 0.04, 0.26, toon(0x243040), -0.12, 0.46 + bk2 * 0.16, 1.02, { ol: false });
    }
    // 岛柜端头 POP
    for (var gi2 = 0; gi2 < 3; gi2++) {
      addBox(0.64, 0.28, 0.04, basic(0xffffff, { map: gi2 % 2 ? magTex : aisleTex }),
        gondolaX[gi2], 1.22, 0.10, { ol: false });
      addBox(0.68, 0.05, 0.05, MAT.metalDark, gondolaX[gi2], 1.50, 0.10, { ol: false });
    }
    // 店内吊旗 ×3
    for (var fl2 = 0; fl2 < 3; fl2++) {
      var fz2 = 0.80 - fl2 * 2.30;
      addBox(0.02, 0.22, 0.02, MAT.metalDark, -1.30, 2.72, fz2, { ol: false, cast: false });
      plane(0.68, 0.40, basic(0xffffff, { map: fl2 % 2 ? posterTex : magTex }), -1.30, 2.38, fz2, 0, 0, {});
    }
    // 挂钟
    addCyl(0.13, 0.13, 0.04, 14, MAT.frameLight, 1.58, 2.30, -3.30, { rx: PI / 2, ol: true });
    plane(0.20, 0.20, basic(0xf3f7ff), 1.545, 2.36, -3.30, 0, -PI / 2, {});
    // 地面防滑垫（门内）
    addBox(1.80, 0.02, 1.10, toon(0x46505f), -3.45, 0.305, 1.10, { ol: false, cast: false });

    /* ================= 雨棚 ================= */
    addBox(7.45, 0.15, 1.00, MAT.frame, -1.775, 3.14, 2.30, { ol: true });
    addBox(7.45, 0.05, 0.05, MAT.frameLight, -1.775, 3.14, 2.77, { ol: true });
    addBox(7.35, 0.06, 0.11, MAT.lampWarm, -1.775, 3.07, 2.74, { ol: false, cast: false });
    addBox(6.90, 0.05, 0.18, MAT.lampWarm, -1.85, 3.08, 2.48, { ol: false, cast: false });
    rod([-5.20, 3.56, 1.84], [-5.02, 3.25, 2.72], 0.022, MAT.metalDark, 6);
    rod([1.55, 3.56, 1.84], [1.37, 3.25, 2.72], 0.022, MAT.metalDark, 6);

    /* ================= 招牌 ================= */
    addBox(8.00, 0.80, 0.54, MAT.frame, -2.0, 3.32, 1.87, { ol: true });
    plane(7.90, 0.72, basic(0xffffff, { map: signTex }), -2.0, 3.72, 2.145, 0, 0, {});
    // 右立面灯带
    addBox(0.06, 0.80, 2.40, MAT.frame, 2.02, 3.32, -0.10, { ol: true });
    addBox(0.03, 0.26, 2.30, basic(0xfff4d8), 2.06, 3.60, -0.10, { ol: false, cast: false });

    /* ================= 二层 ================= */
    addBox(8.00, 0.14, 9.32, MAT.wall2, -2.0, 4.12, -2.80, { ol: true });
    addBox(8.00, 1.29, 9.20, MAT.wall, -2.0, 4.26, -2.80, { ol: true });

    function windowUnit(cx, cy, w, h, col, lit, z) {
      z = z || 1.807;
      plane(w, h, basic(col, lit ? {} : { transparent: true, opacity: 0.9 }), cx, cy, z, 0, 0, {});
      addBox(w + 0.14, 0.07, 0.10, MAT.frameLight, cx, cy + h / 2, z - 0.02, { ol: false });
      addBox(w + 0.14, 0.07, 0.10, MAT.frameLight, cx, cy - h / 2 - 0.07, z - 0.02, { ol: false });
      addBox(0.07, h, 0.10, MAT.frameLight, cx - w / 2 - 0.035, cy - h / 2, z - 0.02, { ol: false });
      addBox(0.07, h, 0.10, MAT.frameLight, cx + w / 2 + 0.035, cy - h / 2, z - 0.02, { ol: false });
      addBox(0.05, h, 0.06, MAT.frameLight, cx, cy - h / 2, z - 0.02, { ol: false });
    }
    windowUnit(-3.55, 5.02, 1.45, 0.82, 0xffcf87, true);
    windowUnit(-1.05, 5.02, 1.45, 0.82, 0x2b3a55, false);
    // 阳台
    addBox(2.55, 0.10, 0.78, MAT.wall2, -4.10, 4.34, 2.19, { ol: true });
    addBox(2.55, 0.05, 0.06, MAT.metalDark, -4.10, 4.94, 2.56, { ol: true });
    addBox(2.55, 0.04, 0.05, MAT.metalDark, -4.10, 4.58, 2.56, { ol: true });
    for (var b = 0; b < 9; b++) {
      addBox(0.035, 0.62, 0.035, MAT.metalDark, -5.32 + b * 0.30, 4.34, 2.56, { ol: false });
    }
    addBox(0.06, 0.62, 0.10, MAT.metalDark, -5.36, 4.34, 2.20, { ol: false });
    addBox(0.06, 0.62, 0.10, MAT.metalDark, -2.84, 4.34, 2.20, { ol: false });
    // 阳台上的空调外机 + 花盆
    addBox(0.62, 0.40, 0.30, MAT.metal, -2.10, 4.44, 2.28, { ol: true });
    plane(0.36, 0.30, basic(0x39414f), -2.10, 4.64, 2.435, 0, 0, {});
    addCyl(0.13, 0.10, 0.24, 10, MAT.wood, -5.00, 4.44, 2.30, { ol: true });
    addCyl(0.20, 0.16, 0.14, 8, MAT.green, -5.00, 4.66, 2.30, { ol: false });
    // 右立面窗 + 空调
    addBox(0.12, 0.95, 1.40, MAT.frameLight, 2.06, 4.52, -4.60, { ol: true });
    plane(1.24, 0.80, basic(0x3a4a63), 2.13, 5.00, -4.60, 0, PI / 2, {});
    addBox(0.40, 0.56, 0.78, MAT.metal, 2.28, 4.30, -6.20, { ol: true });
    plane(0.60, 0.42, basic(0x39414f), 2.49, 4.58, -6.20, 0, PI / 2, {});

    /* ================= 落水管 ================= */
    addCyl(0.07, 0.07, 5.56, 8, MAT.metalDark, 2.06, 0.26, -0.30, { ol: false });
    addCyl(0.07, 0.07, 5.56, 8, MAT.metalDark, -5.94, 0.26, -7.30, { ol: false });
    for (var px = 0; px < 5; px++) {
      addBox(0.16, 0.05, 0.18, MAT.metalDark, 2.06, 0.9 + px * 1.1, -0.30, { ol: false });
      addBox(0.18, 0.05, 0.16, MAT.metalDark, -5.94, 0.9 + px * 1.1, -7.30, { ol: false });
    }

    /* ================= 女儿墙 / 屋面 ================= */
    addBox(7.66, 0.08, 8.86, MAT.concreteDark, -2.0, 5.55, -2.80, { ol: false, cast: false });
    addBox(8.00, 0.31, 0.18, MAT.wall2, -2.0, 5.55, 1.71, { ol: true });
    addBox(8.00, 0.31, 0.18, MAT.wall2, -2.0, 5.55, -7.31, { ol: true });
    addBox(0.18, 0.31, 9.20, MAT.wall2, -5.91, 5.55, -2.80, { ol: true });
    addBox(0.18, 0.31, 9.20, MAT.wall2, 1.91, 5.55, -2.80, { ol: true });
    addBox(8.14, 0.06, 0.28, MAT.tile, -2.0, 5.86, 1.71, { ol: true });
    addBox(8.14, 0.06, 0.28, MAT.tile, -2.0, 5.86, -7.31, { ol: true });
    addBox(0.28, 0.06, 9.34, MAT.tile, -5.91, 5.86, -2.80, { ol: true });
    addBox(0.28, 0.06, 9.34, MAT.tile, 1.91, 5.86, -2.80, { ol: true });

    // 屋顶设备
    addBox(0.86, 0.52, 0.42, MAT.metal, -1.40, 5.63, -5.20, { ol: true });
    plane(0.60, 0.34, basic(0x39414f), -1.40, 5.89, -4.985, 0, 0, {});
    addBox(0.70, 0.44, 0.36, MAT.metal, -1.30, 5.63, -6.40, { ol: true });
    addCyl(0.13, 0.13, 0.72, 10, MAT.metalDark, 0.20, 5.63, -6.10, { ol: true });
    addCyl(0.20, 0.20, 0.06, 10, MAT.metal, 0.20, 6.35, -6.10, { ol: true });
    // 天线
    addCyl(0.025, 0.035, 1.85, 6, MAT.metalDark, -5.10, 5.92, -3.20, { ol: false });
    addBox(0.84, 0.03, 0.03, MAT.metalDark, -5.10, 7.42, -3.20, { ol: false });
    addBox(0.56, 0.03, 0.03, MAT.metalDark, -5.10, 7.10, -3.20, { ol: false });
    // 屋顶楼梯间
    addBox(1.46, 1.86, 1.46, MAT.wall2, -4.60, 5.63, -6.45, { ol: true });
    addBox(1.60, 0.10, 1.60, MAT.tile, -4.60, 7.49, -6.45, { ol: true });
    addBox(0.86, 1.60, 0.10, toon(0x6d7688), -4.60, 5.63, -5.70, { ol: true });
    addBox(0.10, 0.10, 0.12, MAT.metal, -4.30, 6.30, -5.64, { ol: false });
    addCyl(0.03, 0.03, 1.30, 6, MAT.metalDark, -5.30, 5.63, -1.20, { ol: false });
    rod([-5.30, 6.90, -1.20], [-5.30, 6.90, -4.60], 0.028, MAT.metalDark, 6);
    addBox(0.86, 1.30, 0.20, MAT.concreteDark, 1.20, 5.63, -1.60, { ol: true });

    /* ================= 竖招牌 ================= */
    var bm = [basic(0xffffff, { map: bladeTex }), basic(0xffffff, { map: bladeTex }),
      MAT.frame, MAT.frame, MAT.frame, MAT.frame];
    var bs = new T.Mesh(new T.BoxGeometry(0.20, 2.60, 0.86), bm);
    bs.position.set(1.62, 5.78, 2.53);
    bs.castShadow = true;
    world.add(bs);
    bs.userData.ol = true; bs.userData.ola = 30;
    addBox(0.10, 0.09, 0.38, MAT.metalDark, 1.62, 4.44, 1.96, { ol: false });
    addBox(0.10, 0.09, 0.38, MAT.metalDark, 1.62, 7.06, 1.96, { ol: false });
    // 竖招牌底部投射光
    glow(1.62, 5.30, 2.55, 5.0, 0x5cffe6, 0.20);

    // 交互代理：不可见，仅用于点击拾取
    STORE_PROXY = new T.Mesh(new T.BoxGeometry(8.2, 5.8, 9.3),
      new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 }));
    STORE_PROXY.position.set(-2.0, 3.16, -2.8);
    STORE_PROXY.castShadow = false;
    STORE_PROXY.receiveShadow = false;
    world.add(STORE_PROXY);
  }

  /* ================= 街道道具 ================= */
  function buildProps() {
    /* ================= 贴图 ================= */
    function vendTex(main, accent, label, dark) {
      var c = cvs(256, 512), g = c.getContext('2d');
      g.fillStyle = main; g.fillRect(0, 0, 256, 512);
      g.fillStyle = accent; g.fillRect(0, 0, 256, 66);
      g.fillStyle = dark; g.font = '700 36px ' + JP;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(label, 128, 35);
      g.fillStyle = '#fbfdff'; g.fillRect(14, 80, 228, 280);
      var pal = ['#e0574c', '#f0b93f', '#59a9d6', '#63bf8d', '#c078bd', '#e07f9d', '#8ba0de'];
      for (var r = 0; r < 3; r++) {
        for (var c2 = 0; c2 < 5; c2++) {
          var x = 24 + c2 * 44, y = 92 + r * 92;
          g.fillStyle = pal[(r * 2 + c2) % pal.length];
          roundRect(g, x, y, 32, 62, 7); g.fill();
          g.fillStyle = 'rgba(255,255,255,.62)'; g.fillRect(x + 4, y + 7, 9, 46);
          g.fillStyle = '#7b8593'; g.fillRect(x + 3, y + 68, 26, 3);
        }
      }
      g.fillStyle = '#2b303b'; roundRect(g, 20, 388, 216, 62, 8); g.fill();
      g.fillStyle = '#12161d'; roundRect(g, 34, 400, 188, 38, 6); g.fill();
      g.fillStyle = '#e8edf5'; g.fillRect(28, 460, 40, 34);
      g.fillStyle = '#8f9aab'; g.fillRect(34, 468, 28, 6);
      g.fillStyle = '#e8edf5'; roundRect(g, 190, 462, 34, 30, 5); g.fill();
      return toTex(c);
    }
    var vendA = vendTex('#c8402f', '#f6ecd8', 'DRINK', '#8a2a1e');
    var vendB = vendTex('#e9eff6', '#2f6fb0', 'COFFEE', '#1d4f86');

    var streetTex = (function () {
      var c = cvs(512, 168), g = c.getContext('2d');
      g.fillStyle = '#16457d'; g.fillRect(0, 0, 512, 168);
      g.strokeStyle = '#eef4fb'; g.lineWidth = 7; g.strokeRect(8, 8, 496, 152);
      g.fillStyle = '#eef4fb'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '700 58px ' + JP; g.fillText('星見町 二丁目', 256, 72);
      g.font = '500 26px ' + JP; g.fillStyle = '#a9c6e6';
      g.fillText('HOSHIMI-CHO 2', 256, 124);
      return toTex(c);
    })();

    var pTex = (function () {
      var c = cvs(256, 256), g = c.getContext('2d');
      g.fillStyle = '#1f5fae'; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = '#f2f7fc'; g.lineWidth = 10; g.strokeRect(12, 12, 232, 232);
      g.fillStyle = '#f2f7fc'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '800 168px ' + JP; g.fillText('P', 128, 138);
      return toTex(c);
    })();

    var boardTex = (function () {
      var c = cvs(512, 360), g = c.getContext('2d');
      g.fillStyle = '#93805f'; g.fillRect(0, 0, 512, 360);
      for (var i = 0; i < 900; i++) {
        g.fillStyle = 'rgba(0,0,0,' + (Math.random() * 0.06).toFixed(2) + ')';
        g.fillRect(Math.random() * 512, Math.random() * 360, 3, 2);
      }
      g.fillStyle = '#173f4a'; g.fillRect(0, 0, 512, 44);
      g.fillStyle = '#eaf6f2'; g.font = '700 26px ' + JP;
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('星見町 掲示板', 16, 24);
      var papers = [
        [24, 62, 140, 128, '#f7f5ee', '#c2492f'],
        [178, 62, 140, 128, '#fbf8e6', '#2f6b8a'],
        [332, 62, 156, 128, '#f4f1fa', '#8a4a8a'],
        [24, 208, 205, 128, '#f8f8f2', '#3c7a4a'],
        [244, 208, 244, 128, '#fdf3e2', '#c07a2a']
      ];
      for (var p2 = 0; p2 < papers.length; p2++) {
        var q = papers[p2];
        g.save();
        g.translate(q[0], q[1]);
        g.rotate((Math.random() - 0.5) * 0.03);
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(4, 5, q[2], q[3]);
        g.fillStyle = q[4]; g.fillRect(0, 0, q[2], q[3]);
        g.fillStyle = q[5]; g.fillRect(8, 8, q[2] - 16, 22);
        g.fillStyle = '#6f7a86';
        for (var l = 0; l < 6; l++) g.fillRect(10, 42 + l * 13, (q[2] - 30) * (0.45 + Math.random() * 0.5), 4);
        g.restore();
      }
      return toTex(c);
    })();

    var neonTex = (function () {
      var c = cvs(128, 512), g = c.getContext('2d');
      g.clearRect(0, 0, 128, 512);
      g.shadowColor = '#ff2f8e'; g.shadowBlur = 24;
      g.strokeStyle = '#ff77b6'; g.lineWidth = 4;
      g.strokeRect(12, 12, 104, 488);
      g.fillStyle = '#ffd6e8'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '700 84px ' + JP;
      var s = 'スナック';
      for (var i = 0; i < s.length; i++) g.fillText(s[i], 64, 96 + i * 108);
      g.shadowBlur = 0;
      return toTex(c);
    })();

    /* ================= 自动售货机 ================= */
    function vending(z, tex, bodyCol) {
      addBox(0.78, 1.78, 0.90, toon(bodyCol), 2.41, WALK, z, { ol: true });
      plane(0.86, 1.74, basic(0xffffff, { map: tex }), 2.812, WALK + 0.89, z, 0, PI / 2, {});
      addBox(0.12, 0.07, 0.94, MAT.metalDark, 2.40, WALK + 1.78, z, { ol: true });
      addBox(0.16, 0.05, 0.60, basic(0xfff0d4), 2.80, WALK + 0.15, z, { ol: false, cast: false });
      addBox(0.30, 0.02, 0.94, MAT.concreteDark, 2.36, 0.002, z, { ol: false, cast: false });
    }
    vending(-2.55, vendA, 0xb03830);
    vending(-3.62, vendB, 0xd3dbe4);

    /* ================= 分类垃圾桶 ================= */
    (function () {
      var lid = [0x4a86c0, 0xd98a3f, 0x4f9b6e];
      for (var i = 0; i < 3; i++) {
        var z = -5.05 - i * 0.52;
        addBox(0.54, 0.68, 0.44, toon(0x616b7d), 2.30, WALK, z, { ol: true });
        addBox(0.56, 0.09, 0.46, toon(lid[i]), 2.30, WALK + 0.68, z, { ol: true });
        addBox(0.24, 0.05, 0.05, toon(0x1b2029), 2.30, WALK + 0.76, z, { ol: false });
        addBox(0.10, 0.14, 0.30, toon(0x3a4250), 2.08, WALK + 0.24, z, { ol: false });
      }
    })();

    /* ================= 自行车 ================= */
    (function () {
      var bike = new T.Group();
      bike.position.set(-5.15, WALK, 2.86);
      bike.rotation.y = -0.20;
      bike.rotation.z = 0.045;
      world.add(bike);
      var oil = { ol: false };
      function wheel(x) {
        addMesh(new T.TorusGeometry(0.30, 0.032, 6, 20), MAT.rubber, x, 0.34, 0, { p: bike, ol: false });
        addMesh(new T.TorusGeometry(0.262, 0.013, 5, 18), MAT.metal, x, 0.34, 0, { p: bike, ol: false });
        addCyl(0.038, 0.038, 0.08, 8, MAT.metalDark, x, 0.30, 0, { p: bike, rx: PI / 2, ol: false });
        for (var s = 0; s < 3; s++) {
          addBox(0.50, 0.011, 0.011, MAT.metal, x, 0.334, 0, { p: bike, rz: s * PI / 3, ol: false });
        }
      }
      wheel(-0.52); wheel(0.52);
      var f = toon(0x35608c), fm = MAT.metalDark;
      rod([-0.02, 0.30, 0], [-0.19, 0.80, 0], 0.022, f, 6, bike);
      rod([-0.02, 0.30, 0], [0.38, 0.62, 0], 0.024, f, 6, bike);
      rod([-0.17, 0.78, 0], [0.38, 0.67, 0], 0.020, f, 6, bike);
      rod([-0.02, 0.30, 0], [-0.50, 0.34, 0], 0.016, fm, 6, bike);
      rod([-0.19, 0.78, 0], [-0.50, 0.34, 0], 0.016, fm, 6, bike);
      rod([0.41, 0.79, 0], [0.52, 0.34, 0], 0.020, fm, 6, bike);
      rod([0.41, 0.79, 0], [0.39, 0.63, 0], 0.026, f, 6, bike);
      rod([-0.19, 0.79, 0], [-0.21, 0.94, 0], 0.018, fm, 6, bike);
      addBox(0.26, 0.06, 0.13, toon(0x2c2f3a), -0.235, 0.94, 0, { p: bike, ol: true });
      rod([0.41, 0.80, 0], [0.43, 0.94, 0], 0.018, fm, 6, bike);
      rod([0.43, 0.94, -0.25], [0.43, 0.94, 0.25], 0.017, fm, 6, bike);
      addBox(0.06, 0.05, 0.10, toon(0x2c2f3a), 0.43, 0.93, -0.25, { p: bike, ol: false });
      addBox(0.06, 0.05, 0.10, toon(0x2c2f3a), 0.43, 0.93, 0.25, { p: bike, ol: false });
      // 前车筐
      addBox(0.26, 0.20, 0.28, toon(0x8e9aa8), 0.56, 0.60, 0, { p: bike, ol: true });
      addBox(0.28, 0.03, 0.30, toon(0xa8b3c0), 0.56, 0.80, 0, { p: bike, ol: false });
      // 后货架
      addBox(0.28, 0.03, 0.16, fm, -0.42, 0.70, 0, { p: bike, ol: false });
      // 撑脚
      rod([-0.30, 0.32, 0.02], [-0.40, 0.02, 0.16], 0.012, fm, 5, bike);
      // 链条罩
      addBox(0.30, 0.10, 0.02, toon(0x2f5f86), -0.20, 0.30, 0, { p: bike, ol: false });
    })();

    /* ================= 雨伞架 ================= */
    (function () {
      var g = new T.Group();
      g.position.set(-1.95, WALK, 2.22);
      world.add(g);
      addBox(0.42, 0.05, 0.42, MAT.metalDark, 0, 0, 0, { p: g, ol: true });
      var px = [-0.18, 0.18], pz = [-0.18, 0.18];
      for (var i = 0; i < 2; i++) {
        for (var j = 0; j < 2; j++) {
          addBox(0.035, 0.60, 0.035, MAT.metalDark, px[i], 0.05, pz[j], { p: g, ol: false });
        }
      }
      addBox(0.42, 0.035, 0.035, MAT.metalDark, 0, 0.62, -0.18, { p: g, ol: false });
      addBox(0.42, 0.035, 0.035, MAT.metalDark, 0, 0.62, 0.18, { p: g, ol: false });
      addBox(0.035, 0.035, 0.42, MAT.metalDark, -0.18, 0.62, 0, { p: g, ol: false });
      addBox(0.035, 0.035, 0.42, MAT.metalDark, 0.18, 0.62, 0, { p: g, ol: false });
      var uc = [0x7fc9d6, 0x2c3552, 0xb84a56];
      for (var k = 0; k < 3; k++) {
        var ox = -0.11 + k * 0.11, oz = -0.07 + (k % 2) * 0.14;
        var gg = new T.Group();
        gg.position.set(ox, 0.05, oz);
        gg.rotation.z = 0.10 - k * 0.09;
        gg.rotation.x = (k - 1) * 0.06;
        g.add(gg);
        addCyl(0.016, 0.10, 0.54, 8, toon(uc[k]), 0, 0.06, 0, { p: gg, ol: true });
        addCyl(0.019, 0.019, 0.24, 6, MAT.metal, 0, 0.60, 0, { p: gg, ol: false });
        addMesh(new T.TorusGeometry(0.045, 0.014, 5, 12), toon(0x3a3f4d), 0, 0.84, 0, { p: gg, ry: PI / 2, ol: false });
      }
    })();

    /* ================= 电线杆 ================= */
    function utilityPole(x, z, h) {
      addCyl(0.115, 0.17, h, 12, MAT.concrete, x, 0, z, { ol: true });
      addCyl(0.21, 0.23, 0.32, 12, MAT.concrete, x, 0, z, { ol: true });
      for (var i = 0; i < 2; i++) {
        var y = h - 1.05 - i * 0.66;
        addBox(0.10, 0.10, 1.90, MAT.metalDark, x, y, z, { ol: true });
        for (var k = -1; k <= 1; k++) {
          addCyl(0.05, 0.05, 0.17, 8, MAT.white, x, y + 0.10, z + k * 0.64, { ol: false });
        }
      }
      addCyl(0.27, 0.27, 0.76, 10, MAT.metal, x + 0.36, h - 2.62, z, { ol: true });
      addBox(0.30, 0.09, 0.30, MAT.metalDark, x + 0.36, h - 1.86, z, { ol: true });
      rod([x + 0.06, h - 2.62, z], [x + 0.30, h - 2.62, z], 0.035, MAT.metalDark, 5);
      for (var b = 0; b < 4; b++) {
        addBox(0.30, 0.05, 0.30, MAT.metalDark, x, 1.5 + b * 1.45, z, { ol: false });
      }
      addMesh(new T.TorusGeometry(0.30, 0.028, 5, 16), toon(0x2b3040), x, 2.55, z,
        { ol: false, rx: PI / 2 });
      return h;
    }
    var hA = utilityPole(-8.60, 4.45, 8.30);
    var hB = utilityPole(4.60, 4.45, 8.70);

    /* 电线 */
    function wire(a, b, sag, r) {
      var A = new T.Vector3(a[0], a[1], a[2]);
      var B = new T.Vector3(b[0], b[1], b[2]);
      var mid = new T.Vector3().addVectors(A, B).multiplyScalar(0.5);
      mid.y -= sag * 2;
      var curve = new T.QuadraticBezierCurve3(A, mid, B);
      var geo = new T.TubeGeometry(curve, 18, r || 0.019, 5, false);
      var m = new T.Mesh(geo, toon(0x161c28));
      m.castShadow = false;
      world.add(m);
    }
    var zsA = 4.45, zsB = 4.45;
    wire([-8.60, hA - 0.95, zsA - 0.64], [4.60, hB - 0.95, zsB - 0.64], 0.52);
    wire([-8.60, hA - 0.95, zsA], [4.60, hB - 0.95, zsB], 0.58);
    wire([-8.60, hA - 0.95, zsA + 0.64], [4.60, hB - 0.95, zsB + 0.64], 0.50);
    wire([-8.60, hA - 1.61, zsA - 0.64], [4.60, hB - 1.61, zsB - 0.64], 0.62, 0.016);
    wire([-8.60, hA - 1.61, zsA + 0.64], [4.60, hB - 1.61, zsB + 0.64], 0.66, 0.016);
    // 进户线
    wire([4.60, hB - 2.10, 4.42], [1.95, 5.95, 2.30], 0.30, 0.014);
    wire([4.60, hB - 2.30, 4.42], [2.02, 5.70, 1.95], 0.24, 0.012);
    // 杆上引下
    wire([-8.60, hA - 1.05, 4.45], [-8.60, hA - 3.20, 4.45], 0.10, 0.014);

    // 路灯挂在电线杆上
    rod([4.58, 4.35, 4.45], [5.26, 4.30, 4.45], 0.032, MAT.metalDark, 6);
    addBox(0.44, 0.11, 0.28, MAT.metalDark, 5.26, 4.17, 4.45, { ol: true });
    addBox(0.34, 0.04, 0.20, basic(0xffe2b6), 5.26, 4.15, 4.45, { ol: false, cast: false });
    glow(5.26, 4.10, 4.45, 3.4, 0xffb877, 0.42);

    /* 路牌 */
    addBox(0.07, 0.07, 0.22, MAT.metalDark, -8.60, 3.44, 4.56, { ol: false });
    plane(0.96, 0.32, basic(0xffffff, { map: streetTex }), -8.60, 3.52, 4.63, 0, 0, {});

    /* ================= 独立路灯 ================= */
    addCyl(0.058, 0.085, 4.15, 10, MAT.metalDark, 4.72, WALK, -7.40, { ol: true });
    addCyl(0.16, 0.20, 0.14, 10, MAT.metalDark, 4.72, WALK, -7.40, { ol: true });
    addCyl(0.10, 0.16, 0.16, 10, MAT.metal, 4.72, WALK + 4.15, -7.40, { ol: true });
    addBox(0.36, 0.30, 0.36, MAT.metal, 4.72, WALK + 4.28, -7.40, { ol: true });
    addBox(0.40, 0.05, 0.40, MAT.metalDark, 4.72, WALK + 4.58, -7.40, { ol: true });
    addBox(0.28, 0.05, 0.28, basic(0xffdca8), 4.72, WALK + 4.25, -7.40, { ol: false, cast: false });

    /* ================= 街角护栏 ================= */
    function railing(ax, az, bx, bz) {
      var len = Math.hypot(bx - ax, bz - az);
      var n = Math.max(1, Math.round(len / 1.6));
      for (var i = 0; i <= n; i++) {
        var t = i / n;
        var x = ax + (bx - ax) * t, z = az + (bz - az) * t;
        addBox(0.075, 0.78, 0.075, MAT.white, x, WALK, z, { ol: true });
        addBox(0.09, 0.07, 0.09, MAT.metalDark, x, WALK + 0.70, z, { ol: false });
        addBox(0.02, 0.09, 0.085, basic(0xd94a3e), x + 0.04, WALK + 0.30, z, { ol: false, cast: false });
      }
      rod([ax, WALK + 0.74, az], [bx, WALK + 0.74, bz], 0.033, MAT.white, 7);
      rod([ax, WALK + 0.44, az], [bx, WALK + 0.44, bz], 0.026, MAT.white, 7);
    }
    railing(-8.40, 5.02, 1.10, 5.02);
    railing(5.02, 4.35, 5.02, 0.55);
    railing(5.02, -6.85, 5.02, -9.30);

    /* ================= 公告栏 ================= */
    (function () {
      var x = -7.55, z = 2.30;
      addBox(0.06, 1.20, 0.06, MAT.metalDark, x - 0.46, WALK, z, { ol: true });
      addBox(0.06, 1.20, 0.06, MAT.metalDark, x + 0.46, WALK, z, { ol: true });
      addBox(1.14, 0.80, 0.07, MAT.wood, x, WALK + 1.18, z, { ol: true });
      plane(1.04, 0.72, basic(0xffffff, { map: boardTex }), x, WALK + 1.58, z + 0.042, 0, 0, {});
      addBox(1.24, 0.05, 0.28, MAT.metalDark, x, WALK + 1.98, z + 0.06, { ol: true });
      addBox(0.05, 0.16, 0.05, MAT.metalDark, x - 0.5, WALK + 1.90, z + 0.14, { ol: false });
      addBox(0.05, 0.16, 0.05, MAT.metalDark, x + 0.5, WALK + 1.90, z + 0.14, { ol: false });
    })();

    /* ================= 邻栋 ================= */
    (function () {
      addBox(1.35, 4.14, 11.80, toon(0x9aa2ab), -9.325, WALK, -4.10, { ol: true });
      addBox(1.45, 0.20, 11.90, toon(0x8a929b), -9.325, WALK + 4.14, -4.10, { ol: true });
      addBox(1.30, 0.06, 11.80, MAT.concreteDark, -9.325, WALK + 4.34, -4.10, { ol: false });
      // 面向小巷的窗
      function awin(z) {
        addBox(0.10, 1.00, 1.10, MAT.frameLight, -8.65, 2.55, z, { ol: true });
        plane(0.86, 0.80, basic(0x2f3f5c), -8.583, 3.05, z, 0, PI / 2, {});
        addBox(0.05, 0.80, 0.05, MAT.frameLight, -8.57, 2.65, z, { ol: false });
      }
      awin(-3.30); awin(-6.40);
      // 墙面空调
      addBox(0.42, 0.56, 0.80, MAT.metal, -8.44, 2.30, -1.75, { ol: true });
      plane(0.66, 0.42, basic(0x39414f), -8.22, 2.58, -1.75, 0, PI / 2, {});
      addBox(0.10, 0.06, 0.86, MAT.metalDark, -8.40, 2.24, -1.75, { ol: false });
      // 壁灯
      addBox(0.16, 0.10, 0.16, MAT.metalDark, -8.55, 2.72, 1.20, { ol: true });
      addBox(0.10, 0.14, 0.10, basic(0xffcf94), -8.55, 2.58, 1.20, { ol: false, cast: false });
      glow(-8.45, 2.60, 1.20, 2.4, 0xffb877, 0.34);
      // 霓虹招牌
      addBox(0.10, 1.72, 0.62, toon(0x22242e), -8.66, 1.72, 0.78, { ol: true });
      NEON_MAT = basic(0xffffff, { map: neonTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
      plane(0.56, 1.62, NEON_MAT, -8.60, 2.58, 0.78, 0, PI / 2, {});
      // 卷帘门
      addBox(1.10, 2.18, 0.10, toon(0x6f7885), -9.33, WALK, 1.75, { ol: true });
      for (var i = 0; i < 13; i++) {
        addBox(1.06, 0.03, 0.05, toon(0x5d6673), -9.33, WALK + 0.10 + i * 0.16, 1.81, { ol: false, cast: false });
      }
      addBox(1.24, 0.10, 0.44, MAT.metalDark, -9.33, WALK + 2.22, 1.90, { ol: true });
      plane(0.92, 0.26, basic(0xffffff, { map: streetTex }), -9.33, WALK + 2.60, 1.83, 0, 0, {});
      // 巷口小壁灯
      addBox(0.14, 0.09, 0.14, MAT.metalDark, -9.33, 2.42, 1.86, { ol: true });
      addBox(0.11, 0.13, 0.11, basic(0xffd9a4), -9.33, 2.29, 1.86, { ol: false, cast: false });
      glow(-9.33, 2.30, 1.95, 2.6, 0xffbe7d, 0.38);
      // 卷帘门上贴纸
      plane(0.40, 0.56, basic(0xffffff, { map: posterTex }), -9.33, WALK + 1.30, 1.82, 0, 0, {});
    })();

    /* ================= 小巷 ================= */
    (function () {
      // 商店侧墙的空调外机
      addBox(0.42, 0.62, 0.82, MAT.metal, -6.22, 1.42, -1.15, { ol: true });
      plane(0.68, 0.48, basic(0x39414f), -6.44, 1.73, -1.15, 0, -PI / 2, {});
      addBox(0.06, 0.06, 0.86, MAT.metalDark, -6.20, 1.36, -1.15, { ol: false });
      addBox(0.42, 0.62, 0.82, MAT.metal, -6.22, WALK + 0.14, -3.05, { ol: true });
      plane(0.68, 0.48, basic(0x39414f), -6.44, WALK + 0.45, -3.05, 0, -PI / 2, {});
      addBox(0.50, 0.14, 0.90, MAT.concreteDark, -6.24, WALK, -3.05, { ol: true });
      // 管线
      addCyl(0.035, 0.035, 3.10, 6, MAT.metalDark, -6.06, 0.40, -0.55, { ol: false });
      addCyl(0.030, 0.030, 3.10, 6, MAT.metalDark, -6.06, 0.40, -0.75, { ol: false });
      // 后门
      addBox(0.10, 2.02, 0.94, toon(0x5d6572), -5.98, 0.28, -4.95, { ol: true });
      addBox(0.03, 0.90, 0.70, toon(0x4d5462), -6.045, 1.10, -4.95, { ol: false });
      addBox(0.05, 0.10, 0.10, MAT.metal, -6.075, 1.10, -4.55, { ol: false });
      addBox(0.24, 0.06, 0.24, MAT.metalDark, -6.10, 2.42, -4.95, { ol: true });
      addBox(0.14, 0.16, 0.14, basic(0xffd9a4), -6.10, 2.26, -4.95, { ol: false, cast: false });
      glow(-6.05, 2.28, -4.95, 2.8, 0xffc78d, 0.40);
      // 海报
      plane(0.46, 0.66, basic(0xffffff, { map: posterTex }), -6.02, 1.62, -6.20, 0, -PI / 2, {});
      plane(0.40, 0.28, basic(0xffffff, { map: boardTex }), -6.02, 1.05, -6.75, 0, -PI / 2, {});
      // 挂灯
      addCyl(0.012, 0.012, 0.42, 5, MAT.metalDark, -7.30, 2.55, -6.10, { ol: false });
      addCyl(0.09, 0.09, 0.14, 8, MAT.metalDark, -7.30, 2.42, -6.10, { ol: true });
      addCyl(0.07, 0.07, 0.07, 8, basic(0xfff0c8), -7.30, 2.36, -6.10, { ol: false, cast: false });
      glow(-7.30, 2.40, -6.10, 3.0, 0xffcf8a, 0.36);
      // 垃圾袋
      addMesh(new T.SphereGeometry(0.24, 8, 6), toon(0xd8dde4), -7.90, WALK + 0.20, -8.55, { ol: false });
      addMesh(new T.SphereGeometry(0.20, 8, 6), toon(0xc9d0d9), -7.45, WALK + 0.17, -8.70, { ol: false });
      addMesh(new T.SphereGeometry(0.22, 8, 6), toon(0xdde3ea), -7.70, WALK + 0.18, -9.10, { ol: false });
    })();

    /* ================= 后场 ================= */
    (function () {
      addBox(10.65, 1.55, 0.22, MAT.concrete, -3.325, WALK, -9.86, { ol: true });
      addBox(10.75, 0.07, 0.30, MAT.tile, -3.325, WALK + 1.55, -9.86, { ol: true });
      // 大垃圾箱
      addBox(1.30, 0.86, 0.90, toon(0x3f5b4e), -4.55, WALK, -8.55, { ol: true });
      addBox(1.34, 0.10, 0.94, toon(0x35503f), -4.55, WALK + 0.86, -8.55, { ol: true });
      addBox(0.30, 0.06, 0.40, MAT.metalDark, -4.55, WALK + 0.96, -8.55, { ol: false });
      // 后门雨棚
      addBox(1.60, 0.08, 0.56, MAT.metalDark, -3.40, 2.55, -7.66, { ol: true });
      addBox(0.10, 2.30, 0.10, MAT.metalDark, -4.15, 0.26, -7.90, { ol: true });
      addBox(0.10, 2.30, 0.10, MAT.metalDark, -2.65, 0.26, -7.90, { ol: true });
      addBox(1.00, 2.02, 0.10, toon(0x59616e), -3.40, 0.28, -7.46, { ol: true });
      addBox(0.10, 0.06, 0.24, MAT.metalDark, -3.40, 2.36, -7.56, { ol: false });
      addBox(0.14, 0.20, 0.14, basic(0xffdca8), -3.40, 2.18, -7.56, { ol: false, cast: false });
    })();

    /* ================= 停车位细节 ================= */
    addBox(0.16, 0.13, 0.52, MAT.concrete, 7.76, 0, -5.90, { ol: true });
    addBox(0.16, 0.13, 0.52, MAT.concrete, 7.76, 0, -2.80, { ol: true });
    // P 牌
    addCyl(0.045, 0.05, 2.30, 8, MAT.metal, 4.90, WALK, -0.35, { ol: true });
    addBox(0.06, 0.06, 0.12, MAT.metalDark, 4.90, 1.95, -0.30, { ol: false });
    plane(0.52, 0.52, basic(0xffffff, { map: pTex }), 4.90, 2.16, -0.28, 0, 0, {});

    /* ================= 门口盆栽 ================= */
    addCyl(0.17, 0.13, 0.30, 8, toon(0x8a6a50), 1.35, WALK, 2.32, { ol: true });
    addMesh(new T.SphereGeometry(0.20, 7, 5), MAT.green, 1.35, WALK + 0.42, 2.32, { ol: false });
    addMesh(new T.SphereGeometry(0.15, 6, 5), toon(0x5fae7f), 1.26, WALK + 0.58, 2.26, { ol: false });
    addMesh(new T.SphereGeometry(0.13, 6, 5), toon(0x3f8a63), 1.45, WALK + 0.55, 2.38, { ol: false });
  }

  /* ================= 灯光光晕 ================= */
  function buildAtmos() {
    // 招牌泛光
    glow(1.65, 5.92, 2.58, 3.4, 0x6cffe4, 0.30);
    glow(-2.0, 3.74, 2.40, 6.0, 0xd9fff4, 0.07);
    // 售货机外溢光
    glow(3.30, 1.35, -2.55, 2.6, 0xff8f78, 0.16);
    glow(3.30, 1.35, -3.62, 2.6, 0xffe6c8, 0.16);
    // 路灯
    glow(4.72, 4.52, -7.40, 4.4, 0xffb877, 0.46);
    // 小巷
    glow(-8.42, 2.55, 0.78, 3.6, 0xff4f9c, 0.40);
    glow(-6.55, 2.90, -4.00, 2.6, 0x7fd8ff, 0.16);

    // 地面光池
    pool(-2.0, 3.4, 13.0, 6.4, 0xffb877, 0.26, WALK + 0.012);
    pool(-2.4, 6.4, 11.0, 5.6, 0xffa864, 0.13, 0.018);
    pool(3.1, -3.0, 4.8, 7.6, 0xff8f7a, 0.18, WALK + 0.012);
    pool(4.72, -6.9, 6.4, 6.4, 0xffb877, 0.26, WALK + 0.012);
    pool(-7.5, 0.8, 4.4, 4.8, 0xff4f9c, 0.18, WALK + 0.012);
    pool(6.6, 0.6, 6.0, 9.0, 0x9fe8ff, 0.07, 0.018);

    // 湿地反光条纹
    var refl = function (x, z, w, d, col, op) {
      var m = new T.MeshBasicMaterial({
        map: softTex, color: new T.Color(col), transparent: true, opacity: op,
        blending: T.AdditiveBlending, depthWrite: false
      });
      var mesh = new T.Mesh(new T.PlaneGeometry(w, d), m);
      mesh.rotation.x = -PI / 2;
      mesh.position.set(x, 0.016, z);
      mesh.renderOrder = 3;
      world.add(mesh);
      POOLS.push({ m: m, o: op, wet: 1 });
    };
    refl(-1.2, 7.4, 8.0, 4.6, 0xffc088, 0.11);
    refl(4.9, -4.2, 2.2, 6.0, 0xff8a72, 0.14);
    refl(5.0, 7.2, 3.0, 3.4, 0x7fffe0, 0.10);
    refl(6.9, 8.6, 2.6, 2.6, 0xffb877, 0.12);

    // 雨棚滴水线
    var drip = basic(0xd8e8ff, { transparent: true, opacity: 0.26, blending: T.AdditiveBlending, depthWrite: false });
    for (var i = 0; i < 26; i++) {
      addBox(0.018, rnd(0.10, 0.34), 0.018, drip, -5.3 + i * 0.28, 3.02 - rnd(0, 0.16), 2.76,
        { ol: false, cast: false, recv: false });
    }
  }

  /* ================= 雨 ================= */
  var rainMat, rainMesh;
  function buildRain() {
    var N = 1400, H = 17, LEN = 0.62;
    var pos = new Float32Array(N * 6);
    var seed = new Float32Array(N * 2);
    var loc = new Float32Array(N * 2);
    var spd = new Float32Array(N * 2);
    for (var i = 0; i < N; i++) {
      var x = rnd(-11.4, 11.4), z = rnd(-11.4, 11.4), y = Math.random() * H;
      var s = Math.random();
      var v = rnd(9.5, 14.5);
      var o = i * 6;
      pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
      pos[o + 3] = x; pos[o + 4] = y; pos[o + 5] = z;
      seed[i * 2] = s; seed[i * 2 + 1] = s;
      loc[i * 2] = 0; loc[i * 2 + 1] = -LEN * rnd(0.7, 1.35);
      spd[i * 2] = v; spd[i * 2 + 1] = v;
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new T.BufferAttribute(seed, 1));
    g.setAttribute('aLocal', new T.BufferAttribute(loc, 1));
    g.setAttribute('aSpeed', new T.BufferAttribute(spd, 1));
    rainMat = new T.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uCol: { value: new T.Color(0xbcd9ff) }, uOp: { value: 0.22 },
        uBox: { value: new T.Vector4(-6.05, -7.45, 2.05, 1.85) }
      },
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: [
        'attribute float aSeed; attribute float aLocal; attribute float aSpeed;',
        'uniform float uTime; varying float vA; varying vec3 vP;',
        'void main(){',
        '  float H = 17.0;',
        '  float y = mod(aSeed * H - uTime * aSpeed, H);',
        '  vec3 p = position;',
        '  p.y = y + aLocal;',
        '  p.x += aLocal * 0.22;',
        '  p.z += aLocal * 0.10;',
        '  vP = p;',
        '  vA = smoothstep(-1.0, 1.5, p.y) * (1.0 - smoothstep(11.0, 17.0, p.y));',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uCol; uniform float uOp; uniform vec4 uBox; varying float vA; varying vec3 vP;',
        'void main(){',
        '  if (vP.x > uBox.x && vP.x < uBox.z && vP.z > uBox.y && vP.z < uBox.w && vP.y < 5.62) discard;',
        '  gl_FragColor = vec4(uCol, uOp * vA);',
        '}'
      ].join('\n')
    });
    rainMesh = new T.LineSegments(g, rainMat);
    rainMesh.frustumCulled = false;
    scene.add(rainMesh);
  }

  /* ================= 轮廓线烘焙 ================= */
  function bakeOutlines(root, startOp) {
    root.updateMatrixWorld(true);
    var pos = [];
    var v = new T.Vector3();
    root.traverse(function (o) {
      if (!o.isMesh || !o.userData.ol) return;
      var eg = new T.EdgesGeometry(o.geometry, o.userData.ola || 24);
      var p = eg.attributes.position;
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
        pos.push(v.x, v.y, v.z);
      }
      eg.dispose();
    });
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    var ls = new T.LineSegments(g, new T.LineBasicMaterial({
      color: 0x080c15, transparent: true, opacity: startOp === undefined ? 0.78 : startOp
    }));
    ls.renderOrder = 5;
    scene.add(ls);
    return ls;
  }

  /* ================= 相机控制 ================= */
  var cam = { th: 0.16, ph: 1.34, d: 58, tth: 0.645, tph: 1.165, td: 23.4 };
  var intro = true, introT0 = -1, introFrom = { th: 0.18, ph: 1.32, d: 60 };
  (function () {
    var h = (location.hash || '').replace('#', '');
    if (!h) return;
    var q = {};
    h.split('&').forEach(function (kv) { var a = kv.split('='); q[a[0]] = parseFloat(a[1]); });
    if (!isNaN(q.th)) { cam.th = cam.tth = q.th; }
    if (!isNaN(q.ph)) { cam.ph = cam.tph = q.ph; }
    if (!isNaN(q.d)) { cam.d = cam.td = q.d; }
    if (!isNaN(q.th) || !isNaN(q.ph) || !isNaN(q.d)) { intro = false; window.__dbgCam = true; }
    if (q.in === 1 || q.in === 2) window.__autoEnter = q.in;
    if (/(^|&)asm=0/.test(h)) window.__noAsm = true;
    var _am = h.match(/asmt=([0-9.]+)/);
    if (_am) window.__asmT = parseFloat(_am[1]);
    if (!isNaN(q.t)) window.__moodT = q.t;
    if (!isNaN(q.w)) window.__moodW = q.w;
  })();

  var TGT = new T.Vector3(-0.30, 2.25, -0.10);
  function applyCam() {
    var sp = Math.sin(cam.ph), cp = Math.cos(cam.ph);
    camera.position.set(
      TGT.x + cam.d * sp * Math.sin(cam.th),
      TGT.y + cam.d * cp,
      TGT.z + cam.d * sp * Math.cos(cam.th)
    );
    camera.lookAt(TGT);
  }

  function stopIntro() {
    if (!intro) return;
    intro = false;
    cam.tth = cam.th; cam.tph = cam.ph; cam.td = cam.d;
  }

  function fitDist() {
    var a = window.innerWidth / window.innerHeight;
    var base = a < 1.35 ? 23.4 * Math.min(2.1, 1.35 / Math.max(a, 0.45)) : 23.4;
    return base;
  }

  /* ================= 视角状态机：全景 ⇄ 店内 ================= */
  var STORE_PROXY = null, NEON_MAT = null;
  var VIEW = {
    mode: 'overview',        // overview | toInterior | interior | toOverview
    t: 0, dur: 1.45,
    from: new T.Vector3(), to: new T.Vector3(),
    fromT: new T.Vector3(), toT: new T.Vector3(),
    ctrl: new T.Vector3(),
    fromFov: 35, toFov: 35,
    eye: new T.Vector3(-3.34, 1.62, 0.95),
    yaw: PI, pitch: -0.09, yawT: PI, pitchT: -0.09, vel: 0,
    saved: null
  };
  var EYE_H = 1.62, LOOK_R = 3;
  var _lookV = new T.Vector3();
  var WALKBOX = [-5.42, -6.82, 1.42, 1.54];
  var BLOCKS = [
    [-5.56, -7.10, 0.90, -6.34],   // 冷藏柜
    [0.81, -7.00, 1.67, -6.20],    // 冰淇淋柜
    [-4.60, -5.20, -3.88, 0.10],   // 中岛 A
    [-2.80, -5.20, -2.08, 0.10],   // 中岛 B
    [-1.00, -5.20, -0.28, 0.10],   // 中岛 C
    [-5.70, -5.90, -5.24, -0.30],  // 左墙货架
    [1.24, -5.80, 1.70, -2.60],    // 右墙货架
    [1.12, -2.21, 1.68, -1.59],    // 复印机
    [1.14, 0.67, 1.70, 1.29],      // ATM
    [-5.46, 0.39, -3.74, 1.17],    // 柜台
    [-1.95, 1.39, -0.65, 1.73],    // 杂志架
    [-5.42, -0.01, -3.82, 0.33]    // 柜台后矮架
  ];

  function overviewPoint(st, out) {
    var sp = Math.sin(st.ph), cp = Math.cos(st.ph);
    out.set(TGT.x + st.d * sp * Math.sin(st.th), TGT.y + st.d * cp,
      TGT.z + st.d * sp * Math.cos(st.th));
    return out;
  }

  function collide() {
    var p = VIEW.eye, m = 0.26, i;
    p.x = Math.min(WALKBOX[2], Math.max(WALKBOX[0], p.x));
    p.z = Math.min(WALKBOX[3], Math.max(WALKBOX[1], p.z));
    for (i = 0; i < BLOCKS.length; i++) {
      var b = BLOCKS[i];
      var x0 = b[0] - m, z0 = b[1] - m, x1 = b[2] + m, z1 = b[3] + m;
      if (p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1) {
        var dL = p.x - x0, dR = x1 - p.x, dB = p.z - z0, dF = z1 - p.z;
        var mn = Math.min(dL, dR, dB, dF);
        if (mn === dL) p.x = x0;
        else if (mn === dR) p.x = x1;
        else if (mn === dB) p.z = z0;
        else p.z = z1;
        VIEW.vel *= 0.15;
      }
    }
  }

  function enterStore() {
    if (VIEW.mode !== 'overview' || !STORE_PROXY) return;
    intro = false;
    VIEW.saved = { th: cam.th, ph: cam.ph, d: cam.d };
    VIEW.mode = 'toInterior';
    VIEW.t = 0;
    VIEW.from.copy(camera.position);
    VIEW.fromT.copy(TGT);
    VIEW.fromFov = camera.fov;

    VIEW.eye.set(-3.34, EYE_H, 0.95);
    VIEW.yaw = VIEW.yawT = PI;
    VIEW.pitch = VIEW.pitchT = -0.09;
    VIEW.vel = 0;
    VIEW.to.copy(VIEW.eye);
    VIEW.toT.set(VIEW.eye.x, EYE_H - 0.05, VIEW.eye.z - LOOK_R);
    VIEW.toFov = 50;
    VIEW.ctrl.set(-3.34, 3.85, 8.4);
    camera.near = 0.12;
    camera.updateProjectionMatrix();
    showHint('WASD 移动 · 拖动环视 · 滚轮前后 · 双击或 ESC 离开');
  }

  function exitStore() {
    if (VIEW.mode !== 'interior') return;
    VIEW.mode = 'toOverview';
    VIEW.t = 0;
    VIEW.from.copy(camera.position);
    var cp = Math.cos(VIEW.pitch);
    VIEW.fromT.set(
      VIEW.eye.x + Math.sin(VIEW.yaw) * cp * LOOK_R,
      VIEW.eye.y + Math.sin(VIEW.pitch) * LOOK_R,
      VIEW.eye.z + Math.cos(VIEW.yaw) * cp * LOOK_R
    );
    VIEW.fromFov = camera.fov;
    overviewPoint(VIEW.saved || { th: 0.645, ph: 1.165, d: 23.4 }, VIEW.to);
    VIEW.toT.copy(TGT);
    VIEW.toFov = 35;
    VIEW.ctrl.set(-3.34, 3.95, 8.2);
    hideHint();
  }

  function stepTransition(dt) {
    VIEW.t += dt;
    var u = Math.min(1, VIEW.t / VIEW.dur);
    var e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    var a = 1 - e;
    camera.position.set(
      a * a * VIEW.from.x + 2 * a * e * VIEW.ctrl.x + e * e * VIEW.to.x,
      a * a * VIEW.from.y + 2 * a * e * VIEW.ctrl.y + e * e * VIEW.to.y,
      a * a * VIEW.from.z + 2 * a * e * VIEW.ctrl.z + e * e * VIEW.to.z
    );
    _lookV.set(
      VIEW.fromT.x + (VIEW.toT.x - VIEW.fromT.x) * e,
      VIEW.fromT.y + (VIEW.toT.y - VIEW.fromT.y) * e,
      VIEW.fromT.z + (VIEW.toT.z - VIEW.fromT.z) * e
    );
    camera.lookAt(_lookV);
    camera.fov = VIEW.fromFov + (VIEW.toFov - VIEW.fromFov) * e;
    camera.updateProjectionMatrix();

    if (u >= 1) {
      if (VIEW.mode === 'toInterior') {
        VIEW.mode = 'interior';
      } else {
        VIEW.mode = 'overview';
        camera.near = 0.5;
        camera.fov = 35;
        camera.updateProjectionMatrix();
        if (VIEW.saved) {
          cam.th = cam.tth = VIEW.saved.th;
          cam.ph = cam.tph = VIEW.saved.ph;
          cam.d = cam.td = VIEW.saved.d;
        }
        applyCam();
      }
    }
  }

  function stepInterior(dt) {
    var k = 1 - Math.pow(0.0008, dt);
    VIEW.yaw += (VIEW.yawT - VIEW.yaw) * k;
    VIEW.pitch += (VIEW.pitchT - VIEW.pitch) * k;

    // WASD 行走：W/S 前后，A/D 左右平移（沿视线水平投影）
    var fwd = (KEYS.w ? 1 : 0) - (KEYS.s ? 1 : 0);
    var str = (KEYS.d ? 1 : 0) - (KEYS.a ? 1 : 0);
    if (fwd || str) {
      var len = Math.sqrt(fwd * fwd + str * str);
      var sp = (KEYS.shift ? 3.3 : 1.75) * dt / len;
      var fx = Math.sin(VIEW.yaw), fz = Math.cos(VIEW.yaw);
      VIEW.eye.x += (fx * fwd - fz * str) * sp;
      VIEW.eye.z += (fz * fwd + fx * str) * sp;
      VIEW.vel *= Math.pow(0.02, dt);
      collide();
    }

    VIEW.vel *= Math.pow(0.045, dt);
    if (Math.abs(VIEW.vel) > 0.002) {
      var s = VIEW.vel * dt;
      VIEW.eye.x += Math.sin(VIEW.yaw) * s;
      VIEW.eye.z += Math.cos(VIEW.yaw) * s;
      collide();
    }
    VIEW.eye.y = EYE_H;
    var cp = Math.cos(VIEW.pitch);
    _lookV.set(
      VIEW.eye.x + Math.sin(VIEW.yaw) * cp * LOOK_R,
      VIEW.eye.y + Math.sin(VIEW.pitch) * LOOK_R,
      VIEW.eye.z + Math.cos(VIEW.yaw) * cp * LOOK_R
    );
    camera.position.copy(VIEW.eye);
    camera.lookAt(_lookV);
    if (Math.abs(camera.fov - 50) > 0.05) {
      camera.fov += (50 - camera.fov) * k;
      camera.updateProjectionMatrix();
    }
  }

  /* ---- 提示条 ---- */
  var hintEl = document.getElementById('hint'), hintTimer = 0;
  function showHint(txt, ms) {
    if (!hintEl) return;
    hintEl.textContent = txt;
    hintEl.classList.add('on');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () { hintEl.classList.remove('on'); }, ms || 4600);
  }
  function hideHint() { if (hintEl) hintEl.classList.remove('on'); }

  /* ---- 拾取 ---- */
  var raycaster = new T.Raycaster(), _ndc = new T.Vector2();
  function hitStore(cx, cy) {
    if (!STORE_PROXY) return false;
    var r = renderer.domElement.getBoundingClientRect();
    _ndc.x = ((cx - r.left) / r.width) * 2 - 1;
    _ndc.y = -((cy - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(_ndc, camera);
    return raycaster.intersectObject(STORE_PROXY, false).length > 0;
  }

  var _moved = false, lastTap = 0;
  function handleClick(e) {
    if (VIEW.mode === 'overview') {
      if (hitStore(e.clientX, e.clientY)) enterStore();
    } else if (VIEW.mode === 'interior') {
      var n = performance.now();
      if (n - lastTap < 380) exitStore();
      lastTap = n;
    }
  }

  (function initControls() {
    var el = renderer.domElement;
    var ptrs = new Map();
    var dragging = false, lx = 0, ly = 0, pinch = 0;
    var downX = 0, downY = 0, downT = 0, hoverN = 0;

    el.addEventListener('pointerdown', function (e) {
      el.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      stopIntro();
      if (ptrs.size === 1) {
        dragging = true; lx = e.clientX; ly = e.clientY;
        downX = e.clientX; downY = e.clientY; downT = performance.now(); _moved = false;
      }
      if (ptrs.size === 2) {
        var a = Array.from(ptrs.values());
        pinch = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
        dragging = false;
      }
    });

    el.addEventListener('pointermove', function (e) {
      if (!ptrs.has(e.pointerId)) {
        if (VIEW.mode === 'overview' && (hoverN++ % 5 === 0)) {
          el.style.cursor = hitStore(e.clientX, e.clientY) ? 'pointer' : 'grab';
        }
        return;
      }
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2) {
        var a = Array.from(ptrs.values());
        var d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
        if (pinch > 0) {
          if (VIEW.mode === 'interior') {
            VIEW.vel += (d - pinch) * 0.05;
          } else if (VIEW.mode === 'overview') {
            cam.td = Math.max(14, Math.min(78, cam.td * (pinch / d)));
          }
        }
        pinch = d;
        return;
      }
      if (!dragging) return;
      var dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      if (Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 6) _moved = true;

      if (VIEW.mode === 'interior') {
        VIEW.yawT -= dx * 0.0046;
        VIEW.pitchT = Math.max(-0.95, Math.min(0.95, VIEW.pitchT - dy * 0.0036));
      } else if (VIEW.mode === 'overview') {
        cam.tth -= dx * 0.0062;
        cam.tph = Math.max(0.16, Math.min(1.44, cam.tph - dy * 0.0052));
      }
    });

    function up(e) {
      var wasOne = ptrs.size === 1;
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinch = 0;
      if (ptrs.size === 0) {
        dragging = false;
        if (wasOne && !_moved && performance.now() - downT < 500) handleClick(e);
      }
    }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);

    el.addEventListener('wheel', function (e) {
      e.preventDefault();
      stopIntro();
      if (VIEW.mode === 'interior') {
        VIEW.vel -= Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY) / 100, 2) * 1.9;
        return;
      }
      if (VIEW.mode !== 'overview') return;
      var k = Math.exp((e.deltaY > 0 ? 1 : -1) * Math.min(Math.abs(e.deltaY) / 120, 2) * 0.13);
      cam.td = Math.max(13, Math.min(80, cam.td * k));
    }, { passive: false });

    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  })();

  /* ================= 键盘：WASD ================= */
  var KEYS = { w: 0, a: 0, s: 0, d: 0, shift: 0 };

  function keyOf(e) {
    var c = e.code || '';
    if (c === 'KeyW') return 'w';
    if (c === 'KeyA') return 'a';
    if (c === 'KeyS') return 's';
    if (c === 'KeyD') return 'd';
    if (c === 'ShiftLeft' || c === 'ShiftRight') return 'shift';
    var k = (e.key || '').toLowerCase();
    return (k === 'w' || k === 'a' || k === 's' || k === 'd' || k === 'shift') ? k : null;
  }

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (VIEW.mode === 'interior') exitStore();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;   // 不劫持浏览器快捷键
    var n = keyOf(e);
    if (!n) return;
    KEYS[n] = 1;
    e.preventDefault();
    stopIntro();
  });

  window.addEventListener('keyup', function (e) {
    var n = keyOf(e);
    if (!n) return;
    KEYS[n] = 0;
    e.preventDefault();
  });

  window.addEventListener('blur', function () {
    KEYS.w = KEYS.a = KEYS.s = KEYS.d = KEYS.shift = 0;
  });

  /* ================= 组装 ================= */
  var _gn0 = world.children.length;
  buildGround();
  while (world.children.length > _gn0) GROUND.add(world.children[_gn0]);
  buildStore();
  buildProps();
  buildAtmos();
  buildRain();

  /* ================= 入场组装动画 ================= */
  var ASM = {
    on: !window.__noAsm && !window.__autoEnter, freeze: false, done: false,
    t: 0, total: 4.8, lit: 0, maxY: 1, parts: [], lines: null
  };

  function collectAssembly() {
    world.updateMatrixWorld(true);
    var v = new T.Vector3(), list = [], i;
    world.traverse(function (o) {
      if (o === STORE_PROXY) return;
      if (!o.isMesh && !o.isSprite) return;
      if (o.userData.noAsm) return;
      v.setFromMatrixPosition(o.matrixWorld);
      list.push({
        o: o, wy: v.y, by: o.position.y,
        sx: o.scale.x, sy: o.scale.y, sz: o.scale.z, d: 0, dur: 0.9
      });
    });
    var maxY = 0.6;
    for (i = 0; i < list.length; i++) if (list[i].wy > maxY) maxY = list[i].wy;
    ASM.maxY = maxY;
    for (i = 0; i < list.length; i++) {
      var a = list[i];
      var h = Math.max(0, a.wy) / maxY;
      var r = Math.abs((Math.sin(i * 127.1 + 3.7) * 43758.5453) % 1);
      a.d = 0.30 + Math.pow(h, 0.75) * 3.10 + r * 0.35;
      a.dur = 0.78 + r * 0.26;
      a.o.visible = false;
    }
    ASM.parts = list;
  }

  function stepAssembly(dt) {
    var parts = ASM.parts, n = parts.length, i;
    ASM.t += dt;
    for (i = 0; i < n; i++) {
      var a = parts[i];
      var u = (ASM.t - a.d) / a.dur;
      if (u <= 0) continue;
      if (u > 1) u = 1;
      var e = 1 - (1 - u) * (1 - u) * (1 - u);
      var o = a.o;
      o.visible = true;
      o.position.y = a.by - (a.wy + 0.32) * (1 - e);
      var sc = 0.90 + 0.10 * e;
      o.scale.set(a.sx * sc, a.sy * sc, a.sz * sc);
    }
    ASM.lit = Math.max(0, Math.min(1, (ASM.t - 3.55) / 1.20));
    if (ASM.t >= ASM.total) finishAssembly();
  }

  function finishAssembly() {
    if (ASM.done) return;
    ASM.done = true;
    ASM.on = false;
    ASM.lit = 1;
    for (var i = 0; i < ASM.parts.length; i++) {
      var a = ASM.parts[i];
      a.o.visible = true;
      a.o.position.y = a.by;
      a.o.scale.set(a.sx, a.sy, a.sz);
    }
    ASM.parts = [];
    ASM.lines = bakeOutlines(world, 0);
    renderer.shadowMap.autoUpdate = false;
  }

  function skipAssembly() {
    if (!ASM.on || ASM.freeze) return;
    ASM.t = ASM.total;
    stepAssembly(0);
  }

  if (ASM.on) {
    collectAssembly();
    if (window.__asmT !== undefined) {
      ASM.t = window.__asmT;
      stepAssembly(0);
      ASM.freeze = true;
    }
    window.addEventListener('pointerdown', skipAssembly);
    window.addEventListener('wheel', skipAssembly, { passive: true });
    window.addEventListener('keydown', skipAssembly);
  }

  /* ================= 循环 ================= */
  var clock = new T.Clock();
  var smoothDt = 0.016, lastTune = 0, indoorScale = 1;
  var booted = false;
  if (!window.__dbgCam) cam.td = fitDist();

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    resizeRefl();
    if (!intro) cam.td = Math.min(cam.td, fitDist());
  }
  window.addEventListener('resize', resize);

  /* ================= 时间 / 天气 氛围 ================= */
  var MOOD = { t: 0, tT: 0, w: 1, wT: 1 };
  if (window.__moodT !== undefined) { MOOD.t = MOOD.tT = window.__moodT; }
  if (window.__moodW !== undefined) { MOOD.w = MOOD.wT = window.__moodW; }
  var MC = {
    skyTopN: new T.Color(0x080c16), skyTopD: new T.Color(0x3d7cc0),
    skyMidN: new T.Color(0x121b30), skyMidD: new T.Color(0x9cc6e8),
    skyBotN: new T.Color(0x2a3750), skyBotD: new T.Color(0xe9dfcb),
    glowN: new T.Color(0x3b4a66), glowD: new T.Color(0xffe4b4),
    hemiN: new T.Color(0x4d6394), hemiD: new T.Color(0xc2d8f2),
    hemiGN: new T.Color(0x191420), hemiGD: new T.Color(0x8d836f),
    ambN: new T.Color(0x2c3654), ambD: new T.Color(0x9fb0c4),
    sunN: new T.Color(0xa9bdf2), sunD: new T.Color(0xfff1d6),
    fillN: new T.Color(0x6f8fc8), fillD: new T.Color(0xa8c4e0)
  };

  var MOODMATS = [
    { m: MAT.asphalt, n: new T.Color(0x39415a), d: new T.Color(0x5d6579) },
    { m: MAT.pave, n: new T.Color(0x6d768e), d: new T.Color(0x9ea7ba) },
    { m: MAT.plinth, n: new T.Color(0x1a1f2e), d: new T.Color(0x3d4557) },
    { m: MAT.plinthRim, n: new T.Color(0x3b465e), d: new T.Color(0x5c677d) },
    { m: MAT.curb, n: new T.Color(0x8d96ab), d: new T.Color(0xb5bdcd) },
    { m: MAT.concrete, n: new T.Color(0x7b849a), d: new T.Color(0x9ca5b7) }
  ];

  function applyMood() {
    var t = MOOD.t, w = MOOD.w, i;
    var u = skyMat.uniforms;
    u.uStars.value = (1 - t) * (1 - 0.82 * w) * 0.95;
    for (i = 0; i < MOODMATS.length; i++) {
      MOODMATS[i].m.color.copy(MOODMATS[i].n).lerp(MOODMATS[i].d, t);
    }
    if (NEON_MAT) NEON_MAT.opacity = 1 - 0.88 * t;
    u.cTop.value.copy(MC.skyTopN).lerp(MC.skyTopD, t);
    u.cMid.value.copy(MC.skyMidN).lerp(MC.skyMidD, t);
    u.cBot.value.copy(MC.skyBotN).lerp(MC.skyBotD, t);
    u.cGlow.value.copy(MC.glowN).lerp(MC.glowD, t);

    hemi.color.copy(MC.hemiN).lerp(MC.hemiD, t);
    hemi.groundColor.copy(MC.hemiGN).lerp(MC.hemiGD, t);
    hemi.intensity = 0.46 - 0.10 * t;

    amb.color.copy(MC.ambN).lerp(MC.ambD, t);
    amb.intensity = 0.24 - 0.02 * t;

    moon.color.copy(MC.sunN).lerp(MC.sunD, t);
    moon.intensity = 0.42 + 0.17 * t;
    moon.position.set(-17 + 31 * t, 21 + 3 * t, 12 + 5 * t);

    fill.color.copy(MC.fillN).lerp(MC.fillD, t);
    fill.intensity = 0.16 - 0.06 * t;

    var outK = 1 - 0.94 * t;
    for (i = 0; i < OUTDOOR.length; i++) OUTDOOR[i].intensity = OUTDOOR[i].userData.base * outK;

    var inK = indoorScale * (1 - 0.18 * t);
    for (i = 0; i < INDOOR.length; i++) INDOOR[i].intensity = INDOOR[i].userData.base * inK;

    var gk = 1 - 0.82 * t;
    for (i = 0; i < GLOWS.length; i++) GLOWS[i].s.material.opacity = GLOWS[i].o * gk * ASM.lit;

    var pk = 1 - 0.88 * t;
    for (i = 0; i < POOLS.length; i++) {
      POOLS[i].m.opacity = POOLS[i].o * pk * (POOLS[i].wet ? w : 1) * ASM.lit;
    }

    puddleMat.uniforms.uOp.value = 0.97 * w;
    wetMat.uniforms.uOp.value = 0.80 * w;
    for (i = 0; i < PUDDLE_MESHES.length; i++) PUDDLE_MESHES[i].visible = w > 0.02;
    if (WET_MESH) WET_MESH.visible = w > 0.02;
    for (i = 0; i < RIPPLES.length; i++) RIPPLES[i].m.visible = w > 0.02;

    if (rainMat) rainMat.uniforms.uOp.value = 0.22 * w * (1 - 0.30 * t) * ASM.lit;
    if (rainMesh) rainMesh.visible = w > 0.02;
  }

  function setMood(kind, v) {
    if (kind === 'time') MOOD.tT = v; else MOOD.wT = v;
    var el = document.getElementById('ui');
    if (el) {
      var all = el.querySelectorAll('b[data-v]');
      for (var i = 0; i < all.length; i++) {
        if (all[i].getAttribute('data-k') === kind) {
          all[i].classList.toggle('on', parseFloat(all[i].getAttribute('data-v')) === v);
        }
      }
    }
    stopIntro();
  }

  (function initUI() {
    var el = document.getElementById('ui');
    if (!el) return;
    var btns = el.querySelectorAll('b[data-v]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      btns[i].addEventListener('click', function (e) {
        e.stopPropagation();
        setMood(this.getAttribute('data-k'), parseFloat(this.getAttribute('data-v')));
      });
    }
  })();

  function tick() {
    requestAnimationFrame(tick);
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;

    // 入场组装
    if (ASM.on && !ASM.freeze) stepAssembly(dt);
    if (ASM.lines && ASM.lines.material.opacity < 0.78) {
      ASM.lines.material.opacity = Math.min(0.78, ASM.lines.material.opacity + dt * 1.8);
    }

    // 相机：三态（全景 / 过渡 / 店内）
    if (VIEW.mode === 'interior') {
      stepInterior(dt);
    } else if (VIEW.mode === 'toInterior' || VIEW.mode === 'toOverview') {
      stepTransition(dt);
    } else {
      if (intro) {
        if (introT0 < 0) introT0 = t;
        var u = Math.min(1, (t - introT0) / 4.3);
        var e = 1 - Math.pow(1 - u, 3);
        cam.th = introFrom.th + (cam.tth - introFrom.th) * e;
        cam.ph = introFrom.ph + (cam.tph - introFrom.ph) * e;
        cam.d = introFrom.d + (cam.td - introFrom.d) * e;
        if (u >= 1) intro = false;
      } else {
        if (KEYS.a) cam.tth -= 1.15 * dt;
        if (KEYS.d) cam.tth += 1.15 * dt;
        if (KEYS.w) cam.td = Math.max(13, cam.td * (1 - 1.15 * dt));
        if (KEYS.s) cam.td = Math.min(80, cam.td * (1 + 1.15 * dt));
        var k = 1 - Math.pow(0.0016, dt);
        cam.th += (cam.tth - cam.th) * k;
        cam.ph += (cam.tph - cam.ph) * k;
        cam.d += (cam.td - cam.d) * k;
      }
      applyCam();
    }

    // 平面反射：隔帧更新，远距离/隐藏页签时跳过
    REFL.cnt++;
    if ((!REFL.ready || REFL.cnt % REFL.every === 0) && !document.hidden && MOOD.w > 0.04 &&
      !ASM.on && (VIEW.mode !== 'overview' || cam.d < 48)) {
      updateReflection();
    }
    for (var wi = 0; wi < WATER_MATS.length; wi++) WATER_MATS[wi].uniforms.uTime.value = t;

    // 进店压光 + 时间/天气过渡
    var wantIn = VIEW.mode === 'interior' ? 0.55 : 1;
    indoorScale += (wantIn - indoorScale) * (1 - Math.pow(0.02, dt));
    MOOD.t += (MOOD.tT - MOOD.t) * (1 - Math.pow(0.0025, dt));
    MOOD.w += (MOOD.wT - MOOD.w) * (1 - Math.pow(0.0025, dt));
    var moodMoving = Math.abs(MOOD.tT - MOOD.t) > 0.0015 || Math.abs(MOOD.wT - MOOD.w) > 0.0015;
    renderer.shadowMap.autoUpdate = moodMoving || ASM.on;
    applyMood();

    // 自适应反射频率（掉帧时降频）
    smoothDt += (dt - smoothDt) * 0.06;
    if (t - lastTune > 1.2) {
      lastTune = t;
      REFL.every = smoothDt > 0.030 ? 4 : (smoothDt > 0.0215 ? 3 : 2);
      if (VIEW.mode === 'interior') REFL.every = 4;
    }

    // 雨
    if (rainMat) rainMat.uniforms.uTime.value = t;

    // 涟漪
    for (var i = 0; i < RIPPLES.length; i++) {
      var r = RIPPLES[i];
      var u = (t * r.sp + r.ph) % 1;
      var s = 0.16 + u * 0.62;
      r.m.scale.set(s, s, s);
      r.mat.opacity = (1 - u) * (1 - u) * 0.42 * MOOD.w;
    }

    // 霓虹呼吸
    var br = 0.92 + Math.sin(t * 1.7) * 0.05 + Math.sin(t * 5.3) * 0.02;

    renderer.render(scene, camera);
    if (!booted) {
      booted = true;
      if (!ASM.on) {
        bakeOutlines(world);
        renderer.shadowMap.autoUpdate = false;
      }
      var b = document.getElementById('boot');
      if (b) { b.classList.add('off'); setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 1200); }
      setTimeout(function () { if (VIEW.mode === 'overview') showHint('点击店铺可进入店内'); }, ASM.on ? 5600 : 2600);

    }
  }

  applyCam();
  resize();
  if (window.__autoEnter === 2) {
    enterStore();
    VIEW.t = VIEW.dur;
    stepTransition(0);
    indoorScale = 0.55;
  } else if (window.__autoEnter === 1) {
    setTimeout(function () { if (VIEW.mode === 'overview') enterStore(); }, 400);
  }
  tick();
})();
