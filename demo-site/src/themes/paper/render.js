// Paper: a printed magazine. Big serif type, columns, ink and one red.
// Turns site.config.js into the page's HTML at build time.
import { esc, linkAttrs, inline, initials, has, mailAttr, credit, photoOrInitials } from '../../shared.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Splits a line of text into words that rise into place one by one.
const words = (text) => esc(text).split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');

export function render(c) {
  const now = new Date();
  const issue = `${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
  const parts = [];

  /* Cover */
  parts.push(`
    <header class="masthead" data-reveal>
      <span>${c.status?.text ? `${c.status.live ? '<i class="live" aria-hidden="true"></i>' : ''}${esc(c.status.text)}` : esc(c.role || '')}</span>
      <span class="mast-title">The ${esc(initials(c.name).split('').join('.'))}. Review</span>
      <span>${issue}</span>
    </header>
    <section class="cover" aria-labelledby="cover-title">
      <h1 id="cover-title" class="cover-name">${words(c.name)}</h1>
      ${c.tagline ? `<p class="cover-deck"><em>${esc(c.tagline)}</em>
        <svg class="scribble" viewBox="0 0 600 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16 C 120 4, 220 22, 330 12 S 520 6, 596 14"/></svg></p>` : ''}
      ${has(c.links) ? `<p class="cover-links" data-reveal><span class="kicker">Find me</span> ${c.links.map((l) => `<a ${linkAttrs(l.href)}>${esc(l.label)}</a>`).join('<span class="sep" aria-hidden="true">·</span>')}</p>` : ''}
    </section>`);

  /* Profile: photo, bio with drop cap, "currently" list, timeline */
  if (c.bio || has(c.now) || has(c.timeline)) {
    parts.push(`
    <section id="profile" class="spread" aria-labelledby="profile-title">
      <h2 id="profile-title" class="section-head" data-reveal><span>The Profile</span></h2>
      <div class="profile">
        <figure class="plate" data-reveal>
          <div class="plate-img">${photoOrInitials(c)}</div>
          <figcaption><b>Fig. 1</b> ${esc(c.name)}${c.role ? `, ${esc(c.role)}` : ''}.</figcaption>
        </figure>
        <div class="profile-text">
          ${c.bio ? `<p class="bio" data-reveal>${inline(c.bio)}</p>` : ''}
          ${has(c.now) ? `<h3 class="kicker" data-reveal>Currently</h3>
          <dl class="leaders">${c.now.map(([k, v]) => `<div data-reveal><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
        </div>
        ${has(c.timeline) ? `<aside class="margin" data-reveal>
          <h3 class="kicker">Previously</h3>
          <ol>${c.timeline.map(([yr, where, what]) => `<li><span class="yr">${esc(yr)}</span> ${esc(where)}${what ? `<span class="what">${esc(what)}</span>` : ''}</li>`).join('')}</ol>
        </aside>` : ''}
      </div>
    </section>`);
  }

  /* Features: the highlights as three columns */
  if (has(c.highlights)) {
    parts.push(`
    <section class="spread" aria-labelledby="features-title">
      <h2 id="features-title" class="section-head" data-reveal><span>In This Issue</span></h2>
      <div class="features">${c.highlights.map((h) => `
        <article class="feature" data-reveal>
          ${h.label ? `<p class="kicker">${esc(h.label)}</p>` : ''}
          <h3>${esc(h.title)}</h3>
          ${h.text ? `<p>${esc(h.text)}</p>` : ''}
        </article>`).join('')}
      </div>
    </section>`);
  }

  /* Contents: the work list */
  if (has(c.work) || has(c.skills)) {
    parts.push(`
    <section id="work" class="spread" aria-labelledby="work-title">
      <h2 id="work-title" class="section-head" data-reveal><span>Contents</span></h2>
      ${has(c.work) ? `<ol class="toc">${c.work.map((w, i) => `
        <li data-reveal><${w.href ? `a ${linkAttrs(w.href)}` : 'div'} class="toc-row">
          <span class="toc-no">${String(i + 1).padStart(2, '0')}</span>
          <span class="toc-name">${esc(w.name)}${w.description ? ` <em>${esc(w.description)}</em>` : ''}</span>
          <span class="toc-dots" aria-hidden="true"></span>
          <span class="toc-when">${esc(w.when || '')}</span>
        </${w.href ? 'a' : 'div'}></li>`).join('')}
      </ol>` : ''}
      ${has(c.skills) ? `<p class="specialties" data-reveal><span class="kicker">Specialties</span> ${c.skills.map(esc).join('<span class="star" aria-hidden="true">✶</span>')}</p>` : ''}
    </section>`);
  }

  /* Letters: contact */
  const ct = c.contact || {};
  if (ct.line || ct.email || has(ct.links)) {
    parts.push(`
    <section id="contact" class="spread letters" aria-labelledby="contact-title">
      <h2 id="contact-title" class="section-head" data-reveal><span>Letters</span></h2>
      ${ct.line ? `<blockquote class="pull" data-reveal>${esc(ct.line)}</blockquote>` : ''}
      <p class="letter-links" data-reveal>
        ${mailAttr(ct.email) ? `<a class="stamp" ${mailAttr(ct.email)}>Write to me</a>` : ''}
        ${(ct.links || []).map((l) => `<a ${linkAttrs(l.href)}>${esc(l.label)}</a>`).join('')}
      </p>
    </section>`);
  }

  const body = `
  <div class="progress" aria-hidden="true"></div>
  <main class="sheet">${parts.join('')}
  </main>
  <footer class="colophon">
    <span>© ${now.getFullYear()} ${esc(c.name)}. Set in Fraunces.</span>
    ${credit(c, 'Make your own edition ↗')}
  </footer>`;

  return { body, themeColor: '#f3eee3' };
}
