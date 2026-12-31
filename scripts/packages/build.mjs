// 패키지를 순서대로 빌드한다: react-ui → react-button (토큰은 npm run tokens 가 먼저 만든다)
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT, listPackages } from './list.mjs';

for (const { dir, name, manifest } of listPackages()) {
  if (name === 'tokens') continue;
  console.log(`\n▶ ${manifest.name}`);
  execFileSync('npm', ['run', '-s', 'build'], { cwd: join(ROOT, dir), stdio: 'inherit' });
}
