/* HERO DE VIDEO — los clips se transforman uno en otro con tinta y, al bajar,
   la mancha se abre y deja ver el mundo de los perfumes que está debajo. */
import { Lienzo, clamp, mix, step, rgb, CALMO, $, $$, cargar } from './comun.js?v=23';

/* foco: qué parte del cuadro se conserva en pantallas verticales (0 izq, 1 der) */
export const CLIPS = [
  { k: 'el',    nombre: 'Él',     t: 'El aroma que te define',  m: ['El aroma', 'que te define'], foco: .5,  velo: '#160703', cta: 'Ver perfumes para él',   href: 'catalogo.html?cat=hombre' },
  { k: 'ella',  nombre: 'Ella',   t: 'Un instante infinito',    m: ['Un instante', 'infinito'],   foco: .42, velo: '#2b0a14', cta: 'Ver perfumes para ella', href: 'catalogo.html?cat=mujer' },
  { k: 'noche', nombre: 'Unisex', t: 'La alquimia del momento', m: ['La alquimia', 'del momento'], foco: .5,  velo: '#03040c', cta: 'Ver perfumes unisex',    href: 'catalogo.html?cat=unisex' },
  { k: 'vs',    nombre: 'Victoria’s Secret', t: 'Ligera como el aire', m: ['Ligera como', 'el aire'],  foco: .52, velo: '#5b1038', cta: 'Ver las brumas',         href: 'victoriasecret.html' },
];

const FRAG = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 uRes, uOrg; uniform float uTime, uP, uAbre;
uniform sampler2D uRuido, uVa, uVb; uniform vec3 uVeloA, uVeloB, uLuz; uniform vec2 uFoco;
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return textureLod(uRuido, (i + f + .5) / 256., 0.).r; }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i = 0; i < 4; i++){ s += a * noise(p); p = mat2(1.6,1.2,-1.2,1.6) * p; a *= .5; } return s; }
vec3 toma(sampler2D v, vec3 velo, float foco, vec2 uv){
  float ap = uRes.x / uRes.y, av = 16. / 9.;
  vec2 k = ap > av ? vec2(1., av / ap) : vec2(ap / av, 1.);
  vec2 q = (uv - .5) * k * .995 + vec2(mix(k.x * .5, 1. - k.x * .5, foco), .5);
  q = clamp(q, .001, .999);
  vec3 c = texture(v, q).rgb;
  float s = smoothstep(.62, .0, uv.y) * .80 + smoothstep(.80, 1., uv.y) * .42;
  return mix(c, c * velo * 1.4 + velo * .55, s);
}
/* frente de tinta: >0 dentro de la mancha */
float frente(vec2 uv, vec2 org, float p, out vec2 dir){
  vec2 a = vec2(uRes.x / uRes.y, 1.), dv = (uv - org) * a;
  vec2 n = vec2(fbm(uv * a * 2.6 + uTime * .12), fbm(uv * a * 2.6 + 9. - uTime * .1)) - .47;
  float reach = length(max(org, 1. - org) * a) + .55;
  float d = length(dv + n * .75) + (fbm(uv * a * 7.) - .47) * .16;
  dir = normalize(dv + n * .6 + 1e-4) / a;
  return p * reach - d;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float hueco = 0.; vec2 dir; vec2 u = uv; float borde = 0.;
  if (uAbre > 0.) { float e = frente(uv, vec2(.5, .48), uAbre, dir); hueco = smoothstep(-.005, .005, e); borde = exp(-abs(e) * 16.); u -= dir * borde * .06; }
  if (hueco >= 1.) { o = vec4(0.); return; }
  vec3 c;
  if (uP <= 0.) c = toma(uVa, uVeloA, uFoco.x, u);
  else {
    vec2 d2; float e = frente(u, uOrg, uP, d2), m = smoothstep(-.006, .006, e), n = exp(-abs(e) * 13.);
    vec3 A = m < 1. ? toma(uVa, uVeloA, uFoco.x, u - d2 * n * .05) : vec3(0.);
    vec3 B = m > 0. ? toma(uVb, uVeloB, uFoco.y, u + d2 * n * .08) : vec3(0.);
    B += vec3(1., .93, .85) * exp(-max(e, 0.) * 42.) * .35;
    c = mix(A, B, m);
  }
  c = mix(c, uLuz, borde * .55 * step(.001, uAbre));
  float a = 1. - hueco; o = vec4(c * a, a);
}`;

export async function crearCine(cv, ui) {
  const lz = new Lienzo(cv, FRAG, true), gl = lz.gl;

  /* el título es texto normal encima del video: el que sale se desvanece y el nuevo entra palabra por palabra */
  const tit = $('.cine-titulo', ui);
  function titulo(c) {
    [...tit.children].forEach(e => { if (e.classList.contains('sale')) e.remove(); else { e.classList.add('sale'); setTimeout(() => e.remove(), 700); } });
    let n = 0; tit.insertAdjacentHTML('beforeend', `<span class="cine-t">${c.m.map(l => `<span>${l.split(' ').map(w => `<b style="--n:${n++}">${w}</b>`).join(' ')}</span>`).join(' ')}</span>`);
  }

  /* cada clip arranca con su primer cuadro y pasa a video cuando está listo */
  const subir = c => { gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c.v); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); };
  async function abrir(c) {
    if (c.listo) return c.listo;
    return c.listo = (async () => {
      const img = await cargar(`img/cine/${c.k}.webp`);
      c.tex = lz.tex(gl.LINEAR); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      if (CALMO) return;
      const v = c.v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = `img/cine/${c.k}.mp4`;
      if (v.requestVideoFrameCallback) { const f = () => { c.nuevo = true; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); } else c.siempre = true;
    })();
  }
  const tocar = c => { if (c.v) c.v.play().catch(() => {}); };

  let a = 0, b = 0, p = 0, org = [.5, .5], corre = false, viva = true, time = 0, reloj = 0;
  await abrir(CLIPS[0]); lz.size();

  const sel = $('.cine-sel', ui), cta = $('.cine-cta', ui);
  sel.innerHTML = CLIPS.map((c, i) => `<li><button type="button" class="rocio" data-i="${i}"><svg viewBox="0 0 17 25" aria-hidden="true"><path d="M5.2.8h6.6v4.4H5.2zM6.6 5.2v2.6M10.4 5.2v2.6M3.4 7.8h10.2a2.6 2.6 0 0 0 2.6 2.6v11.2a2.6 2.6 0 0 0-2.6 2.6H3.4a2.6 2.6 0 0 0-2.6-2.6V10.4a2.6 2.6 0 0 0 2.6-2.6z"/><rect class="liq" x="3.3" y="10.4" width="10.4" height="11.2"/></svg>${c.nombre}</button></li>`).join('');
  const bs = $$('button', sel);
  const pintar = i => { bs.forEach((e, k) => { e.setAttribute('aria-current', String(k === i)); e.style.setProperty('--t', 0); });
    cta.textContent = CLIPS[i].cta; cta.href = CLIPS[i].href; cta.style.setProperty('--btn-t', CLIPS[i].velo);
    const ver = () => { if (bs[i].getAttribute('aria-current') === 'true') sel.scrollTo({ left: i ? bs[i].offsetLeft - 20 : 0, behavior: 'smooth' }); }; ver(); setTimeout(ver, 800); };
  pintar(0); tocar(CLIPS[0]);

  async function ir(i, desde) {
    i = (i + CLIPS.length) % CLIPS.length; if (i === b) return;
    const c = CLIPS[i]; if (corre) { CLIPS[a].v?.pause(); a = b; }
    b = i; p = 0; corre = false; pintar(i); titulo(c);
    await abrir(c);
    if (b !== i) return;
    if (c.v) c.v.currentTime = 0;
    tocar(c); org = desde || [.5, .4]; corre = true; reloj = 0;
  }
  sel.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; const r = x.getBoundingClientRect(); ir(+x.dataset.i, [(r.left + r.width / 2) / lz.w, 1 - r.top / lz.h]); });
  let tx = null;
  cv.addEventListener('pointerdown', e => { tx = [e.clientX, e.clientY]; });
  addEventListener('pointerup', e => { if (!tx) return; const q = tx, dx = e.clientX - q[0], dy = e.clientY - q[1]; tx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) ir(b + (dx < 0 ? 1 : -1), [dx < 0 ? .98 : .02, 1 - e.clientY / lz.h]);
    else if (Math.abs(dx) < 6 && Math.abs(dy) < 6) ir(b + 1, [q[0] / lz.w, 1 - q[1] / lz.h]); });

  /* el resto de clips se descarga cuando el primero ya corre */
  setTimeout(() => CLIPS.slice(1).forEach(c => abrir(c)), 900);

  return {
    lz, ir, get actual() { return b; },
    medir() { lz.size(); },
    /* y: pantallas recorridas; abre entre .08 y 1 */
    paso(dt, y, luz) {
      const abre = clamp((y - .06) / .84), ver = abre < 1;
      document.documentElement.classList.toggle('mundos', abre > 0);
      if (ver !== viva) { viva = ver; cv.style.visibility = ver ? '' : 'hidden'; ver ? tocar(CLIPS[b]) : CLIPS.forEach(c => c.v?.pause()); }
      cv.style.pointerEvents = y < .3 ? '' : 'none';
      const u = 1 - step(.05, .32, y); ui.style.opacity = u; ui.style.visibility = u < .01 ? 'hidden' : '';
      if (!ver) return;
      time += dt;
      const A = CLIPS[a], B = CLIPS[b];
      if (corre) { p += dt / (CALMO ? .01 : 1.5); if (p >= 1) { A.v?.pause(); a = b; p = 0; corre = false; } }
      for (const c of corre ? [A, B] : [CLIPS[a]]) if (c.v && c.v.readyState >= 2 && (c.nuevo || c.siempre)) { subir(c); c.nuevo = false; }
      const v = CLIPS[b].v, dur = v?.duration || 8;
      if (v) { reloj = v.currentTime; bs[b].style.setProperty('--t', clamp(reloj / dur).toFixed(3));
        /* encadena el siguiente antes de que se acabe; si ya bajaron, repite el mismo */
        if (!corre && a === b && dur - reloj < .25) { if (y < .05 && document.body.style.overflow !== 'hidden' && !document.documentElement.classList.contains('con-ficha')) ir(b + 1, [.2 + Math.random() * .6, .3 + Math.random() * .4]); else { v.currentTime = 0; tocar(CLIPS[b]); } } }
      const { p: pr, u: U } = lz.main, X = CLIPS[a], Y = corre ? B : X;
      gl.useProgram(pr); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
      [lz.ruido, X.tex, Y.tex].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
      ['uRuido', 'uVa', 'uVb'].forEach((n, i) => gl.uniform1i(U[n], i));
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform2fv(U.uOrg, org); gl.uniform1f(U.uTime, time);
      gl.uniform1f(U.uP, corre ? 1 - Math.pow(1 - p, 2) : 0); gl.uniform1f(U.uAbre, abre);
      gl.uniform3fv(U.uVeloA, rgb(X.velo)); gl.uniform3fv(U.uVeloB, rgb(Y.velo)); gl.uniform3fv(U.uLuz, rgb(luz)); gl.uniform2f(U.uFoco, X.foco, Y.foco);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
