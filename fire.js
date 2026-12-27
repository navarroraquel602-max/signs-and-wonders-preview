// Living fire on the altars, moving letters and embers. If a phone asks for less motion, everything holds still.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = calm.matches; try { paused = paused || localStorage.getItem('sw-fire') === 'off'; } catch {}
  const es = () => document.documentElement.lang === 'es', say = (a, b) => es() ? b : a, $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---- Fire (drawn by the graphics chip at low size, so it stays light on phones) ----
  // A = where the fire sits: middle, base, half the width, height. Many thin tongues of flame, not one plume.
  const FS = `precision highp float;uniform float T,P,L;uniform vec4 A;uniform float S,G;
vec2 h(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(dot(h(i),f),dot(h(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h(i+vec2(0,1)),f-vec2(0,1)),dot(h(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float sheet(vec2 q,float x,float y,float s){float t=T*1.15+s;
q+=vec2(n(q*vec2(2.2,1.5)-vec2(s,t*1.5)),n(q*2.4-vec2(s+4.,t*1.7)))*vec2(.34,.22)*(.25+y);q+=vec2(n(q*5.5-vec2(s,t*3.1)),0.)*.07*(.3+y);
float e=pow(max(0.,1.-x*x),.32)*(.62+.75*n(vec2(q.x*2.3+s,t*.55))+.4*n(vec2(q.x*5.+s,t*.9)));float v=1.-y/max(e,.02);
float r=1.-abs(2.1*n(vec2(q.x*4.2+s,q.y*1.25-t*1.25)));float r2=1.-abs(2.1*n(vec2(q.x*8.5-s,q.y*2.6-t*2.1)));
float d=v*1.25+(r-.72)*1.25*smoothstep(0.,.3,y)+(r2-.7)*.5*smoothstep(0.,.25,y)-.22;return clamp(d,0.,1.)*smoothstep(-.03,.03,y)*smoothstep(1.,.8,abs(x));}
void main(){vec2 p=gl_FragCoord.xy-A.xy;float H=A.w*(.72+.28*P),a=A.z/A.w;vec2 u=vec2(p.x/A.z,p.y/H);u.x-=L*max(u.y,0.)*max(u.y,0.)*.3;vec2 q=vec2(u.x*a,u.y);
float f=0.;if(abs(u.x)<1.05&&u.y>-.05&&u.y<1.6){f=sheet(q,u.x,u.y,S);f=max(f,.8*sheet(q*1.25+3.,u.x*1.08,u.y*1.12,S+9.));}f*=min(P,1.25);
vec3 c=vec3(1.9*f,1.35*f*f+.12*f,1.1*pow(f,4.5));float g=exp(-length(vec2(u.x*.8,(u.y-.3)*.9))*2.1)*(.9+.1*sin(T*7.)*sin(T*4.3));
c+=vec3(1.,.33,.06)*.42*g*P*G;c=1.-exp(-c*1.5);float al=clamp(max(c.r*.96,max(c.g,c.b)),0.,1.);gl_FragColor=vec4(c,al);}`;
  // Makes one drawing area for fire. Returns a function that paints it, or null if this phone can't.
  function makeFire(name) {
    const cv = document.createElement('canvas'); cv.className = name; cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!gl) return null;
    const add = (pr, t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); };
    const pr = gl.createProgram(); add(pr, gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'); add(pr, gl.FRAGMENT_SHADER, FS); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(['T', 'P', 'L', 'A', 'S', 'G'].map(k => [k, gl.getUniformLocation(pr, k)]));
    cv.addEventListener('webglcontextlost', () => document.body.classList.add('no-gl'));
    const me = { cv, scale: 1, spot: null, size(w, h, most) { me.scale = Math.min(.75, most / w); cv.width = Math.max(1, Math.round(w * me.scale)); cv.height = Math.max(1, Math.round(h * me.scale)); },
      paint(t, seed) { const o = me.spot; if (!o) return; const k = me.scale; gl.viewport(0, 0, cv.width, cv.height); gl.uniform4f(U.A, o.x * k, cv.height - o.y * k, o.w * k, o.h * k); gl.uniform1f(U.T, t); gl.uniform1f(U.S, seed); gl.uniform1f(U.G, name === 'fire' ? 1 : 0); gl.uniform1f(U.P, power + flare); gl.uniform1f(U.L, lean); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
    return me;
  }
  const back = makeFire('fire'), front = makeFire('fire front');
  if (!back || !front) document.body.classList.add('no-gl');

  let host = null, altars = [], power = 1, flare = 0, lean = 0, leanTo = 0, seen = true;
  const eye = new IntersectionObserver(x => { seen = x[x.length - 1].isIntersecting; });
  function measure() {
    if (!host) return; const r = host.getBoundingClientRect(), el = host.querySelector('.altar'); if (!r.width || !el) return;
    const b = el.getBoundingClientRect(), x = b.left - r.left + b.width / 2, y = b.top - r.top + b.height * .1, couple = host.querySelector('.couple'), w = b.width;
    const behind = couple && getComputedStyle(couple).visibility === 'visible'; altars = [{ x, y, w }];
    if (back) { back.size(r.width, r.height, 560); back.spot = behind ? { x, y: y + w * .06, w: w * .53, h: couple.getBoundingClientRect().height * 1.12 } : { x, y, w: w * .43, h: w * (couple ? .8 : .72) }; }
    if (front) { front.cv.hidden = !behind; front.spot = null; if (behind) { if (!front.cv.isConnected) couple.after(front.cv); const f = front.cv.getBoundingClientRect(); front.size(f.width, f.height, 460); front.spot = { x: b.left - f.left + w / 2, y: b.top - f.top + b.height * .07, w: w * .38, h: w * .3 }; } }
    if (paused) paint(4.2);
  }
  function paint(t) { back?.paint(t, 2.3); if (front?.spot) front.paint(t, 7.7); }
  const grow = new ResizeObserver(measure);
  function move() { // the fire goes to whichever page is open
    const next = document.querySelector('.page.active .hero, .page.active .page-heading, .page.active .give-hero'); if (!next) return;
    if (next !== host) { if (host) { grow.unobserve(host); eye.unobserve(host); } host = next; if (back) host.prepend(back.cv); grow.observe(host); eye.observe(host); seen = true; if (!paused && !document.body.classList.contains('intro')) power = .25; }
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
    if (seen && host) { paint((now - start) / 1000); const r = host.getBoundingClientRect(); for (const a of altars) if (Math.random() < .16) ember(r.left + a.x + (Math.random() - .5) * a.w * 1.1, r.top + a.y - a.w * Math.random() * .5, .9); }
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
    for (const word of text.split(' ')) { const w = document.createElement('span'); w.className = 'word'; w.setAttribute('aria-hidden', 'true'); for (const ch of word) { const s = document.createElement('span'); s.className = 'ltr'; s.style.setProperty('--i', i++); const inner = document.createElement('i'); inner.textContent = inner.dataset.c = ch; s.append(inner); w.append(s); } h.append(w, ' '); }
    for (const [x, y] of [[2, 14], [88, 78]]) { const s = document.createElement('b'); s.className = 'glint'; s.setAttribute('aria-hidden', 'true'); s.style.left = x + '%'; s.style.top = y + '%'; h.append(s); }
  }
  function words() {
    document.querySelectorAll('.hero h1,.page-heading h1,.give-hero h1').forEach(split); letters = [...document.querySelectorAll('.page.active .ltr')];
    const verse = $('fireVerse'); if (verse.dataset.on) verse.textContent = verseText();
    document.querySelectorAll('.altar.main').forEach(a => a.setAttribute('aria-label', say('Touch the altar fire', 'Toca el fuego del altar')));
    $('touchFire').textContent = say('Touch the fire', 'Toca el fuego'); label();
  }
  const verseText = () => say('“The fire shall ever be burning upon the altar; it shall never go out.” Leviticus 6:13 (KJV)', '“El fuego ha de arder continuamente en el altar; no se apagará.” Levítico 6:13 (RVR 1909)');
  const label = () => { $('fireToggle').textContent = paused ? say('Start motion', 'Activar movimiento') : say('Pause motion', 'Pausar movimiento'); };

  // A light runs across each gold heading the first time it comes into view.
  const glow = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { glow.unobserve(x.target); if (!paused) x.target.classList.add('shine'); } }), { threshold: .6 });
  document.querySelectorAll('.section-head h2,.vision h2,.pastors h2,.partner-home h2,.panel h2').forEach(h => glow.observe(h));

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
    const o = document.createElement('div'); o.className = 'opening'; o.setAttribute('aria-hidden', 'true'); o.append($('logoArt').content.cloneNode(true));
    document.body.append(o); document.body.classList.add('intro'); power = 0; introAt = performance.now(); scrollTo(0, 0); measure();
    let over = false; const end = () => { if (over) return; over = true; flare = .7; o.classList.add('bye'); document.body.classList.remove('intro'); const b = document.querySelector('#home .altar.main').getBoundingClientRect(); burst(b.left + b.width / 2, b.top, 60, 3); measure(); replay(); setTimeout(() => o.remove(), 900); };
    o.addEventListener('click', end); addEventListener('keydown', end, { once: true }); setTimeout(end, 3600);
  }
  function replay() { const h = document.querySelector('.page.active .hero h1,.page.active .page-heading h1,.page.active .give-hero h1'); if (!h) return; h.classList.remove('rise'); void h.offsetWidth; h.classList.add('rise'); }

  window.churchFire = { words, page() { move(); letters = [...document.querySelectorAll('.page.active .ltr')]; replay(); } };
  document.body.classList.toggle('still', paused); size(); words(); move(); opening(); replay(); requestAnimationFrame(frame);
  document.fonts?.ready.then(measure); addEventListener('load', measure);
})();
