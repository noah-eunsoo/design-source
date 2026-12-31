// 버전을 올릴 때(npm run release:version) 우리 패키지끼리의 최소 버전을 지금 버전으로 맞춘다.
// - 이번에 버전이 오르는 react-ui 가 요구하는 토큰 버전. Changesets는 토큰이 함께 오를 때만 바꿔서,
//   새 토큰을 쓰는 컴포넌트가 옛 토큰과 함께 설치될 수 있다
// - 설치형(registry.json)이 요구하는 react-ui 버전 (registry:check 가 같은지 검사한다)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, listPackages } from '../packages/list.mjs';

const packages = Object.fromEntries(listPackages().map((pkg) => [pkg.name, pkg]));
const { tokens, 'react-ui': ui } = packages;
const save = (file, data) => writeFileSync(join(ROOT, file), `${JSON.stringify(data, null, 2)}\n`);

const before = JSON.parse(
  execFileSync('git', ['show', `HEAD:${ui.dir}/package.json`], { cwd: ROOT, encoding: 'utf8' }),
);
if (before.version !== ui.manifest.version) {
  ui.manifest.dependencies[tokens.manifest.name] = `^${tokens.manifest.version}`;
  save(`${ui.dir}/package.json`, ui.manifest);
  console.log(`✔ ${ui.manifest.name}: ${tokens.manifest.name} ^${tokens.manifest.version}`);

  const registry = JSON.parse(readFileSync(join(ROOT, 'registry.json'), 'utf8'));
  for (const item of registry.items)
    item.dependencies = item.dependencies.map((dep) =>
      dep.startsWith(`${ui.manifest.name}@`) ? `${ui.manifest.name}@^${ui.manifest.version}` : dep,
    );
  save('registry.json', registry);
  console.log(`✔ registry.json: ${ui.manifest.name} ^${ui.manifest.version}`);
}
