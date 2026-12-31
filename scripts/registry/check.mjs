// npm run registry:check — 설치형 항목이 컴포넌트 소스와 맞는지 검사한다 (이어서 shadcn build 로 형식 검사)
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, listPackages } from '../packages/list.mjs';
import { checkRegistry } from './rules.mjs';

const { items } = JSON.parse(readFileSync(join(ROOT, 'registry.json'), 'utf8'));
const components = Object.fromEntries(
  listPackages()
    .filter(({ kind }) => kind === 'react')
    .map(({ dir, name, manifest }) => [
      name,
      {
        manifest,
        sources: readdirSync(join(ROOT, dir, 'src'), { recursive: true, withFileTypes: true })
          .filter((entry) => entry.isFile())
          .map((entry) =>
            join(entry.parentPath, entry.name).slice(join(ROOT, dir, 'src').length + 1),
          ),
      },
    ]),
);
const problems = checkRegistry(items, components);
for (const problem of problems) console.error(`✖ ${problem}`);
if (problems.length) process.exit(1);
console.log(`✔ 설치형 항목 ${items.map(({ name }) => name).join(', ')}`);
