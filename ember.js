// Button fire: a quick burst of flame when a button is pressed. It only draws on top of the page.
// It never waits for or holds back the tap, and it stays off for people who ask for less motion.
(() => {
  const FIRE_ON_BUTTONS = false; // Off since 2026-12-29, for less fire. Change to true to bring it back.
  if (!FIRE_ON_BUTTONS) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), LIFE = 1000, SIDE = 34, UP = 92, DOWN = 16;
  const hot = '.btn,.tabs a,.nav a,.round,.langs button,.tier,.player,.row', skip = '[data-no-fire],.kids,#home';
  const cv = document.createElement('canvas'); cv.className = 'ember'; cv.setAttribute('aria-hidden', 'true');
  let gl, at = {}, on = null, wait = 0;
  const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';
  const FS = `#version 300 es
precision highp float;out vec4 o;uniform vec2 size,half_;uniform float k,T,life,rad,seed;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.07+7.)*.29+ns(p*4.3+19.)*.16;}
vec3 burn(float t){vec3 c=mix(vec3(.62,.10,.03),vec3(.90,.25,.08),smoothstep(.0,.30,t));c=mix(c,vec3(1.,.50,.17),smoothstep(.26,.55,t));c=mix(c,vec3(1.,.82,.52),smoothstep(.52,.84,t));return mix(c,vec3(1.,.97,.90),smoothstep(.82,1.1,t));}
float box(vec2 p){vec2 q=abs(p)-half_+rad;return length(max(q,0.))+min(max(q.x,q.y),0.)-rad;}
void main(){vec2 p=gl_FragCoord.xy/k-vec2(size.x*.5,${DOWN}.+half_.y);
float rise=max(p.y-half_.y*.2,0.),grow=smoothstep(0.,.22,life),die=1.-smoothstep(.42,1.06,life);
vec2 w=vec2(fb(vec2(p.x*.030+seed,p.y*.022-T*2.6))-.5,0.)*rise*.95;w.x+=(ns(vec2(p.x*.09,p.y*.06-T*5.)+seed)-.5)*min(rise,16.)*.6;
vec2 q=p+w;float d=box(vec2(q.x*(1.+rise*.0035),min(q.y,half_.y))),over=max(q.y-half_.y,0.);
float tongues=fb(vec2(q.x*.050+seed*3.,q.y*.020-T*2.1)),tall=mix(12.,${UP}.,smoothstep(.30,.72,tongues))*grow*(.35+.65*die);
float body=1.-over/max(tall,1.);body-=max(d,0.)/mix(3.2,9.,smoothstep(-half_.y,half_.y,p.y));
float grain=fb(vec2(q.x*.075-seed,q.y*.042-T*3.6));float h=body*.85+(grain-.5)*.95;
h*=die;float inside=smoothstep(1.,-6.,box(p));h-=inside*1.6*smoothstep(half_.y+1.,half_.y-7.,p.y)+.5*smoothstep(half_.y*.4,-half_.y,p.y);
float edge=smoothstep(0.,10.,min(p.x+size.x*.5,size.x*.5-p.x));float al=smoothstep(.10,.42,h)*edge;
edge*=smoothstep(0.,14.,p.y+half_.y+16.);float glow=exp(-max(box(p),0.)/9.)*.26*grow*die*(1.-inside);vec3 c=burn(h);
float al2=al+glow*(1.-al)*edge;o=vec4(vec3(.93,.36,.14)*glow*edge*(1.-al)+c*al,al2);}`;
  function ready() {
    if (gl) return true; if (gl === null) return false;
    gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return false;
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['size', 'half_', 'k', 'T', 'life', 'rad', 'seed']) at[n] = gl.getUniformLocation(p, n); return true;
  }
  function frame(now) {
    wait = 0; const f = on, life = (now - f.start) / LIFE; if (life >= 1) { cv.remove(); on = null; return; } wait = requestAnimationFrame(frame);
    // Follow the button if the page scrolls. If its page closed, burn out where it was.
    const r = f.el.getBoundingClientRect(); if (r.width) { f.x = r.left; f.y = r.top; }
    cv.style.transform = `translate(${f.x - SIDE}px,${f.y - UP}px)`; const t = (now - f.start) / 1000;
    gl.uniform1f(at.T, t); gl.uniform1f(at.life, Math.max(0, life)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function light(el) {
    if (calm.matches || !ready()) return; const r = el.getBoundingClientRect(); if (!r.width) return;
    const w = r.width + SIDE * 2, h = r.height + UP + DOWN, k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(420000 / (w * h)));
    cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.width = w + 'px'; cv.style.height = h + 'px'; gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(at.size, w, h); gl.uniform2f(at.half_, r.width / 2, r.height / 2); gl.uniform1f(at.k, k); gl.uniform1f(at.rad, Math.min(parseFloat(getComputedStyle(el).borderRadius) || 0, r.height / 2)); gl.uniform1f(at.seed, Math.random() * 40);
    on = { el, start: performance.now(), x: r.left, y: r.top }; if (!cv.isConnected) document.body.append(cv); if (!wait) wait = requestAnimationFrame(frame);
  }
  document.addEventListener('click', e => { const el = e.target.closest?.(hot); if (el && !el.closest(skip) && !el.disabled) light(el); }, true);
  cv.addEventListener('webglcontextlost', () => { gl = null; cancelAnimationFrame(wait); wait = 0; on = null; cv.remove(); });
  // Get ready while the phone is idle, so the first press is as quick as the rest.
  if (!calm.matches) (window.requestIdleCallback || (f => setTimeout(f, 1500)))(ready);
})();
