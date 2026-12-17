// Retro: boots up, then answers commands typed or clicked by visitors.
import '@fontsource/vt323';
import './style.css';
import { $, $$, reduced, sleep, wireMail } from '../../client.js';

wireMail();

const screen = $('#screen');
const log = $('#log');
const form = $('#prompt');
const input = $('#cmd');
const { ps, user, commands } = JSON.parse($('#retro-data').textContent);
const fine = matchMedia('(pointer: fine)').matches;

// Keep a copy of every section so commands can print it again.
const blocks = new Map($$('.block', log).map((b) => [b.dataset.cmd, b.cloneNode(true)]));

const HELP = {
  about: 'who this is',
  now: "what i'm up to",
  projects: 'things worth a look',
  work: 'where i have worked',
  skills: "what i'm good at",
  contact: 'how to reach me',
  help: 'this list',
  clear: 'wipe the screen',
};

const bottom = () => { screen.scrollTop = screen.scrollHeight; };
const line = (html, cls = 'line') => {
  const p = document.createElement('p');
  p.className = cls;
  p.innerHTML = html;
  log.append(p);
  bottom();
  return p;
};
const escText = (s) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

async function typeInto(el, text, speed = 32) {
  if (reduced) { el.textContent = text; return; }
  for (let i = 1; i <= text.length; i++) {
    el.textContent = text.slice(0, i);
    await sleep(speed + Math.random() * 25);
  }
}

async function echo(cmd, typed) {
  const p = line(`<span class="ps">${escText(ps)}</span> <span class="typed"></span>`, 'echo');
  const t = p.querySelector('.typed');
  if (typed) await typeInto(t, cmd);
  else t.textContent = cmd;
}

async function print(node) {
  log.append(node);
  const parts = [...node.children];
  if (reduced) { bottom(); return; }
  parts.forEach((el) => { el.style.visibility = 'hidden'; });
  for (const el of parts) {
    el.style.visibility = '';
    if (el.classList.contains('banner')) {
      const full = el.textContent;
      await typeInto(el, full, 55);
    } else {
      await sleep(55);
    }
    bottom();
  }
}

const history = [];
let hIndex = 0;

async function run(raw, typed = false) {
  const cmd = raw.trim().toLowerCase();
  if (cmd) { history.push(cmd); hIndex = history.length; }
  if (cmd === 'clear' || cmd === 'cls') { log.textContent = ''; return; }
  await echo(raw.trim(), typed);
  const word = cmd.split(/\s+/)[0];
  const alias = { whoami: 'about', ls: 'help', '?': 'help', mail: 'contact', email: 'contact', jobs: 'work' }[word] || word;

  if (!cmd) return;
  if (blocks.has(alias)) {
    const node = blocks.get(alias).cloneNode(true);
    node.querySelector('.echo')?.remove();
    wireMail(node);
    await print(node);
  } else if (alias === 'help') {
    const list = [...commands, 'help', 'clear'];
    const w = Math.max(...list.map((c) => c.length)) + 2;
    const node = document.createElement('section');
    node.className = 'block';
    node.innerHTML = `<p class="line dim">available commands:</p>${list.map((c) => `<p class="line"><span class="key">${c}</span><span class="dots">${'.'.repeat(w - c.length + 2)}</span> ${HELP[c] || ''}</p>`).join('')}<p class="line dim">tip: click a command below, or type one and press enter.</p>`;
    await print(node);
  } else if (word === 'sudo') {
    line('nice try. permission denied.', 'line');
  } else if (['hi', 'hello', 'hey'].includes(word)) {
    line(`hello, friend. type <span class="key">help</span> to look around.`);
  } else {
    line(`command not found: ${escText(word)}. type <span class="key">help</span>.`);
  }
  bottom();
}

// One command at a time, in the order they were asked for.
let queue = Promise.resolve();
const enqueue = (raw, typed) => { queue = queue.then(() => run(raw, typed)); return queue; };

$$('[data-run]').forEach((b) => b.addEventListener('click', () => enqueue(b.dataset.run, true)));

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = input.value;
  input.value = '';
  enqueue(v, false);
});
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' && history.length) {
    hIndex = Math.max(0, hIndex - 1);
    input.value = history[hIndex];
    e.preventDefault();
  } else if (e.key === 'ArrowDown' && history.length) {
    hIndex = Math.min(history.length, hIndex + 1);
    input.value = history[hIndex] || '';
    e.preventDefault();
  } else if (e.key === 'Tab' && input.value) {
    const match = [...commands, 'help', 'clear'].find((c) => c.startsWith(input.value.toLowerCase()));
    if (match) { input.value = match; e.preventDefault(); }
  }
});
screen.addEventListener('click', (e) => {
  if (fine && !e.target.closest('a, button, input') && !getSelection().toString()) input.focus({ preventScroll: true });
});

/* Boot up */
async function boot() {
  form.hidden = false;
  if (reduced) return; // keep the full page as it is
  log.textContent = '';
  const steps = [
    ['PHOSPHOR BIOS v2.4  (c) 1986', 0],
    ['MEMORY TEST ........ 640K <span class="ok">OK</span>', 260],
    ['DETECTING DRIVES ... <span class="ok">OK</span>', 180],
    [`LOADING ${escText(user.toUpperCase())}.SYS`, 160],
  ];
  const wrap = document.createElement('div');
  wrap.className = 'boot';
  log.append(wrap);
  for (const [html, wait] of steps) {
    await sleep(wait);
    const p = document.createElement('p');
    p.innerHTML = html;
    wrap.append(p);
  }
  const bar = document.createElement('p');
  wrap.append(bar);
  for (let i = 0; i <= 20; i++) {
    bar.textContent = `[${'#'.repeat(i)}${'.'.repeat(20 - i)}] ${i * 5}%`;
    await sleep(35);
  }
  await sleep(300);
  log.textContent = '';
  await enqueue('about', true);
  line(`type <span class="key">help</span>, or click a command below.`, 'line dim');
  if (fine) input.focus({ preventScroll: true });
}
boot();
