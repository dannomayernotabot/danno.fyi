// Paper: the cover sets itself, rules draw in, a red reading bar fills.
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
import './style.css';
import { $, reduced, wireMail, reveal } from '../../client.js';

const root = document.documentElement;
wireMail();

if (!reduced) {
  root.classList.add('js');
  // Let the cover type rise in once the fonts are ready (or after a moment).
  const go = () => requestAnimationFrame(() => document.body.classList.add('ready'));
  Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 600))]).then(go);
}
reveal({ stagger: 90, threshold: 0.2 });

// The red reading bar at the top.
const bar = $('.progress');
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
