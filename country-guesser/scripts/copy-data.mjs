import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
fs.mkdirSync(distDir, { recursive: true });

for (const filename of [
  'countries.json',
  'catalonia-municipalities.json',
  'catalonia-comarques.json',
  'israel-municipalities.json',
]) {
  const srcPath = path.resolve('src', filename);
  const destPath = path.join(distDir, filename);
  fs.copyFileSync(srcPath, destPath);
}
