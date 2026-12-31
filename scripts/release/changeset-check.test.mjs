import assert from 'node:assert/strict';
import { test } from 'node:test';
import { affectedPackages, checkChangesets, parseChangeset } from './changesets.mjs';

const packages = [
  { name: '@x/tokens', dir: 'packages/tokens' },
  { name: '@x/react-button', dir: 'components/button/react' },
  { name: '@x/core-accordion', dir: 'components/accordion/core' },
  { name: '@x/react-accordion', dir: 'components/accordion/react' },
];
const changeset = (name, bump) => `---\n'${name}': ${bump}\n---\n\n설명\n`;
const affected = (...files) => [...affectedPackages(files, packages).keys()];
const check = (files, options = {}) => checkChangesets({ files, packages, added: [], ...options });

test('패키지에 들어가는 변경을 원본의 위치까지 보고 찾는다', () => {
  assert.deepEqual(affected('components/button/react/src/Button.tsx'), ['@x/react-button']);
  assert.deepEqual(affected('components/button/usage.md'), ['@x/react-button']);
  assert.deepEqual(affected('components/accordion/spec.md'), [
    '@x/core-accordion',
    '@x/react-accordion',
  ]);
  assert.deepEqual(affected('components/accordion/core/src/index.ts'), ['@x/core-accordion']);
  assert.deepEqual(affected('tokens/semantic/size.json'), ['@x/tokens']);
  assert.deepEqual(affected('registry/theme/theme.example.css'), ['@x/tokens']);
  assert.equal(affected('scripts/packages/component-build.mjs').length, 3);
});

test('패키지에 들어가지 않는 변경은 기록이 필요 없다', () => {
  const files = [
    'docs/vision.md',
    'CLAUDE.md',
    'components/button/react/stories/Button.stories.tsx',
    'components/button/react/CHANGELOG.md',
    'apps/storybook/package.json',
  ];
  assert.deepEqual(affected(...files), []);
  assert.deepEqual(check(files), []);
});

test('실패해야 함: 기록 없이 코드나 문서를 바꿈', () => {
  assert.match(
    check(['components/button/react/src/Button.tsx'])[0],
    /@x\/react-button 의 변경 기록이 없습니다/,
  );
  assert.match(check(['components/button/usage.md'])[0], /@x\/react-button/);
});

test('실패해야 함: 다른 패키지의 기록만 있음', () => {
  const added = [changeset('@x/tokens', 'minor')];
  assert.match(check(['components/button/react/src/Button.tsx'], { added })[0], /@x\/react-button/);
});

test('실패해야 함: 없는 패키지 이름', () => {
  assert.match(
    check([], { added: [changeset('@x/buton', 'patch')] })[0],
    /없는 패키지가 있습니다: @x\/buton/,
  );
});

test('실패해야 함: 토큰 이름을 지웠는데 major가 아님', () => {
  const removedTokens = ['--ds-color-primary'];
  const files = ['tokens/semantic/color.light.json'];
  assert.match(
    check(files, { removedTokens, added: [changeset('@x/tokens', 'minor')] })[0],
    /major로 올려야 합니다: --ds-color-primary/,
  );
  assert.deepEqual(check(files, { removedTokens, added: [changeset('@x/tokens', 'major')] }), []);
});

test('기록이 있거나, 버전 PR이거나, 빈 기록이면 통과한다', () => {
  const files = ['components/button/react/src/Button.tsx'];
  assert.deepEqual(check(files, { added: [changeset('@x/react-button', 'patch')] }), []);
  assert.deepEqual(check(files, { released: ['@x/react-button'] }), []);
  assert.deepEqual(check(files, { added: ['---\n---\n'] }), []);
});

test('변경 기록의 머리 부분을 읽는다', () => {
  assert.deepEqual(parseChangeset(`---\n"@x/a": major\n'@x/b': patch\n---\n\n"@x/c": major`), {
    '@x/a': 'major',
    '@x/b': 'patch',
  });
});
