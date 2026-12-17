// Helpers every look uses when it turns site.config.js into HTML.
// This runs at build time, so keep it free of browser code.

export const THEMES = ['midnight', 'paper', 'sunset', 'retro'];

export const esc = (v = '') => String(v)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');

const isExternal = (href = '') => /^https?:\/\//i.test(href);
const safeHref = (href = '') => (/^(https?:|mailto:|#|\/)/i.test(href) ? href : '#');
export const linkAttrs = (href) => `href="${esc(safeHref(href))}"${isExternal(href) ? ' target="_blank" rel="noopener"' : ''}`;

// [text](url) becomes a link; everything else is plain text.
export function inline(text = '') {
  let out = '';
  let last = 0;
  for (const m of text.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    out += esc(text.slice(last, m.index)) + `<a ${linkAttrs(m[2])}>${esc(m[1])}</a>`;
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}

// Same as inline(), but drops the links (for places a link can't go).
export const plain = (text = '') => text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1');

export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
export const firstName = (name = '') => name.split(/\s+/)[0] || name;
export const has = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v));

// The email button: the address is split here and put back together in the
// browser (see src/client.js), so it never sits whole in the HTML for scrapers.
export function mailAttr(email = '') {
  const [user, domain] = email.split('@');
  return user && domain ? `href="#contact" data-mail="${esc(user)}|${esc(domain)}"` : '';
}

export const credit = (c, label = 'Build your own ↗') => (c.credit === false
  ? ''
  : `<a href="https://danno.fyi/build" target="_blank" rel="noopener">${label}</a>`);

export function head(c, themeColor) {
  const title = c.title || c.name;
  const desc = c.description || c.tagline || '';
  return `
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  ${c.url ? `<meta property="og:url" content="${esc(c.url)}">` : ''}
  ${c.url && c.photo ? `<meta property="og:image" content="${esc(new URL(c.photo, c.url).href)}">` : ''}
  <meta name="theme-color" content="${themeColor}">`;
}

export function photoOrInitials(c, size = 480) {
  return c.photo
    ? `<img src="${esc(c.photo)}" alt="${esc(c.name)}" width="${size}" height="${size}" loading="lazy" decoding="async">`
    : `<span class="initials" aria-hidden="true">${esc(initials(c.name))}</span>`;
}
