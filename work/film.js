// A still that plays: [data-film] holds the <img> and a <video> laid over it.
// It runs while on screen. With reduced motion the still is all there is.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-film] video').forEach((v) => {
    v.muted = true;
    v.addEventListener('playing', () => v.classList.add('is-on'));
    v.hidden = false;
    new IntersectionObserver((es) => {
      if (es[es.length - 1].isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: .2 }).observe(v);
  });
})();
