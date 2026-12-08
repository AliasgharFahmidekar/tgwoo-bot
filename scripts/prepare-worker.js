import { spawnSync } from 'node:child_process';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';

const root = process.cwd();
const bundleDir = resolve(root, 'packages/source-bundle');
const outputDir = resolve(root, 'wordpress-plugin');
const partNames = Array.from({ length: 7 }, (_, index) =>
  `part-${String(index + 1).padStart(2, '0')}.b64`
);

const encodedParts = await Promise.all(
  partNames.map(async (name) => {
    const path = join(bundleDir, name);
    if (!existsSync(path)) {
      throw new Error(`Source bundle part is missing: ${path}`);
    }
    return (await readFile(path, 'utf8')).trim();
  })
);

const encodedArchive = encodedParts.join('');
if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encodedArchive)) {
  throw new Error('Source bundle contains invalid Base64 characters.');
}

const compressed = Buffer.from(encodedArchive, 'base64');
const tarBytes = brotliDecompressSync(compressed);
await mkdir(outputDir, { recursive: true });

const archivePath = join(tmpdir(), `tgwoo-source-${process.pid}.tar`);
try {
  await writeFile(archivePath, tarBytes);
  const extraction = spawnSync('tar', ['-xf', archivePath, '-C', outputDir], {
    cwd: root,
    encoding: 'utf8',
    stdio: 'inherit',
  });

  if (extraction.error) throw extraction.error;
  if (extraction.status !== 0) {
    throw new Error(`tar extraction failed with exit code ${extraction.status}`);
  }
} finally {
  await rm(archivePath, { force: true });
}

const pluginEntry = join(outputDir, 'motoriii-telegram-product-bot', 'motoriii-telegram-product-bot.php');
const workerEntry = join(outputDir, 'motoriii-telegram-product-bot', 'docs', 'worker.js');

if (!existsSync(pluginEntry) || !existsSync(workerEntry)) {
  throw new Error('The extracted plugin or Worker entry point is missing.');
}

console.log('TGWoo source bundle extracted successfully.');
