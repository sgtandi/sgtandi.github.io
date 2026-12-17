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

// Contents coverflow: the card under the pointer comes forward, the rest fan out in 3D.
const flow = document.querySelector('.flow');
if (flow) {
  const stage = flow.querySelector('.flow__stage');
  const cards = [...flow.querySelectorAll('.flow__card')];
  const nEl = flow.querySelector('[data-flow-n]');
  const nameEl = flow.querySelector('[data-flow-name]');
  const metaEl = flow.querySelector('[data-flow-meta]');
  const link = flow.querySelector('[data-flow-link]');
  const tocRows = [...document.querySelectorAll('.toc > li')];
  // Which toc row each card belongs to: the first three are case studies, the rest are "Other projects".
  const rowFor = (i) => Math.min(i, 3);
  let active = 0;

  const layout = () => {
    const w = cards[0].offsetWidth;
    cards.forEach((card, i) => {
      const d = i - active, a = Math.abs(d), s = Math.sign(d);
      const x = a === 0 ? 0 : s * (w * 0.56 + (a - 1) * w * 0.24);
      const rot = a === 0 ? 0 : -s * 48;
      const z = a === 0 ? 0 : -90 - a * 30;
      card.style.transform = `translateX(-50%) translateX(${x}px) translateZ(${z}px) rotateY(${rot}deg)`;
      card.style.zIndex = String(100 - a);
      card.classList.toggle('is-active', a === 0);
      card.querySelector('a').tabIndex = a === 0 ? 0 : -1;
    });
    const c = cards[active];
    nEl.textContent = String(active + 1).padStart(2, '0');
    nameEl.textContent = c.dataset.name;
    metaEl.textContent = c.dataset.meta;
    link.href = c.querySelector('a').getAttribute('href');
    tocRows.forEach((r, i) => r.classList.toggle('is-on', i === rowFor(active)));
  };
  const go = (i) => { i = Math.max(0, Math.min(cards.length - 1, i)); if (i !== active) { active = i; layout(); } };

  // Mouse: position along the stage picks the card, like scrubbing.
  const fine = matchMedia('(pointer: fine)').matches;
  if (fine) stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    go(Math.floor(((e.clientX - r.left) / r.width) * cards.length));
  });
  // Touch: swipe one card per ~60px.
  let startX = null, startI = 0;
  stage.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; startX = e.clientX; startI = active; stage.classList.add('is-drag'); });
  stage.addEventListener('pointermove', (e) => { if (startX !== null) go(startI - Math.round((e.clientX - startX) / 60)); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => stage.addEventListener(t, () => { startX = null; stage.classList.remove('is-drag'); }));
  // A tap on a side card brings it forward instead of opening it.
  cards.forEach((card, i) => card.querySelector('a').addEventListener('click', (e) => { if (i !== active) { e.preventDefault(); go(i); } }));
  // Keyboard.
  flow.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { go(active + 1); cards[active].querySelector('a').focus(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { go(active - 1); cards[active].querySelector('a').focus(); e.preventDefault(); }
  });
  // Hovering a contents row jumps to its first card.
  tocRows.forEach((r, i) => r.addEventListener('pointerenter', () => go(i)));
  addEventListener('resize', layout);
  layout();
}
