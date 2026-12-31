// 배포하는 패키지(packages/*)와 react-ui 에 들어가는 컴포넌트(components/*) 목록
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = join(import.meta.dirname, '..', '..');
// 뒤의 것이 앞의 것을 쓰므로 이 순서로 빌드한다. 목록에 없는 패키지는 마지막이다
const ORDER = ['tokens', 'react-ui', 'react-button'];
const rank = (name) => (ORDER.includes(name) ? ORDER.indexOf(name) : ORDER.length);

const dirs = (path) =>
  readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

export function listPackages() {
  return dirs(join(ROOT, 'packages'))
    .filter((name) => existsSync(join(ROOT, 'packages', name, 'package.json')))
    .sort((a, b) => rank(a) - rank(b))
    .map((name) => ({
      name,
      dir: `packages/${name}`,
      manifest: JSON.parse(readFileSync(join(ROOT, 'packages', name, 'package.json'), 'utf8')),
    }))
    .filter(({ manifest }) => !manifest.private);
}

/** React 코드가 있는 컴포넌트의 이름 */
export const listComponents = () =>
  dirs(join(ROOT, 'components')).filter((name) =>
    existsSync(join(ROOT, 'components', name, 'react/src/index.ts')),
  );

/** 폴더 안의 모든 파일 (폴더 기준 경로). 폴더가 없으면 빈 목록 */
export const filesIn = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1))
        .sort()
    : [];
