/* INSTANTE INFINITO — ficha a pantalla completa. El frasco vuela desde donde lo tocas
   y su mundo se abre alrededor. Funciona igual en portada y catálogo. */
import { FASES, Lienzo, cargar, root, CALMO, $, $$, clamp, mix, rgb } from './comun.js?v=20';
import { PALETA, mundoDe, mezcla, esBruma, frasco, notasDe } from './paleta.js?v=20';
import { nicho } from './vitrina.js?v=20';

export const Ficha = window.Ficha = { lista: null, abrir, cerrar };
const NIVEL = ['', 'Ligera', 'Suave', 'Media', 'Alta', 'Muy alta'], CAT = { hombre: 'para él', mujer: 'para ella', unisex: 'unisex' };
let datos, el, cv, lz, vacio, marco, filas, abierta = false, origen = null, empujo = false;
let act, sig, cola = null, p = 0, org = [.5, .5], corre = false, porPintar = false, time = 0, giro = 0, calma = 0, posado = false, anterior = 0;
const mouse = [0, 0], meta = [0, 0], frascos = new Map();
const quien = id => datos.productos.find(x => x.id === id) || datos.splashes.find(x => x.id === id);
const corto = n => n.replace(' EDP', '');

function montar() {
  el = document.createElement('div'); el.className = 'fm'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'fmTitulo'); el.hidden = true;
  el.innerHTML = `
    <div class="fm__barra"><button type="button" class="fm__bolsa bolsa" aria-label="Abrir la bolsa"><svg viewBox="0 0 26 29" aria-hidden="true"><path class="bolsa__asa" d="M8.2 12.4V6a4.8 4.8 0 0 1 9.6 0v6.4"/><path d="M3.6 8.6h18.8l1.7 16.6a2.6 2.6 0 0 0-2.4 2.6H4.3a2.6 2.6 0 0 0-2.4-2.6z"/></svg><span></span></button><button type="button" class="fm__cerrar">Cerrar</button></div>
    <div class="fm__cuerpo">
      <div class="fm__izq"><div class="fm__escena"><canvas aria-hidden="true"></canvas></div><div class="fm__fotos"></div></div>
      <div class="fm__info"><h2 id="fmTitulo" tabindex="-1"></h2><p class="fm__dato"></p><p class="fm__precio"></p><div class="ficha__acc"></div>
        <ul class="fases"></ul>
        <dl></dl><div class="fm__cuenta"></div></div>
    </div>
    <section class="fm__otros"><h3>En la misma línea</h3><ul class="estante"></ul></section>`;
  document.body.append(el);
  cv = $('canvas', el); marco = $('.fm__info', el); filas = [];
  try { lz = new Lienzo(cv); const v = document.createElement('canvas'); v.width = v.height = 1; vacio = lz.upload(v, true); } catch (e) { lz = null; el.classList.add('fm--plana'); console.warn('[ficha] sin WebGL', e); }

  el.addEventListener('scroll', () => el.classList.toggle('fm--baja', el.scrollTop > cv.clientHeight - 80), { passive: true });
  $('.fm__cerrar', el).addEventListener('click', cerrar);
  $('.fm__bolsa', el).addEventListener('click', () => $('#cartBtn').click());
  const n = $('#cartBadge'), copia = () => { const s = $('.fm__bolsa span', el); s.textContent = n.textContent; s.classList.toggle('cero', n.textContent === '0'); }; copia(); new MutationObserver(copia).observe(n, { childList: true, characterData: true, subtree: true });
  $('.fases', el).addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && posado) { clearTimeout(espera); ir((cola || sig).id, -1, [.5, .5]); } });
  let tx = null; cv.addEventListener('pointerdown', e => { tx = [e.clientX, e.clientY]; });
  addEventListener('pointerup', e => { if (!tx) return; const dx = e.clientX - tx[0], dy = e.clientY - tx[1]; tx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) pasar(dx < 0 ? 1 : -1); });
  addEventListener('pointermove', e => { meta[0] = e.clientX / innerWidth * 2 - 1; meta[1] = 1 - e.clientY / innerHeight * 2; }, { passive: true });
  addEventListener('keydown', e => {
    if (!abierta || $('#cartDrawer.is-open')) return;
    if (e.key === 'Escape') cerrar(); if (e.key === 'ArrowRight') pasar(1); if (e.key === 'ArrowLeft') pasar(-1);
  }, true);
  addEventListener('popstate', () => { if (abierta) { empujo = false; cerrar(); } });
  addEventListener('resize', () => { if (!abierta) return; if (lz) lz.size(); tope(); });
}
/* perfumes: salida, corazón y fondo. Brumas: sus notas sueltas, cada una con su color */
let espera; const pide = k => { const v = cola || sig; ir(v.id, k, centro(filas[k])); };
const TRES = [['Salida', 'primeros 15 min'], ['Corazón', 'hasta 4 horas'], ['Fondo', 'el resto del día']];
function notas(x) {
  const ul = $('.fases', el), br = esBruma(x.id), pinta = (t, n) => `<li><button type="button" aria-pressed="false">${t}<span class="fases__n">${n}</span></button></li>`;
  ul.classList.toggle('fases--notas', br); ul.setAttribute('aria-label', br ? 'Notas' : 'Cómo cambia en la piel');
  ul.innerHTML = br ? '<li class="fases__r">Huele a</li>' + notasDe(x).map(n => pinta('', n)).join('')
    : TRES.map(([a, b], k) => pinta(`<span class="fases__t">${a} <small>${b}</small></span>`, x.notas[FASES[k].key].map(n => n.trim().replace(/ /g, '\u00a0')).join(', '))).join('');
  filas = $$('button', ul);
  filas.forEach((f, k) => {
    f.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && posado) { clearTimeout(espera); espera = setTimeout(() => pide(k), 110); } });
    f.addEventListener('pointerleave', () => clearTimeout(espera)); f.addEventListener('click', () => { const v = cola || sig; v.f === k && matchMedia('(hover:none)').matches ? ir(v.id, -1, centro(f)) : pide(k); });
  });
}
/* la tinta entra por el lado de la ficha, a la altura de la nota que tocas */
const centro = e => { const r = e.getBoundingClientRect(); return innerWidth < 800 ? [.5, 0] : [1, clamp(1 - (r.top + r.height / 2) / cv.clientHeight, 0, 1)]; };
const sitio = (asp, W, H) => [0, innerWidth < 800 ? .0 : .045, Math.min(H * .66, W * .52 / asp) / H, asp];
/* si la ficha es más alta que la pantalla, se desliza hasta su final y ahí se queda */
const tope = () => marco.style.setProperty('--tope', Math.min(0, innerHeight - marco.offsetHeight) + 'px');
const traer = id => { if (!frascos.has(id)) frascos.set(id, cargar(frasco(id)).then(i => { const f = { asp: i.width / i.height, bot: lz && lz.upload(i, true) }; frascos.set(id, f); return f; })); return Promise.resolve(frascos.get(id)); };
const orden = () => Ficha.lista && Ficha.lista.length > 1 ? Ficha.lista : (esBruma((cola || sig).id) ? datos.splashes : datos.productos).map(x => x.id);
function vecino(d, id = (cola || sig).id) { const o = orden(), i = o.indexOf(id); return o[(i + d + o.length) % o.length]; }
function pasar(d) { ir(vecino(d), -1, [d > 0 ? .98 : .02, .5]); if (el.scrollTop > 40) el.scrollTo({ top: 0, behavior: CALMO ? 'auto' : 'smooth' }); }

/* ── contenido ── */
function pintar(v) {
  const x = quien(v.id), m = mundoDe(x), c = v.f < 0 ? m : m.fases[v.f];
  if (el.dataset.id !== String(v.id)) { el.dataset.id = v.id; textos(x, m); }
  filas.forEach((e, k) => { e.setAttribute('aria-pressed', String(k === v.f)); e.style.setProperty('--lleva', k === v.f ? 1 : 0); });
  marco.classList.toggle('con-fase', v.f >= 0); el.style.setProperty('--plano', c.c[1]);
}
function textos(x, m) {
  marco.classList.remove('entra'); void marco.offsetWidth; marco.classList.add('entra');
  $('#fmTitulo').textContent = corto(x.nombre);
  const br = esBruma(x.id); $('.fm__dato', el).textContent = br ? `${x.marca.replace("'", '’')}, ${x.tipo_fragancia.toLowerCase()}, ${x.ml}\u00a0ml` : `${x.marca}, ${x.familia.toLowerCase().replace('leather', 'cuero').replace('fruity', 'frutal')}, ${CAT[x.categoria]}, ${x.ml}\u00a0ml`;
  $('.fm__precio', el).innerHTML = x.agotado ? 'Agotado por ahora' : `$${x.precio.toFixed(2)}${x.precioAntes ? ` <small>antes $${x.precioAntes.toFixed(2)}</small>` : ''}`;
  const wa = `https://wa.me/${datos.config.whatsapp}?text=${encodeURIComponent(`Hola, me interesa ${br ? 'la bruma' : 'el perfume'} ${x.nombre}. ¿Tienen disponibilidad?`)}`;
  $('.ficha__acc', el).innerHTML = x.agotado ? `<a class="accion accion--llena" href="${wa}" target="_blank" rel="noopener">Avisarme por WhatsApp</a>`
    : `<button type="button" class="accion accion--llena" data-add="${x.id}">Añadir a la bolsa</button><a class="accion" href="${wa}" target="_blank" rel="noopener">Preguntar</a>`;
  notas(x);

  const fr = x.descripcion.split(/(?<=\.)\s+/), t = PALETA[x.id];
  el.classList.toggle('fm--dulce', br); el.style.setProperty('--panel', br ? '#ffeaf1' : mezcla(m.c[0], '#15110e', .88)); el.style.setProperty('--claro', mezcla(m.c[2], '#ffffff', .35));
  $('dl', el).innerHTML = br ? '' : [['Longevidad', 'longevidad'], ['Proyección', 'proyeccion'], ['Intensidad', 'intensidad']].map(([a, k]) => `<div style="--v:${(x.barras?.[k] || 3) / 5}"><dt>${a}</dt><dd>${NIVEL[x.barras?.[k] || 3]}</dd></div>`).join('');
  $('.fm__cuenta', el).innerHTML = `<p>${fr[0]}</p><p><b>Ideal para</b> ${(x.ocasiones || []).map(o => o.toLowerCase()).join(', ')}.</p>`;
  $('.fm__fotos', el).innerHTML = t.n ? `<img src="img/notas/n${x.id - 100}.webp" alt="Notas de ${x.nombre}" loading="lazy">` : t.f.length ? t.f.map(n => `<img src="img/products/product-${x.id}/${n}.webp" alt="${corto(x.nombre)}" loading="lazy">`).join('')
    : `<div class="paño"><img class="foto--blanca" src="${br ? x.fotos[0] : `img/products/product-${x.id}/${t.b[t.b.length - 1]}.webp`}" alt="${corto(x.nombre)}" loading="lazy"></div>`;
  const clave = x.familia.toLowerCase().split(' '), otros = (br ? datos.splashes : datos.productos).filter(o => o.id !== x.id && !o.agotado)
    .map(o => [o, (o.categoria === x.categoria ? 1.5 : 0) + clave.filter(k => o.familia.toLowerCase().includes(k)).length + (o.marca === x.marca ? .5 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(a => a[0]);
  $('.fm__otros ul', el).replaceChildren(...otros.map(o => nicho(o))); tope();
}

/* ── cambiar de perfume o de fase, con tinta ── */
async function ir(id, f = -1, desde) {
  const fin = cola || sig; if (!abierta || (fin.id === id && fin.f === f)) return;
  const v = { id, f, desde }; if (corre) { cola = v; return; }
  corre = true; cola = null; sig = v; p = -1; org = desde || [.5, .5]; await traer(id); p = 0; porPintar = true;
  if (!lz) { act = sig; corre = porPintar = false; pintar(sig); if (cola) { const q = cola; cola = null; ir(q.id, q.f, q.desde); } }
}
function cuadro(now) {
  if (el.hidden) return; requestAnimationFrame(cuadro);
  const dt = Math.min(.05, (now - anterior) / 1000); anterior = now; paso(dt);
}
function paso(dt) {
  if (!lz) return; time += CALMO ? 0 : dt; for (const i of [0, 1]) mouse[i] = mix(mouse[i], CALMO ? 0 : meta[i], 1 - Math.exp(-dt * 3));
  if (corre && p >= 0) {
    p += dt / (CALMO ? .01 : (sig.id === act.id ? 1.25 : 1.6) / (cola ? 2.4 : 1));
    if (porPintar && p > .34) { porPintar = false; pintar(sig); }
    if (p >= 1) { act = sig; p = 0; corre = false; if (cola) { const q = cola; cola = null; ir(q.id, q.f, q.desde); } }
  }
  if (el.scrollTop > cv.clientHeight + 60) return;
  calma = posado ? Math.min(1, calma + dt / 1.5) : 0; giro = mix(giro, 0, 1 - Math.exp(-dt * 2.4));
  const poner = v => { const F = frascos.get(v.id), m = mundoDe(quien(v.id)), b = sitio(F.asp, lz.w, lz.h); 
    return { bot: posado || v.id !== act.id ? F.bot : vacio, box: b, rot: 0, c: (v.f < 0 ? m : m.fases[v.f]).c.flatMap(rgb) }; };
  const A = poner(act); lz.draw({ a: A, b: corre && p > 0 ? poner(sig) : A, p: corre ? 1 - Math.pow(1 - Math.max(p, 0), 2.2) : 0, org, mouse, time, piso: esBruma(act.id) ? 2 : 1 });
}

/* ── vuelo ── */
const visible = i => { if (!i || !i.isConnected) return false; const r = i.getBoundingClientRect(); return r.width > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
function destino(asp) { const W = cv.clientWidth, H = cv.clientHeight, b = sitio(asp, W, H), h = b[2] * H; return { h, w: h * asp, x: W / 2 + b[0] * H - h * asp / 2, y: (.5 - b[1]) * H - h / 2 }; }
function volar(img, a, b, ms) {
  const v = img.cloneNode(); v.className = 'fm-vuelo'; v.removeAttribute('style'); Object.assign(v.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' }); document.body.append(v);
  const t = r => `translate(${r.x - b.x}px,${r.y - b.y}px) scale(${r.w / b.w},${r.h / b.h})`;
  return { v, fin: v.animate([{ transform: t(a) }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.65,0,.12,1)', fill: 'both' }).finished };
}
const caja = i => { const r = i.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
const circulo = (x, y, abre, ms) => { const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20, k = [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`]; if (!abre) k.reverse(); return el.animate({ clipPath: k }, { duration: ms, easing: abre ? 'cubic-bezier(.6,0,.2,1)' : 'cubic-bezier(.6,0,.15,1)', fill: 'both' }); };

async function abrir(id, desde) {
  id = +id; if (abierta) { ir(id, -1, [.5, .2]); el.scrollTo({ top: 0, behavior: CALMO ? 'auto' : 'smooth' }); return; }
  abierta = true; datos ||= await (await fetch('productos.json')).json(); if (!el) montar();
  const F = await traer(id); origen = desde;
  root.style.setProperty('--barra', innerWidth - root.clientWidth + 'px'); root.classList.add('con-ficha');
  const cont = desde?.closest('.pz, .pieza'), img = cont && $('img.bot, .pieza img', cont.parentNode) && $('img:not(.campana)', cont), vuela = !CALMO && lz && visible(img);
  act = sig = { id, f: -1 }; cola = null; corre = porPintar = false; p = giro = calma = 0; posado = !vuela;
  el.dataset.id = ''; el.hidden = false; el.scrollTop = 0; if (lz) lz.size(); pintar(act);
  $$('main, .hd, footer').forEach(e => { e.inert = true; }); $('#fmTitulo').focus({ preventScroll: true });
  history.pushState({ ficha: id }, ''); empujo = true;
  anterior = performance.now(); paso(0); requestAnimationFrame(cuadro);
  const r = (vuela ? img : desde || document.body).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const ms = CALMO ? 1 : 950, c = circulo(x, y, true, ms);
  if (vuela) {
    const { v, fin } = volar(img, caja(img), destino(F.asp), ms); img.style.visibility = 'hidden';
    await fin.catch(() => {}); posado = true; paso(0); img.style.visibility = '';
    v.animate({ opacity: [1, 0] }, { duration: 320, fill: 'both' }).finished.then(() => v.remove(), () => v.remove());
  }
  await c.finished.catch(() => {}); c.cancel(); if (abierta) root.classList.add('ficha-lista');
}
async function cerrar() {
  if (!abierta) return; abierta = false; if (empujo) { empujo = false; history.back(); }
  root.classList.remove('ficha-lista'); const id = act.id; cola = null;
  let img = $$(`main [data-ficha="${id}"] img:not(.campana)`).find(visible); if (!img && origen?.closest('.pz, .pieza')) img = null;
  const arriba = el.scrollTop < cv.clientHeight * .5, vuela = !CALMO && lz && img && arriba && !corre;
  const r = (img || origen || document.body).getBoundingClientRect(), ms = CALMO ? 1 : 750;
  const c = circulo(clamp(r.left + r.width / 2, 0, innerWidth), clamp(r.top + r.height / 2, 0, innerHeight), false, ms);
  if (vuela) {
    const a = destino(frascos.get(id).asp); a.y -= el.scrollTop; posado = false; paso(0);
    const { v, fin } = volar(img, a, caja(img), ms); img.style.visibility = 'hidden'; await fin.catch(() => {}); img.style.visibility = ''; v.remove();
  }
  await c.finished.catch(() => {}); if (abierta) return; el.hidden = true; c.cancel();
  root.classList.remove('con-ficha'); $$('main, .hd, footer').forEach(e => { e.inert = false; }); origen?.focus?.({ preventScroll: true });
}

document.addEventListener('click', e => { const b = e.target.closest('[data-ficha]'); if (b) abrir(b.dataset.ficha, b); });
Ficha.avanza = s => { for (let i = 0; i < s * 25; i++) paso(.04); }; Ficha.estado = () => ({ act, sig, corre, abierta, posado });
