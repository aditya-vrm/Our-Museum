import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

/**
 * Custom Vite plugin that auto-discovers artworks in `prompt/` (priority) and
 * `public/artworks/` so the user can drop real couple photos into `prompt/`
 * at any time and they appear automatically in the museum frames.
 */
function museumAssetsPlugin() {
  const virtualId = 'virtual:museum-artworks';
  const resolvedId = '\0' + virtualId;
  const promptDir = path.resolve(process.cwd(), 'prompt');
  const publicArtDir = path.resolve(process.cwd(), 'public/artworks');

  function listFiles(dir, prefix) {
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((name) => {
        const ext = path.extname(name).toLowerCase();
        return IMAGE_EXTS.has(ext) && !name.startsWith('.');
      })
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((name) => ({ name, url: `${prefix}${encodeURIComponent(name)}` }));
  }

  return {
    name: 'museum-assets-plugin',
    resolveId(id) {
      if (id === virtualId) return resolvedId;
    },
    load(id) {
      if (id === resolvedId) {
        const promptFiles = listFiles(promptDir, '/__prompt/');
        const publicFiles = listFiles(publicArtDir, '/artworks/');
        // Prioritize user-dropped files in prompt/, fall back to public/artworks/
        const items = promptFiles.length > 0 ? promptFiles : publicFiles;
        return `export const discoveredArtworks = ${JSON.stringify(items)};\nexport const sourceFolder = ${JSON.stringify(promptFiles.length > 0 ? 'prompt' : 'public/artworks')};`;
      }
    },
    configureServer(server) {
      // Serve files placed inside `prompt/` during dev without manual copying
      server.middlewares.use('/__prompt', (req, res, next) => {
        const rel = decodeURIComponent((req.url || '').split('?')[0]).replace(/^\/+/, '');
        const filePath = path.join(promptDir, rel);
        if (!filePath.startsWith(promptDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          return next();
        }
        const ext = path.extname(filePath).toLowerCase();
        const mime =
          ext === '.png' ? 'image/png' :
          ext === '.webp' ? 'image/webp' :
          'image/jpeg';
        res.setHeader('Content-Type', mime);
        fs.createReadStream(filePath).pipe(res);
      });
    },
    generateBundle() {
      // Also copy `prompt/` images into dist/__prompt/ on production build if present
      if (!fs.existsSync(promptDir)) return;
      for (const name of fs.readdirSync(promptDir)) {
        const ext = path.extname(name).toLowerCase();
        if (!IMAGE_EXTS.has(ext) || name.startsWith('.')) continue;
        const src = path.join(promptDir, name);
        if (fs.statSync(src).isFile()) {
          this.emitFile({
            type: 'asset',
            fileName: `__prompt/${name}`,
            source: fs.readFileSync(src),
          });
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), museumAssetsPlugin()],
});
