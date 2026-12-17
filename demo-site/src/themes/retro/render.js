// Retro: an old green computer screen. Visitors click or type commands
// (about, now, work, skills, contact) to read about you.
// Turns site.config.js into the page's HTML at build time. Every section is
// in the HTML, so search engines and people without JavaScript see it all.
import { esc, linkAttrs, inline, firstName, has, mailAttr, credit } from '../../shared.js';

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function render(c) {
  const user = slug(firstName(c.name)) || 'me';
  const ps = `guest@${user}:~$`;
  const blocks = [];
  const cmds = [];
  const block = (cmd, inner, label = cmd) => {
    cmds.push([cmd, label]);
    blocks.push(`
      <section class="block" data-cmd="${cmd}" aria-label="${esc(label)}">
        <p class="echo"><span class="ps">${esc(ps)}</span> ${cmd}</p>
        ${inner}
      </section>`);
  };

  /* about */
  block('about', `
        <h1 class="banner">${esc(c.name)}</h1>
        ${c.tagline || c.role ? `<p class="line">${esc(c.tagline || c.role)}</p>` : ''}
        ${c.status?.text ? `<p class="line dim">STATUS: ${esc(c.status.text)}${c.status.live ? ' <span class="blink">●</span>' : ''}</p>` : ''}
        ${c.bio ? `<p class="line">${inline(c.bio)}</p>` : ''}
        ${has(c.links) ? `<p class="line">${c.links.map((l) => `<a ${linkAttrs(l.href)}>[${esc(l.label)}]</a>`).join(' ')}</p>` : ''}`);

  /* now */
  if (has(c.now)) {
    const w = Math.max(...c.now.map(([k]) => k.length)) + 3;
    block('now', c.now.map(([k, v]) => `<p class="line"><span class="key">${esc(k.toUpperCase())}</span><span class="dots" aria-hidden="true">${'.'.repeat(Math.max(3, w - k.length))}</span> ${esc(v)}</p>`).join(''));
  }

  /* projects (the highlights) */
  if (has(c.highlights)) {
    block('projects', c.highlights.map((h) => `
        <div class="entry">
          <p class="line"><span class="key">&gt; ${esc(h.title)}</span>${h.label ? ` <span class="dim">[${esc(h.label.toLowerCase())}]</span>` : ''}</p>
          ${h.text ? `<p class="line indent">${esc(h.text)}</p>` : ''}
        </div>`).join(''));
  }

  /* work + history */
  if (has(c.work) || has(c.timeline)) {
    block('work', `
        ${has(c.work) ? c.work.map((w, i) => `<p class="line"><span class="dim">${String(i + 1).padStart(2, '0')}</span> ${w.href ? `<a ${linkAttrs(w.href)}>${esc(w.name)}</a>` : `<span class="key">${esc(w.name)}</span>`}${w.description ? ` <span class="dim">--</span> ${esc(w.description)}` : ''}${w.when ? ` <span class="dim">(${esc(w.when)})</span>` : ''}</p>`).join('') : ''}
        ${has(c.timeline) ? `<p class="line dim">-- history --</p>${c.timeline.map(([yr, where, what]) => `<p class="line"><span class="key">${esc(yr)}</span> ${esc(where)}${what ? ` <span class="dim">${esc(what)}</span>` : ''}</p>`).join('')}` : ''}`);
  }

  /* skills, shown like a folder listing */
  if (has(c.skills)) {
    block('skills', `<p class="line dim">$ ls ~/skills</p><p class="line grid">${c.skills.map((s) => `<span>${esc(slug(s))}/</span>`).join('')}</p>`);
  }

  /* contact */
  const ct = c.contact || {};
  if (ct.line || ct.email || has(ct.links)) {
    block('contact', `
        ${ct.line ? `<p class="line">${esc(ct.line)}</p>` : ''}
        <p class="line">${mailAttr(ct.email) ? `<a ${mailAttr(ct.email)}>[send mail]</a> ` : ''}${(ct.links || []).map((l) => `<a ${linkAttrs(l.href)}>[${esc(l.label)}]</a>`).join(' ')}</p>`);
  }

  const menu = [...cmds.map(([cmd]) => cmd), 'help', 'clear'];
  const body = `
  <div class="crt">
    <div class="screen" id="screen">
      <div class="log" id="log" aria-live="polite">${blocks.join('')}
      </div>
      <nav class="menu" aria-label="Commands">${menu.map((m) => `<button type="button" data-run="${m}">${m}</button>`).join('')}</nav>
      <form class="prompt" id="prompt" autocomplete="off" hidden>
        <label for="cmd"><span class="ps">${esc(ps)}</span></label>
        <input id="cmd" name="cmd" spellcheck="false" autocapitalize="off" enterkeyhint="go" aria-label="Type a command">
      </form>
      <p class="foot dim">(c) ${new Date().getFullYear()} ${esc(c.name)} ${credit(c, '[build your own]')}</p>
    </div>
    <div class="scan" aria-hidden="true"></div>
  </div>
  <script type="application/json" id="retro-data">${JSON.stringify({ ps, user, commands: cmds.map(([cmd]) => cmd) }).replaceAll('<', '\\u003c')}</script>`;

  return { body, themeColor: '#030703' };
}
