// 일부러 틀린 패키지가 "예상한 이유로" 실패하는지 확인한다 (npm run packages:check 에서 함께 실행)
// 코어가 있는 컴포넌트가 아직 없으므로, 코어의 React 금지 규칙은 여기서 가짜 코어로 확인한다.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ESLint } from 'eslint';
import { ROOT } from './list.mjs';
import {
  COMPONENT_DOCS,
  checkFrameworkFree,
  checkInteraction,
  checkPackage,
  externalImports,
} from './rules.mjs';

const docs = Object.fromEntries(COMPONENT_DOCS.map((f) => [`docs/chip/${f}`, '']));
const make = (name, manifest, contents) => ({
  name,
  components: ['chip'],
  tokens: new Set(['--ds-color-primary']),
  manifest: {
    name: `@noah-eunsoo/${name}`,
    publishConfig: { registry: 'https://npm.pkg.github.com', access: 'restricted' },
    exports: { '.': { types: './dist/index.d.ts', import: './dist/index.js' } },
    ...manifest,
  },
  contents,
});
const run = (pkg, change) => {
  change(pkg);
  const { contents, ...rest } = pkg;
  return checkPackage({
    ...rest,
    files: Object.keys(contents),
    read: (file) => contents[file],
  });
};

const ui = (change = () => {}) =>
  run(
    make(
      'react-ui',
      {
        exports: {
          '.': { types: './dist/index.d.ts', import: './dist/index.js' },
          './*/props.json': './docs/*/props.json',
        },
        peerDependencies: { react: '^18.0.0' },
        dependencies: { '@noah-eunsoo/tokens': '^1.0.0' },
      },
      {
        ...docs,
        'src/chip/index.ts': '',
        'dist/index.js': `export * from './chip/index.js';`,
        'dist/index.d.ts': `export * from './chip/index.js';`,
        'dist/tokens.css': `@import '@noah-eunsoo/tokens/tokens.css';`,
        'dist/fonts.css': `@import '@noah-eunsoo/tokens/fonts.css';`,
        'dist/focus.css': `@import '@noah-eunsoo/tokens/focus.css';`,
        'dist/chip/index.d.ts': '',
        'dist/chip/index.js': `'use client';\nimport './index.css';\nimport { useState } from "react";`,
        'dist/chip/index.css': '.ds-chip-root { color: var(--ds-color-primary); }',
      },
    ),
    change,
  );
const old = (change = () => {}) =>
  run(
    make(
      'react-button',
      {
        deprecated: '@noah-eunsoo/react-ui 를 사용하세요',
        dependencies: { '@noah-eunsoo/react-ui': '^1.0.0' },
      },
      {
        'dist/index.js': `export { Button } from '@noah-eunsoo/react-ui';`,
        'dist/index.d.ts': '',
      },
    ),
    change,
  );

test('올바른 패키지는 통과한다', () => {
  assert.deepEqual(ui(), []);
  assert.deepEqual(old(), []);
});

const js = 'dist/chip/index.js';
const css = 'dist/chip/index.css';
const cases = [
  ['다른 이름', ui, (p) => (p.manifest.name = '@noah-eunsoo/ui'), '이름은 @noah-eunsoo/react-ui'],
  ['공개로 배포', ui, (p) => (p.manifest.publishConfig.access = 'public'), '비공개'],
  [
    'src를 import할 수 있음',
    ui,
    (p) => (p.manifest.exports['./src'] = './src/chip/index.ts'),
    'src 를 import할 수 있게',
  ],
  [
    '없는 파일을 가리키는 입구',
    ui,
    (p) => (p.manifest.exports['./x'] = './dist/x.js'),
    '파일이 없습니다: ./dist/x.js',
  ],
  [
    '컴포넌트마다 여는 입구의 파일이 없음',
    ui,
    (p) => (p.manifest.exports['./*/x.json'] = './docs/*/x.json'),
    '파일이 없습니다: ./docs/chip/x.json',
  ],
  [
    '스토리가 들어감',
    ui,
    (p) => (p.contents['src/chip/A.stories.tsx'] = ''),
    '스토리가 들어 있습니다',
  ],
  [
    '컴포넌트가 입구에서 빠짐',
    ui,
    (p) => (p.contents['dist/index.js'] = ''),
    'chip: dist/index.js 가 내보내지 않습니다',
  ],
  ['타입 빠짐', ui, (p) => delete p.contents['dist/chip/index.d.ts'], 'chip: 타입이 없습니다'],
  ['문서 빠짐', ui, (p) => delete p.contents['docs/chip/usage.md'], '문서가 없습니다: usage.md'],
  [
    '개발 문서 빠짐',
    ui,
    (p) => delete p.contents['docs/chip/development.md'],
    '문서가 없습니다: development.md',
  ],
  ['소스 빠짐', ui, (p) => delete p.contents['src/chip/index.ts'], '원본 소스(src)가 없습니다'],
  [
    '토큰이 함께 설치되지 않음',
    ui,
    (p) => delete p.manifest.dependencies['@noah-eunsoo/tokens'],
    'dependencies 에 없습니다',
  ],
  [
    '토큰 CSS를 직접 담음',
    ui,
    (p) => (p.contents['dist/tokens.css'] = ':root {}'),
    'dist/tokens.css 가 토큰 패키지의 파일을',
  ],
  [
    "입구에 'use client'",
    ui,
    (p) => (p.contents['dist/index.js'] = `'use client';\n${p.contents['dist/index.js']}`),
    "'use client' 를 붙이면 안 됩니다",
  ],
  [
    '선언하지 않은 의존성',
    ui,
    (p) => (p.contents[js] += '\nimport x from "clsx";'),
    '선언하지 않은 의존성을 씁니다: clsx',
  ],
  [
    "'use client' 없음",
    ui,
    (p) => (p.contents[js] = p.contents[js].replace("'use client';\n", '')),
    "'use client' 로 시작하지 않습니다",
  ],
  [
    'CSS를 불러오지 않음',
    ui,
    (p) => (p.contents[js] = p.contents[js].replace("import './index.css';\n", '')),
    'CSS를 불러오지 않습니다',
  ],
  ['겹칠 수 있는 클래스 이름', ui, (p) => (p.contents[css] += '.root {}'), '.root'],
  [
    '없는 토큰',
    ui,
    (p) => (p.contents[css] += '.ds-chip-a { color: var(--ds-color-nope); }'),
    '없는 토큰을 씁니다: --ds-color-nope',
  ],
  ['안내가 없는 옛 패키지', old, (p) => delete p.manifest.deprecated, 'deprecated 에'],
  [
    '옛 패키지가 코드를 따로 가짐',
    old,
    (p) => (p.contents['dist/index.js'] = 'export const Button = () => null;'),
    '만 내보내야 합니다',
  ],
];
for (const [title, base, change, expected] of cases) {
  test(`실패해야 함: ${title}`, () => {
    const problems = base(change);
    assert.ok(
      problems.some((p) => p.includes(expected)),
      `예상: ${expected}\n실제: ${problems.join('\n') || '(통과함)'}`,
    );
  });
}

test('실패해야 함: 코어와 상태 로직이 React · CSS · 연결부를 씀', () => {
  const core = 'components/accordion/core/index.ts';
  const state = 'components/button/react/src/button.state.ts';
  for (const file of [core, state]) {
    for (const bad of [
      `import { useState } from 'react';`,
      `const r = await import("react-dom/client");`,
      `import { Component } from '@angular/core';`,
      `export { Button } from '@noah-eunsoo/react-ui';`,
      `import './a.css';`,
    ])
      assert.equal(checkFrameworkFree(file, bad).length, 1, `${file}: ${bad}`);
    assert.deepEqual(checkFrameworkFree(file, `import { b } from './reactive';`), []);
  }
  assert.equal(checkFrameworkFree(core, `import { x } from '../react/src/x';`).length, 1);
});

test('hover와 포커스 규칙을 어긴 CSS를 찾는다', () => {
  const mouse = '@media (hover: hover) and (pointer: fine)';
  const ring = ".a:focus-visible:not([data-focus-hidden='true']), .a[data-focus-visible='true']";
  for (const good of [
    `${mouse} { .a { color: red; } .a:hover { color: red; } }`,
    `${ring} { outline-color: red; }`,
    '.skip:not(:focus) { top: 0; }',
    ':where(:focus) { outline: none; }',
    '.a:focus-within { color: red; }',
    '/* .a:hover {} */ .b { color: red; }',
  ])
    assert.deepEqual(checkInteraction('a.css', good), [], good);
  for (const [bad, why] of [
    ['.a:hover { color: red; }', ':hover 가'],
    ['@media (hover: hover) { .a:hover { color: red; } }', ':hover 가'],
    [`${mouse} { .b { color: red; } } .a:is(:hover, .c) { color: red; }`, ':hover 가'],
    ['.a:focus { outline: 1px solid; }', ':focus 대신'],
    [".a:focus-visible, .a[data-focus-visible='true'] { color: red; }", ':focus-visible 뒤에'],
    [".a:focus-visible:not([data-focus-hidden='true']) { color: red; }", '함께 쓰지'],
  ]) {
    const problems = checkInteraction('a.css', bad);
    assert.equal(problems.length, 1, `${bad}\n${problems.join('\n')}`);
    assert.ok(problems[0].includes(why), problems[0]);
  }
});

test('여러 방식의 import를 찾는다', () => {
  const code = `import a from 'a'; export * from "b/x"; import('c'); require("d"); import './e.css';`;
  assert.deepEqual(externalImports(code), ['a', 'b/x', 'c', 'd']);
});

test('ESLint: 코어와 *.state.ts 는 프레임워크와 CSS를 import할 수 없다', async () => {
  const eslint = new ESLint({ cwd: ROOT });
  const blocked = async (filePath, code) => {
    const [{ messages }] = await eslint.lintText(code, { filePath });
    return messages.filter((m) => m.ruleId === 'no-restricted-imports').length;
  };
  const coreFile = 'components/accordion/core/index.ts';
  const stateFile = 'components/button/react/src/button.state.ts';
  for (const file of [coreFile, stateFile]) {
    assert.equal(await blocked(file, `import { useState } from 'react';\nexport { useState };`), 1);
    assert.equal(await blocked(file, `import type { FC } from 'react';\nexport type { FC };`), 1);
    assert.equal(await blocked(file, `import './a.css';`), 1);
    assert.equal(await blocked(file, `import { b } from './reactive';\nexport { b };`), 0);
  }
  assert.equal(await blocked(coreFile, `export { Button } from '@noah-eunsoo/react-ui';`), 1);
  // 연결부는 React를 쓸 수 있다
  const reactFile = 'components/button/react/src/Button.tsx';
  assert.equal(
    await blocked(reactFile, `import { useState } from 'react';\nexport { useState };`),
    0,
  );
});
