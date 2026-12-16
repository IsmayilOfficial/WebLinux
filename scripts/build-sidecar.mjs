#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const binariesDir = path.join(rootDir, 'src-tauri', 'binaries');

function detectTargetTriple() {
  try {
    const out = execFileSync('rustc', ['-vV'], { encoding: 'utf8' });
    const match = out.match(/^host:\s*(\S+)$/m);
    if (match?.[1]) return match[1];
  } catch {
    // Fallback to Node platform/arch mapping
  }
  const archMap = { x64: 'x86_64', arm64: 'aarch64' };
  const arch = archMap[process.arch] ?? process.arch;
  if (process.platform === 'win32') return `${arch}-pc-windows-msvc`;
  if (process.platform === 'darwin') return `${arch}-apple-darwin`;
  return `${arch}-unknown-linux-gnu`;
}

const triple = process.env.TAURI_ENV_TARGET_TRIPLE || detectTargetTriple();
const isWindows = triple.includes('windows');
const outFile = path.join(
  binariesDir,
  `weblinux-agent-${triple}${isWindows ? '.exe' : ''}`
);

fs.mkdirSync(binariesDir, { recursive: true });
console.log(`Building weblinux-agent sidecar for target ${triple}...`);
execFileSync('go', ['build', '-o', outFile, './cmd/weblinux-agent'], {
  cwd: backendDir,
  stdio: 'inherit',
  env: {
    ...process.env,
    GOOS: isWindows ? 'windows' : process.platform === 'darwin' ? 'darwin' : 'linux',
    GOARCH: triple.startsWith('aarch64') ? 'arm64' : 'amd64',
  },
});
console.log(`Sidecar built at ${outFile}`);
