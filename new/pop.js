// The pop-out video on Home: a small tall picture that floats in the corner. A tap opens the church's newest live service in one big window.
// `services` is YouTube's own list of the church's live services. It always starts with the newest, so it stays current by itself.
// `recent` is typed by hand (Arizona date, minutes) and each one drops off after 45 days. YouTube loads only after a tap.
(() => {
  const services = 'UULVqd0IpHvD9M9_wYValf50Eg';
  const recent = [['c9puRt8DYp4', '2026-12-27', 39], ['Koxl9ELyaxI', '2026-12-24', 55], ['BwUAtNuBRpY', '2026-12-20', 85], ['bAN_YMBqlTQ', '2026-12-18', 112]];
  const box = document.getElementById('pop'), home = document.getElementById('home'), open = box.querySelector('.pop-open'), less = box.querySelector('.pop-less');
  const big = document.getElementById('cinema'), screen = document.getElementById('cinemaScreen'), shut = document.getElementById('cinemaClose'), key = 'sw-pop';
  const es = () => document.documentElement.lang === 'es', words = (a, b) => es() ? b : a;
  let small = false; try { small = sessionStorage.getItem(key) === 'small'; } catch {}
  function draw() {
    box.classList.toggle('small', small); less.hidden = small;
    open.setAttribute('aria-label', words('Watch our newest service', 'Ver nuestro servicio más nuevo'));
    less.setAttribute('aria-label', words('Make the video small', 'Hacer pequeño el video'));
  }
  const day = d => new Intl.DateTimeFormat(es() ? 'es-US' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T12:00Z')).replace(/^./, c => c.toUpperCase());
  const long = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + m % 60 + ' min';
  const newest = () => ({ src: 'videoseries?list=' + services, name: words('Our newest service', 'Nuestro servicio más nuevo') });
  function play(v) {
    const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + v.src + (v.src.includes('?') ? '&' : '?') + 'autoplay=1&playsinline=1&rel=0&hl=' + (es() ? 'es' : 'en');
    f.title = v.name; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    screen.replaceChildren(f); document.getElementById('cinemaName').textContent = v.name;
    const list = [newest(), ...recent.filter(r => Date.now() - new Date(r[1]) < 45 * 864e5).map(r => ({ src: r[0], name: day(r[1]), about: long(r[2]) }))].filter(x => x.src !== v.src);
    document.getElementById('cinemaMore').replaceChildren(...list.map(x => {
      const b = document.createElement('button'), n = document.createElement('b'), a = document.createElement('span'); b.type = 'button'; n.textContent = x.name; a.textContent = x.about || '';
      b.append(n, a); b.onclick = () => { play(x); big.scrollTop = 0; shut.focus(); }; return b;
    }));
  }
  open.addEventListener('click', () => { play(newest()); big.showModal(); big.scrollTop = 0; document.documentElement.classList.add('watching'); });
  shut.addEventListener('click', () => big.close());
  big.addEventListener('close', () => { screen.replaceChildren(); document.documentElement.classList.remove('watching'); });
  addEventListener('hashchange', () => { if (big.open) big.close(); });
  less.addEventListener('click', () => { small = true; try { sessionStorage.setItem(key, 'small'); } catch {} draw(); open.focus({ preventScroll: true }); });
  // Over the big photo it sits above the headline. After a little scrolling it slides down to the corner.
  const place = () => box.classList.toggle('low', scrollY > 90); addEventListener('scroll', place, { passive: true }); place();
  new MutationObserver(place).observe(home, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  draw(); box.hidden = false;
})();
