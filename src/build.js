import './style.css';
import './build.css';
import { animate, inView, stagger } from 'motion';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const easeOut = [0.16, 1, 0.3, 1];

$('#year').textContent = new Date().getFullYear();

/* ---------- Background ---------- */
let field = null;
import('./field.js').then(({ createField }) => {
  field = createField($('#field'), { reducedMotion: reduced });
  field.setScroll(scrollY / innerHeight);
});
addEventListener('scroll', () => field?.setScroll(scrollY / innerHeight), { passive: true });
addEventListener('pointerdown', (e) => {
  if (e.target.closest('a, button, iframe, details, .terminal, .card, p, h1, h2, h3, li, pre')) return;
  field?.ripple(e.clientX, e.clientY);
});

/* ---------- Copy the prompt ---------- */
const promptText = $('#prompt-text').textContent.trim();
const toast = $('.toast');
let toastTimer = 0;
function say(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}
async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(promptText);
  } catch {
    const ta = Object.assign(document.createElement('textarea'), { value: promptText });
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.append(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}
$$('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
  await copyPrompt();
  const label = btn.querySelector('.copy-label') || btn;
  const was = label.textContent;
  btn.classList.add('copied');
  label.textContent = 'Copied';
  say('Copied. Now paste it into Claude or Codex. It takes it from here.');
  field?.ripple(innerWidth / 2, innerHeight * 0.72);
  setTimeout(() => { btn.classList.remove('copied'); label.textContent = was; }, 2200);
}));

/* ---------- Where-to-paste tabs ---------- */
const tabs = $$('.tabs [role="tab"]');
tabs.forEach((tab) => tab.addEventListener('click', () => {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    $(`#${t.getAttribute('aria-controls')}`).hidden = !on;
  });
}));

/* ---------- Theme picker for the live sample ---------- */
const demo = $('.demo');
const picks = $$('[data-theme-pick]');
picks.forEach((b) => b.addEventListener('click', () => {
  picks.forEach((p) => p.setAttribute('aria-selected', String(p === b)));
  demo.src = `/build/demo/${b.dataset.themePick}/`;
  $('.open-demo').href = demo.getAttribute('src');
}));

/* ---------- Gentle reveals ---------- */
const items = $$('[data-reveal]');
if (reduced) {
  items.forEach((el) => { el.style.opacity = '1'; });
} else {
  items.forEach((el) => { el.style.opacity = '0'; });
  const seen = new Set();
  items.forEach((el) => inView(el, () => {
    const group = [...el.parentElement.children].filter((n) => n.hasAttribute('data-reveal') && !seen.has(n));
    group.forEach((n) => seen.add(n));
    animate(group, { opacity: [0, 1], y: [18, 0] }, { duration: 0.8, delay: stagger(0.07), ease: easeOut });
  }, { amount: 0.15 }));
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
  }, { amount: 0.35 });
});
