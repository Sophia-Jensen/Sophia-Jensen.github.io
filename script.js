// Progressive enhancement: keep all content readable if scripts or motion are disabled.
const home = document.body.classList.contains('home-page');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const reveals = document.querySelectorAll('.reveal');
if (home) document.body.classList.add('motion-ready');

const observer = 'IntersectionObserver' in window && !reducedMotion.matches
  ? new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, home ? { threshold: .08, rootMargin: '0px 0px -24px 0px' } : { threshold: .12 })
  : null;
reveals.forEach(el => {
  if (observer) observer.observe(el);
  else el.classList.add('is-visible');
});

if (home) {
  const progress = document.querySelector('.reading-progress span');
  const heroPhoto = document.querySelector('.hero-photo');
  const navigation = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const sections = navigation.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  let framePending = false;
  function updateScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
    if (progress) progress.style.transform = 'scaleX(' + fraction + ')';
    if (heroPhoto) heroPhoto.style.setProperty('--hero-parallax', (reducedMotion.matches ? 0 : Math.min(18, Math.max(0, window.scrollY * .055))) + 'px');
    const reference = Math.min(window.innerHeight * .35, 260);
    const active = sections.filter(section => section.getBoundingClientRect().top <= reference).pop();
    navigation.forEach(link => {
      if (active && link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    framePending = false;
  }
  function requestScrollUpdate() {
    if (!framePending) {
      framePending = true;
      window.requestAnimationFrame(updateScroll);
    }
  }
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  window.addEventListener('load', requestScrollUpdate);
  updateScroll();

  const strip = document.querySelector('.skills-strip');
  const toggle = document.querySelector('.marquee-toggle');
  if (strip && toggle) {
    function syncMotion() {
      toggle.hidden = reducedMotion.matches;
      if (reducedMotion.matches) strip.dataset.paused = 'true';
      if (!reducedMotion.matches && toggle.getAttribute('aria-pressed') !== 'true') strip.dataset.paused = 'false';
    }
    toggle.addEventListener('click', () => {
      const paused = toggle.getAttribute('aria-pressed') !== 'true';
      strip.dataset.paused = String(paused);
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.setAttribute('aria-label', paused ? 'Resume moving skills' : 'Pause moving skills');
      toggle.innerHTML = paused ? 'Play <span aria-hidden="true">▶</span>' : 'Pause <span aria-hidden="true">Ⅱ</span>';
    });
    syncMotion();
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', syncMotion);
  }
}
