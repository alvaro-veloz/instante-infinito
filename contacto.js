/* INSTANTE INFINITO — contacto: la frase que se completa y trae su perfume a la vitrina */
import { cabecera, revelar, CALMO, $, $$ } from './comun.js?v=23';
import { PALETA, mundoDe, mezcla, frasco } from './paleta.js?v=23';
import './vitrina.js?v=23';
import './ficha.js?v=23';

const OPC = {
  quien: { t: 'Para quién', o: [['para ella', p => (p.categoria === 'mujer' ? 5 : p.categoria === 'unisex' ? 1 : -9)], ['para él', p => (p.categoria === 'hombre' ? 5 : p.categoria === 'unisex' ? 1 : -9)], ['para compartir', p => (p.categoria === 'unisex' ? 5 : -4)]] },
  aroma: { t: 'A qué huele', o: [['dulce', /praliné|vainilla|caramelo|chocolate|toffee|malvavisco|crema|dátiles|tutti|haba tonka/], ['fresco', /limón|cedro siciliano|bergamota|mandarina|menta|marin|toronja|manzana|bambú|cítric|naranja/], ['floral', /rosa|jazmín|peon|gardenia|orquídea|violeta|iris|amarilis|campanill|flor|lavanda/], ['especiado', /canela|pimien|azafrán|cardamomo|nuez|especias|comino|tabaco|cuero|incienso/], ['amaderado', /cedro del|cedro de v|vetiver|sándalo|pachulí|abedul|maderas|guaiac|musgo|amberwood/]] },
  cuando: { t: 'Para cuándo', o: [['la noche', /noche|fiesta|nocturn/], ['todos los días', /diario|casual/], ['una cita', /cita|romántic/], ['la oficina', /oficina|trabajo|reuniones|formal/]] },
};
const est = { quien: 0, aroma: 0, cuando: 0 }, escena = $('.asesor__escena'), sec = $('.asesor'), botones = $$('.asesor__frase button');
let datos, act = null;
const notas = p => Object.values(p.notas).flat().map(n => n.toLowerCase());
const cuenta = (r, xs) => xs.filter(x => r.test(x)).length;
function elegir() {
  const q = OPC.quien.o[est.quien][1], a = OPC.aroma.o[est.aroma][1], c = OPC.cuando.o[est.cuando][1];
  const v = p => { const n = notas(p); return q(p) + cuenta(a, n) / n.length * 9 + Math.min(1, cuenta(a, n)) + (c.test((p.ocasiones || []).join(' ').toLowerCase()) ? 1.6 : 0); };
  return datos.productos.filter(p => !p.agotado).map(p => [p, v(p)]).sort((x, y) => y[1] - x[1])[0][0];
}
const frase = () => ['quien', 'aroma', 'cuando'].map(k => OPC[k].o[est[k]][0]);
function pinta(primera) {
  const p = elegir(), [q, a, c] = frase();
  $('#aEnviar').href = `https://wa.me/${datos.config.whatsapp}?text=${encodeURIComponent(`Hola, busco un perfume ${q}, ${a}, para ${c}. En la web me salió ${p.nombre}. ¿Qué me recomiendan?`)}`;
  if (p === act) return; act = p;
  const [s, m, l] = mundoDe(p).c;
  sec.style.setProperty('--luz', mezcla(l, m, .28)); sec.style.setProperty('--medio', mezcla(m, '#1a1310', .3)); sec.style.setProperty('--noche', mezcla(s, '#14100d', .72)); sec.style.setProperty('--tono', mezcla(l, '#fff6ea', .45));
  $('.asesor__nombre span').textContent = p.nombre.replace(' EDP', ''); $('.asesor__nombre small').textContent = `${p.marca}, $${p.precio.toFixed(2)}`;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'asesor__bote'; b.dataset.ficha = p.id; b.setAttribute('aria-label', `Ver ${p.nombre}`); b.style.setProperty('--h', PALETA[p.id].h);
  b.innerHTML = `<img class="bot" src="${frasco(p.id)}" alt="" draggable="false"><img class="eco" src="${frasco(p.id)}" alt="" aria-hidden="true" draggable="false">`;
  const viejos = [...escena.children], listo = () => {
    escena.append(b); if (primera || CALMO) return viejos.forEach(x => x.remove());
    viejos.forEach(x => { x.inert = true; x.animate({ opacity: 0, transform: 'translateX(-9%) scale(.96)' }, { duration: 420, easing: 'ease-in', fill: 'forwards' }).finished.then(() => x.remove(), () => x.remove()); });
    b.animate([{ opacity: 0, transform: 'translateX(11%) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: 180, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  };
  const i = b.firstElementChild; i.decode ? i.decode().then(() => { if (act === p) listo(); }, listo) : listo();
}
function palabra(b, anima) {
  const { t, o } = OPC[b.dataset.k], s = document.createElement('span'); s.textContent = o[est[b.dataset.k]][0]; b.replaceChildren(s); b.setAttribute('aria-label', `${t}: ${s.textContent}. Cambiar`);
  if (anima && !CALMO) s.animate([{ transform: 'translateY(.55em)', opacity: 0, filter: 'blur(5px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
}
botones.forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; est[k] = (est[k] + 1) % OPC[k].o.length; palabra(b, true); pinta(); }));

/* preguntas: una abierta a la vez */
const dudas = $$('.dudas button');
dudas.forEach(b => b.addEventListener('click', () => { const a = b.getAttribute('aria-expanded') === 'true'; dudas.forEach(x => x.setAttribute('aria-expanded', String(x === b && !a))); }));

$('#copiar').addEventListener('click', async () => {
  const s = $('#copiado'); try { await navigator.clipboard.writeText('+' + datos.config.whatsapp); s.textContent = 'copiado'; } catch { s.textContent = 'no se pudo copiar'; } setTimeout(() => { s.textContent = 'copiar'; }, 2200);
});
const video = $('.apertura video'); if (CALMO) { video.autoplay = false; video.pause(); }
new IntersectionObserver(([e]) => { if (CALMO) return; e.isIntersecting ? video.play().catch(() => {}) : video.pause(); }).observe($('.apertura'));

(async () => {
  datos = await (await fetch('productos.json')).json();
  botones.forEach(b => palabra(b)); pinta(true); cabecera(); revelar();
})();
