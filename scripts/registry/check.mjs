// npm run registry:check — 설치형 항목이 컴포넌트 소스와 맞는지 검사한다 (이어서 shadcn build 로 형식 검사)
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, filesIn, listComponents, listPackages } from '../packages/list.mjs';
import { checkRegistry } from './rules.mjs';

const { items } = JSON.parse(readFileSync(join(ROOT, 'registry.json'), 'utf8'));
const components = Object.fromEntries(
  listComponents().map((name) => {
    const dir = join(ROOT, 'components', name);
    const read = (folder, prefix) =>
      filesIn(join(dir, folder)).map((file) => [
        `${prefix}${file}`,
        readFileSync(join(dir, folder, file), 'utf8'),
      ]);
    const core = existsSync(join(dir, 'core')) ? read('core', 'core/') : [];
    return [name, Object.fromEntries([...read('react/src', ''), ...core])];
  }),
);
const ui = listPackages().find(({ name }) => name === 'react-ui').manifest;
const problems = checkRegistry(items, components, ui);
for (const problem of problems) console.error(`✖ ${problem}`);
if (problems.length) process.exit(1);
console.log(`✔ 설치형 항목 ${items.map(({ name }) => name).join(', ')}`);
