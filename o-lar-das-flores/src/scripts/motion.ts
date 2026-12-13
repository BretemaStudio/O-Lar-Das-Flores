import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initMotion(reduced: boolean) {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 16);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Barra fija para móvil: aparece cuando los CTA del hero salen de pantalla
  const bar = document.querySelector<HTMLElement>('[data-sticky-bar]');
  const heroCta = document.querySelector<HTMLElement>('[data-hero-cta]');
  if (bar && heroCta) {
    new IntersectionObserver(([e]) => {
      bar.classList.toggle('is-visible', !e.isIntersecting && e.boundingClientRect.top < 0);
    }, { rootMargin: '-72px 0px 0px 0px' }).observe(heroCta);
  }

  // three.js se carga aparte para que el titular y los CTA pinten primero
  const stage = document.querySelector<HTMLElement>('[data-flower]');
  const flowerReady = stage
    ? import('./flower').then((m) => m.initFlower(stage, reduced)).catch(() => null)
    : Promise.resolve(null);

  if (reduced) return;

  gsap.registerPlugin(ScrollTrigger);

  /* Un solo momento orquestado: el titular sube y la flor se abre */
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.fromTo('.hero__title .line > span', { yPercent: 112, opacity: 1 }, { yPercent: 0, duration: 1.15, stagger: 0.13 }, 0.1)
    .fromTo('.hero__status, .hero__lead, .hero__copy .cta-row, .hero__proof li',
      { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, clearProps: 'transform' }, 0.55);
  flowerReady.then((flower) => flower?.bloom());

  /* El tallo crece mientras se leen los pasos y cada flor se abre al llegar */
  const fill = document.querySelector<HTMLElement>('[data-stem-fill]');
  const wrap = document.querySelector<HTMLElement>('[data-steps]');
  if (fill && wrap) {
    gsap.fromTo(fill, { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: wrap, start: 'top 65%', end: 'bottom 62%', scrub: 0.5 },
    });
  }
  gsap.utils.toArray<HTMLElement>('[data-step]').forEach((step) => {
    const glyph = step.querySelector('.step__glyph');
    gsap.set(glyph, { scale: 0.35, rotation: -50 });
    ScrollTrigger.create({
      trigger: step, start: 'top 68%',
      onEnter: () => {
        gsap.to(step, { opacity: 1, duration: 0.5 });
        gsap.to(glyph, { scale: 1, rotation: 0, duration: 1, ease: 'back.out(1.8)' });
      },
      onLeaveBack: () => {
        gsap.to(step, { opacity: 0.4, duration: 0.4 });
        gsap.to(glyph, { scale: 0.35, rotation: -50, duration: 0.5 });
      },
    });
  });

  /* La hortensia gira muy despacio al hacer scroll por la sección de bodas */
  gsap.to('.wed__art', {
    rotation: 28, ease: 'none',
    scrollTrigger: { trigger: '#bodas', start: 'top bottom', end: 'bottom top', scrub: true },
  });
}
