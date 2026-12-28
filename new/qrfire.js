// Living fire behind the partner QR code. It burns around the outside of the light tile and never crosses the code.
// People who ask for less motion, and phones that can't draw it, see one still moment.
(() => {
  const stage = document.querySelector('.qr-fire'), tile = stage?.querySelector('.qr-tile'); if (!tile) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return;
  const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';
  const FS = `#version 300 es
precision highp float;out vec4 o;uniform vec2 size,half_,mid;uniform float k,T,up;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.52+ns(p*2.07+7.)*.28+ns(p*4.3+19.)*.14+ns(p*8.7+3.)*.06;}
vec3 burn(float t){vec3 c=mix(vec3(.30,.035,.012),vec3(.80,.19,.06),smoothstep(.0,.30,t));c=mix(c,vec3(.98,.47,.15),smoothstep(.24,.55,t));c=mix(c,vec3(1.,.80,.46),smoothstep(.52,.84,t));return mix(c,vec3(1.,.96,.86),smoothstep(.84,1.15,t));}
float box(vec2 p){vec2 q=abs(p)-half_;return length(max(q,0.))+min(max(q.x,q.y),0.);}
void main(){vec2 p=gl_FragCoord.xy/k-mid;float climb=(p.y+half_.y)/(2.*half_.y);
vec2 w=vec2(fb(vec2(p.x*.017,p.y*.013-T*1.15))-.5,fb(vec2(p.x*.021+9.,p.y*.015-T*1.3))-.5);float loose=8.+max(p.y-half_.y,0.)*.75;
vec2 q=p+w*vec2(loose*1.5,loose*.7);q.x+=(ns(vec2(p.x*.06,p.y*.045-T*3.))-.5)*7.;
float over=max(q.y-half_.y,0.),side=max(abs(q.x)-half_.x,0.);
float tongue=fb(vec2(q.x*.026,q.y*.006-T*.62));float tall=mix(18.,up*1.12,smoothstep(.30,.70,tongue));
float reach=mix(9.,27.,smoothstep(-.1,.9,climb))*mix(.55,1.5,fb(vec2(sign(q.x)*5.+q.x*.01,q.y*.021-T*1.25)));
float a=1.-over/tall,b=1.-side/reach,low=1.-max(-half_.y-q.y,0.)/9.;float h=min(min(a,b),low);
float lace=fb(vec2(q.x*.042,q.y*.021-T*1.9));h=h*.98+(lace-.52)*1.05*smoothstep(0.,.5,1.-h+.25);
float edge=smoothstep(0.,16.,min(min(p.x+mid.x,size.x-p.x-mid.x),min(size.y-p.y-mid.y,(p.y+mid.y)*.7)));
float al=smoothstep(.10,.50,h)*edge,d=max(box(p),0.);float glow=exp(-d/34.)*.34*edge;vec3 c=burn(h*1.02);
float em=0.;for(int i=0;i<3;i++){float f=float(i);vec2 g=vec2(p.x/(30.+f*9.)+sin(p.y*.02+T*.7+f*2.)*.35,p.y/(38.+f*10.)-T*(.75+f*.22));vec2 id=floor(g);float r=h1(id+f*31.);vec2 at_=vec2(.25+.5*h1(id+7.),.25+.5*h1(id+3.));float dd=length((fract(g)-at_)*vec2(30.+f*9.,38.+f*10.));em+=step(.70,r)*(smoothstep(1.7,.4,dd)+.22*smoothstep(7.,0.,dd))*(.55+.45*sin(T*7.+r*40.));}
em*=edge*smoothstep(up*1.25,up*.3,max(p.y-half_.y,0.))*step(0.,box(p));
vec3 col=c*al+vec3(.95,.34,.10)*glow*(1.-al)+vec3(1.,.66,.30)*em;o=vec4(col,clamp(al+glow*(1.-al)+em,0.,1.));}`;
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = {}; for (const n of ['size', 'half_', 'mid', 'k', 'T', 'up']) at[n] = gl.getUniformLocation(p, n);
  let seen = false, wait = 0, last = 0, time = 4, sharp = 1, slow = 0, count = 0;
  function size() {
    const r = stage.getBoundingClientRect(), t = tile.getBoundingClientRect(); if (!r.width || !t.width) return false;
    const k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(520000 / (r.width * r.height))) * sharp; cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k); gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(at.size, r.width, r.height); gl.uniform2f(at.half_, t.width / 2, t.height / 2); gl.uniform2f(at.mid, t.left - r.left + t.width / 2, r.bottom - t.bottom + t.height / 2); gl.uniform1f(at.k, k); gl.uniform1f(at.up, t.top - r.top); return true;
  }
  const draw = () => { gl.uniform1f(at.T, time); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  function frame(now) {
    wait = 0; if (!seen || document.hidden || calm.matches) return; wait = requestAnimationFrame(frame); const gap = now - last; if (gap < 14) return; last = now; time += Math.min(.05, gap / 1000); draw();
    if (gap < 200) { slow += gap; if (++count === 45) { if (slow / count > 34 && sharp > .4) { sharp *= .7; size(); } slow = count = 0; } }
  }
  const go = () => { if (seen && !wait && !calm.matches) { last = performance.now(); wait = requestAnimationFrame(frame); } };
  stage.prepend(cv);
  new ResizeObserver(() => { if (size()) draw(); }).observe(stage); new IntersectionObserver(x => { seen = x[x.length - 1].isIntersecting; go(); }).observe(stage);
  document.addEventListener('visibilitychange', go); calm.addEventListener('change', go); cv.addEventListener('webglcontextlost', () => { seen = false; cancelAnimationFrame(wait); cv.remove(); });
})();
