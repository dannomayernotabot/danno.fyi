// Sunset: bright and playful. A board of tilting cards, stickers and
// floating color. Turns site.config.js into the page's HTML at build time.
import { esc, linkAttrs, inline, firstName, has, mailAttr, credit, photoOrInitials } from '../../shared.js';

const TILTS = [-4, 3, -2, 5, -3, 2, -5, 4];
const CARD_COLORS = ['tangerine', 'bubblegum', 'lilac'];

export function render(c) {
  const cards = [];
  const first = firstName(c.name);

  /* Hello card */
  cards.push(`
      <section class="tile hello" data-pop aria-labelledby="hello-title">
        ${c.status?.text ? `<p class="status">${c.status.live ? '<i class="pulse" aria-hidden="true"></i>' : ''}${esc(c.status.text)}</p>` : ''}
        <h1 id="hello-title"><span class="hi"><span class="wave" aria-hidden="true">👋</span> Hi, I'm</span> <span class="big">${esc(first)}</span>${c.name !== first ? `<span class="rest"> ${esc(c.name.slice(first.length).trim())}</span>` : ''}</h1>
        ${c.tagline ? `<p class="tag">${esc(c.tagline)}</p>` : ''}
      </section>`);

  /* Photo with a spinning ring of text */
  const ring = `${c.name} ✺ ${c.role || 'say hi'} ✺ `.toUpperCase();
  cards.push(`
      <figure class="tile face" data-pop>
        <svg class="ring" viewBox="0 0 200 200" aria-hidden="true">
          <defs><path id="ring-path" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0"/></defs>
          <text><textPath href="#ring-path" textLength="510">${esc(ring)}</textPath></text>
        </svg>
        <div class="avatar">${photoOrInitials(c, 320)}</div>
      </figure>`);

  /* Links as chunky buttons */
  if (has(c.links)) {
    cards.push(`
      <nav class="tile links" data-pop aria-label="Find me">
        ${c.links.map((l, i) => `<a class="chunky c${i % 3}" ${linkAttrs(l.href)}>${esc(l.label)} <span aria-hidden="true">→</span></a>`).join('')}
      </nav>`);
  }

  /* Bio */
  if (c.bio) {
    cards.push(`
      <section class="tile about" data-pop aria-label="About">
        <p class="label">About me</p>
        <p class="bio">${inline(c.bio)}</p>
      </section>`);
  }

  /* Right now */
  if (has(c.now)) {
    cards.push(`
      <section class="tile now" data-pop aria-labelledby="now-title">
        <p class="label" id="now-title">Right now</p>
        <ul>${c.now.map(([k, v]) => `<li><b>${esc(k)}</b> ${esc(v)}</li>`).join('')}</ul>
      </section>`);
  }

  /* Highlights as bright cards */
  (c.highlights || []).forEach((h, i) => {
    cards.push(`
      <article class="tile pop ${CARD_COLORS[i % 3]}" data-pop>
        ${h.label ? `<p class="label">${esc(h.label)}</p>` : ''}
        <h2>${esc(h.title)}</h2>
        ${h.text ? `<p>${esc(h.text)}</p>` : ''}
      </article>`);
  });

  /* Work */
  if (has(c.work)) {
    cards.push(`
      <section class="tile work" data-pop aria-labelledby="work-title">
        <p class="label" id="work-title">Things I've worked on</p>
        <ul>${c.work.map((w) => `
          <li><${w.href ? `a ${linkAttrs(w.href)}` : 'div'} class="row">
            <span class="name">${esc(w.name)}</span>
            ${w.description ? `<span class="desc">${esc(w.description)}</span>` : ''}
            <span class="when">${esc(w.when || '')}</span>
          </${w.href ? 'a' : 'div'}></li>`).join('')}
        </ul>
      </section>`);
  }

  /* Timeline */
  if (has(c.timeline)) {
    cards.push(`
      <section class="tile path" data-pop aria-labelledby="path-title">
        <p class="label" id="path-title">The story so far</p>
        <ol>${c.timeline.map(([yr, where, what]) => `<li><span class="yr">${esc(yr)}</span><span><b>${esc(where)}</b>${what ? ` ${esc(what)}` : ''}</span></li>`).join('')}</ol>
      </section>`);
  }

  /* Skills as stickers */
  if (has(c.skills)) {
    cards.push(`
      <section class="tile stickers" data-pop aria-label="Skills">
        <p class="label">Good at</p>
        <ul>${c.skills.map((s, i) => `<li style="--r:${TILTS[i % TILTS.length]}deg">${esc(s)}</li>`).join('')}</ul>
      </section>`);
  }

  /* Contact */
  const ct = c.contact || {};
  if (ct.line || ct.email || has(ct.links)) {
    cards.push(`
      <section id="contact" class="tile contact" data-pop aria-labelledby="contact-title">
        <h2 id="contact-title">${esc(ct.line || 'Say hi')}</h2>
        <div class="contact-row">
          ${mailAttr(ct.email) ? `<a class="chunky big-btn" ${mailAttr(ct.email)} data-confetti>Send me a note ✉</a>` : ''}
          ${(ct.links || []).map((l) => `<a class="chunky ghost" ${linkAttrs(l.href)}>${esc(l.label)}</a>`).join('')}
        </div>
      </section>`);
  }

  const marquee = has(c.skills)
    ? `<div class="marquee" aria-hidden="true"><div class="track">${[...c.skills, ...c.skills, ...c.skills, ...c.skills].map((s) => `<span>${esc(s)}</span><span class="dot">✺</span>`).join('')}</div></div>`
    : '';

  const body = `
  <div class="blobs" aria-hidden="true"><i></i><i></i><i></i><i class="follow"></i></div>
  <main class="board">${cards.join('')}
  </main>
  ${marquee}
  <footer class="foot">
    <span>Made with joy by ${esc(c.name)} · ${new Date().getFullYear()}</span>
    ${credit(c, 'Make one like this ✺')}
  </footer>`;

  return { body, themeColor: '#ffe3d3' };
}
