// 패키지를 새 앱에 설치해서 타입 검사와 빌드가 되는지 확인한다.
//
//   PUBLISHED='[{"name":"…","version":"…"}]' node scripts/release/verify-install.mjs   배포한 패키지 (Release CI)
//   node scripts/release/verify-install.mjs --local                                    배포 전 미리 확인 (먼저 npm run build)
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, listPackages } from '../packages/list.mjs';

const local = process.argv.includes('--local');
const app = mkdtempSync(join(tmpdir(), 'ds-verify-'));
const run = (command, args, cwd = app) => execFileSync(command, args, { cwd, stdio: 'inherit' });
const packages = listPackages();
const scope = packages[0].manifest.name.split('/')[0];

/** 배포하지 않은 패키지는 지금 버전으로, 방금 배포한 것은 그 버전으로 설치한다 */
function versions() {
  if (local) {
    return Object.fromEntries(
      packages.map(({ dir, manifest }) => {
        const [packed] = JSON.parse(
          execFileSync('npm', ['pack', '--json', '--pack-destination', app], {
            cwd: join(ROOT, dir),
            encoding: 'utf8',
          }),
        );
        return [manifest.name, `file:${join(app, packed.filename)}`];
      }),
    );
  }
  const published = JSON.parse(process.env.PUBLISHED || '[]');
  if (!published.length) throw new Error('PUBLISHED 에 배포한 패키지가 없습니다');
  return Object.fromEntries([
    ...packages.map(({ manifest }) => [manifest.name, manifest.version]),
    ...published.map(({ name, version }) => [name, version]),
  ]);
}

try {
  const dependencies = versions();
  console.log('설치할 패키지:', dependencies);
  mkdirSync(join(app, 'src'));
  const write = (file, text) => writeFileSync(join(app, file), text);
  write(
    '.npmrc',
    `${scope}:registry=https://npm.pkg.github.com\n//npm.pkg.github.com/:_authToken=\${NODE_AUTH_TOKEN}\n`,
  );
  write(
    'package.json',
    JSON.stringify({
      name: 'verify',
      private: true,
      type: 'module',
      dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0', ...dependencies },
      devDependencies: {
        '@types/react': '^19.0.0',
        '@types/react-dom': '^19.0.0',
        typescript: '~6.0.3',
        vite: '^8.3.8',
      },
    }),
  );
  write('index.html', '<div id="root"></div><script type="module" src="/src/main.tsx"></script>');
  write(
    'tsconfig.json',
    JSON.stringify({
      compilerOptions: {
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        strict: true,
        noEmit: true,
        types: ['vite/client'],
      },
      include: ['src'],
    }),
  );
  write(
    'src/main.tsx',
    `import { createRoot } from 'react-dom/client';
import '${scope}/tokens/fonts.css';
import '${scope}/tokens/tokens.css';
import { Button } from '${scope}/react-button';
createRoot(document.getElementById('root')!).render(<Button label="저장" loading />);
`,
  );
  run('npm', ['install', '--no-audit', '--no-fund']);
  run('npx', ['tsc', '--noEmit']);
  run('npx', ['vite', 'build', '--logLevel', 'warn']);

  const assets = join(app, 'dist/assets');
  const built = readdirSync(assets)
    .filter((file) => /\.(js|css)$/.test(file))
    .map((file) => readFileSync(join(assets, file), 'utf8'))
    .join('\n');
  for (const text of [
    '--ds-color-primary',
    '.ds-button-root',
    'data-ds-state',
    'Noto Sans KR Variable',
  ])
    if (!built.includes(text)) throw new Error(`빌드 결과에 없습니다: ${text}`);
  console.log('✔ 설치, 타입 검사, 빌드가 됩니다.');
} finally {
  rmSync(app, { recursive: true, force: true });
}
