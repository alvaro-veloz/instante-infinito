/* INSTANTE INFINITO — portada */
import { MUNDOS, FASES, Lienzo, lugar, FUENTE, cargar, cabecera, revelar, root, CALMO, $, $$, clamp, mix, step, rgb } from './comun.js?v=23';
import { crearCine } from './cine.js?v=23';
import { nicho } from './vitrina.js?v=23';
import './ficha.js?v=23';

/* el título espera a su letra para no aparecer primero con otra */
Promise.race([document.fonts.load(FUENTE(200), 'El aroma'), new Promise(r => setTimeout(r, 1200))]).catch(() => {}).then(() => root.classList.add('con-letra'));

/* con la bolsa o la ficha abiertas, nada avanza solo */
const quieto = () => document.body.style.overflow === 'hidden' || root.classList.contains('con-ficha');

async function inicio() {
  const datos = await (await fetch('productos.json')).json();
  MUNDOS.forEach(m => { m.d = datos.productos.find(p => p.id === m.id); });
  galeria(datos.productos);
  cabecera();
  revelar();
  escenario().catch(err => { console.warn('[portada] sin WebGL:', err); sinWebgl(); });
}

async function escenario() {
  const wrap = $('#escena'), cv = $('#lienzo'), ui = $('#heroUi'), sel = $('#selector'), filas = $$('#fases button');
  const lz = new Lienzo(cv);
  await Promise.all([document.fonts.load(FUENTE(200), 'El aroma'), cargarMundo(MUNDOS[0])]);
  /* V: pantallas que dura la apertura del video; FIN: respiro antes de seguir */
  const V = 1, FIN = .2, cine = await crearCine($('#cine'), $('#cineUi'));

  async function cargarMundo(m) {
    return m.listo ||= cargar(`img/cut/p${m.id}.webp`).then(img => { m.asp = img.width / img.height; m.bot = lz.upload(img, true); });
  }

  /* una vista = perfume + fase (-1 = el perfume entero) */
  let act = { m: 0, f: -1 }, sig = act, cola = null, p = 0, org = [.5, .5], corre = false, porPintar = false;
  let auto = !CALMO, gira = !CALMO, tAuto = 0, s = -V, visible = true, time = 0, last = performance.now(), entrada = 0, giro = 0, pintado = null;
  const mouse = [0, 0], meta = [0, 0];
  const color = v => v.f < 0 ? MUNDOS[v.m] : MUNDOS[v.m].fases[v.f];

  sel.innerHTML = MUNDOS.map((m, i) => `<li><button type="button" data-i="${i}" aria-label="${m.d.nombre}"><img src="img/cut/p${m.id}.webp" alt="" draggable="false"><span>${m.d.nombre.replace(' EDP', '')}</span></button></li>`).join('');
  const chicos = $$('button', sel);
  pintar(act);
  root.classList.add('lista');
  Promise.all(MUNDOS.slice(1).map(cargarMundo));

  async function ir(m, f = -1, desde) {
    m = (m + MUNDOS.length) % MUNDOS.length;
    const fin = cola || sig; if (fin.m === m && fin.f === f) return;
    const v = { m, f, desde }; tAuto = 0;
    if (corre) { cola = v; return; }
    corre = true; cola = null; sig = v; p = 0; org = desde || [.5, .5];
    chicos.forEach((e, k) => e.setAttribute('aria-current', String(k === m)));
    const listo = MUNDOS[m].bot; if (!listo) { p = -1; await cargarMundo(MUNDOS[m]); p = 0; }
    porPintar = true;
  }

  function pintar(v) {
    const M = MUNDOS[v.m], d = M.d, c = color(v);
    if (!pintado || pintado.m !== v.m) {
      ui.classList.remove('entra'); void ui.offsetWidth; ui.classList.add('entra');
      $('#hTitulo').textContent = d.nombre.replace(' EDP', '');
      $('#hDato').textContent = `${d.marca}, ${d.familia.toLowerCase()}, ${d.ml}\u00a0ml`;
      const b = $('#hAdd'); b.dataset.add = d.id; $('span', b).textContent = `$${d.precio.toFixed(2)}`; $('#hVer').dataset.ficha = d.id;
      filas.forEach((e, k) => { $('.fases__n', e).textContent = d.notas[FASES[k].key].map(n => n.trim().replace(/ /g, '\u00a0')).join(', '); });
      chicos.forEach((e, k) => e.setAttribute('aria-current', String(k === v.m)));
      [['--m0', M.c[0]], ['--m1', M.c[1]], ['--m2', M.c[2]], ['--mt', M.t], ['--mi', M.ink]].forEach(([k, x]) => root.style.setProperty(k, x));
      const [R, G, B] = rgb(M.t); root.style.setProperty('--bt', R * .3 + G * .6 + B * .1 < .45 ? M.c[2] : M.c[0]);
    }
    filas.forEach((e, k) => e.setAttribute('aria-pressed', String(k === v.f)));
    ui.classList.toggle('con-fase', v.f >= 0);
    const [r, g, b] = rgb(c.ink), claro = r * .3 + g * .6 + b * .1 > .5;
    ui.style.setProperty('--tinta', c.ink); ui.style.setProperty('--sobre', claro ? c.c[0] : c.c[2]);
    pintado = v;
  }

  /* ── controles ── */
  const centro = e => { const r = e.getBoundingClientRect(); return [(r.left + r.width / 2) / lz.w, 1 - (r.top + r.height / 2) / lz.h]; };
  const elegir = (i, o) => { gira = false; auto = !CALMO; ir(i, -1, o); };
  sel.addEventListener('click', e => { const b = e.target.closest('button'); if (b) elegir(+b.dataset.i, centro(b)); });
  let espera;
  filas.forEach((e, k) => {
    const va = () => { auto = gira = false; ir((cola || sig).m, k, centro(e)); };
    e.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') { clearTimeout(espera); espera = setTimeout(va, 110); } });
    e.addEventListener('pointerleave', () => clearTimeout(espera));
    e.addEventListener('click', va);
  });
  addEventListener('keydown', e => {
    if (quieto() || scrollY > (V + FIN + .2) * lz.h) return;
    const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
    const o = [k > 0 ? .95 : .05, .5]; s < -.5 ? cine.ir(cine.actual + k, o) : elegir((cola || sig).m + k, o);
  });
  let tx = null;
  cv.addEventListener('pointerdown', e => { tx = [e.clientX, e.clientY]; });
  addEventListener('pointerup', e => {
    if (!tx) return; const dx = e.clientX - tx[0], dy = e.clientY - tx[1], q = tx; tx = null; const m = (cola || sig).m;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) elegir(m + (dx < 0 ? 1 : -1), [dx < 0 ? .98 : .02, 1 - e.clientY / lz.h]);
    else if (Math.abs(dx) < 6 && Math.abs(dy) < 6) elegir(m + 1, [q[0] / lz.w, 1 - q[1] / lz.h]);
  });
  addEventListener('pointermove', e => { meta[0] = e.clientX / innerWidth * 2 - 1; meta[1] = 1 - e.clientY / innerHeight * 2; }, { passive: true });

  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => {
    if (cv.clientWidth === lz.w && Math.abs(cv.clientHeight - lz.h) < 2) return; lz.size(); cine.medir(); }, 120); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(wrap);

  let cuadros = 0, lento = 0, ultimo;
  function cuadro(now) {
    requestAnimationFrame(cuadro);
    const dt = Math.min(.05, (now - last) / 1000), real = now - last; last = now;
    if (!visible || document.hidden || root.classList.contains('ficha-lista')) return;
    /* si el equipo va justo, baja la resolución en vez de trabarse */
    if (++cuadros > 40 && real < 200) { lento = mix(lento, real, .05); if (lento > 27 && lz.q > .7) { lz.f *= .8; cine.lz.f = lz.f; lz.size(); cine.lz.size(); cuadros = 0; lento = 0; } }
    paso(dt);
  }
  function paso(dt) {
    time += CALMO ? 0 : dt;
    const ms = clamp(-wrap.getBoundingClientRect().top / lz.h, 0, V + FIN) - V;
    s = CALMO ? ms : mix(s, ms, 1 - Math.exp(-dt * 9)); if (Math.abs(s - ms) < .0004) s = ms;
    for (const i of [0, 1]) mouse[i] = mix(mouse[i], CALMO ? 0 : meta[i], 1 - Math.exp(-dt * 3));
    if (s > .25 - V) entrada = CALMO ? 1 : Math.min(1, entrada + dt / 1.6); else if (s < .06 - V) entrada = 0;

    /* la tinta avanza; si hay otra vista en cola, se apura */
    if (corre && p >= 0) {
      p += dt / (CALMO ? .01 : (sig.m === act.m ? 1.25 : 1.6) / (cola ? 2.4 : 1));
      if (porPintar && p > .34) { porPintar = false; pintar(sig); }
      if (p >= 1) { act = sig; p = 0; corre = false; if (cola) { const q = cola; cola = null; ir(q.m, q.f, q.desde); } }
    } else if (auto && s > -.12 && !quieto()) {
      /* el perfume evoluciona solo: entero, salida, corazón, fondo y el siguiente */
      tAuto += dt;
      if (tAuto > 3.6) act.f < 2 ? ir(act.m, act.f + 1, centro(filas[act.f + 1])) : ir(act.m + (gira ? 1 : 0), -1, [.5, .5]);
    }
    filas.forEach((e, k) => e.style.setProperty('--lleva', k === sig.f ? (auto && !corre ? clamp(tAuto / 3.6) : auto ? 0 : 1).toFixed(3) : 0));

    cine.paso(dt, s + V, MUNDOS[act.m].c[2]);
    if (s > .06 - V) {
      const e = 1 - Math.pow(1 - entrada, 4); giro = mix(giro, [0, -.045, .04, -.02][sig.f + 1], 1 - Math.exp(-dt * 2.4));
      const poner = v => { const m = MUNDOS[v.m], b = lugar(m.asp, lz.w, lz.h); b[1] += Math.sin(time * .9) * .005 - (1 - e) * .3;
        return { bot: m.bot, box: b, rot: giro + (1 - e) * .22 + Math.sin(time * .6) * .006, c: color(v).c.flatMap(rgb) }; };
      const A = poner(act); lz.draw(ultimo = { a: A, b: corre && p > 0 ? poner(sig) : A, p: corre ? 1 - Math.pow(1 - Math.max(p, 0), 2.2) : 0, org, mouse, time });
    }
    const h = step(-.4, -.14, s); ui.style.opacity = h; ui.style.visibility = h < .01 ? 'hidden' : ''; ui.classList.toggle('dentro', s > -.3);
    root.style.setProperty('--ink-escena', s < -.55 ? '#fffaf2' : color(pintado).ink);
  }
  requestAnimationFrame(cuadro);
  window.__portada = { ir, cine, lz, avanza(seg = 2) { for (let i = 0; i < seg * 25; i++) paso(.04); }, get vista() { return { act, sig, cola, corre, auto }; }, get s() { return s; }, get q() { return lz.q; },
    prueba(n = 20) { const g = lz.gl, px = new Uint8Array(4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); const t = performance.now(); for (let i = 0; i < n; i++) { lz.draw(ultimo); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } return (performance.now() - t) / n; } };
}

function sinWebgl() {
  root.classList.add('sin-webgl', 'lista');
  $('#cine')?.remove();
  $('#lienzo').outerHTML = '<video class="plano" src="img/cine/el.mp4" poster="img/cine/el.webp" autoplay muted loop playsinline></video>';
  root.style.setProperty('--ink-escena', '#fffaf2');
}

/* ─────────────── Galería horizontal ───────────────
   h: alto del frasco (vh)   c: [pared, piso, tinta]   */
const PEDIDOS = [15, 13, 19, 6, 3, 1, 5];
function galeria(productos) {
  const sec = $('#galeria'), pista = $('#pista');
  pista.append(...PEDIDOS.map(id => nicho(productos.find(p => p.id === id), false, 'h3')));
  const ps = $$('.pz', pista);
  const [atras, sigue] = $$('.galeria__flechas button');
  const saltar = d => pista.scrollBy({ left: d * ps[0].offsetWidth * (innerWidth < 800 ? 1 : 2), behavior: CALMO ? 'auto' : 'smooth' });
  atras.addEventListener('click', () => saltar(-1)); sigue.addEventListener('click', () => saltar(1));

  /* arrastre con inercia para mouse; el dedo usa el scroll nativo */
  let baja = null, vx = 0, movio = false;
  pista.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; baja = { x: e.clientX, l: pista.scrollLeft }; vx = 0; movio = false; });
  addEventListener('pointermove', e => { if (!baja) return; const l = baja.l - (e.clientX - baja.x); if (Math.abs(e.clientX - baja.x) > 5) { movio = true; pista.classList.add('arrastra'); } if (movio) { vx = l - pista.scrollLeft; pista.scrollLeft = l; } });
  addEventListener('pointerup', () => { if (!baja) return; baja = null; if (!movio) return;
    (function sigueSolo() { if (baja || Math.abs(vx) < .6) { pista.classList.remove('arrastra'); return; } pista.scrollLeft += vx; vx *= .93; requestAnimationFrame(sigueSolo); })(); });
  pista.addEventListener('click', e => { if (movio) { e.stopPropagation(); e.preventDefault(); movio = false; } }, true);

  (function cuadro() {
    requestAnimationFrame(cuadro);
    const r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const x = pista.scrollLeft, max = pista.scrollWidth - pista.clientWidth; atras.disabled = x < 4; sigue.disabled = x > max - 4;
  })();
}

inicio();

/* ── Victoria's Secret: las botellas se levantan como una ola bajo el mouse o el dedo ── */
(() => {
  const fila = $('.vs__fila'); if (!fila) return;
  const bot = $$('span', fila).map(e => ({ e, y: 0, v: 0, r: 0, w: 0 }));
  let x = null, corre = 0, antes = 0, ola = 0, suelta = 0;
  const centro = b => b.e.offsetLeft + b.e.offsetWidth / 2, visibles = () => bot.filter(b => b.e.offsetWidth);
  const paso = t => {
    let dt = Math.min(.05, (t - antes) / 1000 || .016), vivo = false; antes = t;
    const vs = visibles(), hueco = vs.length > 1 ? centro(vs[1]) - centro(vs[0]) : 1;
    let px = x;
    if (ola) { const k = (t - ola) / 1700; if (k >= 1) ola = 0; else if (k >= 0) px = centro(vs[0]) + hueco * (-1.4 + k * (vs.length + 1.8)); vivo = true; }
    for (const b of vs) {
      const d = px === null ? 9 : (px - centro(b)) / hueco, a = Math.abs(d), sube = a < 1.45 ? (1 + Math.cos(Math.PI * a / 1.45)) / 2 : 0, gira = CALMO ? 0 : clamp(d, -1, 1) * sube * 5;
      for (let q = dt; q > 0; q -= 1 / 120) { const h = Math.min(q, 1 / 120); b.v += ((sube - b.y) * 150 - b.v * 15) * h; b.y += b.v * h; b.w += ((gira - b.r) * 120 - b.w * 14) * h; b.r += b.w * h; }
      if (Math.abs(sube - b.y) + Math.abs(b.v) + Math.abs(gira - b.r) + Math.abs(b.w) < .004) { b.y = sube; b.r = gira; b.v = b.w = 0; } else vivo = true;
      b.e.style.setProperty('--y', b.y.toFixed(4)); b.e.style.setProperty('--r', b.r.toFixed(3));
    }
    corre = vivo ? requestAnimationFrame(paso) : 0;
  };
  const anda = () => { if (!corre) { antes = performance.now(); corre = requestAnimationFrame(paso); } };
  const sigue = e => { clearTimeout(suelta); ola = 0; x = e.clientX - fila.getBoundingClientRect().left; anda(); };
  const deja = ms => { clearTimeout(suelta); suelta = setTimeout(() => { x = null; anda(); }, ms); };
  fila.addEventListener('pointermove', sigue); fila.addEventListener('pointerdown', sigue);
  fila.addEventListener('pointerleave', e => deja(e.pointerType === 'mouse' ? 60 : 900)); fila.addEventListener('pointercancel', () => deja(250));
  /* al llegar a la sección pasa una ola sola: así se entiende que se pueden tocar */
  let lista = false;
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    setTimeout(() => { fila.classList.add('lista'); if (x === null && !CALMO) { ola = performance.now(); anda(); } }, lista ? 250 : 1500); lista = true;
  }, { threshold: .75 }).observe(fila);
})();
