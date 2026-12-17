import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PROMPT = resolve(import.meta.dirname, 'src/build-prompt.md');
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Puts the copy-paste prompt into /build, and also serves it as /build/prompt.md.
function buildPrompt() {
  return {
    name: 'build-prompt',
    transformIndexHtml(html) {
      return html.replace('<!--build-prompt-->', esc(readFileSync(PROMPT, 'utf8').trim()));
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'build/prompt.md', source: readFileSync(PROMPT, 'utf8') });
    },
  };
}

export default defineConfig({
  plugins: [buildPrompt()],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: { main: resolve(import.meta.dirname, 'index.html'), build: resolve(import.meta.dirname, 'build/index.html') },
    },
  },
});
