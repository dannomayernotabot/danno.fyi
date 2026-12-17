// Small browser helpers shared by every look.

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const motionOn = !reduced && document.documentElement.dataset.motion !== 'off';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Puts the email address back together (see mailAttr in src/shared.js).
export function wireMail(root = document) {
  $$('[data-mail]', root).forEach((a) => {
    const [u, d] = a.dataset.mail.split('|');
    a.href = `mailto:${u}@${d}`;
  });
}

// Adds .in to [data-reveal] elements as they scroll into view.
export function reveal({ stagger = 70, threshold = 0.15, selector = '[data-reveal]' } = {}) {
  const els = $$(selector);
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const sibs = [...el.parentElement.children].filter((n) => n.matches(selector));
      el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 6) * stagger}ms`;
      el.classList.add('in');
      io.unobserve(el);
    });
  }, { threshold });
  els.forEach((el) => io.observe(el));
}
