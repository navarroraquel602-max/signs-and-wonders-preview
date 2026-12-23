// Living fire on the altars, moving letters and embers. If a phone asks for less motion, everything holds still.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = calm.matches; try { paused = paused || localStorage.getItem('sw-fire') === 'off'; } catch {}
  const es = () => document.documentElement.lang === 'es', say = (a, b) => es() ? b : a, $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---- Fire (drawn by the graphics chip at low size, so it stays light on phones) ----
  const cv = document.createElement('canvas'); cv.className = 'fire'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  const FS = `precision highp float;uniform vec2 R;uniform float T,P,L;uniform vec3 A[3];
vec2 h(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(dot(h(i),f),dot(h(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h(i+vec2(0,1)),f-vec2(0,1)),dot(h(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<4;i++){f+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return .5+.75*f;}
void main(){vec3 c=vec3(0.);for(int i=0;i<3;i++){if(A[i].z<1.)continue;vec2 p=(gl_FragCoord.xy-A[i].xy)/A[i].z;float s=float(i)*7.3;
float fl=.88+.12*sin(T*9.+s)*sin(T*5.3+s*2.);float g=length((p-vec2(0.,.5))*vec2(1.,.8));c+=vec3(1.,.36,.08)*.34*fl*P*exp(-g*1.55);
if(abs(p.x)<1.1&&p.y>-.12&&p.y<2.6){float y=p.y/(.75+.35*P);vec2 q=vec2(p.x-L*y*y*.35,y);
float k=fbm(vec2(q.x*2.6+s,q.y*2.1-T*2.3));float k2=fbm(vec2(q.x*6.-s,q.y*4.-T*3.6));
q.x+=(k-.5)*.62*smoothstep(0.,.9,q.y);float w=.5*pow(max(0.,1.-q.y/1.5),.6)*(.72+.28*smoothstep(-.1,.3,q.y));
float b=1.-abs(q.x)/max(w,.001);b=b*1.25-(1.-k)*1.05*smoothstep(-.1,1.1,q.y)-(1.-k2)*.36;b*=smoothstep(-.1,.03,q.y);b=clamp(b*1.75,0.,1.3)*min(P,1.3);
c+=vec3(1.7*b,.95*b*b*b+.14*b*b,.2*pow(b,7.));}}
c=1.-exp(-c*1.25);float a=clamp(max(c.r,max(c.g,c.b)),0.,1.);gl_FragColor=vec4(c,a);}`;
  let U = null;
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      U = Object.fromEntries(['R', 'T', 'P', 'L', 'A'].map(k => [k, gl.getUniformLocation(pr, k)]));
      cv.addEventListener('webglcontextlost', () => { U = null; document.body.classList.add('no-gl'); });
    }
  }
  if (!U) document.body.classList.add('no-gl');

  let host = null, altars = [], scale = 1, power = 1, flare = 0, lean = 0, leanTo = 0, seen = true;
  const eye = new IntersectionObserver(x => { seen = x[x.length - 1].isIntersecting; });
  function measure() {
    if (!host) return; const r = host.getBoundingClientRect(); if (!r.width) return;
    scale = Math.min(.6, 520 / r.width); cv.width = Math.round(r.width * scale); cv.height = Math.round(r.height * scale);
    altars = [...host.querySelectorAll('.altar')].filter(a => a.offsetWidth).slice(0, 3).map(a => { const b = a.getBoundingClientRect(); return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height * .13, w: b.width, el: a }; });
    if (paused) paint(4.2);
  }
  function paint(t) {
    if (!U) return; const a = new Float32Array(9); altars.forEach((o, i) => { a[i * 3] = o.x * scale; a[i * 3 + 1] = cv.height - o.y * scale; a[i * 3 + 2] = o.w * scale; });
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t); gl.uniform1f(U.P, power + flare); gl.uniform1f(U.L, lean); gl.uniform3fv(U.A, a); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const grow = new ResizeObserver(measure);
  function move() { // the fire goes to whichever page is open
    const next = document.querySelector('.page.active .hero, .page.active .page-heading, .page.active .give-hero'); if (!next) return;
    if (next !== host) { if (host) { grow.unobserve(host); eye.unobserve(host); } host = next; host.prepend(cv); grow.observe(host); eye.observe(host); seen = true; if (!paused && !document.body.classList.contains('intro')) power = .25; }
    measure();
  }

  // ---- Embers ----
  const ec = document.createElement('canvas'); ec.className = 'embers'; ec.setAttribute('aria-hidden', 'true'); document.body.append(ec); const g = ec.getContext('2d');
  const size = () => { ec.width = innerWidth; ec.height = innerHeight; measure(); }; addEventListener('resize', size);
  const dot = document.createElement('canvas'); dot.width = dot.height = 32; { const d = dot.getContext('2d'), r = d.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff6d8'); r.addColorStop(.25, '#ffc14d'); r.addColorStop(.6, '#ff5a1a66'); r.addColorStop(1, '#ff3a0000'); d.fillStyle = r; d.fillRect(0, 0, 32, 32); }
  let embers = [];
  const ember = (x, y, k = 1) => { if (embers.length < 170) embers.push({ x, y, vx: (Math.random() - .5) * 2.6 * k, vy: -(.7 + Math.random() * 2.2) * k, s: 3 + Math.random() * 7, l: 1, d: .006 + Math.random() * .012, w: Math.random() * 6 }); };
  const burst = (x, y, n, k = 1.6) => { if (!paused) for (let i = 0; i < n; i++) ember(x, y, k); };

  let last = 0, start = performance.now(), introAt = 0;
  function frame(now) {
    requestAnimationFrame(frame); if (paused || document.hidden || now - last < 30) return; const dt = Math.min(3, (now - last) / 33); last = now;
    flare *= .955; lean += (leanTo - lean) * .06; leanTo *= .985; power += ((introAt && now - introAt < 700 ? .12 : 1) - power) * .045 * dt;
    if (seen && host) { paint((now - start) / 1000); const r = host.getBoundingClientRect(); for (const a of altars) if (Math.random() < .16) ember(r.left + a.x + (Math.random() - .5) * a.w * .9, r.top + a.y - a.w * (.5 + Math.random() * .7), .9); }
    if (Math.random() < .05) ember(Math.random() * ec.width, ec.height + 8, 1.1);
    g.clearRect(0, 0, ec.width, ec.height); g.globalCompositeOperation = 'lighter';
    embers = embers.filter(e => (e.l -= e.d * dt) > 0 && e.y > -20);
    for (const e of embers) { e.w += .08 * dt; e.x += (e.vx + Math.sin(e.w) * .6) * dt; e.y += e.vy * dt; e.vx *= .985; g.globalAlpha = Math.min(1, e.l * 1.6); const s = e.s * (.5 + e.l * .7); g.drawImage(dot, e.x - s, e.y - s, s * 2, s * 2); }
    g.globalAlpha = 1;
  }

  // ---- Moving letters. Screen readers still hear the whole sentence. ----
  let letters = [];
  function split(h) {
    const text = h.textContent; h.setAttribute('aria-label', text); h.replaceChildren(); let i = 0;
    for (const word of text.split(' ')) { const w = document.createElement('span'); w.className = 'word'; w.setAttribute('aria-hidden', 'true'); for (const ch of word) { const s = document.createElement('span'); s.className = 'ltr'; s.style.setProperty('--i', i++); const inner = document.createElement('i'); inner.textContent = ch; s.append(inner); w.append(s); } h.append(w, ' '); }
  }
  function words() {
    document.querySelectorAll('.hero h1,.page-heading h1,.give-hero h1').forEach(split); letters = [...document.querySelectorAll('.page.active .ltr')];
    const verse = $('fireVerse'); if (verse.dataset.on) verse.textContent = verseText();
    document.querySelectorAll('.altar.main').forEach(a => a.setAttribute('aria-label', say('Touch the altar fire', 'Toca el fuego del altar')));
    $('touchFire').textContent = say('Touch the fire', 'Toca el fuego'); label();
  }
  const verseText = () => say('“The fire shall ever be burning upon the altar; it shall never go out.” Leviticus 6:13 (KJV)', '“El fuego ha de arder continuamente en el altar; no se apagará.” Levítico 6:13 (RVR 1909)');
  const label = () => { $('fireToggle').textContent = paused ? say('Start motion', 'Activar movimiento') : say('Pause motion', 'Pausar movimiento'); };

  // ---- Touch ----
  addEventListener('pointermove', e => {
    if (paused) return; if (host && seen) { const r = host.getBoundingClientRect(); if (e.clientY < r.bottom && altars[0]) leanTo = clamp((e.clientX - r.left - altars[0].x) / 260, -1, 1); if (e.clientY < r.bottom && Math.random() < .3) ember(e.clientX, e.clientY, .7);
      for (const l of letters) { const b = l.getBoundingClientRect(), d = Math.hypot(b.left + b.width / 2 - e.clientX, b.top + b.height / 2 - e.clientY); l.style.setProperty('--near', d < 120 ? (1 - d / 120).toFixed(2) : 0); } }
    const card = e.target.closest?.('.action-card,.tier,.service,.event'); if (card) { const r = card.getBoundingClientRect(); card.style.setProperty('--mx', e.clientX - r.left + 'px'); card.style.setProperty('--my', e.clientY - r.top + 'px'); }
  }, { passive: true });
  addEventListener('pointerdown', e => { if (!e.target.closest?.('input,textarea,select')) burst(e.clientX, e.clientY, 14); const l = e.target.closest?.('.ltr'); if (l) { l.classList.remove('jump'); void l.offsetWidth; l.classList.add('jump'); } }, { passive: true });
  document.addEventListener('click', e => {
    const a = e.target.closest('.altar.main,#touchFire'); if (!a) return; const box = (a.id ? document.querySelector('#home .altar.main') : a).getBoundingClientRect();
    flare = 1.1; for (let i = 0; i < 80; i++) ember(box.left + Math.random() * box.width, box.top - Math.random() * box.width * .8, 2.4); const v = $('fireVerse'); v.dataset.on = 1; v.textContent = verseText(); v.classList.remove('lit'); void v.offsetWidth; v.classList.add('lit');
  });
  $('fireToggle').addEventListener('click', () => { paused = !paused; document.body.classList.toggle('still', paused); try { localStorage.setItem('sw-fire', paused ? 'off' : 'on'); } catch {} embers = []; g.clearRect(0, 0, ec.width, ec.height); label(); if (paused) { power = 1; flare = 0; measure(); } });

  // ---- Opening moment: once each time the app is opened. Tap to skip. ----
  function opening() {
    let seenIt = false; try { seenIt = sessionStorage.getItem('sw-open'); sessionStorage.setItem('sw-open', '1'); } catch {}
    if (paused || seenIt || !$('home').classList.contains('active')) return;
    const o = document.createElement('div'); o.className = 'opening'; o.setAttribute('aria-hidden', 'true'); const n = document.createElement('p'); n.textContent = 'Signs & Wonders'; split(n); n.removeAttribute('aria-label'); o.append(n);
    document.body.append(o); document.body.classList.add('intro'); power = 0; introAt = performance.now(); scrollTo(0, 0); measure();
    let over = false; const end = () => { if (over) return; over = true; flare = .7; o.classList.add('bye'); document.body.classList.remove('intro'); const b = document.querySelector('#home .altar.main').getBoundingClientRect(); burst(b.left + b.width / 2, b.top, 60, 3); measure(); replay(); setTimeout(() => o.remove(), 900); };
    o.addEventListener('click', end); addEventListener('keydown', end, { once: true }); setTimeout(end, 3000);
  }
  function replay() { const h = document.querySelector('.page.active .hero h1,.page.active .page-heading h1,.page.active .give-hero h1'); if (!h) return; h.classList.remove('rise'); void h.offsetWidth; h.classList.add('rise'); }

  window.churchFire = { words, page() { move(); letters = [...document.querySelectorAll('.page.active .ltr')]; replay(); } };
  document.body.classList.toggle('still', paused); size(); words(); move(); opening(); replay(); requestAnimationFrame(frame);
  document.fonts?.ready.then(measure); addEventListener('load', measure);
})();
