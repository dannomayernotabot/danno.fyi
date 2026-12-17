import './style.css';
import Lenis from 'lenis';
import { animate as mAnimate, inView, scroll, stagger as mStagger } from 'motion';
import { createCommandMenu } from './kbar.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const easeOut = [0.16, 1, 0.3, 1];

$('#year').textContent = new Date().getFullYear();
// Email is put together here so it isn't sitting in the HTML for scrapers.
$$('[data-mail]').forEach((a) => { const [u, d] = a.dataset.mail.split('|'); a.href = `mailto:${u}@${d}`; });

/* ---------- Smooth scroll (Lenis) ---------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, anchors: { offset: -40 } });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
const scrollToTarget = (target) => {
  if (lenis) lenis.scrollTo(target, { offset: target === 0 ? 0 : -40, duration: 1.2 });
  else if (target === 0) window.scrollTo(0, 0);
  else document.querySelector(target)?.scrollIntoView();
};
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  if (id.length < 2 || a.dataset.mail) return;
  e.preventDefault();
  scrollToTarget(id === '#top' ? 0 : id);
}));

/* ---------- WebGL field (Three.js) ---------- */
// Loaded after first paint so the text shows up right away.
let real = null;
const pending = [];
const field = {
  ripple: (x, y) => real ? real.ripple(x, y) : pending.push(['ripple', x, y]),
  setScroll: (v) => real?.setScroll(v),
  setPaused: (v) => real?.setPaused(v),
  isPaused: () => real?.isPaused() ?? false,
};
import('./field.js').then(({ createField }) => {
  real = createField($('#field'), { reducedMotion: reduced });
  real.setScroll(window.scrollY / window.innerHeight);
  pending.forEach(([m, ...a]) => real[m](...a));
});
scroll((p) => { $('.progress').style.transform = `scaleX(${p})`; });
window.addEventListener('scroll', () => field.setScroll(window.scrollY / window.innerHeight), { passive: true });

// Clicking the empty background still sends a ripple through the field.
window.addEventListener('pointerdown', (e) => {
  if (e.target.closest('a, button, input, .kbar, .terminal, .card, p, h1, h2, h3, li, figure')) return;
  field.ripple(e.clientX, e.clientY);
});

/* ---------- Hero intro ---------- */
if (!reduced) {
  const parts = $$('.hero .eyebrow, .hero-title, .hero .lede, .hero .badges');
  parts.forEach((el) => { el.style.opacity = '0'; });
  mAnimate(parts, { opacity: [0, 1], y: [18, 0] }, { duration: 0.9, delay: mStagger(0.1, { startDelay: 0.15 }), ease: easeOut });
}

/* ---------- Terminal types itself once ---------- */
const term = $('.terminal');
if (term) {
  const typed = $$('[data-type]', term);
  const lines = $$('.term-body p', term);
  if (reduced) {
    lines.forEach((p) => { p.style.opacity = '1'; });
  } else {
    const texts = typed.map((t) => t.textContent);
    typed.forEach((t) => { t.textContent = ''; });
    lines.forEach((p) => { p.style.opacity = '0'; });
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    inView(term, () => {
      (async () => {
        for (const p of lines) {
          p.style.opacity = '1';
          const t = p.querySelector('[data-type]');
          if (t) {
            const full = texts[typed.indexOf(t)];
            for (let i = 1; i <= full.length; i++) { t.textContent = full.slice(0, i); await sleep(38); }
            await sleep(220);
          } else {
            await sleep(70);
          }
        }
      })();
    }, { amount: 0.4 });
  }
}

/* ---------- Gentle section reveals (Motion) ---------- */
if (!reduced) {
  const reveal = (sel, opts = {}) => {
    $$(sel).forEach((el) => { el.style.opacity = '0'; });
    $$(sel).forEach((el) => inView(el, () => {
      mAnimate(el, { opacity: [0, 1], y: [24, 0] }, { duration: 0.8, ease: easeOut, ...opts });
    }, { amount: 0.2 }));
  };
  reveal('.section-title');
  reveal('.portrait');
  reveal('.terminal', { delay: 0.1 });
  reveal('.bio');
  reveal('.contact-line');

  const group = (parent, child) => {
    $$(`${parent} ${child}`).forEach((el) => { el.style.opacity = '0'; });
    inView(parent, (el) => {
      mAnimate($$(child, el), { opacity: [0, 1], y: [20, 0] }, { duration: 0.7, delay: mStagger(0.07), ease: easeOut });
    }, { amount: 0.2 });
  };
  group('.cards', '.card');
  group('.work-list', '.work-item');
  group('.chips', 'li');
  group('.contact-links', '.pill');
}

// Soft light that follows the pointer inside a card.
$$('.card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  });
});

/* Active nav link */
$$('section[id]').forEach((sec) => {
  inView(sec, () => {
    $$('.nav nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${sec.id}`));
    return () => $(`.nav nav a[href="#${sec.id}"]`)?.classList.remove('active');
  }, { amount: 0.35 });
});

/* ---------- ⌘K menu ---------- */
createCommandMenu({ reduced, scrollTo: scrollToTarget, field });
