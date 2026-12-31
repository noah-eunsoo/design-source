// 패키지를 새 앱에 설치해서 타입 검사와 빌드가 되는지 확인한다.
//
//   PUBLISHED='[{"name":"…","version":"…"}]' node scripts/release/verify-install.mjs   배포한 패키지 (Release CI)
//   node scripts/release/verify-install.mjs --local                                    배포 전 미리 확인 (먼저 npm run build)
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, listComponents, listPackages } from '../packages/list.mjs';

const local = process.argv.includes('--local');
const app = mkdtempSync(join(tmpdir(), 'ds-verify-'));
const run = (command, args, cwd = app) => execFileSync(command, args, { cwd, stdio: 'inherit' });
const packages = listPackages();
const scope = packages[0].manifest.name.split('/')[0];

/** 패키지마다 설치할 버전. 방금 배포한 것은 그 버전, 나머지는 지금 버전 */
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
  // 토큰은 직접 설치하지 않는다. react-ui 와 함께 들어오는지 확인하기 위해서다
  const { [`${scope}/tokens`]: tokens, ...dependencies } = versions();
  console.log('설치할 패키지:', dependencies, '함께 설치되어야 할 토큰:', tokens);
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
      // 배포 전 확인(--local)에서는 아직 없는 버전 대신 방금 묶은 파일을 쓴다
      ...(local && {
        overrides: {
          [`${scope}/tokens`]: tokens,
          [`${scope}/react-ui`]: `$${scope}/react-ui`,
        },
      }),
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
import '${scope}/react-ui/fonts.css';
import '${scope}/react-ui/tokens.css';
import './theme.css';
import './copied';
import * as ui from '${scope}/react-ui';
import { Button as OldButton, type ButtonProps } from '${scope}/react-button'; // 옛 이름도 같은 Button이다
const { Button, IconButton } = ui;
console.log(Object.keys(ui)); // 모든 컴포넌트가 빌드에 들어가게 한다
const props: ButtonProps = { label: '저장', loading: true };
if (OldButton !== Button) throw new Error('react-button 이 다른 Button입니다');
createRoot(document.getElementById('root')!).render(
  <>
    <Button {...props} />
    <IconButton label="추가" icon={<i />} />
  </>,
);
`,
  );
  run('npm', ['install', '--no-audit', '--no-fund']);
  cpSync(
    join(app, 'node_modules', scope, 'react-ui/dist/theme.example.css'),
    join(app, 'src/theme.css'),
  );
  // 이름을 바꿔 복사하는 명령도 서비스처럼 npx 로 실행하고, 결과를 함께 검사하고 빌드한다
  const copy = ['copy', 'accordion', 'ServiceAccordion', '--reason', '설치 시험'];
  run('npx', [`${scope}/react-ui`, ...copy, '--issue', 'https://example.com/issues/1']);
  write(
    'src/copied.ts',
    `import { ServiceAccordion } from './design-system/local/service-accordion';\nconsole.log(ServiceAccordion);`,
  );
  run('npx', ['tsc', '--noEmit']);
  run('npx', ['vite', 'build', '--logLevel', 'warn']);

  const assets = join(app, 'dist/assets');
  const built = readdirSync(assets)
    .filter((file) => /\.(js|css)$/.test(file))
    .map((file) => readFileSync(join(assets, file), 'utf8'))
    .join('\n');
  for (const text of [
    '--ds-color-primary',
    ...listComponents().map((name) => `.ds-${name}-root`),
    'data-ds-state',
    'data-ds-local',
    'Noto Sans KR Variable',
  ])
    if (!built.includes(text)) throw new Error(`빌드 결과에 없습니다: ${text}`);
  console.log('✔ 설치, 타입 검사, 빌드가 됩니다.');
} finally {
  rmSync(app, { recursive: true, force: true });
}
