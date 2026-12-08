import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const mm = gsap.matchMedia();
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Smooth scroll ----------
const lenis = new Lenis({ wheelMultiplier: 0.8, lerp: 0.09 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    document.body.classList.remove('menu-open');
    lenis.start();
    lenis.scrollTo(el, { offset: id === '#inicio' ? 0 : -70, duration: 1.6 });
  });
});

// ---------- Mobile menu ----------
$('.nav_burger').addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  open ? lenis.stop() : lenis.start();
});

// ---------- Mega menu image swap ----------
const megaImg = $('.mega_card img');
$$('.mega_link').forEach((l, i) => {
  if (i === 0) l.classList.add('active');
  l.addEventListener('mouseenter', () => {
    $$('.mega_link').forEach((x) => x.classList.remove('active'));
    l.classList.add('active');
    if (megaImg.src.endsWith(l.dataset.img)) return;
    gsap.to(megaImg, {
      opacity: 0, scale: 1.04, duration: 0.18, onComplete: () => {
        megaImg.src = l.dataset.img;
        gsap.to(megaImg, { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out' });
      },
    });
  });
});
const dropToggle = $('.nav_drop_toggle');
dropToggle.addEventListener('click', () => {
  const d = dropToggle.parentElement;
  d.classList.toggle('open');
  dropToggle.setAttribute('aria-expanded', d.classList.contains('open'));
});

// ---------- Navbar hide/show ----------
const nav = $('.nav');
let lastY = 0;
lenis.on('scroll', ({ scroll }) => {
  nav.classList.toggle('is-solid', scroll > 60);
  if (scroll > 400 && scroll > lastY + 2) gsap.to(nav, { yPercent: -110, duration: 0.6, ease: 'power2.out', overwrite: true });
  else if (scroll < lastY - 2 || scroll < 400) gsap.to(nav, { yPercent: 0, duration: 0.9, ease: 'back.out(0.6)', overwrite: true });
  lastY = scroll;
});

// ---------- Preloader + hero intro ----------
function intro() {
  const title = SplitText.create('#herotitle', { type: 'words', wordsClass: 'word' });
  const sub = SplitText.create('#heroh2', { type: 'lines', mask: 'lines' });
  gsap.set('.hero_title, .hero_sub', { autoAlpha: 1 });

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to('.loader_logo', { opacity: 1, duration: 0.6 })
    .to('.loader_bar span', { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, '<')
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '+=0.1')
    .set('.loader', { display: 'none' })
    .from('.glow--hero .blob', { scale: 0.3, opacity: 0, duration: 2.2, stagger: 0.15 }, '-=0.6')
    .from('.hero_img', { yPercent: 18, scale: 0.92, opacity: 0, duration: 1.8 }, '<')
    .from(title.words, { yPercent: 100, opacity: 0, rotation: 5, duration: 1, stagger: 0.08, ease: 'power1.out' }, '<0.2')
    .from(sub.lines, { yPercent: 100, duration: 1.3, stagger: 0.1, ease: 'back.out(1)' }, '-=0.8')
    .from('.hero_eyebrow', { y: 16, opacity: 0, duration: 0.8 }, '<')
    .from('.hero_cta', { yPercent: 50, opacity: 0, duration: 1.8, ease: 'back.out(1)' }, '<0.2')
    .from('.hero_badge', { x: 40, opacity: 0, duration: 1.2 }, '<0.2')
    .from('.nav', { yPercent: -100, opacity: 0, duration: 1 }, '<');
}
document.fonts.ready.then(intro);

// Floating blobs + mouse parallax
if (!reduce) {
  $$('.blob').forEach((b, i) => {
    gsap.to(b, { x: `random(-60,60)`, y: `random(-50,50)`, scale: `random(0.9,1.15)`, duration: 6 + i, ease: 'sine.inOut', yoyo: true, repeat: -1, repeatRefresh: true });
  });
  const hero = $('.hero');
  const qx = gsap.quickTo('.glow--hero', 'x', { duration: 1.2, ease: 'power3' });
  const qy = gsap.quickTo('.glow--hero', 'y', { duration: 1.2, ease: 'power3' });
  const ix = gsap.quickTo('.hero_img', 'x', { duration: 1.4, ease: 'power3' });
  hero.addEventListener('mousemove', (e) => {
    const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
    qx(nx * 60); qy(ny * 40); ix(nx * -14);
  });
}
gsap.to('.hero_img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
gsap.to('.hero_rings', { rotate: 40, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

// ---------- Section titles ----------
document.fonts.ready.then(() => {
  $$('.section_title').forEach((t) => {
    const s = SplitText.create(t, { type: 'words', wordsClass: 'word', mask: 'words' });
    gsap.from(s.words, { yPercent: 110, rotation: 4, duration: 1, stagger: 0.07, ease: 'power2.out', scrollTrigger: { trigger: t, start: 'top 85%' } });
  });
  $$('.eyebrow:not(.hero_eyebrow)').forEach((e) => gsap.from(e, { x: -20, opacity: 0, duration: 1, scrollTrigger: { trigger: e, start: 'top 90%' } }));
  $$('.about_copy p, .feature_copy p:not(.eyebrow), .why_copy > p:not(.eyebrow), .doctor_copy > p:not(.eyebrow), .contact_copy > p:not(.eyebrow), .services_head .lead, .process_copy > p:not(.eyebrow)').forEach((p) => {
    gsap.from(p, { y: 30, opacity: 0, duration: 1.2, ease: 'power2.out', scrollTrigger: { trigger: p, start: 'top 90%' } });
  });
  ScrollTrigger.refresh();
});

// ---------- About: drop reveals + counters ----------
$$('.reveal-drop').forEach((d, i) => {
  gsap.from(d, { clipPath: 'inset(40% 0 40% 0 round 200px)', duration: 1.8, ease: 'expo.out', delay: i * 0.2, scrollTrigger: { trigger: '.about_media', start: 'top 75%' } });
  gsap.from($('img', d), { scale: 1.3, duration: 2.2, ease: 'expo.out', delay: i * 0.2, scrollTrigger: { trigger: '.about_media', start: 'top 75%' } });
});
gsap.from('.outline--about', { x: -40, y: -40, opacity: 0, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: '.about_media', start: 'top 70%' } });
gsap.to('.drop--b', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.about_media', start: 'top bottom', end: 'bottom top', scrub: true } });
gsap.from('.feat', { y: 30, opacity: 0, stagger: 0.12, duration: 1, scrollTrigger: { trigger: '.about_feats', start: 'top 88%' } });

$$('.count').forEach((c) => {
  const to = +c.dataset.to;
  const o = { v: 0 };
  gsap.to(o, { v: to, duration: 2.2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 88%' }, onUpdate: () => (c.textContent = Math.round(o.v)) });
});
gsap.from('.stat', { y: 40, opacity: 0, stagger: 0.12, duration: 1.2, scrollTrigger: { trigger: '.stats_grid', start: 'top 85%' } });
gsap.from('.stat', { '--b': 0, scrollTrigger: { trigger: '.stats_grid', start: 'top 85%' } });

// ---------- Services cards (Salvato-like) ----------
const ctl = gsap.timeline({ scrollTrigger: { trigger: '.cards-trigger', start: 'top 75%' } });
ctl.from('.tcard--center', { yPercent: 30, opacity: 0, scale: 0.85, duration: 1.4, ease: 'power3.out' })
  .from('.tcard--left', { x: 216, opacity: 0, scale: 0.8, rotation: 8, duration: 1.8, ease: 'power3.out' }, '<0.25')
  .from('.tcard--right', { x: -216, opacity: 0, scale: 0.8, rotation: -8, duration: 1.8, ease: 'power3.out' }, '<')
  .from('.tcard_border', { inset: 0, opacity: 0, duration: 1.4, ease: 'power2.out' }, '<0.4')
  .from('.tcard_label', { y: 20, opacity: 0, stagger: 0.1, duration: 0.8 }, '<0.3');

// Infinite marquees with scroll-velocity boost
const marquees = [];
function buildMarquees() {
  $$('.marquee_track').forEach((track) => {
    const row = $('.marquee_row', track);
    const w = row.scrollWidth;
    const n = Math.ceil((innerWidth + w) / w) + 1;
    for (let i = 1; i < n; i++) track.appendChild(row.cloneNode(true));
    const dir = track.dataset.dir === 'right' ? 1 : -1;
    const tween = gsap.fromTo(track, { x: dir === 1 ? -w : 0 }, { x: dir === 1 ? 0 : -w, duration: 38, ease: 'none', repeat: -1 });
    marquees.push(tween);
  });
}
window.addEventListener('load', buildMarquees);
lenis.on('scroll', ({ velocity }) => {
  const s = 1 + Math.min(Math.abs(velocity) / 6, 4);
  marquees.forEach((t) => gsap.to(t, { timeScale: s, duration: 0.3, overwrite: true }));
  clearTimeout(window.__mq);
  window.__mq = setTimeout(() => marquees.forEach((t) => gsap.to(t, { timeScale: 1, duration: 1 })), 120);
});
gsap.from('.marquees', { opacity: 0, y: 40, duration: 1.4, scrollTrigger: { trigger: '.marquees', start: 'top 90%' } });

// ---------- Feature blocks ----------
$$('.feature').forEach((f) => {
  const tl = gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 70%' } });
  tl.from($('.drop--back', f), { height: 120, opacity: 0, duration: 2.4, ease: 'power3.out' })
    .from($('.drop--front', f), { clipPath: 'inset(100% 0 0 0)', duration: 1.6, ease: 'expo.out' }, '<0.2')
    .from($('.drop--front img', f), { scale: 1.35, duration: 2, ease: 'expo.out' }, '<')
    .from($('.outline', f), { rotation: f.classList.contains('feature--rev') ? 10 : -10, opacity: 0, scale: 0.9, duration: 2, ease: 'power3.out' }, '<0.3')
    .from($$('.pill', f), { y: 20, opacity: 0, stagger: 0.08, duration: 0.8 }, '<0.4');
  gsap.to($('.drop--front', f), { yPercent: -8, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to($('.outline', f), { yPercent: 10, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
});

// ---------- Units: pinned horizontal scroll ----------
mm.add('(min-width: 901px)', () => {
  const track = $('.units_track');
  const dist = () => track.scrollWidth - innerWidth;
  const tw = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: '.units', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true },
  });
  gsap.to('.units_progress span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.units', start: 'top top', end: () => '+=' + dist(), scrub: true } });
  $$('.unit').forEach((u) => {
    gsap.from(u, { y: 80, rotation: 3, opacity: 0, duration: 1, ease: 'power2.out', scrollTrigger: { trigger: u, containerAnimation: tw, start: 'left 95%' } });
  });
});
mm.add('(max-width: 900px)', () => {
  const t = $('.units_track');
  t.style.overflowX = 'auto'; t.style.width = '100%';
});

// ---------- Why ----------
gsap.from('.why_img', { clipPath: 'inset(0 0 0 100% round 30px 220px 30px 30px)', duration: 2, ease: 'expo.inOut', scrollTrigger: { trigger: '.why_media', start: 'top 75%' } });
gsap.from('.why_img img', { scale: 1.3, duration: 2.4, ease: 'expo.out', scrollTrigger: { trigger: '.why_media', start: 'top 75%' } });
gsap.from('.why_circle', { scale: 0.4, opacity: 0, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: '.why_media', start: 'top 70%' } });
gsap.to('.why_circle', { x: 60, y: -80, ease: 'none', scrollTrigger: { trigger: '.why', start: 'top bottom', end: 'bottom top', scrub: true } });
gsap.from('.why_chip', { x: -40, opacity: 0, duration: 1.2, scrollTrigger: { trigger: '.why_media', start: 'top 60%' } });
gsap.from('.checks li', { x: -24, opacity: 0, stagger: 0.1, duration: 0.9, scrollTrigger: { trigger: '.checks', start: 'top 85%' } });

// ---------- Doctor ----------
gsap.from('.doctor_back', { height: 200, y: 40, duration: 3, ease: 'power2.out', scrollTrigger: { trigger: '.doctor', start: 'top center' } });
gsap.from('.doctor_img', { clipPath: 'inset(100% 0 0 0 round 220px 220px 30px 30px)', duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: '.doctor', start: 'top 65%' } });
gsap.from('.outline--doc', { x: 40, y: 40, opacity: 0, duration: 2.2, ease: 'power3.out', scrollTrigger: { trigger: '.doctor', start: 'top 60%' } });
gsap.from('.doctor_tags span', { y: 16, opacity: 0, stagger: 0.08, duration: 0.7, scrollTrigger: { trigger: '.doctor_tags', start: 'top 90%' } });

// ---------- Process: sticky image swap by step ----------
const pimgs = $$('.pimg');
let curImg = 0;
function showImg(i) {
  if (i === curImg) return;
  const prev = pimgs[curImg], next = pimgs[i];
  gsap.set(next, { zIndex: 1 }); gsap.set(prev, { zIndex: 0 });
  gsap.fromTo(next, { clipPath: i > curImg ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)', scale: 1.15 }, { clipPath: 'inset(0% 0 0% 0)', scale: 1, duration: 1.2, ease: 'expo.inOut' });
  curImg = i;
}
$$('.step').forEach((s, i) => {
  ScrollTrigger.create({
    trigger: s, start: 'top 65%', end: 'bottom 45%',
    onToggle: (self) => { if (self.isActive) { $$('.step').forEach((x) => x.classList.remove('is-active')); s.classList.add('is-active'); showImg(i); } },
  });
});
gsap.from('.grid-checks li', { y: 20, opacity: 0, stagger: 0.07, duration: 0.8, scrollTrigger: { trigger: '.grid-checks', start: 'top 85%' } });
gsap.from('.process_contact', { y: 40, opacity: 0, duration: 1.2, scrollTrigger: { trigger: '.process', start: 'top 50%' } });

// ---------- Statement ----------
const stl = gsap.timeline({ scrollTrigger: { trigger: '.statement', start: 'top 65%' } });
stl.from('.statement_text .sw', { opacity: 0, yPercent: 100, rotation: 10, duration: 1, stagger: 0.12, ease: 'power1.out' })
  .from('.sicon', { opacity: 0, xPercent: -100, rotation: 10, width: 0, duration: 1.6, stagger: 0.2, ease: 'power2.out' }, '<0.2')
  .from('.statement_sub', { y: 20, opacity: 0, duration: 1 }, '<0.6');
gsap.to('.to-left .pillars_inner', { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top bottom', end: 'bottom top', scrub: true } });
gsap.to('.to-right .pillars_inner', { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top bottom', end: 'bottom top', scrub: true } });

// ---------- Contact ----------
gsap.from('.contact_back', { opacity: 0, height: 200, duration: 3, ease: 'power2.out', scrollTrigger: { trigger: '.contact', start: 'top center' } });
gsap.from('.contact_img', { x: '40vw', duration: 2, ease: 'power3.out', scrollTrigger: { trigger: '.contact', start: 'top center' } });
gsap.fromTo('.drop_line path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 2.4, ease: 'power2.inOut', scrollTrigger: { trigger: '.contact_media', start: 'top 75%' } });
gsap.from('.form label, .form .btn', { y: 24, opacity: 0, stagger: 0.07, duration: 0.8, scrollTrigger: { trigger: '.form', start: 'top 85%' } });
gsap.from('.sede', { y: 30, opacity: 0, stagger: 0.1, duration: 1, scrollTrigger: { trigger: '.sedes', start: 'top 88%' } });
gsap.from('.map', { clipPath: 'inset(0 50% 0 50% round 30px)', duration: 1.8, ease: 'expo.inOut', scrollTrigger: { trigger: '.map', start: 'top 85%' } });

$('#contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const msg = `Hola Tabush Dermatología, quisiera agendar una cita.%0A%0ANombre: ${f.get('nombre')} ${f.get('apellido')}%0ATeléfono: ${f.get('telefono')}%0AEmail: ${f.get('email')}%0AMensaje: ${f.get('mensaje')}`;
  window.open(`https://api.whatsapp.com/send?phone=50687135215&text=${msg.replace(/ /g, '%20')}`, '_blank');
});

// ---------- Footer ----------
gsap.from('.footer_cols > div', { y: 30, opacity: 0, stagger: 0.1, duration: 1, scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

// ---------- WhatsApp floating ----------
gsap.to('.whatsapp', { x: 0, opacity: 1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.hero', start: 'bottom 60%', toggleActions: 'play none none reverse' } });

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

window.addEventListener('load', () => ScrollTrigger.refresh());
