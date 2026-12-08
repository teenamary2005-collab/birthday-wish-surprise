import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_MEDIA_EXTS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.svg',
  '.ico',
  '.mp3',
  '.wav',
  '.ogg',
  '.m4a',
  '.mp4',
  '.webm',
  '.woff',
  '.woff2',
  '.ttf',
]);

function copyRootMediaPlugin() {
  return {
    name: 'copy-root-media-to-dist',
    closeBundle() {
      const distDir = path.join(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;
      for (const entry of fs.readdirSync(__dirname, { withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const ext = path.extname(entry.name).toLowerCase();
        if (ROOT_MEDIA_EXTS.has(ext)) {
          fs.copyFileSync(
            path.join(__dirname, entry.name),
            path.join(distDir, entry.name)
          );
        }
      }
    },
  };
}

export default defineConfig({
  publicDir: false,
  plugins: [react(), tailwindcss(), copyRootMediaPlugin()],
  build: {
    chunkSizeWarningLimit: 1000,
  },
});
