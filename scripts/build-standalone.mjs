import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const outDir = path.join(root, 'dist-standalone');

execSync('npx vite build', {
  stdio: 'inherit',
  env: { ...process.env, STANDALONE: '1' },
});

const cssPath = path.join(outDir, 'bundle.css');
const jsPath = path.join(outDir, 'bundle.js');

const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
const js = fs.readFileSync(jsPath, 'utf8').replace(/<\/script>/gi, '<\\/script>');

const html = `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mockup Studio — Local Social Chat Maker</title>
    <style>${css}</style>
  </head>
  <body class="bg-[#0B0C0F] text-zinc-100 antialiased selection:bg-indigo-500/30">
    <div id="root"></div>
    <script>${js}</script>
  </body>
</html>
`;

const targetPath = path.join(root, 'MockupStudio.html');
fs.writeFileSync(targetPath, html, 'utf8');
fs.rmSync(outDir, { recursive: true, force: true });

const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Built standalone ${targetPath} (${kb} KB)`);
