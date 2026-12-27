/* INSTANTE INFINITO — Victoria's Secret: las 16 brumas en la vitrina, con la foto de sus notas */
import { cabecera, revelar, CALMO, $, $$ } from './comun.js?v=20';
import { nicho } from './vitrina.js?v=20';
import { PALETA } from './paleta.js?v=20';
import { Ficha } from './ficha.js?v=20';

const estante = $('#estante'), filtros = $('#filtros'), video = $('.apertura video');
const FILTRO = { todas: () => true, florales: s => /floral/i.test(s.familia), frutales: s => /frutal/i.test(s.familia), dulces: s => /dulce|gourmand/i.test(s.familia), brillo: s => /brillo/i.test(s.tipo_fragancia) };
/* cuáles prestan la foto de sus notas para los cuadros grandes, por orden */
const BODEGON = [101, 110, 115, 108, 105, 107, 114, 112, 104, 106, 109, 113, 102, 116];
let filtro = 'todas', todas = [];

function pinta(anima) {
  const ps = todas.filter(FILTRO[filtro]), n = ps.length;
  /* filas completas siempre: 5 = un cuadro grande y cuatro nichos, 2 = dos grandes, 4 = cuatro nichos */
  let a = Math.floor(n / 5); if ((n - a * 5) % 2) a--;
  const r = n - a * 5, resto = r % 4 ? [2, ...Array((r - 2) / 4).fill(4)] : r === 8 ? [2, 4, 2] : Array(r / 4).fill(4);
  const plan = a ? [5, ...resto.slice(0, 1), ...Array(a - 1).fill(5), ...resto.slice(1)] : resto;
  const cuantas = plan.reduce((t, f) => t + (f === 5 ? 1 : f === 2 ? 2 : 0), 0);
  const grandes = BODEGON.map(id => ps.find(p => p.id === id)).filter(Boolean).slice(0, cuantas), chicas = ps.filter(p => !grandes.includes(p)), out = [];
  let der = false;
  plan.forEach(f => {
    if (f !== 4) { const G = nicho(grandes.shift(), true); if (f === 5) { if (der) G.classList.add('pz--der'); der = !der; } out.push(G); if (f === 2) out.push(nicho(grandes.shift(), true)); }
    if (f !== 2) chicas.splice(0, 4).forEach(p => out.push(nicho(p)));
  });
  estante.replaceChildren(...out); Ficha.lista = ps.map(p => p.id);
  if (anima && !CALMO) out.forEach((e, k) => { if (e.getBoundingClientRect().top < innerHeight * 1.2) e.animate({ opacity: [0, 1] }, { duration: 900, delay: k * 45, easing: 'ease-out', fill: 'backwards' }); });
}
function marcar(f) {
  filtro = f; $$('button', filtros).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
  const n = todas.filter(FILTRO[f]).length; $('#aVer').textContent = `Ver las ${n} brumas`; $('#cuantos').textContent = `${n} brumas`;
}
filtros.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.dataset.f === filtro) return; marcar(b.dataset.f); pinta(true);
  const y = estante.getBoundingClientRect().top + scrollY - (innerWidth < 800 ? 78 : 72); if (scrollY > y) scrollTo(0, y);
});
$('#aVer').addEventListener('click', e => { e.preventDefault(); estante.scrollIntoView({ behavior: CALMO ? 'auto' : 'smooth' }); });
if (CALMO) { video.autoplay = false; video.pause(); }
new IntersectionObserver(([e]) => { if (CALMO) return; e.isIntersecting ? video.play().catch(() => {}) : video.pause(); }).observe($('.apertura'));

(async () => {
  todas = (await (await fetch('productos.json')).json()).splashes;
  $$('button', filtros).forEach(b => { $('small', b).textContent = todas.filter(FILTRO[b.dataset.f]).length; });
  marcar('todas'); pinta(); cabecera(); revelar();
})();

/* al echar una bruma a la bolsa, salen corazones */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b || CALMO) return; const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < 9; i++) {
    const c = document.createElement('span'); c.className = 'corazon'; c.style.cssText = `left:${x}px;top:${y}px;--t:${12 + Math.random() * 16}px;background:${['#ff5c98', '#ff9cc2', '#e2307a', '#ffd0e0'][i % 4]}`; document.body.append(c);
    const dx = (Math.random() - .5) * 150, dy = -70 - Math.random() * 130, g = (Math.random() - .5) * 70;
    c.animate([{ transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx * .7}px),calc(-50% + ${dy * .7}px)) rotate(${g}deg) scale(1)`, opacity: 1, offset: .45 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(${g * 1.5}deg) scale(.7)`, opacity: 0 }],
      { duration: 1000 + Math.random() * 600, delay: i * 25, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }).finished.then(() => c.remove(), () => c.remove());
  }
});
