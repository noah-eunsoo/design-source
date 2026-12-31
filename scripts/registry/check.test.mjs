// 일부러 틀린 설치형 항목이 "예상한 이유로" 실패하는지 확인한다 (npm run registry:check 에서 함께 실행)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkRegistry } from './rules.mjs';

const ui = {
  name: '@x/react-ui',
  version: '1.1.0',
  dependencies: { icons: '^1.0.0', '@x/tokens': '^1.0.0', other: '^1.0.0' },
};
const components = {
  chip: { 'Chip.tsx': `import { X } from 'icons';`, 'chip.state.ts': '' },
};
const file = (name) => ({
  path: `components/chip/react/src/${name}`,
  target: `~/src/design-system/local/chip/${name}`,
});
const item = (extra) => ({
  name: 'chip',
  dependencies: ['icons@^1.0.0', '@x/react-ui@^1.1.0'],
  files: [file('Chip.tsx'), file('chip.state.ts')],
  docs: 'docs/copy-install.md',
  ...extra,
});

test('올바른 항목은 통과한다', () => assert.deepEqual(checkRegistry([item()], components, ui), []));

for (const [name, extra, reason] of [
  ['파일이 빠짐', { files: [file('Chip.tsx')] }, '빠진 파일'],
  [
    '패키지 자리에 설치',
    { files: [file('Chip.tsx'), { ...file('chip.state.ts'), target: '~/src/x.ts' }] },
    '설치 위치',
  ],
  ['react-ui 의존성이 없음', { dependencies: ['icons@^1.0.0'] }, 'dependencies'],
  ['컴포넌트가 아님', { name: 'tokens' }, '컴포넌트가 아닌'],
])
  test(name, () => {
    const problems = checkRegistry([item(extra)], components, ui);
    assert.equal(problems.length, 1);
    assert.match(problems[0], new RegExp(reason));
  });
