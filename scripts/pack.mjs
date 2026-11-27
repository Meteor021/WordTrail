import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const asar = require('@electron/asar');

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const productName = '词迹 WordTrail';
const outName = `${productName}-win32-x64`;
const dist = path.join(root, 'dist');
const out = path.join(dist, outName);
const runtime = path.join(root, 'node_modules', 'electron', 'dist');
const executableName = process.platform === 'win32' ? 'electron.exe' : 'electron';
const productExecutable = process.platform === 'win32' ? `${productName}.exe` : productName;
const ghName = process.platform === 'win32' ? 'gh.exe' : 'gh';

async function exists(file) {
  return fs.stat(file).then((stat) => stat.isFile(), () => false);
}

async function findOnPath(name) {
  for (const raw of (process.env.PATH || '').split(path.delimiter)) {
    const directory = raw.trim().replace(/^"(.*)"$/, '$1');
    if (!directory) continue;
    const candidate = path.join(directory, name);
    if (await exists(candidate)) return candidate;
    if (process.platform === 'win32') {
      const noExt = path.join(directory, 'gh');
      if (await exists(noExt)) return noExt;
    }
  }
  return null;
}

if (!(await exists(path.join(runtime, executableName)))) {
  console.error('找不到 Electron 运行时。请先运行 npm install。');
  process.exit(1);
}

await fs.mkdir(dist, { recursive: true });
await fs.rm(out, { recursive: true, force: true });
await fs.cp(runtime, out, {
  recursive: true,
  force: true,
  filter: (source) => {
    const rel = path.relative(runtime, source);
    return rel !== path.join('resources', 'default_app.asar') &&
      rel !== path.join('resources', 'app.asar');
  },
});

await fs.rename(path.join(out, executableName), path.join(out, productExecutable));

const staging = path.join(dist, '.app-staging');
await fs.rm(staging, { recursive: true, force: true });
await fs.mkdir(staging, { recursive: true });
const appFiles = [
  'main.js',
  'preload.js',
  'online.js',
  'github-sync.js',
  'review-pronunciation.js',
  'renderer',
  'data',
  'assets',
  'package.json',
  'LICENSE',
  'THIRD_PARTY_NOTICES.md',
  'README.md',
];
for (const name of appFiles) {
  await fs.cp(path.join(root, name), path.join(staging, name), { recursive: true });
}

const resources = path.join(out, 'resources');
await fs.mkdir(resources, { recursive: true });
await asar.createPackage(staging, path.join(resources, 'app.asar'));
await fs.rm(staging, { recursive: true, force: true });

const githubDir = path.join(resources, 'github');
await fs.mkdir(githubDir, { recursive: true });
const githubLicense = path.join(root, 'resources', 'github', 'LICENSE');
await fs.copyFile(githubLicense, path.join(githubDir, 'LICENSE'));

const localGh = path.join(root, 'resources', 'github', ghName);
const gh = (await exists(localGh)) ? localGh : await findOnPath(ghName);
if (gh) {
  await fs.copyFile(gh, path.join(githubDir, ghName));
  console.log(`Bundled GitHub CLI: ${gh}`);
} else {
  console.warn('未找到 gh.exe；便携包将使用 PATH 中的 gh。');
}

await fs.copyFile(path.join(root, 'LICENSE'), path.join(out, 'LICENSE-WordTrail.txt'));
await fs.copyFile(githubLicense, path.join(out, 'LICENSE-GitHubCLI.txt'));
await fs.copyFile(path.join(root, 'THIRD_PARTY_NOTICES.md'), path.join(out, 'THIRD_PARTY_NOTICES.md'));
await fs.copyFile(path.join(root, 'README.md'), path.join(out, 'README.md'));
await fs.copyFile(path.join(root, '使用说明.txt'), path.join(out, '使用说明.txt'));

console.log(`Packed: ${out}`);
console.log(`Executable: ${path.join(out, productExecutable)}`);
