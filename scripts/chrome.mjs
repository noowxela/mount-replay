// Resolve a local Chrome/Chromium and launch flags for Playwright smoke checks.
// CHROME_PATH wins; otherwise PATH names, then the macOS app bundle.
import { existsSync } from 'node:fs';
import { execSync } from 'node:child_process';

export function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  if (process.env.CHROME) return process.env.CHROME;
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    try { return execSync(`command -v ${name}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { /* next */ }
  }
  const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (existsSync(mac)) return mac;
  throw new Error('no Chrome found; set CHROME_PATH');
}

export function chromeArgs() {
  if (process.platform === 'darwin') return ['--ignore-gpu-blocklist', '--use-angle=metal'];
  return ['--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'];
}
