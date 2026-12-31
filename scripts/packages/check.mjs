// npm run packages:check — 빌드한 패키지를 "실제로 배포될 파일" 기준으로 검사한다 (먼저 npm run build)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, listPackages } from './list.mjs';
import { checkPackage, checkVersions } from './rules.mjs';

const tokens = new Set(
  [
    ...readFileSync(join(ROOT, 'registry/tokens/tokens.css'), 'utf8').matchAll(
      /^\s*(--ds-[\w-]+):/gm,
    ),
  ].map(([, name]) => name),
);
const packages = listPackages();
const problems = checkVersions(packages);
for (const pkg of packages) {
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
