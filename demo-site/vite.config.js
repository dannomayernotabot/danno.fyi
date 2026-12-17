import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { THEMES, head } from './src/shared.js';

const CONFIG = resolve(import.meta.dirname, 'site.config.js');

// Reads site.config.js, picks the look and writes your content into index.html.
// Only the look you picked is built, so the finished site stays small.
function personalSite() {
  return {
    name: 'personal-site',
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const bust = `?t=${Date.now()}`;
        const { default: config } = await import(pathToFileURL(CONFIG).href + bust);
        const wanted = process.env.SITE_THEME || config.theme;
        const theme = THEMES.includes(wanted) ? wanted : 'midnight';
        const look = await import(pathToFileURL(resolve(import.meta.dirname, `src/themes/${theme}/render.js`)).href + bust);
        const { body, themeColor } = look.render(config);
        const motion = config.motion === false ? 'off' : 'on';
        return html
          .replace('<html lang="en">', `<html lang="en" data-theme="${theme}" data-motion="${motion}">`)
          .replace('<!--site-head-->', head(config, themeColor))
          .replace('<!--site-body-->', body)
          .replace('<!--site-script-->', `<script type="module" src="/src/themes/${theme}/main.js"></script>`);
      },
    },
    configureServer(server) {
      server.watcher.add(CONFIG);
      server.watcher.on('change', (file) => {
        if (file === CONFIG || file.endsWith('render.js') || file.endsWith('shared.js')) server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

export default defineConfig({
  plugins: [personalSite()],
  build: { chunkSizeWarningLimit: 700 }, // Midnight's 3D background is one big chunk, loaded after the page shows
});
