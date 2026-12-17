// Midnight: dark, a moving 3D field of dots, a terminal that types itself.
// Turns site.config.js into the page's HTML at build time.
import { esc, linkAttrs, inline, initials, firstName, has, mailAttr, credit, photoOrInitials } from '../../shared.js';

const DOTS = ['var(--accent)', 'var(--accent-2)', 'var(--accent-3)'];

export function render(c) {
  const t = {
    title: `${firstName(c.name).toLowerCase()}@home: ~`,
    whoami: [c.name.toLowerCase(), c.role].filter(Boolean).join('  ·  '),
    now: c.now || [],
    log: (c.timeline || []).map(([yr, where, what]) => [yr, String(where).toLowerCase(), what]),
  };
  const sections = [];
  const nav = [];

  /* Hero */
  const hero = `
    <section class="hero" aria-labelledby="hero-title">
      ${c.status?.text ? `<p class="eyebrow mono" data-reveal>${c.status.live ? '<span class="live"><span></span></span>' : ''}${esc(c.status.text)}</p>` : ''}
      <h1 id="hero-title" class="hero-title" data-reveal>${esc(c.name)}</h1>
      ${c.tagline ? `<p class="lede mono" data-reveal><span class="prompt">❯</span> ${esc(c.tagline)}<span class="caret" aria-hidden="true"></span></p>` : ''}
      ${has(c.links) ? `<div class="badges" data-reveal>${c.links.map((l, i) => `<a class="badge" ${linkAttrs(l.href)}><span class="dot" style="--c: ${DOTS[i % 3]}"></span>${esc(l.label)}</a>`).join('')}</div>` : ''}
    </section>`;

  /* About: photo + terminal, bio, highlights */
  const hasTerminal = t.whoami || has(t.now) || has(t.log);
  if (hasTerminal || c.bio || has(c.highlights)) {
    nav.push(['#now', 'Now']);
    const photo = photoOrInitials(c);
    const lines = [];
    if (t.whoami) {
      lines.push(`<p class="cmd"><span class="ps">❯</span> <span data-type>whoami</span></p>`);
      lines.push(`<p class="out"><b>${esc(t.whoami)}</b></p>`);
    }
    if (has(t.now)) {
      const w = Math.max(...t.now.map(([k]) => k.length));
      lines.push(`<p class="cmd"><span class="ps">❯</span> <span data-type>cat now.md</span></p>`);
      t.now.forEach(([k, v]) => lines.push(`<p class="out"><span class="key">${esc(k.padEnd(w))}</span>  ${esc(v)}</p>`));
    }
    if (has(t.log)) {
      lines.push(`<p class="cmd"><span class="ps">❯</span> <span data-type>git log --oneline</span></p>`);
      t.log.forEach(([yr, what, detail]) => lines.push(`<p class="out"><span class="yr">${esc(yr)}</span> ${esc(what)}${detail ? ` <span class="dim">· ${esc(detail)}</span>` : ''}</p>`));
    }
    lines.push(`<p class="cmd last"><span class="ps">❯</span> <span class="caret"></span></p>`);

    sections.push(`
    <section id="now" class="section" aria-labelledby="now-title">
      <h2 id="now-title" class="section-title mono" data-reveal><span class="spark">✦</span> Now</h2>
      ${hasTerminal ? `<div class="about">
        <figure class="portrait" data-reveal>${photo}</figure>
        <div class="terminal" data-reveal>
          <div class="term-bar"><i></i><i></i><i></i><span class="mono">${esc(t.title || '~')}</span></div>
          <div class="term-body mono">${lines.join('\n')}</div>
        </div>
      </div>` : ''}
      ${c.bio ? `<p class="bio" data-reveal>${inline(c.bio)}</p>` : ''}
      ${has(c.highlights) ? `<div class="cards">${c.highlights.map((h) => `
        <article class="card" data-reveal>
          <span class="card-glow"></span>
          ${h.label ? `<p class="mono label">${esc(h.label)}</p>` : ''}
          <h3>${esc(h.title)}</h3>
          ${h.text ? `<p>${esc(h.text)}</p>` : ''}
        </article>`).join('')}</div>` : ''}
    </section>`);
  }

  /* Work + skills */
  if (has(c.work) || has(c.skills)) {
    nav.push(['#work', 'Work']);
    sections.push(`
    <section id="work" class="section" aria-labelledby="work-title">
      ${has(c.work) ? `<h2 id="work-title" class="section-title mono" data-reveal><span class="spark">✦</span> Work</h2>
      <ol class="work-list">${c.work.map((w, i) => `
        <li class="work-item" data-reveal>
          <${w.href ? `a ${linkAttrs(w.href)}` : 'div'} class="work-link">
            <span class="mono idx">${String(i + 1).padStart(2, '0')}</span>
            <span class="work-main"><span class="work-name">${esc(w.name)}</span>${w.description ? `<span class="work-desc">${esc(w.description)}</span>` : ''}</span>
            <span class="work-tag mono">${esc(w.when || '')}</span>
            <span class="arrow" aria-hidden="true">${w.href ? '↗' : ''}</span>
          </${w.href ? 'a' : 'div'}>
        </li>`).join('')}
      </ol>` : ''}
      ${has(c.skills) ? `<h2 ${has(c.work) ? 'class="section-title mono stack-title"' : 'id="work-title" class="section-title mono"'} data-reveal><span class="spark">✦</span> Stack</h2>
      <ul class="chips mono">${c.skills.map((s, i) => `<li style="--c: ${DOTS[Math.min(2, Math.floor(i / 2))]}" data-reveal>${esc(s)}</li>`).join('')}</ul>` : ''}
    </section>`);
  }

  /* Contact */
  const ct = c.contact || {};
  if (ct.line || ct.email || has(ct.links)) {
    nav.push(['#contact', 'Contact']);
    sections.push(`
    <section id="contact" class="section contact" aria-labelledby="contact-title">
      <h2 id="contact-title" class="section-title mono" data-reveal><span class="spark">✦</span> Contact</h2>
      ${ct.line ? `<p class="contact-line" data-reveal>${esc(ct.line)}</p>` : ''}
      <div class="contact-links">
        ${(ct.links || []).map((l) => `<a class="pill" ${linkAttrs(l.href)} data-reveal>${esc(l.label)} ↗</a>`).join('')}
        ${mailAttr(ct.email) ? `<a class="pill" ${mailAttr(ct.email)} data-reveal>Email ↗</a>` : ''}
      </div>
    </section>`);
  }

  const year = new Date().getFullYear();
  const body = `
  <canvas id="field" aria-hidden="true"${c.motion === false ? ' hidden' : ''}></canvas>
  <div class="grain" aria-hidden="true"></div>

  <header class="nav">
    <a href="#top" class="logo" aria-label="Back to top"><span>${esc(initials(c.name))}</span></a>
    ${nav.length ? `<nav aria-label="Sections">${nav.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</nav>` : ''}
    <button class="pause-btn" type="button" aria-label="Pause or play the background" title="Pause or play the background"><span></span></button>
  </header>

  <main id="top">${hero}${sections.join('')}
  </main>

  <footer class="foot mono">
    <span>© ${year} ${esc(c.name)}</span>
    ${credit(c)}
  </footer>`;

  return { body, themeColor: '#07070a' };
}
