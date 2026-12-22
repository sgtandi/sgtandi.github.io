// A still that plays: [data-film] holds the <img>, a <video> laid over it and a play/pause button.
// It runs while on screen. With reduced motion it waits for the button.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-film]').forEach((box) => {
    const v = box.querySelector('video');
    const b = box.querySelector('.film__btn');
    let wanted = !reduce; // what the visitor last asked for
    let seen = false;
    const sync = () => (wanted && seen ? v.play().catch(() => {}) : v.pause());
    const mark = () => {
      b.classList.toggle('is-paused', v.paused);
      b.setAttribute('aria-label', v.paused ? 'Play animation' : 'Pause animation');
    };
    v.muted = true;
    v.addEventListener('playing', () => { v.classList.add('is-on'); mark(); });
    v.addEventListener('pause', mark);
    b.addEventListener('click', () => { wanted = v.paused; seen = true; sync(); });
    mark();
    v.hidden = b.hidden = false;
    new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: .2 }).observe(v);
  });
})();
