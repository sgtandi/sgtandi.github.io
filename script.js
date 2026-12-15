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

// Works: a reel that drifts sideways. The item nearest the middle, or the one under the
// cursor or keyboard focus, grows and its project name is shown large below.
const reel = document.querySelector('.reel');
if (reel) {
  const track = reel.querySelector('.reel__track');
  const originals = [...track.children];
  originals.forEach((li) => {                       // a second copy makes the loop seamless
    const c = li.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    c.querySelector('a').tabIndex = -1;
    track.appendChild(c);
  });
  const items = [...track.children];
  const now = document.querySelector('.works__now');
  const num = now.querySelector('.works__num');
  const nameEl = now.querySelector('.works__name');
  const note = now.querySelector('.works__note');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x = 0, last = 0, pinned = null, active = null, filter = null;

  const matches = (li) => !filter || li.dataset.tags.split(' ').includes(filter);
  const show = (li) => {
    if (li === active) return;
    if (active) active.classList.remove('is-active');
    active = li; li.classList.add('is-active');
    num.textContent = li.dataset.n; nameEl.textContent = li.dataset.name; note.textContent = li.dataset.note;
    now.href = li.querySelector('a').getAttribute('href');
  };
  const nearestMiddle = () => {
    const mid = reel.getBoundingClientRect().left + reel.clientWidth / 2;
    let best = null, d = Infinity;
    for (const li of items) {
      if (!matches(li)) continue;
      const r = li.getBoundingClientRect();
      const dd = Math.abs(r.left + r.width / 2 - mid);
      if (dd < d) { d = dd; best = li; }
    }
    return best;
  };
  const frame = (t) => {
    const dt = last ? Math.min(t - last, 50) : 16; last = t;
    if (!pinned && !still) {
      x -= dt * 0.035;
      const loop = items[originals.length].offsetLeft - items[0].offsetLeft;
      if (-x >= loop) x += loop;
      track.style.transform = `translateX(${x}px)`;
    }
    const target = pinned || nearestMiddle();
    if (target) show(target);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  items.forEach((li) => {
    const a = li.querySelector('a');
    const pin = () => { if (matches(li)) pinned = li; };
    li.addEventListener('pointerenter', pin);
    li.addEventListener('pointerleave', () => { pinned = null; });
    a.addEventListener('focus', pin);
    a.addEventListener('blur', () => { pinned = null; });
  });

  const filters = [...document.querySelectorAll('[data-filter]')];
  filters.forEach((btn) => btn.addEventListener('click', () => {
    // pick a project to show only its pictures; pick it again to show everything
    filter = filter === btn.dataset.filter ? null : btn.dataset.filter;
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    items.forEach((li) => li.classList.toggle('is-dim', !matches(li)));
    if (active) active.classList.remove('is-active');
    active = null;
  }));
}
