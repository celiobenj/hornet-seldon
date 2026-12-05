import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const nextCliPath = path.resolve(process.cwd(), 'node_modules/next/dist/bin/next');

const result = spawnSync(process.execPath, [nextCliPath, 'build'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    GITHUB_PAGES: 'true',
    NEXT_PUBLIC_BASE_PATH: '/hornet-seldon',
  },
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

const outDir = path.resolve(process.cwd(), 'out');
const nojekyllPath = path.join(outDir, '.nojekyll');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(nojekyllPath, '');
console.log('Build estatico gerado em out/ com .nojekyll para /hornet-seldon.');
