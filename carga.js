/* INSTANTE INFINITO — pantalla de carga.
   El frasco se llena con la carga real y, al terminar, se vuelve la ventana por la que se entra.
   Sale completa al abrir o recargar la web; entre páginas solo aparece si de verdad hay espera. */
(() => {
  const raiz = document.documentElement, rosa = document.body.classList.contains('brumas');
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let vista = false; try { vista = sessionStorage.getItem('ii-carga') === '1'; sessionStorage.setItem('ii-carga', '1'); } catch (e) {}
  const nav = performance.getEntriesByType('navigation')[0], corta = vista && !(nav && nav.type === 'reload');
  const C = rosa ? { a: '#fff3f7', b: '#ffcfe0', t: '#701643', l1: '#ff9cc0', l2: '#e0447f' } : { a: '#000', b: '#000', t: '#f6ecdf', l1: '#ffdca6', l2: '#c9772c' };

  const est = document.createElement('style');
  est.textContent = `html{background:${C.b}}
.cargando main *,.cargando .hd *{animation-play-state:paused!important}
#carga{position:fixed;inset:0;z-index:9999;color:${C.t};touch-action:none;cursor:default;opacity:${corta ? 0 : 1};transition:opacity .35s}
#carga svg{position:absolute;inset:0;width:100%;height:100%;display:block}
#carga p{position:absolute;left:0;right:0;top:calc(50% + 104px);margin:0;text-align:center;font:250 1.6rem/1 Newsreader,Georgia,serif;letter-spacing:0;opacity:0;transform:translateY(10px);transition:opacity .9s,transform 1.2s cubic-bezier(.16,1,.3,1)}
#carga.letra p{opacity:1;transform:none}#carga.sale p{opacity:0;transition-duration:.3s}#carga.sale{pointer-events:none}`;
  document.head.append(est);

  const CUERPO = 'M3.4 7.8h10.2a2.6 2.6 0 0 0 2.6 2.6v11.2a2.6 2.6 0 0 0-2.6 2.6H3.4a2.6 2.6 0 0 0-2.6-2.6V10.4a2.6 2.6 0 0 0 2.6-2.6z';
  const DENTRO = 'M4.18 8.7H12.82A3.5 3.5 0 0 0 15.3 11.18V20.82A3.5 3.5 0 0 0 12.82 23.3H4.18A3.5 3.5 0 0 0 1.7 20.82V11.18A3.5 3.5 0 0 0 4.18 8.7Z';
  const caja = document.createElement('div'); caja.id = 'carga'; caja.setAttribute('role', 'status'); caja.setAttribute('aria-label', 'Cargando Instante Infinito');
  caja.innerHTML = `<svg aria-hidden="true"><defs>
<radialGradient id="cgF" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.a}"/><stop offset="1" stop-color="${C.b}"/></radialGradient>
<linearGradient id="cgL" gradientUnits="userSpaceOnUse" x1="0" y1="9" x2="0" y2="23.3"><stop offset="0" stop-color="${C.l1}"/><stop offset="1" stop-color="${C.l2}"/></linearGradient>
<clipPath id="cgD"><path d="${DENTRO}"/></clipPath>
<mask id="cgM" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff"/><path class="hueco" d="${CUERPO}" fill="#000"/></mask></defs>
<rect class="fondo" width="100%" height="100%" fill="url(#cgF)"/>
<g class="bote"><g clip-path="url(#cgD)"><path class="liq" fill="url(#cgL)"/></g><g class="vidrio" fill="none" stroke="currentColor" stroke-width=".3" stroke-linejoin="round"><path d="M5.2.8h6.6v4.4H5.2zM6.6 5.2v2.6M10.4 5.2v2.6"/><path d="${CUERPO}"/></g></g></svg><p>Instante Infinito</p>`;
  document.body.prepend(caja); raiz.classList.add('cargando');

  const q = s => caja.querySelector(s), fondo = q('.fondo'), bote = q('.bote'), hueco = q('.hueco'), liq = q('.liq'), vidrio = q('.vidrio'), luz = q('#cgF');
  let W, H, esc = 5.4;
  const pon = () => {
    const t = `translate(${W / 2} ${H / 2}) scale(${esc}) translate(-8.5 -16)`; bote.setAttribute('transform', t); hueco.setAttribute('transform', t);
  };
  const mide = () => { W = innerWidth; H = innerHeight; luz.setAttribute('cx', W / 2); luz.setAttribute('cy', H / 2); luz.setAttribute('r', Math.max(W, H) * .56); pon(); };
  mide(); addEventListener('resize', mide);
  const quieto = e => e.preventDefault(); caja.addEventListener('wheel', quieto, { passive: false }); caja.addEventListener('touchmove', quieto, { passive: false });

  /* lo que de verdad hay que esperar: la página, la letra y el primer cuadro del video */
  let hechas = 0; const lista = () => { hechas++; };
  const t0 = performance.now(), espera = ms => new Promise(r => setTimeout(r, ms));
  const dom = new Promise(r => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r, { once: true }) : r());
  dom.then(lista);
  dom.then(() => document.fonts.load('250 40px Newsreader', 'Instante')).catch(() => {}).then(() => { lista(); caja.classList.add('letra'); });
  dom.then(() => new Promise(r => { const v = document.querySelector('main video'); if (!v || v.readyState >= 2) return r(); setTimeout(r, 2500); v.addEventListener('loadeddata', r, { once: true }); v.addEventListener('error', r, { once: true }); })).then(lista);
  let tope = false; espera(5000).then(() => { tope = true; });

  let p = 0, antes = t0, sale = 0, desde = esc, hasta = esc, fin = false, visible = !corta;
  const quita = () => { if (fin) return; fin = true; raiz.classList.remove('cargando'); caja.remove(); est.textContent = est.textContent.split('\n')[0]; removeEventListener('resize', mide); };
  if (corta) espera(380).then(() => { if (!fin && hechas < 3) { visible = true; caja.style.opacity = 1; } });
  const abre = t => {
    sale = t; caja.classList.add('sale'); raiz.classList.remove('cargando');
    if (calmo) { caja.style.opacity = 0; setTimeout(quita, 400); return; }
    fondo.setAttribute('mask', 'url(#cgM)'); desde = esc;
    hasta = Math.min(Math.max(W / 10.2, H / 16.4), Math.max(W / 15.4, H / 11.2)) * 1.06;
    setTimeout(quita, 2600);
  };
  const cuadro = t => {
    if (fin) return;
    const dt = Math.min(.1, Math.max(0, (t - antes) / 1000)); antes = t;
    if (!sale) {
      const listo = hechas >= 3 || tope;
      if (!visible && listo) return quita();
      const meta = listo ? 1 : Math.min(.86, hechas * .24 + (1 - Math.exp(-(t - t0) / 2600)) * .4);
      p = Math.min(meta, p + dt * Math.min(visible && corta ? 2.4 : .78, .1 + (meta - p) * 5));
      const y = 23.6 - p * 13.4, a = calmo ? 0 : .34 * (1 - p * .55); let d = `M0 25V${y}`;
      for (let x = 0; x <= 17; x += 1) d += `L${x} ${(y + Math.sin(x * .62 + t / 330) * a + Math.sin(x * .31 - t / 510) * a * .6).toFixed(3)}`;
      liq.setAttribute('d', d + 'V25Z');
      if (p > .997) abre(t);
    } else if (!calmo) {
      /* el líquido se aclara, aparece el video dentro del frasco y el frasco crece hasta ser la pantalla */
      const s = t - sale, k = Math.min(1, Math.max(0, (s - 260) / 1150)), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      liq.style.opacity = Math.max(0, 1 - s / 480); vidrio.style.opacity = Math.max(0, 1 - e * 2.6);
      esc = desde * Math.pow(hasta / desde, e); pon();
      if (k >= 1) return quita();
    }
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
})();
