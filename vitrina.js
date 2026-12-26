/* INSTANTE INFINITO — un nicho de la vitrina (catálogo y «En la misma línea») */
import { PALETA, mundoDe, mezcla, coloresDe, esBruma, frasco, notasDe } from './paleta.js';
const FOCO = { 16: '38%', 1: '46%', 4: '50%', 15: '50%', 17: '34%' }, GRAN = { 16: 5, 1: 4, 4: 3, 15: 5, 17: 5 };
export const PREFERIDAS = [16, 4, 1, 15, 17];
export function nicho(p, gran = false, h = 'h2') {
  const el = document.createElement('li'), m = mundoDe(p), [a, b, c] = m.c, br = esBruma(p.id); el.dataset.id = p.id;
  el.className = 'pz' + (gran ? ' pz--gran' : '') + (p.agotado ? ' pz--no' : '') + (br ? ' pz--dulce' : '');
  el.style.cssText = `--h:${PALETA[p.id].h};--luz:${mezcla(c, b, .28)};--medio:${mezcla(b, '#1a1310', .3)};--noche:${mezcla(a, '#14100d', .72)};--mx:${p.id * 137 % 760}px;--my:${p.id * 211 % 760}px;--foco:${FOCO[p.id] || '50%'}`;
  if (br) { el.style.setProperty('--luz', c); el.style.setProperty('--medio', b); el.style.setProperty('--noche', a); }
  const nombre = p.nombre.replace(' EDP', '').replace('Ultra Edition', 'Ultra').replace(gran ? '' : 'Gourmand', '').trim();
  const bote = `<img class="bot" src="${frasco(p.id)}" alt="" draggable="false">`;
  if (br && gran) el.classList.add('pz--notas');
  el.innerHTML = `<button type="button" class="pz__abre" data-ficha="${p.id}" aria-label="Ver ${p.nombre}">${gran
    ? `<img class="campana" src="${br ? `img/notas/n${p.id - 100}.webp` : `img/products/product-${p.id}/${GRAN[p.id]}.webp`}" alt="" loading="lazy">${br ? bote : ''}`
    : `${bote}<img class="eco" src="${frasco(p.id)}" alt="" aria-hidden="true" draggable="false">`}</button>
    <div class="pz__pie"><${h}>${nombre}</${h}><p>${br ? notasDe(p).slice(0, 2).join(', ') : p.marca}</p>${p.agotado ? '<p class="pz__mas">Agotado</p>' : `<div class="pz__mas"><span>$${p.precio.toFixed(2)}</span><button type="button" class="echar" data-add="${p.id}" aria-label="Añadir ${p.nombre} a la bolsa"><svg viewBox="0 0 26 29" aria-hidden="true"><path class="bolsa__saco" d="M3.6 8.6h18.8l1.7 16.6a2.6 2.6 0 0 0-2.4 2.6H4.3a2.6 2.6 0 0 0-2.4-2.6z"/><path class="bolsa__asa" d="M8.2 8.6V6a4.8 4.8 0 0 1 9.6 0v2.6"/>${br ? '<path class="echar__cor" d="M13 23.4c-3.6-2.8-5.4-4.6-5.4-6.8 0-1.7 1.2-2.9 2.7-2.9 1.1 0 2.1.6 2.7 1.6.6-1 1.6-1.6 2.7-1.6 1.5 0 2.7 1.2 2.7 2.9 0 2.2-1.8 4-5.4 6.8z"/>' : '<path d="M13 14v8M9 18h8"/>'}</svg></button></div>`}</div>`;
  if (br && !gran && /brillo/i.test(p.tipo_fragancia)) el.insertAdjacentHTML('beforeend', '<span class="destello"></span><span class="destello"></span><span class="destello"></span>');
  return el;
}

/* la bolsa usa los mismos frascos recortados y su luz */
window.enBolsa = it => {
  const id = Number(String(it.id).replace(/\D+/g, ''));
  if (PALETA[id]) { const [, b, c] = coloresDe(id); return { src: frasco(id), css: `--h:${PALETA[id].h};--luz:${mezcla(c, b, .45)}` }; }
  return { css: '--luz:#b98a9c' };
};
window.Cart?.renderBody();
