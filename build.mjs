import fs from 'node:fs';
import path from 'node:path';
import { unzipSync } from 'fflate';

const root = process.cwd();
const outputDir = path.join(root, 'dist');
const archivePath = path.join(root, 'Dapur-Digital-Ngawi-Opsi-2.zip');
const archivePrefix = 'VERCEL-OPTION2-STATIC-SOURCE/';

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });
let written = 0;

function copyRootFile(sourceName, destinationName) {
  const source = path.join(root, sourceName);
  if (!fs.existsSync(source)) throw new Error(`Required source file is missing: ${sourceName}`);
  const destination = path.join(outputDir, destinationName);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
  written += 1;
}

if (fs.existsSync(archivePath)) {
  const entries = unzipSync(new Uint8Array(fs.readFileSync(archivePath)));
  for (const [archiveName, bytes] of Object.entries(entries)) {
    if (!archiveName.startsWith(archivePrefix) || archiveName.endsWith('/')) continue;
    const relativeName = archiveName.slice(archivePrefix.length);
    if (!relativeName || relativeName === 'README-DEPLOY.md' || relativeName === 'vercel.json') continue;
    const normalized = path.posix.normalize(relativeName);
    if (normalized.startsWith('../') || normalized === '..' || path.posix.isAbsolute(normalized)) {
      throw new Error(`Unsafe path in site archive: ${archiveName}`);
    }
    if (!(normalized === 'index.html' || normalized === 'robots.txt' || normalized === 'sitemap.xml' || normalized.startsWith('assets/') || normalized.startsWith('images/'))) continue;
    const destination = path.join(outputDir, ...normalized.split('/'));
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, bytes);
    written += 1;
  }
} else {
  // GitHub upload from a phone may flatten folders. Rebuild the required paths
  // from the option-2 files already present at the repository root.
  for (const name of ['index.html', 'robots.txt', 'sitemap.xml']) copyRootFile(name, name);

  const assetNames = [
    'apple-touch-icon.png', 'catalog.json', 'dm-sans-latin.woff2',
    'favicon-32.png', 'favicon-48.png', 'favicon.svg',
    'instrument-serif-italic.woff2', 'instrument-serif-regular.woff2',
    'logo-mark.png', 'og-cover.jpg', 'site.css', 'site.js',
    'studio-hero-sm.webp', 'studio-hero.webp'
  ];
  for (const name of assetNames) copyRootFile(name, `assets/${name}`);

  const imagePattern = /^(?:0[1-9][ab]?|10)-display-.+\.webp$/i;
  const qrisPattern = /^qris-dapur-digital-ngawi.*\.(?:png|jpe?g)$/i;
  const imageNames = fs.readdirSync(root).filter(name => imagePattern.test(name) || qrisPattern.test(name));
  if (imageNames.length < 24) {
    throw new Error(`Expected the 22 product WebP files and 2 QR files at repository root; found ${imageNames.length}.`);
  }
  for (const name of imageNames) copyRootFile(name, `images/${name}`);
}

if (!fs.existsSync(path.join(outputDir, 'index.html'))) throw new Error('Build output is missing index.html.');
if (!fs.existsSync(path.join(outputDir, 'assets', 'site.css'))) throw new Error('Build output is missing assets/site.css.');
if (!fs.existsSync(path.join(outputDir, 'images', '09-display-super-bundling.webp'))) throw new Error('Build output is missing the new product image tree.');
console.log(`Prepared ${written} static files in dist/.`);
