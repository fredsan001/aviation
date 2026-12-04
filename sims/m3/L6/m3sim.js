// M3 · Factores humanos y ADM · escenario 3D holográfico común a las 10 simulaciones
// Lee el estado de la página (variables globales del script de la lección o el DOM) y lo refleja en 3D.
import { createSim, THREE, NAME } from './sim3d.js';
const L = document.body.dataset.l;
const g = expr => { try { return (0, eval)(expr); } catch (e) { return undefined; } };
const $ = s => document.querySelector(s);
const hud = $('#hud3d'), cmp = $('#cmp3d'), stageEl = $('#stage3d');
const PTS = {
  c172: { wl: [0.9, 2.57, -5.45], wr: [0.9, 2.57, 5.45], tail: [-4.95, 1.9, 0], fin: [-4.85, 3.22, 0], cab: [0.6, 1.9, 0], exh: [2.75, 0.85, 0.3], nose: [3.9, 1.32, 0], top: [0.8, 3.4, 0], belly: [0.5, 0.5, 0] },
  pa28: { wl: [1.0, 1.27, -5.3], wr: [1.0, 1.27, 5.3], tail: [-4.15, 1.5, 0], fin: [-3.95, 2.28, 0], cab: [0.4, 1.6, 0], exh: [2.7, 0.55, 0.3], nose: [3.6, 1.02, 0], top: [0.5, 2.6, 0], belly: [0.5, 0.3, 0] },
};
const night = L === 'L7' || L === 'L10';
const S = createSim({ stage: stageEl, canvas: $('#cv3d'), view: night ? [8, 3.2, 12] : [10, 5.5, 10.5], target: [0, 1.0, 0] });
const P = (k, A = S.A) => A.pt(...PTS[A.type][k]);
const lab = (txt, color, k, cls = '') => S.label(txt, color, () => P(k), cls);
let lights = []; S.scene.traverse(o => { if (o.isLight) lights.push(o); });
if (night) { stageEl.classList.add('night'); S.R.toneMappingExposure = 0.55; lights.forEach(l => l.intensity *= 0.35); S.scene.environmentIntensity = 0.15; }
const CMP = {
  L1: { c172: 'En el <b>Cessna</b> (ala alta) ves muy bien el terreno debajo, ideal para buscar un campo; en el <b>Piper</b> (ala baja) ves mejor hacia arriba y en los virajes. El proceso DECIDE es <b>igual en los dos</b>.' },
  L2: { c172: '<b>Avión (PAVE)</b> en el Cessna: tanques en las alas altas, el combustible baja por gravedad y el selector suele ir en <b>BOTH</b>.', pa28: '<b>Avión (PAVE)</b> en el Piper: tanques en las alas bajas, <b>bomba eléctrica</b> y selector <b>LEFT / RIGHT</b>: hay que cambiar de tanque durante el vuelo.' },
  L3: { c172: 'Las actitudes peligrosas viajan contigo, no con el avión. Cuidado con la <b>invulnerabilidad</b> de "conozco este avión": si cambias del Cessna al Piper (o al revés), repasa su POH.' },
  L4: { c172: 'Carga de trabajo en el <b>Cessna</b>: con el selector en BOTH, el combustible no agrega tareas en crucero.', pa28: 'Carga de trabajo en el <b>Piper</b>: suma <b>cambiar de tanque</b> según el POH o el procedimiento de la escuela, y la bomba eléctrica en despegue y aterrizaje.' },
  L5: { c172: 'En el <b>Cessna</b> y en el <b>Piper</b> la calefacción usa aire calentado alrededor del escape. Una grieta puede meter <b>monóxido de carbono</b> a la cabina: lleva un detector de CO.' },
  L6: { c172: 'La desorientación espacial afecta igual en el <b>Cessna</b> y en el <b>Piper</b>: el oído interno te engaña en los dos. Cree en el <b>indicador de actitud</b>.' },
  L7: { c172: 'Mismas luces en los dos: <b>roja</b> en la punta del ala izquierda, <b>verde</b> en la derecha, <b>blanca</b> en la cola. En el <b>Cessna</b> las puntas están <b>arriba</b> (ala alta).', pa28: 'Mismas luces en los dos: <b>roja</b> en la punta del ala izquierda, <b>verde</b> en la derecha, <b>blanca</b> en la cola. En el <b>Piper</b> las puntas están <b>abajo</b> (ala baja).' },
  L8: { c172: 'IMSAFE y las reglas de alcohol y medicamentos son iguales para el <b>Cessna</b> y el <b>Piper</b>: el que tiene que estar en condiciones eres tú.' },
  L9: { c172: 'Este escenario ocurre en el <b>Piper</b> de la escuela, pero las decisiones serían las mismas en el <b>Cessna</b>.', pa28: 'Escenario en el <b>Piper</b> de la escuela: recuerda la bomba eléctrica y el selector de tanque en tus listas. Las decisiones ADM no cambian con el avión.' },
  L10: { c172: 'De noche, el <b>Cessna</b> y el <b>Piper</b> llevan las mismas luces de posición y el faro anticolisión. Lo que cambia es tu plan: combustible, alternos y descanso.' },
};
S.onAC = t => { const c = CMP[L] || {}; if (cmp) cmp.innerHTML = c[t] || c.c172 || ''; };
S.setAC(L === 'L9' ? 'pa28' : 'c172');

const ease = (a, b, k) => a + (b - a) * Math.min(1, k);
let pose = { p: 0, r: 0, y: 0 }, goal = { p: 0, r: 0, y: 0, alt: 0.6 };
const fly = (p, r, y = 0, alt = goal.alt) => { goal = { p, r, y, alt }; };
let user = null;   // hook por lección
S.onFrame = (t, dt) => {
  const k = dt * 2.2; pose.p = ease(pose.p, goal.p, k); pose.r = ease(pose.r, goal.r, k); pose.y = ease(pose.y, goal.y, k); S.alt = ease(S.alt, goal.alt, k);
  S.pose(pose.p + Math.sin(t * 0.9) * 0.6, pose.r + Math.sin(t * 0.7) * 0.8, pose.y);
  if (user) user(t, dt);
};

// ---------------- lecciones ----------------
if (L === 'L1') {
  const ST = [['D', 'Detecta', 'Detect'], ['E', 'Estima', 'Estimate'], ['C', 'Elige', 'Choose'], ['I', 'Identifica', 'Identify'], ['D', 'Hazlo', 'Do'], ['E', 'Evalúa', 'Evaluate']];
  const lb = lab('', '#f97316', 'top', 'big'), w = S.label('', '#facc15', () => P('nose'));
  user = t => { const i = Math.floor(t / 3) % 6; lb.set(`${ST[i][0]} · ${ST[i][1]} <span style="opacity:.7">${ST[i][2]}</span>`); w.on = i < 2;
    if (i === 4) fly(2, -22, -20); else if (i === 5) fly(1, 0, -40); else fly(0, 0, 0);
    const sc = g('typeof SC!=="undefined"&&typeof cur!=="undefined"?SC[cur]:null'); w.set('⚠ ' + (sc && sc.t || 'Situación'));
    hud.innerHTML = `<div class="h">DECIDE · paso ${i + 1} de 6</div>${sc && sc.t ? 'Escenario: ' + sc.t : 'Practica los seis pasos abajo'}`; };
}
if (L === 'L2') {
  const C = '#22d3ee';
  lab('P · Piloto', '#a78bfa', 'cab'); lab('A · Avión', '#f97316', 'nose'); lab('V · Entorno', '#22c55e', 'top'); lab('E · Presiones externas', '#facc15', 'tail');
  const wind = S.arrow(0x7dd3fc, 0.08); const wl = S.label('Viento', '#7dd3fc', () => wind.tip()); wl.on = false;
  user = t => { const d = g('typeof day!=="undefined"?day:null'); const wd = d && (d.wd ?? d.wind ?? d.dir); const ws = d && (d.ws ?? d.spd ?? 12);
    const a = (wd ?? 330) * Math.PI / 180, up = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), L0 = 2.5 + Math.min(20, ws || 10) / 8;
    wind.set(up.clone().multiplyScalar(6.5).add(new THREE.Vector3(0, 3.2, 0)), up.clone().multiplyScalar(-L0), 0.95); wl.on = true;
    const rk = $('#res .res, .res'); const col = rk ? (rk.classList.contains('nogo') ? '#ef4444' : rk.classList.contains('mid') ? '#facc15' : '#22c55e') : C;
    S.ring.material.color.set(col);
    hud.innerHTML = `<div class="h">PAVE · el día de hoy</div>${d ? `Viento ${String(Math.round(wd ?? 0)).padStart(3, '0')}° a ${ws ?? '?'} kt` : 'Genera un día abajo'}`; };
}
if (L === 'L3') {
  const AT = [['Antiautoridad', 'Sigue las reglas: normalmente tienen razón'], ['Impulsividad', 'No tan rápido: piensa primero'], ['Invulnerabilidad', 'Me podría pasar a mí'], ['Machismo', 'Arriesgarse es tonto'], ['Resignación', 'No estoy indefenso: puedo hacer algo']];
  const ks = ['top', 'nose', 'wr', 'tail', 'wl']; const ls = AT.map((a, i) => lab(a[0], '#ef4444', ks[i]));
  user = t => { const i = Math.floor(t / 3.2) % 5; ls.forEach((l, j) => { l.el.classList.toggle('dim', j !== i); });
    hud.innerHTML = `<div class="h">Antídoto</div><span style="color:#ef4444">${AT[i][0]}</span> → <span style="color:#22c55e">${AT[i][1]}</span>`; fly(0, [0, 15, 0, -18, 0][i], 0); };
}
if (L === 'L4') {
  const POSE = [[0, 0, 0, 0.0], [10, 0, 0, 0.9], [1, 0, 0, 2.2], [-4, 0, 0, 1.6], [-3, -18, -30, 0.9]];
  const lb = lab('', '#f97316', 'top', 'big');
  user = () => { const p = Math.max(0, Math.min(4, g('typeof p!=="undefined"?p:0') | 0)); const ph = g('typeof PH!=="undefined"?PH:null');
    const ld = g('typeof load!=="undefined"?load:[]') || []; const v = ld[p]; fly(POSE[p][0], POSE[p][1], POSE[p][2], POSE[p][3]);
    lb.set(`Fase: ${ph ? ph[p].n : ''}`); S.prop = p === 0 ? 12 : 40;
    hud.innerHTML = `<div class="h">Carga de trabajo</div>${v != null ? `${v} / 10 ${v > 10 ? '<span style="color:#ef4444">· saturado</span>' : ''}` : 'Elige tus tareas abajo'}`; };
}
if (L === 'L5') {
  const co = S.marker(0xef4444, 0.14), lb = lab('', '#22d3ee', 'top', 'big'); S.label('Calefacción ← escape: riesgo de CO', '#ef4444', () => P('exh'));
  user = t => { const a = +($('#alt') ? $('#alt').value : 0); fly(2, 0, 0, 0.4 + a / 20000 * 4.2); co.position.copy(P('exh')); co.material.opacity = 0.5 + 0.5 * Math.sin(t * 4);
    const rule = a > 15000 ? 'Oxígeno para todos (pasajeros)' : a > 14000 ? 'Tripulación: oxígeno todo el tiempo' : a > 12500 ? 'Más de 30 min: tripulación con oxígeno' : 'Sin requisito de oxígeno (14 CFR 91.211)';
    lb.set(`${a.toLocaleString('en-US')} ft`); hud.innerHTML = `<div class="h">Altitud de cabina</div>${rule}`; };
}
if (L === 'L6') {
  stageEl.classList.add('imc'); S.grid.visible = false; S.ring.visible = false; S.scene.traverse(o => { if (o.material && o.material.isShadowMaterial) o.visible = false; });
  const lb = lab('', '#22d3ee', 'top', 'big');
  user = () => { const b = g('typeof bank!=="undefined"?bank:0') || 0, f = g('typeof feel!=="undefined"?feel:0') || 0;
    fly(0, b, 0, 0.6); lb.set(Math.round(b) === 0 ? 'Real: nivelado' : `Real ${Math.abs(Math.round(b))}° ${b < 0 ? 'izq.' : 'der.'}`);
    const d = Math.abs(b - f); hud.innerHTML = `<div class="h">Real vs. lo que sientes</div>Alabeo real: <b>${Math.round(Math.abs(b))}°</b> · Sientes: <b>${Math.round(Math.abs(f))}°</b>${d > 10 ? ' <span style="color:#ef4444">· ¡ilusión!</span>' : ''}`; };
  S.view([-12, 3.0, 0.01], [0, 1.2, 0], 10);
}
if (L === 'L7' || L === 'L10') {
  const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const mk = (c, k, r) => { const m = S.marker(c, r); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: c, transparent: true, opacity: 0.5, depthTest: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(r * 8); m.add(sp); return { m, k, sp }; };
  const NL = [mk(0xff2a2a, 'wl', 0.12), mk(0x22ff66, 'wr', 0.12), mk(0xffffff, 'tail', 0.11), mk(0xff3030, 'fin', 0.1)];
  if (L === 'L7') { S.label('Roja · izquierda', '#ef4444', () => P('wl')); S.label('Verde · derecha', '#22c55e', () => P('wr')); S.label('Blanca · cola', '#e5e7eb', () => P('tail')); }
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = 60; return i % 3 === 0 ? r * Math.sqrt(1 - u * u) * Math.cos(a) : i % 3 === 1 ? Math.abs(u) * r * 0.7 + 4 : r * Math.sqrt(1 - u * u) * Math.sin(a); }), 3)), new THREE.PointsMaterial({ color: 0xcfe3ff, size: 0.18 }));
  S.scene.add(stars);
  user = t => { for (const n of NL) { n.m.position.copy(P(n.k)); } const bk = (t % 1.3) < 0.15; NL[3].m.visible = bk;
    if (L === 'L10') { const n = g('window.curNode'), N = g('typeof N!=="undefined"?N:null'); const nd = N && n ? N[n] : null;
      const rk = g('window.curRisk') || 0; S.ring.material.color.set(rk < 30 ? '#22c55e' : rk < 55 ? '#facc15' : rk < 75 ? '#f97316' : '#ef4444');
      hud.innerHTML = `<div class="h">Regreso de noche · riesgo ${Math.round(rk)} %</div>${nd && nd.tag ? nd.tag : 'Sigue el escenario abajo'}`; fly(nd && !nd.c ? 0 : -1, 0, 0, nd && !nd.c ? 0.1 : 1.2); }
    else { const vw = S._vw || 'q'; hud.innerHTML = '<div class="h">¿Hacia dónde va?</div>' + ({ front: 'Ves <b>verde a tu izquierda y roja a tu derecha</b>: viene de frente', tail: 'Ves la <b>blanca</b>: se aleja de ti', side: 'Ves <b>una sola luz de color</b>: cruza delante de ti', q: 'Gira la vista: ¿qué luces ves desde cada ángulo?', top: 'Vista desde arriba' })[vw]; fly(0, 0, 0, 1.0); } };
  document.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { S._vw = b.dataset.v; }));
}
if (L === 'L8') {
  const lb = lab('', '#22c55e', 'top', 'big');
  user = () => { const r = $('#res .res'); const c = r ? (r.classList.contains('nogo') ? 2 : r.classList.contains('mid') ? 1 : 0) : -1;
    const col = ['#22c55e', '#facc15', '#ef4444', '#7dd3fc'][c < 0 ? 3 : c]; lb.el.style.setProperty('--c', col); S.ring.material.color.set(col);
    lb.set(['Puedes considerar el vuelo', 'Precaución', 'NO VUELES', 'Completa tus datos'][c < 0 ? 3 : c]); fly(0, 0, 0, c === 2 ? 0 : 0.6); S.prop = c === 2 ? 0 : 40;
    hud.innerHTML = '<div class="h">Veredicto IMSAFE</div>' + (c < 0 ? 'Llena los datos abajo' : ['Legal según estos datos', 'Legal, pero suma riesgo', 'No estás en condiciones'][c]); };
}
if (L === 'L9') {
  const lb = lab('', '#f97316', 'top', 'big');
  user = t => { const n = g('window.curNode'), N = g('typeof N!=="undefined"?N:null'); const nd = N && n ? N[n] : null; const tag = nd && nd.tag || '';
    const ground = !nd || /viernes|sábado 0|prevuelo|en tierra|plataforma/i.test(tag + ' ' + (nd && nd.t || '')) || !nd.c;
    fly(ground ? 0 : 1, ground ? 0 : Math.sin(t * 0.3) * 10, 0, ground ? 0 : 1.6); S.prop = ground ? 0 : 40; lb.set(tag || 'Escenario ADM');
    const rk = g('window.curRisk') || 0; const col = rk < 30 ? '#22c55e' : rk < 55 ? '#facc15' : rk < 75 ? '#f97316' : '#ef4444'; S.ring.material.color.set(col);
    hud.innerHTML = `<div class="h">Riesgo acumulado</div><span style="color:${col}">${Math.round(rk)} %</span>`; };
}
window.__m3 = { S, L };
