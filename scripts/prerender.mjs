// Runs after `vite build`: writes the page's content into dist/index.html, so search
// engines and link previews can read it without running any code. The browser then
// replaces it with the live app. Also dates the sitemap.
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const server = await createServer({
  mode: 'production',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
});

try {
  const { render } = await server.ssrLoadModule('/src/prerender.tsx');
  const content = render();
  const page = await readFile('dist/index.html', 'utf8');
  const empty = '<div id="root"></div>';
  if (!content.includes('<h1') || !page.includes(empty)) {
    throw new Error('Prerender failed: the page or its content is not as expected');
  }
  await writeFile('dist/index.html', page.replace(empty, () => `<div id="root">${content}</div>`));

  const today = new Date().toISOString().slice(0, 10);
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  await writeFile('dist/sitemap.xml', sitemap.replace(/<lastmod>.*?<\/lastmod>/, `<lastmod>${today}</lastmod>`));
  console.log(`prerendered ${Math.round(content.length / 1024)} kB of page content`);
} finally {
  await server.close();
}
