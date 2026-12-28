// The pop-out video on Home: a small card that floats in the corner. A tap plays the church's own video right there, with sound.
// The minus button shrinks it to a round button, and it stays small until the app is opened again. YouTube loads only after a tap.
// Until then, two pictures from that same video take turns, so the card moves by itself.
(() => {
  const box = document.getElementById('pop'), home = document.getElementById('home'), id = 'xeXCpfptg3A', open = box.querySelector('.pop-open'), less = box.querySelector('.pop-less');
  const words = (en, es) => document.documentElement.lang === 'es' ? es : en, key = 'sw-pop';
  let small = false; try { small = sessionStorage.getItem(key) === 'small'; } catch {}
  const stop = () => { box.querySelector('iframe')?.remove(); box.classList.remove('on'); };
  function draw() {
    box.classList.toggle('small', small); less.hidden = small;
    open.setAttribute('aria-label', small ? words('Open the video from Apostle Danny', 'Abrir el video del Apóstol Danny') : words('Play the video from Apostle Danny', 'Ver el video del Apóstol Danny'));
    less.setAttribute('aria-label', words('Make the video small', 'Hacer pequeño el video'));
  }
  const set = v => { small = v; try { sessionStorage.setItem(key, v ? 'small' : 'open'); } catch {} draw(); };
  open.addEventListener('click', () => {
    if (small) return set(false);
    const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0&hl=' + (document.documentElement.lang || 'en');
    f.title = words('A message from Apostle Danny, in Spanish', 'Un mensaje del Apóstol Danny'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    box.classList.add('on'); box.append(f); f.focus();
  });
  less.addEventListener('click', () => { stop(); set(true); open.focus({ preventScroll: true }); });
  // Over the big photo it sits above the headline. After a little scrolling it slides down to the corner.
  const place = () => box.classList.toggle('low', scrollY > 90); addEventListener('scroll', place, { passive: true }); place();
  // Leaving Home stops the video.
  new MutationObserver(() => { if (!home.classList.contains('active')) stop(); place(); }).observe(home, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  draw(); box.hidden = false;
})();
