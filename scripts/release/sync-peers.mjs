// changeset version 다음에 실행된다 (npm run release:version)
// 이번에 버전이 오르는 컴포넌트가 요구하는 토큰의 최소 버전을 지금 토큰 버전으로 올린다.
// 설치형(registry.json)의 토큰 버전도 같은 값으로 맞춘다 (registry:check 가 둘이 같은지 검사한다)
// Changesets는 범위(^1.0.0)를 벗어날 때만 바꿔서, 새 토큰을 쓰는 컴포넌트가 옛 토큰과 함께 설치될 수 있다.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, listPackages } from '../packages/list.mjs';

const packages = listPackages();
const tokens = packages.find(({ manifest }) => manifest.name.endsWith('/tokens')).manifest;

const registryFile = join(ROOT, 'registry.json');
const registry = JSON.parse(readFileSync(registryFile, 'utf8'));

for (const { dir, kind, name, manifest } of packages) {
  if (!manifest.peerDependencies?.[tokens.name]) continue;
  const before = JSON.parse(
    execFileSync('git', ['show', `HEAD:${dir}/package.json`], { cwd: ROOT, encoding: 'utf8' }),
  );
  if (before.version === manifest.version) continue; // 이번에 배포하지 않는 패키지
  manifest.peerDependencies[tokens.name] = `^${tokens.version}`;
  writeFileSync(join(ROOT, dir, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  const item = kind === 'react' && registry.items.find((entry) => entry.name === name);
  if (item)
    item.dependencies = item.dependencies.map((dep) =>
      dep.startsWith(`${tokens.name}@`) ? `${tokens.name}@^${tokens.version}` : dep,
    );
  console.log(`✔ ${manifest.name}: ${tokens.name} ^${tokens.version}`);
}
writeFileSync(registryFile, `${JSON.stringify(registry, null, 2)}\n`);
