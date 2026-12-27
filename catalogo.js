/* INSTANTE INFINITO — catálogo: apertura en video y vitrina */
import { cabecera, revelar, CALMO, $, $$ } from './comun.js?v=20';
import { nicho, PREFERIDAS } from './vitrina.js?v=20';
import { Ficha } from './ficha.js?v=20';

const TITULO = { todos: 'La colección', hombre: 'Para él', mujer: 'Para ella', unisex: 'Unisex', oferta: 'En oferta' };
const VIDEO = { hombre: 'el', mujer: 'ella', unisex: 'noche' };
const estante = $('#estante'), filtros = $('#filtros'), videos = $$('.apertura video'), h1 = $('#colTitulo');
let filtro = 'todos', todos = [];
const pasa = (p, f) => f === 'todos' || (f === 'oferta' ? p.estado === 'offer' : p.categoria === f);

/* video: en «Todos» se turnan los tres; con filtro manda el suyo */
let va = null, aLaVista = true;
function poner(k) {
  const v = videos.find(x => x.dataset.k === k); if (v === va) return; const antes = va; va = v;
  v.currentTime = 0; v.loop = filtro in VIDEO; const ver = () => { videos.forEach(x => x.classList.toggle('va', x === v)); if (antes) setTimeout(() => { if (va !== antes) antes.pause(); }, 1500); };
  if (CALMO) return ver(); if (!antes || v.readyState > 1) ver(); else v.addEventListener('playing', ver, { once: true }); if (aLaVista) v.play().catch(ver);
}
videos.forEach((v, i) => v.addEventListener('timeupdate', () => { if (v === va && !v.loop && v.duration && v.currentTime > v.duration - 1.4) poner(videos[(i + 1) % 3].dataset.k); }));
new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; if (!va || CALMO) return; aLaVista ? va.play().catch(() => {}) : va.pause(); }).observe($('.apertura'));

function pinta(anima) {
  const ps = todos.filter(p => pasa(p, filtro)), g = ps.length % 4 || (ps.length > 16 ? 4 : 0);
  const grandes = PREFERIDAS.map(id => ps.find(p => p.id === id)).filter(Boolean).slice(0, g), chicos = ps.filter(p => !grandes.includes(p));
  /* bloques de dos filas: una foto de campaña grande y cuatro nichos, alternando el lado */
  const out = []; let i = 0;
  grandes.forEach((G, n) => { const c = chicos.slice(i, i += grandes.length === 2 && ps.length === 6 ? 2 : 4), x = [nicho(G, true), ...c.map(p => nicho(p))]; if (n % 2 && c.length === 4) x[0].classList.add('pz--der'); out.push(...x); });
  chicos.slice(i).forEach(p => out.push(nicho(p)));
  estante.replaceChildren(...out); Ficha.lista = ps.map(p => p.id);
  if (anima && !CALMO) out.forEach((e, n) => { if (e.getBoundingClientRect().top < innerHeight * 1.2) e.animate({ opacity: [0, 1] }, { duration: 900, delay: n * 45, easing: 'ease-out', fill: 'backwards' }); });
}
function marcar(f) {
  filtro = f; $$('button', filtros).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
  const n = todos.filter(p => pasa(p, f)).length; h1.textContent = TITULO[f]; h1.classList.remove('cambia'); void h1.offsetWidth; h1.classList.add('cambia');
  $('#aVer').textContent = `Ver los ${n} perfumes`; $('#cuantos').textContent = `${n} perfumes`;
  if (VIDEO[f]) poner(VIDEO[f]); else if (va) va.loop = false; else poner('el');
}
filtros.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.dataset.f === filtro) return; marcar(b.dataset.f); pinta(true);
  const y = estante.getBoundingClientRect().top + scrollY - (innerWidth < 800 ? 78 : 72); if (scrollY > y) scrollTo(0, y);
  history.replaceState(history.state, '', filtro === 'todos' ? 'catalogo.html' : `catalogo.html?cat=${filtro}`);
});
$('#aVer').addEventListener('click', e => { e.preventDefault(); estante.scrollIntoView({ behavior: CALMO ? 'auto' : 'smooth' }); });

(async () => {
  todos = (await (await fetch('productos.json')).json()).productos;
  $$('button', filtros).forEach(b => { $('small', b).textContent = todos.filter(p => pasa(p, b.dataset.f)).length; });
  const cat = new URLSearchParams(location.search).get('cat'); marcar(cat in TITULO ? cat : 'todos'); pinta(); cabecera(); revelar();
})();
