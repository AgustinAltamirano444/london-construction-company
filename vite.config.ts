import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/**
 * Expands the shorthand data-img="key" in index.html into src, srcset, width and height,
 * using src/images.json (written by scripts/optimise_images.py). Every key is a real
 * London Construction Company project photo from the company's public Instagram.
 */
type Manifest = Record<string, [number, number, number[]]>;

function images(): Plugin {
  const manifest = (): Manifest => JSON.parse(readFileSync(new URL('./src/images.json', import.meta.url), 'utf8'));
  return {
    name: 'site-images',
    transformIndexHtml(html) {
      const m = manifest();
      const set = (key: string) => m[key][2].map((w) => `/img/${key}-${w}.webp ${w}w`).join(', ');
      const pick = (key: string, w: number) => m[key][2].find((x) => x >= w) ?? m[key][2].at(-1);
      const check = (key: string) => {
        if (!m[key]) throw new Error(`Unknown image key "${key}" in index.html`);
        return key;
      };
      return html
        .replace(/data-img="([^"]+)"/g, (_, k: string) => {
          const key = check(k);
          const [w, h] = m[key];
          return `src="/img/${key}-${pick(key, 1200)}.webp" srcset="${set(key)}" width="${w}" height="${h}"`;
        })
        .replace(/data-preload="([^"]+)"/g, (_, k: string) => `href="/img/${check(k)}-${pick(k, 1200)}.webp" imagesrcset="${set(k)}"`);
    },
  };
}

export default defineConfig({
  plugins: [images()],
  build: { target: 'es2022', assetsInlineLimit: 0 },
});
