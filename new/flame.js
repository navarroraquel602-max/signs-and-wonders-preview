// The fire that opens every page except Home (.open). Home opens with calm blue and red rings instead (.rings in style.css). One engine: it moves to the page on screen, so only one fire ever runs.
// The living logo: Real fluid motion: heat rises off the logo's ring and letters, swirls, cools and fades.
// The logo itself never bends. People who ask for less motion, and phones that can't draw this, see a still picture.
(() => {
  // kind: how a page's fire behaves. embers = drifting sparks that gather around a finger, feed = heat, pace = speed, hold = grows while a finger rests on it.
  const SOFT = .72; // Less fire, 2026-12-29. 1 is the full fire from before.
  const KIND = { events: { embers: 1 }, vision: { embers: 1.2, feed: .8 }, connect: { embers: 1.2, feed: .8 }, foundation: { embers: .8 }, testimonies: { embers: .7 }, more: { embers: 1, feed: .7 }, about: { embers: .8, feed: .8 }, soaking: { embers: 1.3, feed: .6, pace: .55 }, prayer: { hold: true, feed: 1.1, embers: .4 }, watch: { embers: .7 }, daily: { feed: 1.15, embers: .5 }, care: { feed: .8, embers: .6 }, encounter: { feed: 2.4, embers: .6 } };
  const scenes = [...document.querySelectorAll('.open')].map(el => ({ el, glyph: el.querySelector('.sigil'), knob: el.querySelector('.fire-stop'), sign: el.matches('.open') ? 1 : 0, embers: 0, feed: 1, pace: 1, ...KIND[el.dataset.open] })).map(x => ({ ...x, feed: x.feed * SOFT, embers: x.embers * SOFT })), knobs = scenes.map(x => x.knob);
  let now_ = scenes[0], hero = now_.el, logo = now_.glyph, held = 0;
  const hideKnobs = () => knobs.forEach(k => { k.hidden = true; });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let off = calm.matches; try { const s = localStorage.getItem('sw-flame'); if (s) off = s === 'off'; } catch {}
  const cv = document.createElement('canvas'); cv.className = 'flame'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) { hideKnobs(); return; }

  const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 u;out vec4 o;uniform vec2 px;uniform float dt,T,asp;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`;
  const SRC = {
    // Moves the flow along itself.
    drift: `uniform sampler2D V;void main(){vec2 v=texture(V,u).xy;vec2 b=u-dt*v*vec2(1./asp,1.);vec2 c=texture(V,b).xy,n=(texture(V,b+vec2(px.x,0)).xy+texture(V,b-vec2(px.x,0)).xy+texture(V,b+vec2(0,px.y)).xy+texture(V,b-vec2(0,px.y)).xy)*.25;o=vec4(mix(c,n,.22)*exp(-dt*.9),0,1);}`,
    curl: `uniform sampler2D V;void main(){float l=texture(V,u-vec2(px.x,0)).y,r=texture(V,u+vec2(px.x,0)).y,b=texture(V,u-vec2(0,px.y)).x,t=texture(V,u+vec2(0,px.y)).x;o=vec4(.5*(r-l-t+b)/px.y,0,0,1);}`,
    // Heat rises, small swirls stay lively, and a finger pushes the air.
    push: `uniform sampler2D V,C,H;uniform vec4 F;uniform float R;void main(){vec2 v=texture(V,u).xy;float l=texture(C,u-vec2(px.x,0)).x,r=texture(C,u+vec2(px.x,0)).x,b=texture(C,u-vec2(0,px.y)).x,t=texture(C,u+vec2(0,px.y)).x,c=texture(C,u).x;
vec2 f=vec2(abs(t)-abs(b),abs(l)-abs(r));f/=length(f)+1e-4;v+=dt*.007*clamp(c,-40.,40.)*f*vec2(1,1);float h=texture(H,u).x;v.y+=dt*h*3.6;
vec2 q=vec2(u.x*asp,u.y);v.x+=dt*h*3.4*(ns(vec2(q.x*7.,q.y*6.-T*1.7))-.5)+dt*h*2.2*(ns(vec2(q.x*17.+9.,q.y*14.-T*3.1))-.5);
vec2 d=(u-F.xy)*vec2(asp,1);v+=F.zw*exp(-dot(d,d)/R);v*=smoothstep(0.,.03,u.x)*smoothstep(0.,.03,1.-u.x);o=vec4(clamp(v,-3.,3.),0,1);}`,
    div: `uniform sampler2D V;void main(){float l=texture(V,u-vec2(px.x,0)).x,r=texture(V,u+vec2(px.x,0)).x,b=texture(V,u-vec2(0,px.y)).y,t=texture(V,u+vec2(0,px.y)).y;o=vec4(.5*(r-l+t-b),0,0,1);}`,
    press: `uniform sampler2D P,D;void main(){float l=texture(P,u-vec2(px.x,0)).x,r=texture(P,u+vec2(px.x,0)).x,b=texture(P,u-vec2(0,px.y)).x,t=texture(P,u+vec2(0,px.y)).x;o=vec4(mix(texture(P,u).x,(l+r+b+t-texture(D,u).x)*.25,.86),0,0,1);}`,
    settle: `uniform sampler2D P,V;void main(){float l=texture(P,u-vec2(px.x,0)).x,r=texture(P,u+vec2(px.x,0)).x,b=texture(P,u-vec2(0,px.y)).x,t=texture(P,u+vec2(0,px.y)).x;o=vec4(texture(V,u).xy-.5*vec2(r-l,t-b),0,1);}`,
    // Heat: carried by the flow, cools as it climbs, and is fed by the logo.
    heat: `uniform sampler2D V,H,E;uniform vec4 B,F;uniform float R,K,G,N;void main(){vec2 v=texture(V,u).xy,b=u-dt*v*vec2(1./asp,1.);float h=texture(H,b).x;h=max(0.,h-dt*(.30+.66*h)*K);
vec2 e=(u-B.xy)/B.zw,q=vec2(u.x*asp,u.y)/(B.w);float m=0.;// The ring is thin and the heat is fast, so feed it all along the path moved in this step. Feeding it once per step leaves stripes.
vec2 back=(u-b)/B.zw;float j=h1(u*611.+T);for(int i=0;i<10;i++){vec2 s=e-back*(float(i)+j)*.1;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.)m+=textureLod(E,vec2(s.x,1.-s.y),1.5).a*.1;}
float r=length(e-.5),ring=smoothstep(.38,.44,r),low=smoothstep(.80,.02,e.y);float lick=smoothstep(.24,.66,ns(vec2(q.x*9.,q.y*5.-T*1.3))*.62+ns(vec2(q.x*23.+4.,q.y*9.-T*2.9))*.38);
h+=dt*m*G*lick*mix(mix(1.5*smoothstep(.95,.35,e.y),34.*low*low+2.4,ring),mix(5.,15.,low),N);vec2 d=(u-F.xy)*vec2(asp,1);h+=F.z*exp(-dot(d,d)/R);o=vec4(min(h,1.35),0,0,1);}`,
    show: `uniform sampler2D H,E;uniform vec4 B,A;uniform float W,N,M;vec3 burn(float t){vec3 c=mix(vec3(.012,.010,.010),vec3(.30,.035,.012),smoothstep(.02,.22,t));c=mix(c,vec3(.86,.22,.075),smoothstep(.16,.46,t));c=mix(c,vec3(.985,.50,.19),smoothstep(.42,.70,t));c=mix(c,vec3(1.,.84,.60),smoothstep(.68,.98,t));return mix(c,vec3(1.,.97,.92),smoothstep(.95,1.25,t));}
void main(){vec2 q=vec2(u.x*asp,u.y);vec2 w=(vec2(ns(q*26.-vec2(0,T*2.6)),ns(q*26.+vec2(7.,-T*2.6)))-.5)*.010;float h=texture(H,u+w*vec2(1./asp,1.)).x;float wide=0.;for(int i=0;i<8;i++){float a=float(i)*.785;wide+=texture(H,u+vec2(cos(a)/asp,sin(a))*.055).x+texture(H,u+vec2(cos(a+.4)/asp,sin(a+.4))*.12).x;}wide/=16.;
vec2 e=(u-B.xy)/B.zw,gx=dFdx(e)*vec2(1,-1),gy=dFdy(e)*vec2(1,-1);float m=0.,near=0.;if(e.x>-.05&&e.x<1.05&&e.y>-.05&&e.y<1.05){vec2 s=vec2(e.x,1.-e.y);m=textureGrad(E,clamp(s,0.,1.),gx,gy).a;near=max(textureLod(E,clamp(s,0.,1.),3.2).a,textureLod(E,clamp(s,0.,1.),4.4).a*1.2);}
float r=length(e-.5),in_=smoothstep(.455,.40,r);vec3 c=burn(h*(1.-.55*clamp(near*1.6,0.,1.)*in_*(1.-N))*smoothstep(1.01,.80,u.y)*mix(mix(.3,1.,N),1.,smoothstep(B.y-.05,B.y+.01,u.y)*smoothstep(B.x-.16,B.x-.06,u.x+step(asp,1.))));c+=vec3(.85,.22,.08)*wide*.20;
if(M>0.){vec2 f=vec2(A.x*asp,A.y),d=q-f;vec2 s=(f+d*(1.+A.z*1.1*exp(-dot(d,d)/.05)))*A.w;float em=0.;for(int i=0;i<4;i++){float k=float(i);vec2 g=vec2(s.x/(26.+k*13.)+sin(s.y*.017+T*.6+k*2.)*.4,s.y/(32.+k*15.)-T*(.42+k*.12));vec2 id=floor(g);float z=h1(id+k*31.);vec2 at_=vec2(.25+.5*h1(id+7.),.25+.5*h1(id+3.));float l=length((fract(g)-at_)*vec2(26.+k*13.,32.+k*15.));em+=step(.72-A.z*.12,z)*(smoothstep(1.3+k*.35,.3,l)+.25*smoothstep(8.+k*2.,0.,l))*(.5+.5*sin(T*(4.+z*4.)+z*40.));}
c+=vec3(1.,.52,.20)*em*M*(.75+A.z*.6*exp(-dot(d,d)/.09))*smoothstep(1.,.7,u.y);}
vec3 ink=mix(mix(vec3(1.),vec3(1.,.90,.80),smoothstep(.25,.9,h)*.8),mix(vec3(1.,.74,.50),vec3(1.,.95,.86),smoothstep(.2,.9,h)),N);c=mix(c,ink,m*W);c+=(h1(u*917.+T)-.5)/255.;o=vec4(c,1);}`
  };
  const vs = `#version 300 es
in vec2 a;out vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0,1);}`;
  const make = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const P = {};
  for (const k in SRC) {
    const p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, vs)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, HEAD + SRC[k])); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { hideKnobs(); return; }
    const loc = {}; P[k] = { p, at: n => loc[n] ??= gl.getUniformLocation(p, n) };
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  let W = 0, HT = 0, asp = 1, B = [0, 0, 1, 1], S = null, mark = null, quality = 1, time = 3, finger = null, glow = 0, near = 0, spot = [.5, .5];
  const field = (w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h }; };
  const pair = (w, h) => { let a = field(w, h), b = field(w, h); return { get now() { return a; }, get next() { return b; }, swap() { [a, b] = [b, a]; }, w, h, drop() { for (const x of [a, b]) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } } }; };
  function size() {
    const r = hero.getBoundingClientRect(), l = logo.getBoundingClientRect(); if (!r.width || !l.width) return;
    const w = Math.round(r.width), h = Math.round(r.height); B = [(l.left - r.left) / r.width, 1 - (l.bottom - r.top) / r.height, l.width / r.width, l.height / r.height]; if (w === W && h === HT) return;
    W = w; HT = h; asp = w / h; const d = Math.min(devicePixelRatio || 1, 2) * (quality > .7 ? 1 : .6), cap = Math.min(1, 1500 / (Math.max(w, h) * d)); cv.width = w * d * cap; cv.height = h * d * cap;
    const k = Math.sqrt(150 * 150 * quality / (w * h)), j = Math.sqrt(430 * 430 * quality / (w * h)), n = x => Math.max(16, Math.round(x));
    if (S) for (const x of Object.values(S)) x.drop(); S = { v: pair(n(w * k), n(h * k)), p: pair(n(w * k), n(h * k)), c: pair(n(w * k), n(h * k)), h: pair(n(w * j), n(h * j)) };
  }
  function run(k, out, tex, set) {
    const { p, at } = P[k]; gl.useProgram(p); let i = 0; for (const n in tex) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.uniform1i(at(n), i++); }
    const w = out ? out.w : cv.width, h = out ? out.h : cv.height; gl.uniform2f(at('px'), 1 / w, 1 / h); gl.uniform1f(at('asp'), asp); gl.uniform1f(at('T'), time);
    for (const n in set) { const v = set[n]; if (v.length === 4) gl.uniform4fv(at(n), v); else gl.uniform1f(at(n), v); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function step(dt) {
    dt *= now_.pace; time += dt; const resting = now_.hold && finger && finger.down; held += ((resting ? 1 : 0) - held) * (1 - Math.exp(-dt * (resting ? .9 : 1.4)));
    near += ((finger && finger.live ? 1 : 0) - near) * (1 - Math.exp(-dt * 3)); if (finger) { spot[0] += (finger.x - spot[0]) * .25; spot[1] += (finger.y - spot[1]) * .25; } const { v, p, c, h } = S, f = finger && finger.live ? finger : null; const air = f ? [f.x, f.y, f.vx, f.vy] : [0, 0, 0, 0], warm = f ? [f.x, f.y, f.heat * dt, 0] : [0, 0, 0, 0];
    run('drift', v.next, { V: v.now.t }, { dt }); v.swap(); run('curl', c.now, { V: v.now.t }, {});
    run('push', v.next, { V: v.now.t, C: c.now.t, H: h.now.t }, { dt, F: air, R: .006 }); v.swap();
    run('div', c.next, { V: v.now.t }, {}); for (let i = 0; i < 14; i++) { run('press', p.next, { P: p.now.t, D: c.next.t }, {}); p.swap(); }
    run('settle', v.next, { P: p.now.t, V: v.now.t }, {}); v.swap();
    run('heat', h.next, { V: v.now.t, H: h.now.t, E: mark }, { dt, B, F: warm, R: .0032 + held * .004, K: 1 - held * .5, G: (1 + glow + held * 1.1) * now_.feed, N: now_.sign }); h.swap(); glow *= Math.exp(-dt * 1.6);
    if (f) { f.vx *= .5; f.vy *= .5; f.heat = resting ? Math.max(f.heat * .97, 5 + held * 2) : f.heat * (f.down ? .97 : .86); if (f.heat < .2) f.live = false; }
  }
  const show = (ink = 1) => run('show', null, { H: S.h.now.t, E: mark }, { B, W: ink, A: [spot[0], spot[1], near, HT], N: now_.sign, M: now_.embers });

  // Touch or move over the fire and it follows you. A tap sends up a burst.
  const place = e => { const r = hero.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; };
  for (const { el } of scenes) {
    el.addEventListener('pointerdown', e => { if (off || el !== hero || e.target.closest('button,a')) return; const [x, y] = place(e); finger = { x, y, vx: 0, vy: .5, heat: 13, down: true, live: true }; glow = 1.3; hero.classList.add('touched'); }, { passive: true });
    el.addEventListener('pointermove', e => { if (off || el !== hero) return; const [x, y] = place(e), o = finger; const dx = o ? (x - o.x) * asp : 0, dy = o ? y - o.y : 0; finger = { x, y, vx: Math.max(-1.2, Math.min(1.2, dx * 9)), vy: Math.max(-1.2, Math.min(1.2, dy * 9)) + .05, heat: Math.min(9, 2.5 + Math.hypot(dx, dy) * 160), down: e.pressure > 0, live: true }; }, { passive: true });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, () => { if (finger) finger.down = false; }, { passive: true });
  }

  let seen = true, last = 0, wait = 0, slow = 0, count = 0;
  function frame(now) {
    if (off || !seen || document.hidden || !S) { wait = 0; return; } wait = requestAnimationFrame(frame); const gap = now - last; if (gap < 14) return; last = now;
    if (gap < 200) { slow += gap; if (++count === 50) { if (slow / count > 34) { if (quality > .3) { quality *= .5; W = 0; size(); } else { off = true; label(); cv.remove(); hero.classList.remove('live'); return; } } slow = count = 0; } }
    step(Math.min(.033, Math.max(.008, gap / 1000))); show();
  }
  const go = () => { if (!off && !wait && mark && S) { last = performance.now(); wait = requestAnimationFrame(frame); } };
  function label() { window.churchFire = !off; dispatchEvent(new Event('church-fire')); knobs.forEach(knob => { const es = document.documentElement.lang === 'es'; knob.setAttribute('aria-label', off ? (es ? 'Encender el fuego' : 'Start the fire') : (es ? 'Pausar el fuego' : 'Pause the fire')); knob.classList.toggle('off', off); }); }
  function start() { size(); if (!S || !mark) return; for (let i = 0; i < 26; i++) step(.03); show(); if (cv.parentNode !== hero) hero.prepend(cv); hero.classList.add('live'); label(); go(); }
  knobs.forEach(knob => knob.addEventListener('click', () => { off = !off; try { localStorage.setItem('sw-flame', off ? 'off' : 'on'); } catch {} label(); if (!off) (cv.parentNode === hero ? go : start)(); }));
  // Move the fire to the page that just opened.
  function mount(x) {
    if (x !== now_) { hero.classList.remove('live', 'touched'); now_ = x; hero = x.el; logo = x.glyph; W = 0; finger = null; glow = held = near = 0; mark = x.mark || null; }
    if (mark) { if (off) label(); else if (cv.parentNode !== hero) start(); else go(); } else if (!x.asked) { x.asked = true; paint(x).then(m => { x.mark = m; if (x === now_) { mark = m; if (off) label(); else start(); } }).catch(() => { x.knob.hidden = true; }); }
  }
  const watcher = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { seen = true; mount(scenes.find(x => x.el === e.target)); } else if (e.target === hero) seen = false; }); document.addEventListener('visibilitychange', go);
  const fit = new ResizeObserver(() => { if (mark) { size(); if (!off) go(); else if (S && cv.isConnected) { for (let i = 0; i < 30; i++) step(.03); show(); } } }); for (const { el } of scenes) fit.observe(el);
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  cv.addEventListener('webglcontextlost', () => { off = true; hideKnobs(); cv.remove(); hero.classList.remove('live'); });
  // The shape that burns: the church logo on Home, or the page's own sign.
  async function paint(x) {
    let src = x.glyph;
    if (x.sign) { const svg = x.glyph.firstElementChild.cloneNode(true); svg.querySelectorAll('.s').forEach(n => n.remove()); for (const [k, v] of Object.entries({ xmlns: 'http://www.w3.org/2000/svg', width: 512, height: 512, fill: 'none', stroke: '#fff', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) svg.setAttribute(k, v); src = new Image(); src.src = 'data:image/svg+xml,' + encodeURIComponent(svg.outerHTML); }
    await src.decode(); const m = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, m); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return m;
  }
  for (const { el } of scenes) watcher.observe(el);
  window.churchFlame = { step(n, dt = 1 / 30, ink = 1) { size(); for (let i = 0; i < n; i++) step(dt); show(ink); }, set finger(f) { finger = f; }, set glow(g) { glow = g; }, stop() { off = true; } };
})();
