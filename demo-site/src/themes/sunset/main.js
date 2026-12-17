// Sunset: cards bounce in and tilt toward the pointer, a color blob
// follows you around, and the email button throws confetti.
import '@fontsource-variable/bricolage-grotesque';
import './style.css';
import { $, $$, reduced, motionOn, wireMail, reveal } from '../../client.js';

wireMail();
if (!reduced) document.documentElement.classList.add('js');
reveal({ selector: '[data-pop]', stagger: 60, threshold: 0.12 });

const fine = matchMedia('(pointer: fine)').matches;

/* Cards lean toward the pointer */
if (!reduced && fine) {
  $$('.tile').forEach((tile) => {
    tile.addEventListener('pointermove', (e) => {
      const r = tile.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const k = Math.max(2, 9 - r.width / 140); // big cards lean less
      tile.style.setProperty('--ry', `${x * k}deg`);
      tile.style.setProperty('--rx', `${-y * k}deg`);
    });
    tile.addEventListener('pointerleave', () => {
      tile.style.setProperty('--ry', '0deg');
      tile.style.setProperty('--rx', '0deg');
    });
  });
}

/* A soft blob follows the pointer */
const follow = $('.blobs .follow');
if (follow && motionOn && fine) {
  let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
  const tick = () => {
    x += (tx - x) * 0.06;
    y += (ty - y) * 0.06;
    follow.style.transform = `translate(${x}px, ${y}px)`;
    requestAnimationFrame(tick);
  };
  tick();
} else if (follow) {
  follow.remove();
}

/* Confetti from the email button */
const COLORS = ['#ffcf3f', '#ff5fa8', '#9d7dff', '#3fd8a6', '#ff7a3d'];
$$('[data-confetti]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (reduced) return;
    const r = btn.getBoundingClientRect();
    for (let i = 0; i < 36; i++) {
      const bit = document.createElement('i');
      bit.className = 'confetti';
      bit.style.background = COLORS[i % COLORS.length];
      bit.style.left = `${r.left + r.width / 2}px`;
      bit.style.top = `${r.top + r.height / 2}px`;
      document.body.append(bit);
      const angle = Math.random() * Math.PI * 2;
      const dist = 120 + Math.random() * 220;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 120;
      bit.animate([
        { transform: 'translate(-50%, -50%) rotate(0deg)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 720 - 360}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${dx * 1.1}px, ${dy + 260}px) rotate(${Math.random() * 900}deg)`, opacity: 0 },
      ], { duration: 1400 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => bit.remove();
    }
  });
});
