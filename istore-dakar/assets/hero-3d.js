import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

(function () {
  'use strict';

  var cv = document.getElementById('hero-3d');
  var zone = document.querySelector('.hero');
  var stage = document.querySelector('.stage');
  if (!cv || !zone || !stage) return;

  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if (matchMedia('(orientation:landscape) and (pointer:coarse) and (max-height:480px)').matches) return;

  try {
    var testGl = document.createElement('canvas').getContext('webgl2') ||
                 document.createElement('canvas').getContext('webgl');
    if (!testGl) { stage.classList.add('film-rate'); return; }
  } catch (e) { stage.classList.add('film-rate'); return; }

  var MOBILE = window.innerWidth < 768;
  var BG = 0xFAFAF8;
  var SP = 24;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.FogExp2(BG, 0.007);

  var camera = new THREE.PerspectiveCamera(
    MOBILE ? 60 : 50,
    window.innerWidth / window.innerHeight, 0.1, 250
  );

  var renderer = new THREE.WebGLRenderer({
    canvas: cv, antialias: !MOBILE, powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(MOBILE ? 1 : 1.5, window.devicePixelRatio || 1));
  renderer.setSize(window.innerWidth, window.innerHeight);

  scene.add(new THREE.AmbientLight(0xffffff, 0.82));
  var dir = new THREE.DirectionalLight(0xffffff, 0.38);
  dir.position.set(4, 10, 6);
  scene.add(dir);

  var matA = new THREE.MeshStandardMaterial({ color: 0xEBEBE9, roughness: 0.34, metalness: 0.04 });
  var matB = new THREE.MeshStandardMaterial({ color: 0xD8D8D6, roughness: 0.28, metalness: 0.06 });
  var matC = new THREE.MeshStandardMaterial({ color: 0xF5F5F3, roughness: 0.40, metalness: 0.02 });

  var gPhone  = new THREE.BoxGeometry(0.42, 0.85, 0.04);
  var gBox    = new THREE.BoxGeometry(0.65, 0.95, 0.18);
  var gConsol = new THREE.BoxGeometry(1.40, 0.28, 0.75);
  var gPad    = new THREE.BoxGeometry(0.55, 0.28, 0.38);
  var gLaptop = new THREE.BoxGeometry(1.50, 0.035, 1.05);
  var gTablet = new THREE.BoxGeometry(0.95, 0.025, 0.68);
  var gCase   = new THREE.BoxGeometry(0.48, 0.68, 0.055);
  var gDust   = new THREE.BoxGeometry(0.08, 0.08, 0.08);

  var meshes = [];
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function add(geo, x, y, z, rx, ry, rz, mat) {
    var m = new THREE.Mesh(geo, mat || matA);
    m.position.set(x, y, z);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    m.userData = { spd: rnd(0.0006, 0.0025), ph: rnd(0, 6.28), by: y, amp: rnd(0.06, 0.18) };
    scene.add(m);
    meshes.push(m);
  }

  var z2 = -SP, z3 = -2 * SP, z4 = -3 * SP, z5 = -4 * SP, z6 = -5 * SP;

  add(gPhone, -1.8,  0.6,  -1,   0.12,  0.35,  0.06, matA);
  add(gPhone,  1.4, -0.4,   1.2, -0.18, -0.25,  0.12, matB);
  add(gPhone,  0.9,  1.3,  -0.6,  0.22,  0.55, -0.12, matA);
  if (!MOBILE) {
    add(gPhone, -0.7, -0.9, 0.4, -0.12, 0.42, 0.22, matC);
    add(gBox, 1.8, 0.8, 0.5, 0.08, -0.18, 0.04, matB);
  }

  add(gBox,   -1.6,  0.4,  z2 + 1,   0.10,  0.22,  0.06, matA);
  add(gPhone,  1.3, -0.3,  z2 - 0.8, -0.14, -0.30,  0.10, matB);
  add(gBox,    0.6,  0.9,  z2 + 0.3,  0.16,  0.44, -0.08, matC);
  if (!MOBILE) {
    add(gPhone, -0.8, -0.7, z2 - 0.5, 0.20, -0.15, 0.14, matA);
    add(gPhone,  1.7,  0.6, z2 + 0.8, -0.08, 0.32, 0.06, matB);
  }

  add(gConsol, -1.4,  0.5,  z3 + 0.8,  0.08,  0.22,  0.04, matA);
  add(gConsol,  1.2, -0.4,  z3 - 0.6, -0.06, -0.28,  0.08, matB);
  add(gPad,     0.5,  1.1,  z3,        0.16,  0.42, -0.10, matA);
  if (!MOBILE) add(gPad, -0.7, -0.8, z3 + 0.4, -0.12, 0.18, 0.14, matC);

  add(gConsol,  1.5,  0.4,  z4,       0.06, -0.20,  0.04, matA);
  add(gCase,   -1.1,  0.8,  z4 - 0.8, 0.22,  0.32, -0.10, matB);
  add(gCase,   -0.3, -0.6,  z4 + 0.6,-0.12, -0.38,  0.14, matA);
  if (!MOBILE) add(gPad, 0.8, -0.3, z4 - 0.4, 0.14, 0.20, 0.10, matC);

  add(gLaptop, -1.1,  0.7,  z5 + 0.4,  0.08,  0.32,  0.03, matA);
  add(gLaptop,  1.3, -0.4,  z5 - 0.8, -0.06, -0.24,  0.04, matB);
  if (!MOBILE) add(gTablet, 0.4, 1.2, z5, 0.12, 0.48, -0.06, matC);

  add(gPhone,  -1.5,  0.4,  z6,       0.12,  0.24,  0.06, matA);
  add(gConsol,  1.1,  0.8,  z6 - 0.8, 0.06, -0.28,  0.08, matB);
  add(gLaptop,  0.5, -0.5,  z6 + 0.6,-0.08,  0.38, -0.04, matC);
  if (!MOBILE) {
    add(gBox, -0.8, -0.6, z6 - 0.2, 0.20, -0.14, 0.12, matA);
    add(gPad,  0.3,  1.0, z6 + 0.2,-0.10,  0.30, 0.08, matB);
  }

  for (var i = 0, n = MOBILE ? 12 : 25; i < n; i++) {
    add(gDust, rnd(-4.5, 4.5), rnd(-2.5, 3), rnd(5, z6 - 5),
      rnd(0, 1), rnd(0, 1), rnd(0, 1), Math.random() > 0.5 ? matB : matA);
  }

  var path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0,    2.8,   14),
    new THREE.Vector3(0,    0.6,    2),
    new THREE.Vector3(-1.2, 0.9,  -SP * 0.5),
    new THREE.Vector3(0.8,  0.3,   z2),
    new THREE.Vector3(0,    1.0,  -SP * 1.5),
    new THREE.Vector3(-0.8, 0.5,   z3),
    new THREE.Vector3(0.4,  0.8,  -SP * 2.5),
    new THREE.Vector3(0.8,  0.2,   z4),
    new THREE.Vector3(-0.3, 0.6,  -SP * 3.5),
    new THREE.Vector3(0,    0.4,   z5),
    new THREE.Vector3(0.4,  0.8,  -SP * 4.5),
    new THREE.Vector3(0,    0.5,   z6),
    new THREE.Vector3(0,    0.2,   z6 - 8)
  ]);

  var MAP_S = [0, .124, .175, .299, .351, .474, .526, .650, .701, .825, .876, 1];
  var MAP_C = [0, .07,  .16,  .25,  .33,  .42,  .50,  .58,  .66,  .75,  .83,  1];

  function scrollToPath(p) {
    for (var j = 1; j < MAP_S.length; j++) {
      if (p <= MAP_S[j]) {
        var f = (p - MAP_S[j - 1]) / (MAP_S[j] - MAP_S[j - 1]);
        return MAP_C[j - 1] + f * (MAP_C[j] - MAP_C[j - 1]);
      }
    }
    return 1;
  }

  var zoneTop = 0, zoneTravel = 1;
  function measure() {
    var y = window.scrollY || 0;
    var r = zone.getBoundingClientRect();
    zoneTop = r.top + y;
    zoneTravel = Math.max(1, r.height - window.innerHeight);
  }
  function progression() {
    return Math.min(1, Math.max(0, ((window.scrollY || 0) - zoneTop) / zoneTravel));
  }

  var prog = 0, target = 0, onScreen = true, rafId = null, lastT = 0;

  function render(now) {
    if (!onScreen) { rafId = null; return; }
    rafId = requestAnimationFrame(render);

    target = scrollToPath(progression());

    if (document.documentElement.classList.contains('lenis')) {
      prog = target;
    } else {
      var dt = Math.min(100, now - (lastT || now));
      lastT = now;
      prog += (target - prog) * (1 - Math.pow(0.66, dt / 16.667));
      if (Math.abs(target - prog) < 0.0003) prog = target;
    }

    var t = Math.max(0.001, Math.min(0.999, prog));
    camera.position.copy(path.getPointAt(t));
    camera.lookAt(path.getPointAt(Math.min(0.999, t + 0.02)));

    var sec = now * 0.001;
    for (var k = 0; k < meshes.length; k++) {
      var m = meshes[k];
      m.rotation.y += m.userData.spd;
      m.position.y = m.userData.by + Math.sin(sec * 0.4 + m.userData.ph) * m.userData.amp;
    }

    renderer.render(scene, camera);
  }

  function onScroll() {
    if (rafId === null && onScreen) { lastT = 0; rafId = requestAnimationFrame(render); }
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    measure();
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      onScreen = es[0].isIntersecting;
      if (onScreen && rafId === null) { lastT = 0; rafId = requestAnimationFrame(render); }
    }, { threshold: 0 }).observe(stage);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  measure();
  prog = target = scrollToPath(progression());
  camera.position.copy(path.getPointAt(Math.max(0.001, Math.min(0.999, prog))));
  camera.lookAt(path.getPointAt(Math.min(0.999, prog + 0.02)));
  renderer.render(scene, camera);

  stage.classList.add('film-pret');
  rafId = requestAnimationFrame(render);
})();
