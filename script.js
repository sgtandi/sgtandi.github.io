// Live clocks: any <time data-clock="Area/City">
const clocks = [...document.querySelectorAll('[data-clock]')].map((el) => ({
  el,
  fmt: new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: el.dataset.clock }),
}));
const tick = () => clocks.forEach(({ el, fmt }) => { el.textContent = fmt.format(new Date()); });
tick();
setInterval(tick, 15000);

// Case-study images sit in square frames; click one to see it full size.
document.querySelectorAll('main.case figure img').forEach((img) => {
  img.addEventListener('click', () => window.open(img.currentSrc || img.src, '_blank', 'noopener'));
});

// Contents: a strip of cards that drifts sideways and rises in a wave toward the pointer.
const wave = document.querySelector('.wave');
if (wave) {
  const track = wave.querySelector('.wave__track');
  const base = [...track.children];
  const tocRows = [...document.querySelectorAll('.toc > li')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const loop = fine && !reduce; // drifting, endless strip; otherwise a plain scrollable row
  if (loop) {
    for (let k = 0; k < 2; k++) base.forEach((c) => {
      const d = c.cloneNode(true);
      d.setAttribute('aria-hidden', 'true');
      d.querySelector('a').tabIndex = -1;
      d.querySelectorAll('img').forEach((im) => { im.alt = ''; im.loading = 'lazy'; });
      track.appendChild(d);
    });
  }
  wave.classList.toggle('is-native', !loop);
  const all = [...track.children];
  const n = base.length;
  let centers = [], setW = 0, cardH = 0;
  const measure = () => {
    centers = all.map((c) => c.offsetLeft + c.offsetWidth / 2);
    setW = loop ? all[n].offsetLeft - all[0].offsetLeft : 0;
    cardH = base[0].offsetHeight;
  };

  let offset = 0, crest = null, target = null, hover = false, focusI = -1, last = 0, onRow = -1, upI = -1, running = false;
  wave.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; hover = true; target = e.clientX - wave.getBoundingClientRect().left; });
  wave.addEventListener('pointerleave', () => { hover = false; target = null; });
  if (loop) wave.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // leave normal page scrolling alone
    offset += e.deltaX; e.preventDefault();
  }, { passive: false });
  // Keyboard: the focused card stops the drift and sits on the crest.
  base.forEach((c, i) => {
    const a = c.querySelector('a');
    a.addEventListener('focus', () => { focusI = i; if (loop) offset = Math.max(0, centers[i] - wave.clientWidth / 2); });
    a.addEventListener('blur', () => { focusI = -1; });
  });
  // Hovering a contents row picks out its cards.
  tocRows.forEach((r, ri) => {
    r.addEventListener('pointerenter', () => { wave.classList.add('is-dim'); all.forEach((c) => c.classList.toggle('is-row', +c.dataset.row === ri)); });
    r.addEventListener('pointerleave', () => wave.classList.remove('is-dim'));
  });

  const frame = (t) => {
    if (!running) return;
    const dt = Math.min(64, last ? t - last : 16); last = t;
    const vw = wave.clientWidth;
    if (loop) {
      if (!hover && focusI < 0) offset += dt * 0.035;
      offset = ((offset % setW) + setW) % setW;
      wave.scrollLeft = 0;
      track.style.transform = `translateX(${-offset}px)`;
    }
    const scroll = loop ? offset : wave.scrollLeft;
    let goal;
    if (focusI >= 0) goal = centers[focusI] - scroll;
    else if (target !== null) goal = target;
    else goal = loop ? vw * (0.5 + 0.3 * Math.sin(t / 2800)) : vw / 2;
    crest = crest === null || reduce ? goal : crest + (goal - crest) * Math.min(1, dt / 160);
    const drop = cardH * 0.5, spread = Math.max(220, vw * 0.16);
    let best = -1, bestD = Infinity;
    all.forEach((c, i) => {
      const x = centers[i] - scroll;
      if (x < -600 || x > vw + 600) return;
      const d = (x - crest) / spread;
      const lift = Math.exp(-d * d / 2);
      c.style.transform = `translateY(${((1 - lift) * drop).toFixed(1)}px)`;
      if (Math.abs(x - crest) < bestD) { bestD = Math.abs(x - crest); best = i % n; }
    });
    if (best !== upI) {
      upI = best;
      all.forEach((c, i) => c.classList.toggle('is-up', i % n === upI));
      const row = Math.min(upI, 3);
      if (row !== onRow) { onRow = row; tocRows.forEach((r, i) => r.classList.toggle('is-on', i === row)); }
    }
    requestAnimationFrame(frame);
  };
  const start = () => { if (!running) { running = true; last = 0; requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); else running = false; }).observe(wave);
  addEventListener('resize', measure);
  addEventListener('load', measure);
  measure();
}
