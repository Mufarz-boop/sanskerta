// ---- Halaman About ----
(() => {
  if (!document.body.classList.contains('about')) return;
  document.documentElement.classList.add('js');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.querySelector('nav'), toggle = nav.querySelector('button'), line = nav.querySelector('i');
  const open = on => { nav.classList.toggle('buka', on); toggle.setAttribute('aria-expanded', on); };
  toggle.addEventListener('click', () => open(!nav.classList.contains('buka')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  const watch = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    line.style.width = 0;
    nav.querySelectorAll('#menu a').forEach(a => {
      const on = a.hash === '#' + entry.target.id;
      a.classList.toggle('aktif', on);
      if (on) { line.style.left = a.offsetLeft + 'px'; line.style.width = a.offsetWidth + 'px'; }
    });
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main > section').forEach(s => watch.observe(s));
  if (still) return;
  const canvas = document.querySelector('.hero canvas'), c = canvas.getContext('2d');
  const dots = Array.from({ length: innerWidth < 760 ? 30 : 80 }, () => [Math.random(), Math.random(), Math.random()]);
  let frame;
  const draw = () => {
    const w = canvas.width = canvas.clientWidth, h = canvas.height = canvas.clientHeight;
    c.fillStyle = '#D8BD91';
    for (const d of dots) {
      d[1] = (d[1] - 0.0002 - d[2] * 0.0005 + 1) % 1;
      c.globalAlpha = 0.2 + d[2] * 0.6;
      c.fillRect(d[0] * w, d[1] * h, 1 + d[2] * 2, 1 + d[2] * 2);
    }
    frame = requestAnimationFrame(draw);
  };
  new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); if (e.isIntersecting) draw(); }).observe(canvas);
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const delay = location.hash === '#gerbang' ? 0.9 : 0.1;
  gsap.from('.isi-hero:first-of-type h1 span, #awal p', { y: 60, opacity: 0, duration: 1.2, stagger: 0.18, delay, ease: 'power3.out' });
  gsap.utils.toArray('.reveal').forEach(el => gsap.from(el, { y: 50, opacity: 0, filter: 'blur(8px)', duration: 1,
    clearProps: 'all', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  gsap.from('figure img', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, scrollTrigger: { trigger: 'figure', start: 'top 75%' } });
  gsap.to('#awal .latar', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '#awal', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.garis', { '--maju': 0 }, { '--maju': 1, ease: 'none', scrollTrigger: { trigger: '.garis', start: 'top 75%', end: 'bottom 60%', scrub: true } });
})();