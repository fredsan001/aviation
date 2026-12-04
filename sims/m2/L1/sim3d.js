// ============================================================
// MOTOR DE SIMULACIONES 3D v2 · Ground School Freddy Sandoval
// Escena holográfica + Cessna 172 y Piper PA-28 (modelos oficiales, sin modificar)
// Superficies de control como objetos aparte · flechas 3D · flujo de aire · etiquetas
// Convenciones: nariz +X, arriba +Y, ala derecha +Z. Ángulos en grados.
//   pose: roll + = ala derecha abajo · pitch + = nariz arriba · yaw + = nariz a la derecha
//   superficies: + = borde de salida abajo (timón: + = borde de salida a la derecha)
// ============================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeC172 } from './c172.js';
import { makePA28 } from './pa28.js';
export { THREE };
export const D2R = Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const $ = id => document.getElementById(id);
export const NAME = { c172: 'Cessna 172', pa28: 'Piper PA-28' };
export const COLORS = { ail: '#f97316', flap: '#2dd4bf', elev: '#22d3ee', stab: '#22d3ee', tab: '#f472b6', rud: '#a78bfa' };

// ---------- geometría de superficies (idéntica a la simulación de L1) ----------
const thick = f => { const u = 1 - 2 * f; return 0.12 * (1 - u) * Math.sqrt(Math.max(0, (1 + u) / 2)) * 1.6; };
function surfMesh(secFn, z0, z1, f0, f1, eps = 0.014, hingeF = null) {
  const hf = hingeF ?? f0; const N = 8, M = 10, pos = [], idx = [];
  const hp = z => { const s = secFn(z); return new THREE.Vector3(s.le - hf * s.c, s.yc + thick(hf) * s.b * 0.33, z); };
  const A = hp(z0), B = hp(z1), mid = A.clone().add(B).multiplyScalar(0.5), axis = B.clone().sub(A).normalize();
  for (let i = 0; i <= N; i++) { const z = lerp(z0, z1, i / N); const s = secFn(z); const ring = [];
    for (let j = 0; j <= M; j++) { const f = lerp(f0, f1, j / M); ring.push([s.le - f * s.c, s.yc + thick(f) * s.b + eps]); }
    for (let j = M; j >= 0; j--) { const f = lerp(f0, f1, j / M); ring.push([s.le - f * s.c, s.yc - 0.35 * thick(f) * s.b - eps]); }
    for (const [x, y] of ring) pos.push(x - mid.x, y - mid.y, z - mid.z); }
  const RN = 2 * (M + 1);
  for (let i = 0; i < N; i++) for (let j = 0; j < RN - 1; j++) { const a = i * RN + j, b = a + RN; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  for (const i of [0, N]) for (let j = 1; j < RN - 1; j++) { const a = i * RN; idx.push(a, a + j, a + j + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const piv = new THREE.Group(); piv.position.copy(mid); piv.userData.axis = axis; piv.userData.geo = geo; return piv;
}
function rudderGeo(pts) { const sh = new THREE.Shape(); sh.moveTo(...pts[0]); for (const p of pts.slice(1)) sh.lineTo(...p); sh.lineTo(...pts[0]);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.17, bevelEnabled: false }); g.translate(0, 0, -0.085); return g; }
const DIH172 = Math.tan(1.7 * D2R), DIH28 = Math.tan(7 * D2R);
export const GEOM = {
  c172: { wing: z => { const az = Math.abs(z); const c = az <= 2.55 ? 1.63 : 1.63 - 0.51 * (az - 2.55) / 2.95; return { le: 1.42, c, yc: 2.40 + az * DIH172, b: 0.55 * c / 1.63 }; },
    hs: z => { const az = Math.abs(z); const c = 1.15 - 0.4 * clamp(az / 1.7); return { le: -3.95 + (1.15 - c) * 0.2, c, yc: 1.83, b: 0.35 }; },
    surfaces(G) { return [
      ['ail', surfMesh(G.wing, -5.08, -2.95, 0.74, 1), 1], ['ail', surfMesh(G.wing, 2.95, 5.08, 0.74, 1), -1],
      ['flap', surfMesh(G.wing, -2.93, -0.62, 0.72, 1), 1], ['flap', surfMesh(G.wing, 0.62, 2.93, 0.72, 1), 1],
      ['elev', surfMesh(G.hs, -1.72, -0.16, 0.6, 1, 0.012), 1], ['elev', surfMesh(G.hs, 0.16, 1.72, 0.6, 1, 0.012), 1],
      ['tab', surfMesh(G.hs, 0.35, 0.9, 0.88, 1, 0.026), 1, 'elev:1'],
      ['rud', (() => { const p = new THREE.Group(); p.position.set(-4.72, 1.91, -0.01); p.userData.axis = new THREE.Vector3(0, 1, 0); p.userData.geo = rudderGeo([[0, 0], [-0.38, -0.01], [-0.33, 1.34], [0, 1.34]]); return p; })(), 1],
    ]; },
    cg: [0.95, 1.55, 0], wingTop: 2.6, tail: [-4.3, 1.9, 0], flaps: [0, 10, 20, 30], frameY: 1.4 },
  pa28: { wing: z => { const az = Math.abs(z); const c = az <= 2.6 ? 1.60 : 1.60 - 0.53 * (az - 2.6) / 2.75; return { le: 1.55, c, yc: 0.68 + Math.max(0, az - 0.6) * DIH28, b: 0.55 * c / 1.60 }; },
    hs: z => ({ le: -3.35, c: 0.80, yc: 1.40, b: 0.32 }),
    surfaces(G) { return [
      ['ail', surfMesh(G.wing, -4.9, -3.0, 0.74, 1), 1], ['ail', surfMesh(G.wing, 3.0, 4.9, 0.74, 1), -1],
      ['flap', surfMesh(G.wing, -2.98, -0.62, 0.72, 1), 1], ['flap', surfMesh(G.wing, 0.62, 2.98, 0.72, 1), 1],
      ['stab', surfMesh(G.hs, -1.98, 1.98, 0, 1, 0.016, 0.3), 1],
      ['tab', surfMesh(G.hs, -0.95, 0.95, 0.80, 1, 0.03), 1, 'stab:0'],
      ['rud', (() => { const p = new THREE.Group(); p.position.set(-3.87, 1.45, -0.01); p.userData.axis = new THREE.Vector3(0, 1, 0); p.userData.geo = rudderGeo([[0, 0], [-0.31, -0.03], [-0.28, 0.80], [0, 0.80]]); return p; })(), 1],
    ]; },
    cg: [1.05, 1.0, 0], wingTop: 1.1, tail: [-3.4, 1.4, 0], flaps: [0, 10, 25, 40], frameY: 1.0 },
};

// ---------- escena ----------
export function createSim(opts = {}) {
  const stage = opts.stage || $('stage'), cv = opts.canvas || $('cv');
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.outputColorSpace = THREE.SRGBColorSpace;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 300);
  const ctl = new OrbitControls(cam, cv); ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.minDistance = 5; ctl.maxDistance = 45; ctl.maxPolarAngle = Math.PI * 0.66; ctl.enablePan = false;
  const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(6, 14, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 }); sun.shadow.radius = 4; scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xbfe6ff, 0x0b1a33, 0.9));
  const rim = new THREE.DirectionalLight(0x4fd8ff, 1.4); rim.position.set(-8, 4, -6); scene.add(rim);
  // plataforma holográfica
  const ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); const C = 512;
    const rg = g.createRadialGradient(C, C, 0, C, C, C); rg.addColorStop(0, 'rgba(79,216,255,0.28)'); rg.addColorStop(0.62, 'rgba(79,216,255,0.08)'); rg.addColorStop(1, 'rgba(79,216,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = 'rgba(120,230,255,0.95)'; g.lineWidth = 6; g.beginPath(); g.arc(C, C, 400, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(120,230,255,0.5)'; g.lineWidth = 3; g.setLineDash([30, 20]); g.beginPath(); g.arc(C, C, 470, 0, 7); g.stroke();
    g.setLineDash([6, 16]); g.beginPath(); g.arc(C, C, 300, 0, 7); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(120,230,255,0.18)'; g.lineWidth = 2; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; g.beginPath(); g.moveTo(C + Math.cos(a) * 410, C + Math.sin(a) * 410); g.lineTo(C + Math.cos(a) * 455, C + Math.sin(a) * 455); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.005; scene.add(ring);
  const shadowCatcher = new THREE.Mesh(new THREE.CircleGeometry(7.5, 64), new THREE.ShadowMaterial({ opacity: 0.32 })); shadowCatcher.rotation.x = -Math.PI / 2; shadowCatcher.receiveShadow = true; scene.add(shadowCatcher);
  const grid = new THREE.GridHelper(80, 80, 0x1d4f7a, 0x123456); grid.material.transparent = true; grid.material.opacity = 0.35; grid.position.y = -0.01; scene.add(grid);

  // ---------- aviones ----------
  const AC = {};
  for (const type of ['c172', 'pa28']) {
    const G = GEOM[type];
    const root = new THREE.Group(); scene.add(root);           // posición (vuelo)
    const att = new THREE.Group(); att.rotation.order = 'YZX'; root.add(att); // actitud, pivote en el CG
    const body = new THREE.Group(); body.position.set(-G.cg[0], -G.cg[1], 0); att.add(body); // marco del modelo
    const model = (type === 'c172' ? makeC172 : makePA28)(THREE); model.position.x = 0; body.add(model);
    const surfs = []; const byKey = {};
    for (const [part, piv, k, parentRef] of G.surfaces(G)) {
      const mat = new THREE.MeshStandardMaterial({ color: COLORS[part], emissive: COLORS[part], emissiveIntensity: 0.45, roughness: 0.45, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(piv.userData.geo, mat); mesh.renderOrder = 3; piv.add(mesh);
      if (parentRef) { const [pk, idx] = parentRef.split(':'); const par = byKey[pk][+idx]; piv.position.sub(par.position); par.add(piv); } else body.add(piv);
      (byKey[part] = byKey[part] || []).push(piv);
      surfs.push({ part, piv, mesh, mat, k, deg: 0 });
    }
    AC[type] = { type, G, root, att, body, model, surfs, pt: (x, y, z) => body.localToWorld(new THREE.Vector3(x, y, z)) };
    root.visible = false;
  }
  const S = {
    THREE, R, scene, cam, ctl, AC, cur: null, stage, cv, onFrame: null, t: 0, alt: 0, ring, grid,
    get A() { return AC[S.cur]; },
    setAC(t) { S.cur = t; for (const k in AC) AC[k].root.visible = k === t; document.querySelectorAll('[data-ac]').forEach(b => b.classList.toggle('on', b.dataset.ac === t)); if (S.onAC) S.onAC(t); },
    // pose del avión actual (grados) y altura sobre la plataforma
    pose(pitch = 0, roll = 0, yaw = 0, A = S.A) { A.att.rotation.set(roll * D2R, -yaw * D2R, pitch * D2R); },
    // superficies: show = opacidad del color (0 = solo el modelo oficial)
    surf(part, deg, show = 0.85, A = S.A) { for (const s of A.surfs) if (s.part === part) { s.deg = deg * (part === 'ail' ? s.k : 1); s.mat.opacity = show; s.mat.depthWrite = show > 0.5; } },
    // alerones con mando: + = yugo a la derecha (alerón derecho arriba)
    yoke(ail = 0, elev = 0, rud = 0, show = 0.85, A = S.A) {
      S.surf('ail', 15 * ail, show, A); S.surf('rud', 20 * rud, show, A);
      if (A.type === 'c172') S.surf('elev', -22 * elev, show, A); else S.surf('stab', -12 * elev, show, A);
    },
  };
  // ---------- flechas 3D ----------
  S.arrow = (color, r = 0.07) => {
    const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.65, roughness: 0.4, transparent: true });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 14), mat); const head = new THREE.Mesh(new THREE.ConeGeometry(r * 2.6, r * 6, 18), mat);
    g.add(shaft, head); scene.add(g); g.renderOrder = 4;
    g.set = (from, vec, alpha = 1) => { const L = vec.length(); g.visible = L > 0.05 && alpha > 0.01; if (!g.visible) return; g.position.copy(from);
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec.clone().normalize()); const hl = Math.min(r * 6, L * 0.5);
      shaft.scale.set(1, Math.max(0.001, L - hl), 1); shaft.position.y = (L - hl) / 2; head.position.y = L - hl / 2; head.scale.setScalar(hl / (r * 6)); mat.opacity = alpha; };
    g.tip = () => head.getWorldPosition(new THREE.Vector3()); return g; };
  // ---------- esfera marcador ----------
  S.marker = (color, r = 0.16) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8, transparent: true, depthTest: false }));
    m.renderOrder = 6; scene.add(m); return m; };
  // ---------- líneas de flujo (viento relativo) ----------
  S.flow = (n = 70, color = 0x7dd3fc) => {
    const N = n, pos = new Float32Array(N * 2 * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false }); const ln = new THREE.LineSegments(geo, mat); ln.frustumCulled = false; scene.add(ln);
    const P = []; for (let i = 0; i < N; i++) P.push({ x: Math.random() * 20 - 10, y: Math.random() * 5 - 1, z: Math.random() * 12 - 6 });
    ln.speed = 1; ln.dir = new THREE.Vector3(-1, 0, 0); ln.center = new THREE.Vector3(0, 1.5, 0); ln.len = 0.9;
    ln.step = (dt) => { const d = ln.dir.clone().normalize(); for (let i = 0; i < N; i++) { const p = P[i]; p.x += d.x * ln.speed * dt * 14; p.y += d.y * ln.speed * dt * 14; p.z += d.z * ln.speed * dt * 14;
        if (p.x < -10) p.x += 20; if (p.x > 10) p.x -= 20; if (p.y < -1.5) p.y += 5; if (p.y > 3.5) p.y -= 5;
        const x = ln.center.x + p.x, y = ln.center.y + p.y, z = ln.center.z + p.z; pos.set([x, y, z, x - d.x * ln.len * (0.5 + ln.speed), y - d.y * ln.len * (0.5 + ln.speed), z - d.z * ln.len * (0.5 + ln.speed)], i * 6); }
      geo.attributes.position.needsUpdate = true; };
    return ln; };
  // ---------- etiquetas HTML sobre puntos 3D ----------
  const labels = [];
  S.label = (txt, color, getPos, cls = '') => { const el = document.createElement('div'); el.className = 'lbl ' + cls; el.style.setProperty('--c', color); el.innerHTML = txt; stage.appendChild(el);
    const L = { el, getPos, on: true, set(t) { el.innerHTML = t; } }; labels.push(L); return L; };
  const placeLabels = () => { const r = cv.getBoundingClientRect(); for (const L of labels) { const p = L.getPos && L.getPos(); if (!L.on || !p) { L.el.style.display = 'none'; continue; }
      const v = p.clone().project(cam); if (v.z > 1) { L.el.style.display = 'none'; continue; } L.el.style.display = 'block'; L.el.style.left = ((v.x + 1) / 2 * r.width) + 'px'; L.el.style.top = ((1 - v.y) / 2 * r.height) + 'px'; } };
  // ---------- vistas ----------
  let tween = null;
  S.fit = () => cam.aspect < 1 ? 1.7 : cam.aspect < 1.3 ? 1.3 : 1;
  S.view = (pos, tgt = [0, 1.2, 0], ms = 900) => { ctl.autoRotate = false; tween = { p0: cam.position.clone(), p1: new THREE.Vector3(...pos).multiplyScalar(S.fit()), t0: ctl.target.clone(), t1: new THREE.Vector3(...tgt), s: performance.now(), ms }; };
  S.VIEWS = { q: [10, 5.5, 10.5], side: [0.2, 2.2, 15], front: [15, 2.4, 0.01], top: [0.3, 17, 0.6], tail: [-13, 4.2, 4] };
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => S.view(S.VIEWS[b.dataset.v], [0, S.alt + 0.2, 0]));
  document.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => S.setAC(b.dataset.ac));
  cv.addEventListener('pointerdown', () => { ctl.autoRotate = false; tween = null; });
  function resize() { const r = stage.getBoundingClientRect(); R.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(stage); resize();
  cam.position.set(...(opts.view || S.VIEWS.q)).multiplyScalar(S.fit()); ctl.target.set(...(opts.target || [0, 0.4, 0]));
  ctl.autoRotate = !!opts.autoRotate; ctl.autoRotateSpeed = 0.5;
  let last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; S.t = now / 1000; S.dt = dt;
    if (tween) { const k = clamp((now - tween.s) / tween.ms); const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      cam.position.lerpVectors(tween.p0, tween.p1, e); ctl.target.lerpVectors(tween.t0, tween.t1, e); if (k >= 1) tween = null; }
    const A = S.A; if (A) { A.root.position.y = S.alt; A.model.userData.prop.rotation.x += dt * (S.prop ?? 40); }
    if (S.onFrame) S.onFrame(S.t, dt);
    for (const k in AC) for (const s of AC[k].surfs) s.piv.quaternion.setFromAxisAngle(s.piv.userData.axis, s.deg * D2R);
    ring.material.opacity = 0.85 + 0.15 * Math.sin(S.t * 2); ring.rotation.z = S.t * 0.05;
    ctl.update(); R.render(scene, cam); placeLabels();
  }
  requestAnimationFrame(loop);
  const ld = $('loading'); if (ld) ld.remove();
  window.__sim = S;
  return S;
}
