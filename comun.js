/* INSTANTE INFINITO — piezas comunes: mundos de color, lienzo de tinta y cabecera */

/* ─────────────── Los seis mundos ───────────────
   c: [sombra, medio, luz]   t: color del nombre   ink: color de la interfaz
   fases: salida, corazón y fondo, con el color de sus propias notas               */
const L = '#fff6ec';
export const MUNDOS = [
  { id: 7,  c: ['#36020a', '#bb0c1c', '#ff4d30'], t: '#ffd8c9', ink: L,
    fases: [
      { c: ['#4d6b50', '#a3bf95', '#e9f3d3'], ink: '#14291b' },
      { c: ['#04202f', '#15678c', '#9fe0ee'], ink: '#eefaff' },
      { c: ['#1a0c07', '#8a3812', '#ffae62'], ink: '#fff0de' } ] },
  { id: 12, c: ['#b2560c', '#eda135', '#ffe3a1'], t: '#4a1905', ink: '#371304',
    fases: [
      { c: ['#4a1607', '#b4481a', '#ffc46b'], ink: '#fff1dd' },
      { c: ['#25100b', '#74402a', '#e2b689'], ink: '#ffeedd' },
      { c: ['#c79a5c', '#f2dcae', '#fffaea'], ink: '#3a2008' } ] },
  { id: 18, c: ['#011b22', '#066a72', '#27ad9f'], t: '#c9fff0', ink: '#e9fffa',
    fases: [
      { c: ['#6fae45', '#c6e265', '#fbfbb6'], ink: '#10331f' },
      { c: ['#4d0d2e', '#c93d6d', '#ffb7c6'], ink: '#fff0f3' },
      { c: ['#12150a', '#4c5126', '#c2b36a'], ink: '#fbf7de' } ] },
  { id: 11, c: ['#d98a73', '#f1bfa9', '#fff0e2'], t: '#7a0f19', ink: '#5c0a13',
    fases: [
      { c: ['#e0701c', '#f9a93f', '#ffe695'], ink: '#4a1609' },
      { c: ['#d9738f', '#f5b3c0', '#fff3ee'], ink: '#560d25' },
      { c: ['#260c07', '#7d3a1d', '#e6ab6b'], ink: '#fff0de' } ] },
  { id: 10, c: ['#080b3a', '#2233b0', '#5f7bf2'], t: '#f6cf74', ink: '#f3f1ff',
    fases: [
      { c: ['#350312', '#b3122f', '#ff8a8a'], ink: '#ffeeee' },
      { c: ['#180a30', '#5b35a5', '#c9a9ff'], ink: '#f6efff' },
      { c: ['#bd8a55', '#eccb98', '#fff5de'], ink: '#3b200a' } ] },
  { id: 16, c: ['#63b1dc', '#b3def0', '#fdf9d2'], t: '#0c4a78', ink: '#0a3556',
    fases: [
      { c: ['#7fae34', '#c3e25f', '#f7fbc4'], ink: '#17330c' },
      { c: ['#a4c4b2', '#e3eedd', '#ffffff'], ink: '#1f3b30' },
      { c: ['#331608', '#a45a22', '#ffcf85'], ink: '#fff2de' } ] },
];

export const FASES = [
  { key: 'salida',  nombre: 'Salida',  texto: 'Lo primero que sientes al rociar. Brilla fuerte y se va rápido.' },
  { key: 'corazon', nombre: 'Corazón', texto: 'Aparece cuando la salida se evapora. Es su verdadero carácter.' },
  { key: 'fondo',   nombre: 'Fondo',   texto: 'Lo que se queda en la piel, y en la memoria, al final del día.' },
];

/* ─────────────── Utilidades ─────────────── */
export const $ = (s, c = document) => c.querySelector(s);
export const $$ = (s, c = document) => [...c.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const CALMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const root = document.documentElement;

/* ─────────────── Shaders ─────────────── */
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float; out vec4 o; uniform float uPiso;
uniform vec2 uRes, uMouse, uOrg; uniform float uTime, uP;
uniform sampler2D uRuido, uBotA, uBotB;
uniform vec4 uBoxA, uBoxB; uniform float uRotA, uRotB, uBlurB;
uniform vec3 uA[3], uB[3];

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return textureLod(uRuido, (i + f + .5) / 256., 0.).r; }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i = 0; i < 4; i++){ s += a * noise(p); p = mat2(1.6,1.2,-1.2,1.6) * p; a *= .5; } return s; }

vec4 bottle(sampler2D s, vec2 P, vec4 box, float rot, float lod){
  vec2 q = (P - box.xy) / box.z;
  float c = cos(rot), n = sin(rot); q = mat2(c, n, -n, c) * q;
  float th = sin(uTime * .45) * .06, k = sin(th) * .42;
  q.y *= 1. + q.x * k; q.x = q.x / cos(th) * (1. + q.x * k);
  vec2 uv = vec2(q.x / box.w, q.y) + .5;
  vec2 e = smoothstep(vec2(0.), vec2(.004), uv) * smoothstep(vec2(0.), vec2(.004), 1. - uv);
  vec4 t = lod > 0. ? textureLod(s, uv, lod) : texture(s, uv, -.4);
  if (lod > 0.) { vec2 g = smoothstep(vec2(-.02), vec2(.1), uv) * smoothstep(vec2(-.02), vec2(.1), 1. - uv); return t * g.x * g.y; }
  /* barrido de luz sobre el vidrio */
  float band = uv.x + (uv.y - .5) * .28 - .5 - uMouse.x * .55 - sin(uTime * .35) * .12;
  t.rgb += t.a * (.10 * exp(-band * band * 26.) + .07 * exp(-pow(band + .2, 2.) * 700.)) * (.35 + t.rgb) * (1.05 - smoothstep(.55, 1., dot(t.rgb, vec3(.333)) / max(t.a, .01)));
  return t * e.x * e.y;
}

vec3 mundo(sampler2D bot, vec4 box, float rot, vec3 c0, vec3 c1, vec3 c2, vec2 uv){
  vec2 P = (uv - .5) * vec2(uRes.x / uRes.y, 1.);
  /* tinta: ruido que se deforma a sí mismo */
  vec2 b = P * .95; float t = uTime * .04;
  vec2 w = vec2(fbm(b + vec2(0., t)), fbm(b + vec2(5.2, -t)));
  float f = fbm(b + 2.1 * w + vec2(t * .6, 1.7));
  float d = length((P - box.xy) * vec2(1., .82));
  vec3 col = mix(c0, c1, smoothstep(.34, .86, f + .22 - d * .16));
  col = mix(col, c2, smoothstep(.62, .0, d) * .42);
  col = mix(col, c0, smoothstep(.7, 1.35, length(P * vec2(.8, 1.))) * .4);
  float fy = box.y - box.z * .5 + .012;
  if (uPiso > 1.5) {
    /* vitrina dulce: pared pastel, luz blanca y mesa rosada con brillo */
    vec2 r = P * vec2(15., 19.) + 3.; float re = fbm(r) - fbm(r + vec2(.12, -.16)); vec2 q = (P - vec2(box.x, box.y - .04)) * vec2(1.15, 1.);
    float foco = exp(-dot(q, q) * 4.2);
    col = mix(mix(c0, c1, smoothstep(1.05, .35, length(P))), c2, foco) * (.99 + re * .06 + (f - .5) * .07);
    if (P.y < fy) {
      float k = fy - P.y; vec3 su = mix(mix(c2, c1, .22), mix(c1, c0, .45), smoothstep(0., .3, k)) * (1. + re * .05);
      vec4 rf = bottle(bot, vec2(P.x + (f - .5) * .012 * k * 20., 2. * fy - P.y - .02), box, rot, 2.); float v = .5 * exp(-k * 6.);
      col = su * (1. - rf.a * v) + rf.rgb * v;
      col = mix(col, c0 * vec3(.62, .38, .5), .6 * exp(-pow((P.x - box.x) / (box.z * box.w * .56), 4.)) * exp(-abs(k - .008) * 60.));
    }
  } else if (uPiso > 0.) {
    /* muro con relieve, foco detrás del frasco y suelo de piedra pulida */
    vec2 r = P * vec2(15., 19.) + 3.; float re = fbm(r) - fbm(r + vec2(.12, -.16));
    float foco = exp(-dot((P - vec2(box.x, box.y - .04)) * vec2(1.25, 1.), (P - vec2(box.x, box.y - .04)) * vec2(1.25, 1.)) * 5.2);
    col = mix(c0 * .34, mix(c1, c2, .3), foco) * (.95 + re * .36 + (f - .5) * .45);
    if (P.y < fy) {
      float k = (fy - P.y); vec3 su = mix(c1 * .42, vec3(.055, .043, .036), smoothstep(0., .2, k)) * (.95 + re * .5) * (.45 + foco * .8);
      vec4 rf = bottle(bot, vec2(P.x + (f - .5) * .012 * k * 20., 2. * fy - P.y - .02), box, rot, 2.);
      col = su * (1. - rf.a * .5) + rf.rgb * .34 * exp(-k * 9.);
      col += c2 * .22 * exp(-k * 420.);
      col *= 1. - .75 * exp(-pow((P.x - box.x) / (box.z * box.w * .56), 4.)) * exp(-abs(k - .008) * 60.);
    }
  }
  float sh = bottle(bot, P + vec2(-.03, .045), box, rot, 5.).a;
  col = mix(col, c0 * (uPiso > 1.5 ? .8 : .45), sh * (uPiso > 1.5 ? .16 : .42 * (1. - uPiso)));
  vec4 bo = bottle(bot, P, box, rot, 0.);
  bo.rgb = mix(bo.rgb, bo.rgb * (c1 * .6 + .62), .18);
  return col * (1. - bo.a) + bo.rgb;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
  vec3 col;
  if (uP <= 0.) col = mundo(uBotA, uBoxA, uRotA, uA[0], uA[1], uA[2], uv);
  else if (uP >= 1.) col = mundo(uBotB, uBoxB, uRotB, uB[0], uB[1], uB[2], uv);
  else {
    /* la tinta nueva se abre desde el origen con un frente irregular */
    vec2 a = vec2(asp, 1.), dv = (uv - uOrg) * a;
    vec2 n = vec2(fbm(uv * a * 2.6 + uTime * .12), fbm(uv * a * 2.6 + 9. - uTime * .1)) - .47;
    float reach = length(max(uOrg, 1. - uOrg) * a) + .55;
    float fd = length(dv + n * .75) + (fbm(uv * a * 7.) - .47) * .16;
    float e = uP * reach - fd;
    float m = smoothstep(-.006, .006, e);
    float near = exp(-abs(e) * 13.);
    vec2 ref = normalize(dv + n * .6 + 1e-4) * near / a;
    if (m < 1.) col = mundo(uBotA, uBoxA, uRotA, uA[0], uA[1], uA[2], uv - ref * .04);
    if (m > 0.) { vec3 B = mundo(uBotB, uBoxB, uRotB, uB[0], uB[1], uB[2], uv + ref * .05);
      B = mix(B, uB[2], exp(-max(e, 0.) * 34.) * .5);
      col = m < 1. ? mix(col, B, m) : B; }
  }
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .028;
  o = vec4(col, 1.);
}`;

/* ─────────────── Motor ─────────────── */
export class Lienzo {
  constructor(cv, frag = FRAG, alpha = false) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha, powerPreference: 'high-performance' });
    if (!gl) throw new Error('sin webgl2');
    this.cv = cv; this.gl = gl; this.f = 1;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.main = this.prog(frag);
    this.ruido = this.tex(gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    const rn = new Uint8Array(65536); let sem = 7; for (let i = 0; i < 65536; i++) { sem = (sem * 16807) % 2147483647; rn[i] = sem >> 8 & 255; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, rn);
    this.size();
  }
  prog(fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]]) {
      const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); }
    return { p, u };
  }
  tex(min) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  upload(src, pre, old) {
    const gl = this.gl, t = old || this.tex(gl.LINEAR_MIPMAP_LINEAR); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    return t;
  }
  size() {
    this.w = this.cv.clientWidth; this.h = this.cv.clientHeight;
    const d = devicePixelRatio || 1;
    this.q = Math.min(d, 1.5, Math.sqrt(2.6e6 / (this.w * this.h))) * this.f;
    this.cv.width = Math.round(this.w * this.q); this.cv.height = Math.round(this.h * this.q);
  }
  draw(s) {
    const gl = this.gl, { p, u } = this.main;
    gl.useProgram(p); gl.uniform1f(u.uPiso, s.piso || 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.cv.width, this.cv.height);
    [s.a.bot, s.b.bot, this.ruido].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    ['uBotA', 'uBotB', 'uRuido'].forEach((n, i) => gl.uniform1i(u[n], i)); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u.uRes, this.cv.width, this.cv.height); gl.uniform2fv(u.uMouse, s.mouse); gl.uniform2fv(u.uOrg, s.org);
    gl.uniform1f(u.uTime, s.time); gl.uniform1f(u.uP, s.p);
    gl.uniform4fv(u.uBoxA, s.a.box); gl.uniform4fv(u.uBoxB, s.b.box); gl.uniform1f(u.uRotA, s.a.rot); gl.uniform1f(u.uRotB, s.b.rot);
    gl.uniform3fv(u.uA, s.a.c); gl.uniform3fv(u.uB, s.b.c);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

export const FUENTE = s => `250 ${s}px Newsreader`;

/* Frasco: [x, y, alto, proporción] en altos de pantalla */
export function lugar(asp, W, H) {
  if (W < 800) { const a = Math.min(H * .46, H - 388), h = Math.min(a, W * .7 / asp); return [0, .5 - (62 + a / 2) / H, h / H, asp]; }
  return [0, .055, Math.min(H * .6, W * .23 / asp) / H, asp];
}

export const cargar = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

/* ─────────────── Cabecera: toma la tinta de la sección que tiene debajo ─────────────── */
export function cabecera() {
  $$('#hdMenu a').forEach(e => e.classList.add('rocio'));
  const num = $('#cartBadge'), vacia = () => num.classList.toggle('cero', num.textContent === '0'); vacia(); new MutationObserver(vacia).observe(num, { childList: true });
  const hd = $('#hd'), menu = $('#hdMenu'), btn = $('#hdToggle');
  btn.addEventListener('click', () => { const a = root.classList.toggle('menu'); btn.setAttribute('aria-expanded', a); btn.textContent = a ? 'Cerrar' : 'Menú'; });
  menu.addEventListener('click', e => { if (e.target.closest('a')) { root.classList.remove('menu'); btn.textContent = 'Menú'; btn.setAttribute('aria-expanded', 'false'); } });
  /* se esconde al bajar y vuelve al subir de verdad, no con cada frenada del scroll.
     Con filtros, las dos barras se pegan y se mueven como una sola pieza */
  const secs = $$('[data-cab]'), ap = $('.apertura'), fil = $('.filtros'), barra = fil && (fil.closest('.cinta') || fil), vitrina = fil && $('.estante').dataset.cab; let y = scrollY, va = 0;
  const mirar = () => {
    if (root.classList.contains('con-ficha') || document.body.style.overflow === 'hidden') return;
    const s = secs.find(e => { const r = e.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; }), d = scrollY - y; y = scrollY; va = d * va > 0 ? va + d : d || va;
    let cab = s && s.dataset.cab, fija = cab === 'escena' || scrollY < 40;
    if (barra) { const t = ap.getBoundingClientRect().bottom - barra.offsetHeight, pega = t <= (innerWidth < 800 ? 40 : 60) + (barra !== fil ? 26 : 0); fil.classList.toggle('fija', pega); if (pega && cab === 'escena') cab = vitrina; fija = t > 0; }
    if (cab) hd.dataset.sobre = cab;
    /* en el celular no se esconde: se queda quieto y delgado */
    if (innerWidth < 800 || fija || va < -30) hd.classList.remove('fuera'); else if (va > 8) hd.classList.add('fuera');
  };
  addEventListener('scroll', mirar, { passive: true }); addEventListener('resize', mirar); mirar();
}

export function revelar() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ve'); io.unobserve(e.target); } }), { threshold: .2 });
  $$('[data-ve]').forEach(e => io.observe(e));
}

