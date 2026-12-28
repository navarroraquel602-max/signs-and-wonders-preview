// Small living flames around the SW mark in the header. They flare when touched. The logo itself is the church's own picture, drawn on top and never changed.
// It follows the same pause button and less-motion setting as the page fire (flame.js), and it is tiny, so it costs almost nothing.
(() => {
  const brand = document.querySelector('.brand'), logo = brand.querySelector('img'), calm = matchMedia('(prefers-reduced-motion: reduce)'); let on = window.churchFire ?? !calm.matches;
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return;
  const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';
  // L = where the logo sits on the canvas (left, bottom, width, height) in page pixels. CUT = the share of the logo's width that is the SW mark.
  const FS = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D E;uniform vec4 L;uniform vec2 size;uniform float k,T,big;const float CUT=.243;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float mark(vec2 p){vec2 e=(p-L.xy)/L.zw;return e.x<0.||e.x>CUT||e.y<0.||e.y>1.?0.:textureLod(E,vec2(e.x,1.-e.y),2.3).a*smoothstep(CUT,CUT-.05,e.x);}
vec3 burn(float t){vec3 c=mix(vec3(.93,.36,.12),vec3(.96,.40,.10),smoothstep(0.,.35,t));c=mix(c,vec3(1.,.60,.16),smoothstep(.35,.7,t));return mix(c,vec3(1.,.82,.36),smoothstep(.7,1.1,t));}
void main(){vec2 p=gl_FragCoord.xy/k;float u=L.w/24.,h=0.,tall=(9.+big*11.)*u;
for(int i=0;i<22;i++){float f=(float(i)+h1(gl_FragCoord.xy))/22.,y=f*tall;vec2 q=vec2(p.x+((ns(vec2(p.x*.16/u,(p.y-y)*.10/u-T*2.2+y*.05))-.5)*7.+(ns(vec2(p.x*.4/u,p.y*.3/u-T*4.4))-.5)*2.6)*u*f*1.5,p.y-y);
float lick=smoothstep(.22,.72,ns(vec2(q.x*.30/u,q.y*.12/u-T*1.7))*.65+ns(vec2(q.x*.7/u+4.,p.y*.35/u-T*3.6))*.35);h=max(h,mark(q)*(1.-f)*(lick*1.35+.1+big*.35));}
float near=0.;for(int i=0;i<10;i++){float a=float(i)*.628;near+=mark(p+vec2(cos(a),sin(a))*2.1*u);}near/=10.;h=max(h,near*(.55+.25*ns(vec2(p*.2/u)-vec2(0,T*2.))+big*.4));
float al=smoothstep(.10,.42,h)*smoothstep(0.,4.*u,size.y-p.y)*.96;vec3 c=burn(h*1.15+big*.2);float g=0.;for(int i=0;i<8;i++){float a=float(i)*.785+.3;g+=mark(p+vec2(cos(a),sin(a))*5.5*u);}g*=.045*(1.+big);
o=vec4(c*al+vec3(1.,.50,.16)*g*(1.-al),al+g*(1.-al));}`;
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return console.warn(gl.getProgramInfoLog(p));
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = {}; for (const n of ['L', 'size', 'k', 'T', 'big']) at[n] = gl.getUniformLocation(p, n);
  let ready = false, seen = true, wait = 0, last = 0, time = 2, big = 0, want = 0;
  function size() {
    const l = logo.getBoundingClientRect(), b = brand.getBoundingClientRect(), side = 10, w = l.width * .3 + side, up = Math.min(24, l.top - document.querySelector('header').getBoundingClientRect().top), h = l.height + up + 5, k = Math.min(devicePixelRatio || 1, 3); if (!l.width) return;
    cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.cssText = `left:${l.left - b.left - side}px;top:${l.top - b.top - up}px;width:${w}px;height:${h}px`;
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform4f(at.L, side, 5, l.width, l.height); gl.uniform2f(at.size, w, h); gl.uniform1f(at.k, k);
  }
  function frame(now) {
    wait = 0; if (!on || !seen || document.hidden || !ready) return; wait = requestAnimationFrame(frame); const gap = now - last; if (gap < 30) return; last = now; const dt = Math.min(.06, gap / 1000);
    time += dt; big += (want - big) * (1 - Math.exp(-dt * (want ? 14 : 2.4))); if (big > .93) want = 0; gl.uniform1f(at.T, time); gl.uniform1f(at.big, big); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const go = () => { cv.hidden = !on; if (on && !wait) { last = performance.now(); wait = requestAnimationFrame(frame); } };
  for (const e of ['pointerdown', 'pointerenter', 'focus']) brand.addEventListener(e, () => { want = 1; }, { passive: true });
  addEventListener('church-fire', () => { on = window.churchFire; go(); }); document.addEventListener('visibilitychange', go); new IntersectionObserver(x => { seen = x[x.length - 1].isIntersecting; go(); }).observe(brand);
  cv.addEventListener('webglcontextlost', () => { ready = false; cv.remove(); });
  logo.decode().then(() => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, logo); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); ready = true; brand.prepend(cv); size(); new ResizeObserver(size).observe(logo); go(); }).catch(() => {});
})();
