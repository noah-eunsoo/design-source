// 배포하는 패키지 목록: packages/* 와 components/<이름>/<core|react|angular>
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = join(import.meta.dirname, '..', '..');
// 연결부가 코어를 쓰므로 코어를 먼저 빌드한다
export const KINDS = ['core', 'react', 'angular'];

const dirs = (path) =>
  existsSync(path)
    ? readdirSync(path, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort()
    : [];

const read = (dir, extra) => {
  const file = join(ROOT, dir, 'package.json');
  return existsSync(file)
    ? [{ dir, manifest: JSON.parse(readFileSync(file, 'utf8')), ...extra }]
    : [];
};

export function listPackages() {
  const shared = dirs(join(ROOT, 'packages')).flatMap((name) =>
    read(`packages/${name}`, { kind: 'shared', name }),
  );
  const components = KINDS.flatMap((kind) =>
    dirs(join(ROOT, 'components')).flatMap((name) =>
      read(`components/${name}/${kind}`, { kind, name }),
    ),
  );
  return [...shared, ...components].filter(({ manifest }) => !manifest.private);
}
