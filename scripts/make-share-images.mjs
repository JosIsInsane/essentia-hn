// Genera los íconos (iPhone/Android) y la imagen para compartir en redes.
// Uso: node scripts/make-share-images.mjs   (se corre a mano; el resultado va en public/)
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const WINE = '#650f23';
const svg = await readFile('public/favicon.svg');

// Íconos cuadrados sin esquinas transparentes: iOS y Android ponen su propia máscara.
for (const [name, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await sharp(svg, { density: 72 * (size / 64) * 1.2 })
    .resize(size, size)
    .flatten({ background: WINE })
    .png()
    .toFile(`public/${name}`);
}

// Imagen para WhatsApp, Facebook e Instagram: 1200x630 en JPG (no todos aceptan WebP).
await sharp('public/catalogo/pumpkin-white-960.webp')
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/og.jpg');

// Navidad: scripts/og/navidad.html con las fuentes del sitio, fotografiada con Edge o Chrome sin ventana.
const browser = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (browser) {
  const png = resolve('scripts/og/navidad.png');
  execFileSync(browser, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=1',
    '--window-size=1200,630', '--virtual-time-budget=3000', `--screenshot=${png}`, pathToFileURL(resolve('scripts/og/navidad.html')).href,
  ], { stdio: 'ignore' });
  await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toFile('public/og-navidad.jpg');
  await rm(png);
} else {
  console.warn('Sin Edge ni Chrome: no se regeneró public/og-navidad.jpg (usa BROWSER=/ruta/al/navegador).');
}

console.log('Listo: public/apple-touch-icon.png, icon-192.png, icon-512.png, og.jpg, og-navidad.jpg');
