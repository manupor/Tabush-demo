import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

export const $ = (s, c = document) => c.querySelector(s);
export const $$ = (s, c = document) => [...c.querySelectorAll(s)];
export const mm = gsap.matchMedia();
export const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export { gsap, ScrollTrigger, SplitText };

// ---------- Smooth scroll ----------
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
export const lenis = new Lenis({ wheelMultiplier: 0.8, lerp: 0.09 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

const scrollToId = (id, immediate = false) => {
  const el = id && id.length > 1 && document.querySelector(id);
  if (!el) return false;
  lenis.scrollTo(el, { offset: id === '#inicio' ? 0 : -70, duration: 1.6, immediate });
  return true;
};
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!document.querySelector(id)) return;
    e.preventDefault();
    document.body.classList.remove('menu-open');
    lenis.start();
    scrollToId(id);
  });
});
window.addEventListener('load', () => {
  if (location.hash) setTimeout(() => scrollToId(location.hash), 600);
});

// ---------- Mobile menu ----------
$('.nav_burger')?.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  open ? lenis.stop() : lenis.start();
  if (open) gsap.from('.mmenu nav > a, .mmenu_sub a', { y: 30, opacity: 0, stagger: 0.04, duration: 0.7, delay: 0.25, ease: 'power3.out' });
});

// ---------- Mega menu: sliding photos ----------
const drop = $('.nav_drop');
const links = $$('.mega_link');
const slides = $$('.mega_slide');
if (drop && slides.length) {
  const path = location.pathname.replace(/\/?$/, '/');
  let start = Math.max(0, links.findIndex((l) => l.getAttribute('href') === path));
  if (links.some((l) => l.getAttribute('href') === path)) links[start].classList.add('current');
  let cur = start;
  gsap.set(slides, { yPercent: 100, zIndex: 0 });
  gsap.set(slides[cur], { yPercent: 0, zIndex: 2 });
  links[cur].classList.add('active');

  const show = (i) => {
    if (i === cur) return;
    const dir = i > cur ? 1 : -1;
    const prev = slides[cur], next = slides[i];
    slides.forEach((s) => s !== prev && s !== next && gsap.set(s, { zIndex: 0 }));
    gsap.set(prev, { zIndex: 1 });
    gsap.set(next, { zIndex: 2 });
    gsap.fromTo(next, { yPercent: 100 * dir }, { yPercent: 0, duration: 0.9, ease: 'expo.out', overwrite: true });
    gsap.fromTo($('img', next), { scale: 1.25, yPercent: -20 * dir }, { scale: 1, yPercent: 0, duration: 1.1, ease: 'expo.out', overwrite: true });
    gsap.fromTo($('figcaption', next), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, delay: 0.15, ease: 'power3.out', overwrite: true });
    gsap.to(prev, { yPercent: -40 * dir, duration: 0.9, ease: 'expo.out', overwrite: true });
    gsap.to($('img', prev), { scale: 1.1, duration: 0.9, ease: 'expo.out', overwrite: true });
    links.forEach((l) => l.classList.remove('active'));
    links[i].classList.add('active');
    cur = i;
  };
  links.forEach((l, i) => l.addEventListener('mouseenter', () => show(i)));
  drop.addEventListener('mouseenter', () => {
    gsap.fromTo('.mega_link', { y: 14, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.03, duration: 0.6, ease: 'power3.out', overwrite: true });
  });
  drop.addEventListener('mouseleave', () => setTimeout(() => !drop.matches(':hover') && show(start), 350));
  const toggle = $('.nav_drop_toggle');
  toggle.addEventListener('click', () => {
    drop.classList.toggle('open');
    toggle.setAttribute('aria-expanded', drop.classList.contains('open'));
  });
  document.addEventListener('click', (e) => !drop.contains(e.target) && drop.classList.remove('open'));
}

// ---------- Navbar hide/show ----------
const nav = $('.nav');
let lastY = 0;
const setNav = (hidden) => {
  if (document.body.classList.contains('nav-hidden') === hidden) return;
  document.body.classList.toggle('nav-hidden', hidden);
  gsap.to(nav, hidden ? { yPercent: -110, duration: 0.6, ease: 'power2.out', overwrite: true } : { yPercent: 0, duration: 0.9, ease: 'back.out(0.6)', overwrite: true });
};
lenis.on('scroll', ({ scroll }) => {
  nav.classList.toggle('is-solid', scroll > 60);
  if (scroll > 400 && scroll > lastY + 2 && !drop?.matches(':hover')) setNav(true);
  else if (scroll < lastY - 2 || scroll < 400) setNav(false);
  lastY = scroll;
});

// ---------- Floating blobs ----------
if (!reduce) {
  $$('.blob').forEach((b, i) => {
    gsap.to(b, { x: 'random(-60,60)', y: 'random(-50,50)', scale: 'random(0.9,1.15)', duration: 6 + (i % 4), ease: 'sine.inOut', yoyo: true, repeat: -1, repeatRefresh: true });
  });
}

// ---------- Section titles ----------
document.fonts.ready.then(() => {
  $$('.section_title').forEach((t) => {
    const s = SplitText.create(t, { type: 'words', wordsClass: 'word', mask: 'words' });
    gsap.from(s.words, { yPercent: 110, rotation: 4, duration: 1, stagger: 0.07, ease: 'power2.out', scrollTrigger: { trigger: t, start: 'top 88%' } });
  });
  $$('.eyebrow:not(.hero_eyebrow):not(.no-anim)').forEach((e) => gsap.from(e, { x: -20, opacity: 0, duration: 1, scrollTrigger: { trigger: e, start: 'top 92%' } }));
  ScrollTrigger.refresh();
});

// ---------- Footer ----------
gsap.from('.footer_cols > div', { y: 30, opacity: 0, stagger: 0.1, duration: 1, scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

// ---------- WhatsApp floating ----------
const wa = $('.whatsapp');
let waOn = false;
lenis.on('scroll', ({ scroll }) => {
  const on = scroll > innerHeight * 0.5;
  if (on === waOn) return;
  waOn = on;
  gsap.to(wa, { x: on ? 0 : '140%', opacity: on ? 1 : 0, duration: 0.8, ease: 'power3.out', overwrite: true });
});

// ---------- Magnetic buttons ----------
mm.add('(hover: hover) and (min-width: 901px)', () => {
  $$('.magnetic').forEach((b) => {
    const qx = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3' });
    const qy = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3' });
    b.addEventListener('mousemove', (e) => {
      const r = b.getBoundingClientRect();
      qx((e.clientX - r.left - r.width / 2) * 0.3);
      qy((e.clientY - r.top - r.height / 2) * 0.4);
    });
    b.addEventListener('mouseleave', () => { qx(0); qy(0); });
  });
});
