// Other projects: turns the plain list into a stack of cards. Scroll moves through it, a click opens the explanation.
(() => {
  const list = document.querySelector('.minis');
  const items = [...list.querySelectorAll('.mini')];
  const n = items.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (x) => String(x).padStart(2, '0');
  const text = (el, s) => el.querySelector(s).textContent;

  const deck = document.createElement('section');
  deck.className = 'deck';
  deck.setAttribute('aria-label', 'Projects');
  deck.innerHTML = `<div class="deck__stage">
    <div class="deck__side"><h1>Other projects</h1><p>Scroll through, then open one to read more.</p><p class="deck__links"><a href="mailto:andinaufal0608@gmail.com">Email</a><a href="https://linkedin.com/in/andinaufalfm" target="_blank" rel="noopener">LinkedIn</a><a href="../assets/cv_andinaufal.pdf" target="_blank" rel="noopener">Résumé</a></p></div>
    <div class="deck__cards"></div>
    <div class="deck__side deck__now"><span class="deck__count"></span><span class="deck__name"></span><p class="deck__line"></p><button class="deck__open" type="button">Open</button></div>
  </div>`;
  const wrap = deck.querySelector('.deck__cards');
  const cards = items.map((it, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'deck__card';
    b.setAttribute('aria-label', `${text(it, '.mini__t')}, open details`);
    const im = it.querySelector('.mini__img img').cloneNode();
    im.alt = ''; im.loading = 'eager';
    b.append(im);
    b.addEventListener('click', () => open(i));
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) go(i); });
    wrap.append(b);
    return b;
  });
  list.before(deck);
  document.documentElement.classList.add('has-deck');

  const sheet = document.createElement('dialog');
  sheet.className = 'sheet';
  sheet.innerHTML = '<div class="sheet__bar"><button class="sheet__x" type="button" aria-label="Close"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div><div class="sheet__in"></div>';
  document.querySelector('main').append(sheet);
  const inner = sheet.querySelector('.sheet__in');

  // Scrolling: the section is tall, the stage sticks, and the distance scrolled is the place in the stack.
  // The stack repeats LOOPS times and starts in the middle. Whenever it rests it slips back to the middle
  // unseen, so it never runs out in either direction.
  const LOOPS = 40, total = n * LOOPS, middle = n * (LOOPS / 2);
  const mod = (x) => ((x % n) + n) % n;
  const head = document.querySelector('.top');
  let unit = innerHeight * 0.55, vw = innerWidth, vh = innerHeight;
  const step = () => unit;
  const stage = deck.querySelector('.deck__stage');
  const size = () => { deck.style.setProperty('--top', `${head.offsetHeight}px`); deck.style.height = `${stage.offsetHeight + (total - 1) * step()}px`; };
  const top = () => deck.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top);
  const raw = () => Math.min(total - 1, Math.max(0, (scrollY - top()) / step()));
  const jump = (k, how) => scrollTo({ top: top() + k * step(), behavior: how || (reduce ? 'auto' : 'smooth') });
  const go = (i, how) => { // shortest way round to project i
    const k = Math.round(raw());
    let move = mod(i - k);
    if (move > n / 2) move -= n;
    jump(k + move, how);
  };

  const lift = [0, 0.36, 0.64, 0.84, 0.97, 1.03];
  const scale = [1, 0.9, 0.8, 0.7, 0.6, 0.5];
  const at = (a, d) => { const k = Math.min(a.length - 2, Math.floor(d)); return a[k] + (a[k + 1] - a[k]) * (d - k); };
  const now = deck.querySelector('.deck__now');
  let shown = -1;
  const draw = () => {
    const r = raw(), k = Math.floor(r);
    let f = Math.min(1, Math.max(0, (r - k - 0.15) / 0.7));
    f = reduce ? Math.round(f) : f * f * (3 - 2 * f);
    const p = k + f, h = wrap.clientHeight / 2.06;
    cards.forEach((c, i) => {
      let d = mod(i - p); // cards already seen go to the back, so the stack stays full
      let y, s, o = 1;
      if (d > n - 1) { d -= n; y = -d * h * 0.8; s = 1 - d * 0.05; o = Math.max(0, 1 + d * 1.25); }
      else { y = -at(lift, d) * h; s = at(scale, d); }
      c.style.transform = `translateY(${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
      c.style.opacity = o;
      c.style.zIndex = Math.round((n - d) * 10);
      c.style.pointerEvents = d < 0 ? 'none' : '';
    });
    const i = mod(Math.round(p));
    if (i !== shown) {
      shown = i;
      now.querySelector('.deck__count').textContent = `${pad(i + 1)} / ${pad(n)}`;
      now.querySelector('.deck__name').textContent = text(items[i], '.mini__t');
      now.querySelector('.deck__line').textContent = text(items[i], '.mini__d');
      now.querySelector('.deck__open').setAttribute('aria-label', `Open ${text(items[i], '.mini__t')}`);
    }
  };
  now.querySelector('.deck__open').addEventListener('click', () => open(shown));

  // Come to rest on a whole card, never between two.
  let idle, touching = false;
  const settle = () => {
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (touching || sheet.open) return;
      const r = raw(), k = Math.round(r);
      if (Math.abs(r - k) > 0.02) jump(k);
      else if (Math.abs(k - middle) >= n * 2) jump(middle + mod(k), 'instant');
    }, 170);
  };
  addEventListener('touchstart', () => { touching = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach((e) => addEventListener(e, () => { touching = false; settle(); }, { passive: true }));
  addEventListener('scroll', () => { requestAnimationFrame(draw); settle(); }, { passive: true });
  addEventListener('resize', () => {
    // a phone's address bar sliding away is not a real resize
    if (innerWidth === vw && Math.abs(innerHeight - vh) < 140 && matchMedia('(pointer: coarse)').matches) return;
    vw = innerWidth; vh = innerHeight; unit = vh * 0.55;
    const i = shown; size(); jump(middle + i, 'instant'); draw(); });

  // A cover that has a film plays it while the project is open. The still stays underneath until the film
  // is really running, and with reduced motion it waits for the play button.
  const film = (it, on) => {
    const v = it.querySelector('.mini__vid');
    if (!v) return;
    const b = it.querySelector('.mini__play');
    if (!b.onclick) {
      b.onclick = () => (v.paused ? v.play().catch(() => {}) : v.pause());
      const mark = () => { b.classList.toggle('is-paused', v.paused); b.setAttribute('aria-label', v.paused ? 'Play animation' : 'Pause animation'); };
      v.addEventListener('playing', () => { v.classList.add('is-on'); mark(); });
      v.addEventListener('pause', mark);
      mark();
    }
    v.hidden = b.hidden = false;
    if (!on) { v.pause(); return; }
    v.muted = true;
    if (!reduce) { v.currentTime = 0; v.play().catch(() => {}); }
  };

  let home = null;
  function open(i) {
    if (sheet.open) return;
    go(i);
    home = items[i];
    inner.replaceChildren(home);
    sheet.setAttribute('aria-label', text(home, '.mini__t'));
    document.documentElement.classList.add('is-locked');
    sheet.showModal();
    sheet.scrollTop = 0;
    film(home, true);
    history.replaceState(null, '', `#${home.id}`);
  }
  // The close event can arrive late, so stop the film straight away and ignore the event if a project is open again.
  const shut = () => { film(home, false); sheet.close(); };
  sheet.querySelector('.sheet__x').addEventListener('click', shut);
  sheet.addEventListener('click', (e) => { if (e.target === sheet) shut(); });
  sheet.addEventListener('close', () => {
    if (sheet.open) return;
    film(home, false);
    document.documentElement.classList.remove('is-locked');
    history.replaceState(null, '', location.pathname + location.search);
    const i = items.indexOf(home);
    cards[i].focus({ preventScroll: true });
  });

  history.scrollRestoration = 'manual';
  size(); jump(middle, 'instant'); draw();
  // Links from the home page (other.html#pelooks) land on that card, already open.
  const fromHash = () => {
    const i = items.findIndex((it) => `#${it.id}` === location.hash);
    if (i < 0) return;
    if (sheet.open) shut();
    go(i, 'instant'); draw(); open(i);
  };
  addEventListener('hashchange', fromHash);
  fromHash();
})();
