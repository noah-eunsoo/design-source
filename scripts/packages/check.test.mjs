// 일부러 틀린 패키지가 "예상한 이유로" 실패하는지 확인한다 (npm run packages:check 에서 함께 실행)
// 코어 패키지가 아직 없으므로, 코어의 React 금지 규칙은 여기서 가짜 코어로 확인한다.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ESLint } from 'eslint';
import { ROOT } from './list.mjs';
import { checkPackage, checkVersions, externalImports } from './rules.mjs';

const docs = Object.fromEntries(
  ['spec.md', 'design.md', 'a11y.md', 'usage.md', 'props.json'].map((f) => [`docs/${f}`, '']),
);
const make = (kind, extra) => ({
  kind,
  name: 'accordion',
  tokens: new Set(['--ds-color-primary']),
  manifest: {
    name: `@noah-eunsoo/${kind}-accordion`,
    version: '1.0.0',
    publishConfig: { registry: 'https://npm.pkg.github.com', access: 'restricted' },
    exports: { '.': { types: './dist/index.d.ts', import: './dist/index.js' } },
    ...extra.manifest,
  },
  contents: { ...docs, 'src/index.ts': '', 'dist/index.d.ts': '', ...extra.contents },
});
const run = ({ contents, ...pkg }) =>
  checkPackage({ ...pkg, files: Object.keys(contents), read: (file) => contents[file] });

const core = (change = () => {}) => {
  const pkg = make('core', {
    contents: { 'dist/index.js': 'export const createAccordion = () => ({});' },
  });
  change(pkg);
  return run(pkg);
};
const react = (change = () => {}) => {
  const pkg = make('react', {
    manifest: {
      peerDependencies: { react: '^18.0.0' },
      dependencies: { '@noah-eunsoo/core-accordion': '^1.0.0' },
    },
    contents: {
      'dist/index.js': `'use client';\nimport './index.css';\nimport { useState } from "react";\nimport { createAccordion } from "@noah-eunsoo/core-accordion";`,
      'dist/index.css': '.ds-accordion-root { color: var(--ds-color-primary); }',
    },
  });
  change(pkg);
  return run(pkg);
};

test('올바른 코어와 연결부는 통과한다', () => {
  assert.deepEqual(core(), []);
  assert.deepEqual(react(), []);
});

const js = 'dist/index.js';
const cases = [
  [
    '코어 의존성에 React',
    core,
    (p) => (p.manifest.dependencies = { react: '^19.0.0' }),
    '의존성에 프레임워크가 있습니다: react',
  ],
  [
    '코어 peer 의존성에 Angular',
    core,
    (p) => (p.manifest.peerDependencies = { '@angular/core': '^20.0.0' }),
    '프레임워크가 있습니다: @angular/core',
  ],
  [
    '코어가 연결부를 씀',
    core,
    (p) => (p.manifest.dependencies = { '@noah-eunsoo/react-button': '^1.0.0' }),
    '프레임워크가 있습니다: @noah-eunsoo/react-button',
  ],
  [
    '코어 결과가 React를 import',
    core,
    (p) => (p.contents[js] = 'import { useState } from "react";'),
    '빌드 결과가 프레임워크를 씁니다: react',
  ],
  [
    '코어 결과가 React를 나중에 불러옴',
    core,
    (p) => (p.contents[js] = 'const r = await import("react-dom/client");'),
    '빌드 결과가 프레임워크를 씁니다: react-dom/client',
  ],
  [
    '코어에 React가 통째로 묶임',
    core,
    (p) => (p.contents[js] = 'var t = Symbol.for("react.transitional.element");'),
    'React 코드가 묶여',
  ],
  ['코어에 CSS', core, (p) => (p.contents['dist/index.css'] = ''), '코어에 CSS'],
  [
    '이름에 프레임워크 없음',
    react,
    (p) => (p.manifest.name = '@noah-eunsoo/accordion'),
    '이름은 @noah-eunsoo/react-accordion',
  ],
  ['공개로 배포', react, (p) => (p.manifest.publishConfig.access = 'public'), '비공개'],
  [
    'src를 import할 수 있음',
    react,
    (p) => (p.manifest.exports['./src'] = './src/index.ts'),
    'src 를 import할 수 있게',
  ],
  [
    '없는 파일을 가리키는 입구',
    react,
    (p) => (p.manifest.exports['./x'] = './dist/x.js'),
    '파일이 없습니다: ./dist/x.js',
  ],
  [
    '스토리가 들어감',
    react,
    (p) => (p.contents['src/A.stories.tsx'] = ''),
    '스토리가 들어 있습니다',
  ],
  ['문서 빠짐', react, (p) => delete p.contents['docs/usage.md'], '문서가 없습니다: docs/usage.md'],
  [
    '선언하지 않은 의존성',
    react,
    (p) => (p.contents[js] += '\nimport x from "clsx";'),
    '선언하지 않은 의존성을 씁니다: clsx',
  ],
  [
    "'use client' 없음",
    react,
    (p) => (p.contents[js] = p.contents[js].replace("'use client';\n", '')),
    'use client',
  ],
  [
    'CSS를 불러오지 않음',
    react,
    (p) => (p.contents[js] = p.contents[js].replace("import './index.css';\n", '')),
    'CSS를 불러오지 않습니다',
  ],
  ['겹칠 수 있는 클래스 이름', react, (p) => (p.contents['dist/index.css'] += '.root {}'), '.root'],
  [
    '없는 토큰',
    react,
    (p) => (p.contents['dist/index.css'] += '.ds-accordion-a { color: var(--ds-color-nope); }'),
    '없는 토큰을 씁니다: --ds-color-nope',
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

test('실패해야 함: 코어와 연결부의 버전이 다름', () => {
  const pkg = (kind, version) => ({ kind, name: 'accordion', manifest: { name: kind, version } });
  assert.deepEqual(checkVersions([pkg('core', '1.2.0'), pkg('react', '1.2.0')]), []);
  assert.equal(checkVersions([pkg('core', '1.2.0'), pkg('react', '1.1.0')]).length, 1);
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
  const coreFile = 'components/accordion/core/src/index.ts';
  const stateFile = 'components/button/react/src/button.state.ts';
  for (const file of [coreFile, stateFile]) {
    assert.equal(await blocked(file, `import { useState } from 'react';\nexport { useState };`), 1);
    assert.equal(await blocked(file, `import type { FC } from 'react';\nexport type { FC };`), 1);
    assert.equal(await blocked(file, `import './a.css';`), 1);
    assert.equal(await blocked(file, `import { b } from './reactive';\nexport { b };`), 0);
  }
  assert.equal(await blocked(coreFile, `export { Button } from '@noah-eunsoo/react-button';`), 1);
  // 연결부는 React를 쓸 수 있다
  const reactFile = 'components/button/react/src/Button.tsx';
  assert.equal(
    await blocked(reactFile, `import { useState } from 'react';\nexport { useState };`),
    0,
  );
});
