/**
 * Chạy Vite + API mà không cần `npm` trong PATH (Windows: copy node.exe vào node_modules/.bin).
 * Gọi: node scripts/dev-bootstrap.mjs  — hoặc start.cmd (dùng đường dẫn đầy đủ tới node.exe).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, copyFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadDotenv } from 'dotenv';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
loadDotenv({ path: join(root, '.env') });
loadDotenv({ path: join(root, '.env.local'), override: true });
const bin = join(root, 'node_modules', '.bin');
const nodeGlobalWin = join(process.env.ProgramFiles ?? 'C:\\Program Files', 'nodejs', 'node.exe');

function ensureLocalNodeWin() {
  if (process.platform !== 'win32') return;
  if (!existsSync(nodeGlobalWin)) return;
  const localNode = join(bin, 'node.exe');
  if (!existsSync(localNode)) {
    if (!existsSync(bin)) mkdirSync(bin, { recursive: true });
    copyFileSync(nodeGlobalWin, localNode);
  }
}

ensureLocalNodeWin();

const isWin = process.platform === 'win32';
const viteBin = isWin ? join(bin, 'vite.cmd') : join(bin, 'vite');
const tsxBin = isWin ? join(bin, 'tsx.cmd') : join(bin, 'tsx');
const concurrentlyBin = join(root, 'node_modules', 'concurrently', 'dist', 'bin', 'concurrently.js');

if (!existsSync(concurrentlyBin)) {
  console.error('Thiếu node_modules. Chạy một lần (có Node): npm install');
  console.error('Hoặc: "' + nodeGlobalWin + '" "' + join(process.env.ProgramFiles ?? '', 'nodejs', 'npm.cmd') + '" install');
  process.exit(1);
}

const apiPort = process.env.PORT || '3001';
console.log(
  `[dev-bootstrap] API PORT=${apiPort} — Vite proxy /api → 127.0.0.1:${apiPort} (PostgreSQL: DATABASE_URL trong .env)`
);

const cmdVite = isWin ? `"${viteBin}" --port=3002 --host=0.0.0.0` : `"${viteBin}" --port=3002 --host=0.0.0.0`;
const cmdTsx = isWin ? `"${tsxBin}" watch server/index.ts` : `"${tsxBin}" watch server/index.ts`;

const result = spawnSync(
  process.execPath,
  [concurrentlyBin, '-k', '-n', 'vite,api', '-c', 'blue,magenta', cmdVite, cmdTsx],
  { cwd: root, stdio: 'inherit', env: process.env }
);

process.exit(result.status === null ? 1 : result.status);
