// npm run packages:check — 빌드한 패키지를 "실제로 배포될 파일" 기준으로 검사한다 (먼저 npm run build)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, filesIn, listComponents, listPackages } from './list.mjs';
import { checkFrameworkFree, checkInteraction, checkPackage } from './rules.mjs';

const tokens = new Set(
  [
    ...readFileSync(join(ROOT, 'registry/tokens/tokens.css'), 'utf8').matchAll(
      /^\s*(--ds-[\w-]+):/gm,
    ),
  ].map(([, name]) => name),
);
const components = listComponents();
const problems = filesIn(join(ROOT, 'components'))
  .map((file) => `components/${file}`)
  .filter((file) => /\/core\/.*\.ts$|\.state\.ts$/.test(file))
  .flatMap((file) => checkFrameworkFree(file, readFileSync(join(ROOT, file), 'utf8')));
for (const dir of ['components', 'registry', 'apps/docs/src', 'apps/storybook/src'])
  for (const file of filesIn(join(ROOT, dir)).filter((name) => name.endsWith('.css')))
    problems.push(
      ...checkInteraction(`${dir}/${file}`, readFileSync(join(ROOT, dir, file), 'utf8')),
    );
for (const pkg of listPackages()) {
  const cwd = join(ROOT, pkg.dir);
  const [packed] = JSON.parse(
    execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }),
  );
  const files = packed.files.map(({ path }) => path);
  const found = checkPackage({
    ...pkg,
    files,
    components,
    tokens,
    read: (file) => readFileSync(join(cwd, file), 'utf8'),
  });
  problems.push(...found);
  if (!found.length)
    console.log(`✔ ${pkg.manifest.name}@${pkg.manifest.version} (파일 ${files.length}개)`);
}
if (problems.length) {
  for (const problem of problems) console.error(`✖ ${problem}`);
  process.exit(1);
}
