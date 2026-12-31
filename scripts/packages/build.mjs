// 컴포넌트 패키지를 순서대로 빌드한다: core → react (토큰은 npm run tokens 가 먼저 만든다)
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT, listPackages } from './list.mjs';

for (const { dir, kind, manifest } of listPackages()) {
  if (kind === 'shared') continue;
  console.log(`\n▶ ${manifest.name}`);
  execFileSync('npm', ['run', '-s', 'build'], { cwd: join(ROOT, dir), stdio: 'inherit' });
}
