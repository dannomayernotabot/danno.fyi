// Midnight: the moving dots, reveals, the self-typing terminal.
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './style.css';
import { $, $$, reduced, wireMail, reveal } from '../../client.js';

const root = document.documentElement;
wireMail();

/* ---------- Background (loaded after the first paint) ---------- */
let field = null;
const canvas = $('#field');
if (canvas && !canvas.hidden) {
  const css = getComputedStyle(root);
  const v = (name) => css.getPropertyValue(name).trim();
  import('./field.js').then(({ createField }) => {
    field = createField(canvas, {
      reducedMotion: reduced,
      colors: [v('--field-a'), v('--field-b'), v('--field-c')],
      additive: v('--field-blend') !== 'normal',
    });
    field.setScroll(scrollY / innerHeight);
  });
  addEventListener('scroll', () => field?.setScroll(scrollY / innerHeight), { passive: true });
  addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button, .terminal, .card, p, h1, h2, h3, li, figure')) return;
    field?.ripple(e.clientX, e.clientY);
  });
}
const pause = $('.pause-btn');
if (pause) {
  if (!canvas || canvas.hidden) pause.remove();
  pause?.addEventListener('click', () => {
    if (!field) return;
    field.setPaused(!field.isPaused());
    pause.classList.toggle('paused', field.isPaused());
  });
}

/* ---------- Gentle reveals ---------- */
reveal();

/* ---------- The terminal types itself once ---------- */
const term = $('.terminal');
if (term && !reduced) {
  const lines = $$('.term-body p', term);
  const typed = $$('[data-type]', term);
  const texts = typed.map((t) => t.textContent);
  typed.forEach((t) => { t.textContent = ''; });
  lines.forEach((p) => { p.style.opacity = '0'; });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const io = new IntersectionObserver(async ([en]) => {
    if (!en.isIntersecting) return;
    io.disconnect();
    for (const p of lines) {
      p.style.opacity = '1';
      const t = p.querySelector('[data-type]');
      if (t) {
        const full = texts[typed.indexOf(t)];
        for (let i = 1; i <= full.length; i++) { t.textContent = full.slice(0, i); await sleep(38); }
        await sleep(200);
      } else {
        await sleep(70);
      }
    }
  }, { threshold: 0.4 });
  io.observe(term);
}

/* ---------- Soft light that follows the pointer inside a card ---------- */
$$('.card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  });
});

/* ---------- Highlight the section you're reading ---------- */
const navLinks = $$('.nav nav a');
if (navLinks.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${en.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach((s) => io.observe(s));
}
