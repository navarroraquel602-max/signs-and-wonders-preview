// The church's round logo in the header, on fire on every page except Home. The flames burn behind and around the circle; the logo is drawn on top and never changed.
// A touch makes them flare. It stops while the app is off screen. The page's pause button and the phone's less-motion setting leave a still flame.
(() => {
  const brand = document.querySelector('.brand'), logo = brand.querySelector('img'), calm = matchMedia('(prefers-reduced-motion: reduce)'); let on = window.churchFire ?? !calm.matches;
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return;
  const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';
  const FS = `#version 300 es
precision highp float;out vec4 o;uniform vec2 size,mid;uniform float k,T,big,R;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.07+7.)*.29+ns(p*4.3+19.)*.16;}
vec3 burn(float t){vec3 c=mix(vec3(.34,.04,.012),vec3(.86,.21,.06),smoothstep(0.,.30,t));c=mix(c,vec3(1.,.49,.15),smoothstep(.24,.55,t));c=mix(c,vec3(1.,.80,.45),smoothstep(.52,.86,t));return mix(c,vec3(1.,.96,.86),smoothstep(.86,1.15,t));}
void main(){vec2 p=(gl_FragCoord.xy/k-mid)/R;// The circle has radius 1 here. Follow the air down to where this bit of flame left the circle.
float up=max(p.y,0.);vec2 q=p;q.x+=(fb(vec2(p.x*2.1,p.y*1.7-T*2.))-.5)*(.25+up*.55);q.x+=(ns(vec2(p.x*5.,p.y*4.-T*4.4))-.5)*.16*up;q.y+=(fb(vec2(p.x*2.6+9.,p.y*2.-T*2.3))-.5)*.22;
float edge=sqrt(max(0.,1.-min(q.x*q.x,1.))),climb=q.y-edge,side=max(abs(q.x)-1.,0.),d=length(q)-1.;
float tongue=smoothstep(.26,.74,fb(vec2(q.x*2.5,q.y*.6-T*1.25)));float tall=mix(.14,.86+big*.5,tongue)*max(.15,1.-.35*q.x*q.x);
float a=1.-max(climb,0.)/tall-side*3.2,ring=1.-max(d,0.)/mix(.12,.42+big*.2,smoothstep(-1.1,.8,q.y)*(.35+fb(vec2(q.x*3.,q.y*2.6-T*2.4))));
float h=max(q.y<0.?-9.:a,ring);float lace=fb(vec2(q.x*4.4,q.y*2.6-T*3.6));h=h*.98+(lace-.5)*.9*smoothstep(0.,.5,1.25-h)*smoothstep(-.35,.05,h);
vec2 g=gl_FragCoord.xy/k;float rim=smoothstep(0.,5.,min(min(g.x,size.x-g.x),min(size.y-g.y,g.y+2.)));float al=smoothstep(.10,.46,h)*rim,glow=exp(-max(length(p)-1.,0.)*3.2)*.42*rim;
o=vec4(burn(h*1.02+big*.1)*al+vec3(.95,.34,.10)*glow*(1.-al),al+glow*(1.-al));}`;
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return console.warn(gl.getProgramInfoLog(p));
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = {}; for (const n of ['size', 'mid', 'R', 'k', 'T', 'big']) at[n] = gl.getUniformLocation(p, n);
  let ready = false, seen = true, wait = 0, last = 0, time = 2, big = 0, want = 0;
  function size() {
    const l = logo.getBoundingClientRect(), b = brand.getBoundingClientRect(), bar = document.querySelector('header').getBoundingClientRect(), side = l.width * .42, up = l.top - bar.top, down = bar.bottom - l.bottom, w = l.width + side * 2, h = bar.height, k = Math.min(devicePixelRatio || 1, 3); if (!l.width) return;
    cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.cssText = `left:${l.left - b.left - side}px;top:${l.top - b.top - up}px;width:${w}px;height:${h}px`;
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(at.size, w, h); gl.uniform2f(at.mid, w / 2, down + l.height / 2); gl.uniform1f(at.R, l.width / 2 - .5); gl.uniform1f(at.k, k); paint();
  }
  const paint = () => { gl.uniform1f(at.T, time); gl.uniform1f(at.big, big); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  function frame(now) {
    wait = 0; if (!on || !seen || document.hidden || !ready || brand.classList.contains('calm')) return; wait = requestAnimationFrame(frame); const gap = now - last; if (gap < 30) return; last = now; const dt = Math.min(.06, gap / 1000);
    time += dt; big += (want - big) * (1 - Math.exp(-dt * (want ? 14 : 2.4))); if (big > .93) want = 0; paint();
  }
  const go = () => { if (on && !wait) { last = performance.now(); wait = requestAnimationFrame(frame); } };
  for (const e of ['pointerdown', 'pointerenter', 'focus']) brand.addEventListener(e, () => { want = 1; }, { passive: true });
  addEventListener('church-fire', () => { on = window.churchFire; go(); }); document.addEventListener('visibilitychange', go); new IntersectionObserver(x => { seen = x[x.length - 1].isIntersecting; go(); }).observe(brand);
  cv.addEventListener('webglcontextlost', () => { ready = false; cv.remove(); });
  // Home opens without fire, so the header logo rests there and burns again on every other page.
  const home = document.getElementById('home'), rest = () => { brand.classList.toggle('calm', home.classList.contains('active')); go(); };
  new MutationObserver(rest).observe(home, { attributes: true, attributeFilter: ['class'] }); rest();
  ready = true; brand.prepend(cv); size(); new ResizeObserver(size).observe(document.querySelector('header .wrap')); go();
})();
