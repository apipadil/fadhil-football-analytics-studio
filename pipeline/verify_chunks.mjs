import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.resolve(__dirname, '../dist/assets');
const MAX_CHUNK_BYTES = 500 * 1024; // 500 KiB = 512,000 bytes

if (!fs.existsSync(assetsDir)) {
  throw new Error(`dist/assets directory not found at ${assetsDir}. Run "npm run build" first.`);
}

const jsFiles = fs
  .readdirSync(assetsDir)
  .filter((name) => name.endsWith('.js'))
  .map((name) => {
    const size = fs.statSync(path.join(assetsDir, name)).size;
    return { name, size, kb: Number((size / 1024).toFixed(2)) };
  })
  .sort((a, b) => b.size - a.size);

if (jsFiles.length === 0) {
  throw new Error('No .js chunks found in dist/assets/.');
}

const oversized = jsFiles.filter((f) => f.size >= MAX_CHUNK_BYTES);
if (oversized.length > 0) {
  throw new Error(
    `Chunk budget exceeded (>= 500 KiB): ${oversized.map((f) => `${f.name} (${f.kb} KiB)`).join(', ')}`
  );
}

console.log('CHUNK_BUDGET_PASSED', {
  chunkCount: jsFiles.length,
  largestChunk: jsFiles[0],
  allChunks: jsFiles
});
