import { gsap, ScrollTrigger, SplitText, lenis, $, $$, mm } from './core.js';

// ---------- Hero ----------
document.fonts.ready.then(() => {
  const t = SplitText.create('.thero_title', { type: 'words', wordsClass: 'word', mask: 'words' });
  const l = SplitText.create('.thero_lead', { type: 'lines', mask: 'lines' });
  gsap.set('.thero_title, .thero_lead', { autoAlpha: 1 });
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.glow--hero .blob', { scale: 0.3, opacity: 0, duration: 2.2, stagger: 0.15 })
    .from('.thero_back', { scaleY: 0.2, opacity: 0, transformOrigin: '50% 100%', duration: 1.8 }, '<')
    .from('.thero_img', { clipPath: 'inset(100% 0 0 0 round 30px 220px 30px 30px)', duration: 1.6, ease: 'expo.out' }, '<0.15')
    .from('.thero_img img', { scale: 1.35, duration: 2, ease: 'expo.out' }, '<')
    .from('.outline--thero', { rotation: -12, scale: 0.9, opacity: 0, duration: 2 }, '<0.3')
    .from('.thero_small', { scale: 0.4, opacity: 0, duration: 1.4, ease: 'back.out(1.4)' }, '<0.2')
    .from('.thero_chip', { x: -30, opacity: 0, duration: 1 }, '<0.3')
    .from('.crumbs, .hero_eyebrow', { y: 16, opacity: 0, stagger: 0.1, duration: 0.8 }, 0.1)
    .from(t.words, { yPercent: 110, rotation: 4, duration: 1, stagger: 0.07 }, 0.2)
    .from(l.lines, { yPercent: 100, duration: 1.1, stagger: 0.06, ease: 'back.out(1)' }, 0.5)
    .from('.thero_quote, .thero_cta', { y: 30, opacity: 0, stagger: 0.12, duration: 1.2 }, 0.8)
    .from('.tindex_inner', { y: 30, opacity: 0, duration: 1 }, 1);
});
gsap.to('.thero_img img', { yPercent: 10, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.thero', start: 'top top', end: 'bottom top', scrub: true } });
gsap.to('.thero_small', { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '.thero', start: 'top top', end: 'bottom top', scrub: true } });
gsap.to('.hero_rings', { rotate: 40, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.thero', start: 'top top', end: 'bottom top', scrub: true } });

// ---------- Sticky index ----------
const idxLinks = $$('.tindex_link');
const scroller = $('.tindex_scroll');
const items = $$('.titem');
if (idxLinks.length) {
  const setActive = (i) => {
    idxLinks.forEach((a, k) => a.classList.toggle('is-active', k === i));
    const a = idxLinks[i];
    if (a) scroller.scrollTo({ left: a.offsetLeft - scroller.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' });
  };
  items.forEach((it, i) => ScrollTrigger.create({ trigger: it, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && setActive(i) }));
  gsap.to('.tindex_bar span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.titems', start: 'top 60%', end: 'bottom 60%', scrub: true } });
}

// ---------- Treatment items ----------
items.forEach((f) => {
  const rev = f.classList.contains('titem--rev');
  if ($('.titem_media', f)) {
    gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 72%' } })
      .from($('.drop--back', f), { height: 120, opacity: 0, duration: 2.2, ease: 'power3.out' })
      .from($('.drop--front', f), { clipPath: 'inset(100% 0 0 0)', duration: 1.6, ease: 'expo.out' }, '<0.15')
      .from($('.drop--front img', f), { scale: 1.35, duration: 2, ease: 'expo.out' }, '<')
      .from($('.outline', f), { rotation: rev ? 10 : -10, opacity: 0, scale: 0.9, duration: 2, ease: 'power3.out' }, '<0.3')
      .from($('.titem_badge', f), { scale: 0, rotation: -90, duration: 1, ease: 'back.out(1.6)' }, '<0.3');
    gsap.to($('.drop--front', f), { yPercent: -8, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to($('.outline', f), { yPercent: 10, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  const copy = $('.titem_copy', f);
  document.fonts.ready.then(() => {
    const s = SplitText.create($('.titem_title', f), { type: 'words', wordsClass: 'word', mask: 'words' });
    gsap.timeline({ scrollTrigger: { trigger: copy, start: 'top 80%' } })
      .from($('.titem_n', f), { x: -20, opacity: 0, duration: 0.8 })
      .from(s.words, { yPercent: 110, rotation: 4, duration: 1, stagger: 0.06, ease: 'power2.out' }, '<0.1')
      .from($$('.titem_chip, .tblock', f), { y: 30, opacity: 0, stagger: 0.12, duration: 1 }, '<0.3')
      .from($$('.tc', f), { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out' }, '<0.3')
      .from($$('.tc li', f), { x: -14, opacity: 0, stagger: 0.05, duration: 0.6 }, '<0.3')
      .from($$('.tresult, .titem_cta', f), { y: 24, opacity: 0, stagger: 0.12, duration: 1 }, '<0.2');
  });
});
$$('.tnote_inner').forEach((n) => gsap.from(n, { y: 40, opacity: 0, duration: 1.2, scrollTrigger: { trigger: n, start: 'top 85%' } }));

// ---------- Skin care ----------
if ($('.tshop')) {
  $$('.tshop_img').forEach((d, i) => {
    gsap.from(d, { clipPath: 'inset(40% 0 40% 0 round 200px)', duration: 1.8, ease: 'expo.out', delay: i * 0.15, scrollTrigger: { trigger: '.tshop', start: 'top 70%' } });
    gsap.to(d, { yPercent: i % 2 ? -12 : 8, ease: 'none', scrollTrigger: { trigger: '.tshop', start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.tsede', { y: 30, opacity: 0, stagger: 0.1, duration: 1, scrollTrigger: { trigger: '.tsedes', start: 'top 85%' } });
}

// ---------- Other units: scroll-driven drift ----------
const track = $('.tmore_track');
mm.add('(min-width: 901px)', () => {
  gsap.fromTo(track, { x: () => innerWidth * 0.1 }, { x: () => -(track.scrollWidth - innerWidth * 0.9), ease: 'none', scrollTrigger: { trigger: '.tmore', start: 'top bottom', end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true } });
});
gsap.from('.munit', { y: 60, opacity: 0, rotation: 2, stagger: 0.06, duration: 1, ease: 'power2.out', scrollTrigger: { trigger: '.tmore_track', start: 'top 85%' } });

// ---------- CTA ----------
gsap.from('.tcta_text, .tcta_btns, .tcta_sedes > div', { y: 30, opacity: 0, stagger: 0.12, duration: 1, scrollTrigger: { trigger: '.tcta', start: 'top 65%' } });

window.addEventListener('load', () => ScrollTrigger.refresh());
