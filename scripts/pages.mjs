/** Prepara a pasta dist para o GitHub Pages. */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

let html = readFileSync('dist/index.html', 'utf8');
html = html
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />')
  .replace(
    '</head>',
    `<meta name="description" content="Jogo de festa: um de vocês não foi convidado." />
<meta property="og:title" content="Bicão" /><meta property="og:description" content="Um de vocês não foi convidado." />
<meta property="og:image" content="https://gleidisonjr.github.io/bicao/icon.png" />
<meta name="mobile-web-app-capable" content="yes" /><meta name="apple-mobile-web-app-title" content="Bicão" />
<link rel="apple-touch-icon" href="/bicao/icon.png" />
<style>html,body{background:#0E2B2E;overscroll-behavior:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}#root{height:100dvh}:focus-visible{outline:3px solid #FFC93C;outline-offset:2px}</style></head>`,
  );
writeFileSync('dist/index.html', html);
copyFileSync('assets/icon.png', 'dist/icon.png');
writeFileSync('dist/.nojekyll', '');
// App de página única: cada rota direta precisa do mesmo HTML.
for (const r of ['404', 'online', 'online/room', 'local/setup', 'local/round', 'how', 'words', 'options', 'tv', 'dossie']) {
  if (r.includes('/')) mkdirSync('dist/' + r.split('/')[0], { recursive: true });
  writeFileSync(`dist/${r}.html`, html);
  if (r === 'online') {
    mkdirSync('dist/online', { recursive: true });
    writeFileSync('dist/online/index.html', html);
  }
}
