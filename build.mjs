import fs from 'node:fs';
import path from 'node:path';
import { unzipSync } from 'fflate';

const archivePath = path.resolve('Dapur-Digital-Ngawi-Opsi-2.zip');
const outputDir = path.resolve('dist');
const archivePrefix = 'VERCEL-OPTION2-STATIC-SOURCE/';

if (!fs.existsSync(archivePath)) {
  throw new Error(`Missing site archive: ${archivePath}`);
}

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });
const files = unzipSync(new Uint8Array(fs.readFileSync(archivePath)));
let written = 0;

for (const [archiveName, bytes] of Object.entries(files)) {
  if (!archiveName.startsWith(archivePrefix) || archiveName.endsWith('/')) continue;
  const relativeName = archiveName.slice(archivePrefix.length);
  if (!relativeName || relativeName === 'README-DEPLOY.md' || relativeName === 'vercel.json') continue;

  const normalized = path.posix.normalize(relativeName);
  if (normalized.startsWith('../') || normalized === '..' || path.posix.isAbsolute(normalized)) {
    throw new Error(`Unsafe path in site archive: ${archiveName}`);
  }
  if (!(normalized === 'index.html' || normalized === 'robots.txt' || normalized === 'sitemap.xml' || normalized.startsWith('assets/') || normalized.startsWith('images/'))) {
    continue;
  }

  const destination = path.join(outputDir, ...normalized.split('/'));
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, bytes);
  written += 1;
}

if (!fs.existsSync(path.join(outputDir, 'index.html'))) {
  throw new Error('Build output is missing index.html. Check the ZIP structure.');
}
console.log(`Prepared ${written} static files in dist/.`);
