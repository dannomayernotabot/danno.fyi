// ⌘K command menu, animated with Motion springs.
import { animate } from 'motion';

export function createCommandMenu({ reduced, scrollTo, field }) {
  const root = document.getElementById('kbar');
  const panel = root.querySelector('.kbar-panel');
  const backdrop = root.querySelector('.kbar-backdrop');
  const input = root.querySelector('.kbar-input');
  const list = root.querySelector('.kbar-list');
  const trigger = document.querySelector('.kbar-trigger');

  const commands = [
    { label: 'Go to top', hint: 'G T', run: () => scrollTo(0) },
    { label: 'Go to Now', hint: 'G N', run: () => scrollTo('#now') },
    { label: 'Go to Work', hint: 'G W', run: () => scrollTo('#work') },
    { label: 'Go to Contact', hint: 'G C', run: () => scrollTo('#contact') },
    { label: 'Open GitHub', hint: '↗', run: () => window.open('https://github.com/dannomayernotabot', '_blank', 'noopener') },
    { label: 'Open LinkedIn', hint: '↗', run: () => window.open('https://www.linkedin.com/in/dvmayer/', '_blank', 'noopener') },
    { label: 'Email Danno', hint: '✉', run: () => { window.location.href = 'mailto:' + ['danno.mayer', 'gmail.com'].join('@'); } },
    { label: 'Build your own site like this', hint: '↗', run: () => { window.location.href = '/build'; } },
    { label: 'Copy link to this site', hint: '⧉', run: () => navigator.clipboard?.writeText('https://danno.fyi') },
    { label: 'Pause or play the background', hint: 'P', run: () => field.setPaused(!field.isPaused()) },
    { label: 'Make a ripple', hint: 'R', run: () => field.ripple(window.innerWidth / 2, window.innerHeight * 0.7) },
  ];

  let filtered = commands;
  let active = 0;
  let open = false;
  let lastFocus = null;

  function render() {
    list.innerHTML = '';
    filtered.forEach((c, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === active));
      li.innerHTML = `<span></span><span class="mono"></span>`;
      li.firstChild.textContent = c.label;
      li.lastChild.textContent = c.hint;
      li.addEventListener('pointerenter', () => { active = i; mark(); });
      li.addEventListener('click', () => choose(i));
      list.appendChild(li);
    });
    if (!filtered.length) {
      const li = document.createElement('li');
      li.textContent = 'Nothing matches that.';
      list.appendChild(li);
    }
  }
  function mark() {
    [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
    list.children[active]?.scrollIntoView({ block: 'nearest' });
  }
  function fuzzy(q, text) {
    q = q.toLowerCase(); text = text.toLowerCase();
    let j = 0;
    for (let i = 0; i < text.length && j < q.length; i++) if (text[i] === q[j]) j++;
    return j === q.length;
  }
  function filter() {
    const q = input.value.trim();
    filtered = q ? commands.filter((c) => fuzzy(q, c.label)) : commands;
    active = 0;
    render();
  }
  function choose(i) {
    const c = filtered[i];
    if (!c) return;
    close();
    setTimeout(() => c.run(), reduced ? 0 : 160);
  }

  function show() {
    if (open) return;
    open = true;
    lastFocus = document.activeElement;
    root.hidden = false;
    input.value = '';
    filter();
    input.focus();
    if (!reduced) {
      animate(backdrop, { opacity: [0, 1] }, { duration: 0.2 });
      animate(panel, { opacity: [0, 1], scale: [0.94, 1], y: [-12, 0] }, { type: 'spring', stiffness: 420, damping: 30 });
    }
  }
  async function close() {
    if (!open) return;
    open = false;
    if (!reduced) {
      animate(backdrop, { opacity: 0 }, { duration: 0.15 });
      await animate(panel, { opacity: 0, scale: 0.96, y: -8 }, { duration: 0.15, ease: [0.55, 0, 1, 0.45] });
    }
    root.hidden = true;
    lastFocus?.focus?.();
  }

  // G then a letter jumps to a section.
  let gPressed = 0;
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      open ? close() : show();
      return;
    }
    if (open) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(filtered.length - 1, active + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
      else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
      return;
    }
    if (e.target.closest('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'g') { gPressed = performance.now(); return; }
    if (performance.now() - gPressed < 900) {
      const map = { t: 0, n: '#now', w: '#work', c: '#contact' };
      if (k in map) { scrollTo(map[k]); gPressed = 0; }
      return;
    }
    if (k === 'p') field.setPaused(!field.isPaused());
    if (k === 'r') field.ripple(window.innerWidth / 2, window.innerHeight * 0.7);
  });
  input.addEventListener('input', filter);
  backdrop.addEventListener('click', close);
  trigger.addEventListener('click', () => (open ? close() : show()));
}
