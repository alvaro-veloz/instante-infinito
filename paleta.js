/* Color de cada perfume.  p: [pared, piso, tinta] para el estante   h: alto relativo del frasco
   c: [sombra, medio, luz] e ink para su mundo (los seis de portada ya lo traen)
   f: fotos con ambiente   b: fotos sobre blanco */
import { MUNDOS, rgb } from './comun.js?v=20';
const L = '#fff6ec';
export const PALETA = {
  1:  { p: ['#f2b25c', '#dc9235', '#1d1108'], h: 60, c: ['#1c0d04', '#7d420c', '#f0a03c'], ink: L, f: [4, 5], b: [3] },
  2:  { p: ['#b9c3d6', '#98a5bf', '#141c2e'], h: 80, c: ['#10182c', '#30436b', '#8fa6cf'], ink: '#eef3ff', f: [], b: [2, 3] },
  3:  { p: ['#cfdc9a', '#b3c376', '#33200f'], h: 76, c: ['#86a045', '#bfd07f', '#f0f5c8'], ink: '#33200f', f: [3, 4], b: [2] },
  4:  { p: ['#f2b7bf', '#dd93a0', '#3d0c1a'], h: 84, c: ['#4a0a1a', '#a52c46', '#ffa98a'], ink: '#ffeee8', f: [3], b: [2] },
  5:  { p: ['#d9d6d0', '#bdb9b1', '#121212'], h: 86, c: ['#0d0d0f', '#37373d', '#a8a6a2'], ink: '#f5f3ef', f: [4], b: [3, 2] },
  6:  { p: ['#e9cf87', '#d1b05c', '#1c1a33'], h: 96, c: ['#121029', '#353059', '#cda957'], ink: '#fbf1d8', f: [], b: [2] },
  7:  { p: ['#ef9a86', '#d97561', '#3a0508'], h: 92, f: [4], b: [2] },
  8:  { p: ['#d5dad8', '#b5bcb9', '#101413'], h: 92, c: ['#8f9b98', '#c5cdca', '#f5f7f4'], ink: '#101413', f: [4], b: [2, 3] },
  9:  { p: ['#cfe0f3', '#b0c9e4', '#132a47'], h: 74, c: ['#7fa8d6', '#b5d0ee', '#f2f7ff'], ink: '#132a47', f: [3, 4], b: [2] },
  10: { p: ['#bfc6f2', '#9fa8e2', '#141650'], h: 72, f: [4, 6], b: [2] },
  11: { p: ['#f1bfa9', '#dd9f86', '#5c0a13'], h: 98, f: [4], b: [2, 3] },
  12: { p: ['#f3cf8d', '#ddb065', '#371304'], h: 86, f: [7], b: [6, 4] },
  13: { p: ['#a9c3cf', '#84a5b5', '#0d2733'], h: 74, c: ['#0a2130', '#2b5a72', '#9cc7d6'], ink: '#eef8fb', f: [], b: [2, 3] },
  14: { p: ['#f6cdc6', '#e5aea6', '#4a1512'], h: 98, c: ['#dc9790', '#f2c0b8', '#fff0ea'], ink: '#4a1512', f: [4, 5], b: [2] },
  15: { p: ['#e9a06c', '#d17f45', '#3a1206'], h: 98, c: ['#381105', '#964315', '#f2a765'], ink: '#fff0de', f: [5, 4], b: [3] },
  16: { p: ['#c4e2f1', '#9fcbe2', '#12324f'], h: 92, f: [4, 5], b: [2] },
  17: { p: ['#cdbfb2', '#b19f90', '#24140e'], h: 94, c: ['#1b100b', '#573929', '#c79c7c'], ink: '#fbf0e6', f: [5], b: [3] },
  18: { p: ['#9fd6cd', '#78bcb1', '#04302f'], h: 78, f: [], b: [2, 3] },
  19: { p: ['#f0cdb9', '#dfae93', '#4a2415'], h: 86, c: ['#cf9678', '#edc6ad', '#fff0e2'], ink: '#4a2415', f: [3], b: [2] },
  20: { p: ['#d3b6cb', '#b993ae', '#38162f'], h: 86, c: ['#41203a', '#835274', '#e3bfd6'], ink: '#fff0fa', f: [3], b: [2] },
};

/* Brumas de Victoria's Secret (101 a 116). n: tiene foto de sus notas en img/notas */
Object.entries({
  101: ['#3a0620', '#b3376f', '#f7a3c6'], 102: ['#3d1c28', '#a8657a', '#f3c6d0'], 103: ['#35220f', '#a5793f', '#f2d9a8'], 104: ['#0d2a26', '#3f7f72', '#b4ded0'],
  105: ['#121a45', '#4a5db4', '#bccbfa'], 106: ['#33190d', '#a0643f', '#efc39d'], 107: ['#03302f', '#1f9c98', '#a9efe0'], 108: ['#3b0a30', '#b53a7c', '#ff9fb0'],
  109: ['#28210a', '#8c7c2e', '#ecdc92'], 110: ['#42021f', '#c4125f', '#ff7fb4'], 111: ['#38220f', '#ad7a45', '#f6dfbb'], 112: ['#2a2413', '#85774c', '#e9dfb9'],
  113: ['#1c2029', '#66707f', '#dde3ea'], 114: ['#431503', '#d2691a', '#ffcf57'], 115: ['#21123f', '#6d54a8', '#d0bdf2'], 116: ['#292313', '#837346', '#e6dcb4'],
}).forEach(([id, c]) => { PALETA[id] = { p: [c[2], c[1], c[0]], h: 100, c, ink: '#fff6f0', f: [], b: [], n: id !== '103' && id !== '111' }; });
export const esBruma = id => id > 100;
export const frasco = id => `img/cut/${esBruma(id) ? 's' + (id - 100) : 'p' + id}.webp`;
export const notasDe = p => p.notas_simples.replace(/\u200b/g, '').split(',').map(n => n.trim().toLowerCase()).filter(Boolean);

/* Color de cada nota: con él se pinta la salida, el corazón y el fondo */
const NOTAS = [
  [/manzana roja|cerezo|ciruela/, '#b3283f'], [/mango|melocot|melón/, '#f2a03d'], [/sandía|pitaya|guayaba/, '#e8446f'], [/hibisco|ciclamen/, '#d8417f'], [/bayas|^mora/, '#5b2a63'], [/luna|lirio/, '#8f96d8'],
  [/fresia/, '#f0a08c'], [/leche|helado|loto|tiar|plumer|frangipani|muguete/, '#f0e4cf'], [/neroli|madreselva/, '#f0cf8a'], [/jengibre/, '#d99a4a'], [/playa|costera/, '#e6b98f'], [/arena/, '#d8bd8c'],
  [/toronja|mandarina|^naranja/, '#f0963a'], [/lim[oó]n|bergamota|c[ií]tric|elemi/, '#e3d24a'], [/piña/, '#eec94c'], [/pasi[oó]n/, '#e07f3e'],
  [/grosella/, '#5d2a5e'], [/violeta|lavanda|iris|orris/, '#8d82c0'], [/frambuesa|cereza|tuttifrutti/, '#c43150'], [/acaramelada|caramelo|toffee|praliné|avellana/, '#b87636'],
  [/manzana|pera/, '#a9c55c'], [/pimiento|pimento/, '#a83a26'], [/pimienta/, '#5a4640'], [/café|chocolate|cacao/, '#5e3722'], [/pistacho|knafeh/, '#a3b266'],
  [/canela|especias|comino|nuez/, '#a5512b'], [/azafrán/, '#d8842a'], [/cardamomo|salvia|romero|menta|hiedra/, '#7f9f70'],
  [/rosa|peon|amarilis|geranio/, '#dc7f97'], [/jazm|gardenia|nardo|azahar|flor|orqu|campan/, '#ecdfc0'], [/coco|crema|malvavisco|vainilla|dulzor/, '#ecd5a6'],
  [/almizcle/, '#d8c8bd'], [/ámbar|amber|labdanum|cistus|benju/, '#c5843a'], [/tabaco|cuero|pachul|musgo|incienso|mirra/, '#54402c'], [/abedul|cedro|sándalo|madera|guaiac|akigala/, '#8b6242'],
  [/vetiver|bambú/, '#7d8b52'], [/marin|mineral|sal |ozónico/, '#3f86a5'], [/haba/, '#8a5836'],
];
const hex = v => '#' + v.map(x => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, '0')).join('');
export const mezcla = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((x, i) => x + (B[i] - x) * t)); };
const luz = c => { const [r, g, b] = rgb(c); return r * .3 + g * .59 + b * .11; };
function fase(notas, evita) {
  const cs = notas.map(n => (NOTAS.find(([r]) => r.test(n.trim().toLowerCase())) || [])[1]).filter(Boolean);
  const viva = cs.filter(x => x !== '#ecdfc0'), c = viva.find(x => !evita.includes(x)) || cs.find(x => !evita.includes(x)) || cs[0] || '#b87636', d = cs.find(x => x !== c) || c; evita.push(c);
  const clara = luz(c) > .56;
  return clara ? { c: [mezcla(c, '#5a3a20', .28), c, mezcla(d, '#ffffff', .72)], ink: mezcla(c, '#1c0f08', .86) }
               : { c: [mezcla(c, '#0c0706', .72), mezcla(c, '#0c0706', .2), mezcla(d, '#ffffff', .3)], ink: mezcla(c, '#fffaf2', .92) };
}

/** Mundo completo de un producto: color base y tres fases */
const hechos = new Map();
export function mundoDe(p) {
  if (hechos.has(p.id)) return hechos.get(p.id);
  const base = MUNDOS.find(m => m.id === p.id), t = PALETA[p.id], ev = [];
  if (esBruma(p.id)) { const m = { c: pastel(p.id === 114 ? 60 - 12 : tono(t.c[1])), ink: '#701643', fases: notasDe(p).map(dulceNota), d: p, pared: t.p }; hechos.set(p.id, m); return m; }
  const m = base ? { c: base.c, ink: base.ink, fases: base.fases } : { c: t.c, ink: t.ink, fases: (p.notas ? ['salida', 'corazon', 'fondo'].map(k => p.notas[k]) : notasDe(p).map(n => [n])).map(n => fase(n, ev)) };
  m.d = p; m.pared = t.p; hechos.set(p.id, m); return m;
}
/* las brumas viven en pastel limpio: [borde, pared, luz]. Los beiges se van a durazno para que todo sea rosadito */
const tono = c => { const [r, g, b] = rgb(c), M = Math.max(r, g, b), d = M - Math.min(r, g, b); if (!d) return 340; const h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return h * 60; };
const hsl = (h, s, l) => hex([0, 8, 4].map(n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }));
const pastel = h => { h = h > 18 && h < 47 ? 8 + (h - 18) * .8 : h; return [hsl(h, .74, .8), hsl(h, .82, .885), hsl(h, .9, .97)]; };
const dulceNota = n => ({ c: pastel(tono((NOTAS.find(([r]) => r.test(n)) || [])[1] || '#f3a6c0')), ink: '#701643' });
export const luminoso = c => luz(c) > .5;

export const coloresDe = id => MUNDOS.find(m => m.id === id)?.c || PALETA[id].c;
