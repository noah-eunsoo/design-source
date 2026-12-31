// Storybook의 Code 탭에 나오는 코드가 복사하면 그대로 쓸 수 있는지 검사한다 (npm run code:check)
// - 화면에 그린 컴포넌트가 코드에 모두 있는지 비교한다
// - 스토리마다 코드를 만들어 임시 폴더에 쓰고, 서비스처럼 @noah-eunsoo/react-ui 를 불러와 타입을 검사한다. 먼저 npm run build
import { execFileSync } from 'node:child_process';
import { globSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.join(ROOT, 'node_modules/.cache/code-check');
const errors = [];
const examples = []; // { id, code }

/**
 * 화면에 그린 컴포넌트와 코드를 비교한다. dsCode 를 직접 적은 예시는 개수가 같아야 한다.
 * 화면에서 만든 코드는 같은 줄을 합치므로, 합치기 전에 읽은 개수(readScreen)로 비교한다
 */
function compare(id, code, story, readScreen) {
  const Screen = () => story.originalStoryFn(story.args, story);
  const html = renderToStaticMarkup(createElement(Screen));
  const screen = count([...html.matchAll(/data-ds="([^"]+)"/g)].map((m) => m[1]));
  const source = story.parameters.dsCode
    ? code
    : readScreen(Screen())
        .map((line) => line.code)
        .join('\n');
  const written = count([...source.matchAll(/<([A-Z]\w*)/g)].map((m) => kebab(m[1])));
  for (const [name, total] of Object.entries(screen))
    if ((written[name] ?? 0) !== total)
      errors.push(
        `${id}: 화면에는 ${name}가 ${total}개인데 코드에는 ${written[name] ?? 0}개입니다`,
      );
}

/** 이름마다 개수: 화면은 data-ds, 코드는 태그 */
const count = (names) =>
  names.reduce((all, name) => ({ ...all, [name]: (all[name] ?? 0) + 1 }), {});
const kebab = (name) => name.replace(/(?!^)([A-Z])/g, '-$1').toLowerCase();

const vite = await createServer({
  root: path.join(ROOT, 'apps/storybook'),
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { exampleCode, readScreen, storyCode } = await vite.ssrLoadModule(
    '/.storybook/docs/code.ts',
  );
  const { propsOf } = await vite.ssrLoadModule('/.storybook/docs/source.ts');
  const files = globSync('components/*/react/stories/*.stories.tsx', { cwd: ROOT })
    .filter((file) => !file.endsWith('.test.stories.tsx'))
    .sort();
  for (const file of files) {
    const { default: meta, ...stories } = await vite.ssrLoadModule(path.join(ROOT, file));
    for (const [name, story] of Object.entries(stories)) {
      const id = `${meta.title.replace('Components/', '')}/${name}`;
      const base = {
        args: { ...meta.args, ...story.args },
        parameters: { ...meta.parameters, ...story.parameters },
        globals: { theme: 'light' },
        originalStoryFn: story.render ?? meta.render,
      };
      const code = storyCode(base);
      if (!code) {
        errors.push(
          `${id}: 코드를 만들 수 없습니다. parameters.dsComponent 나 dsCode 를 확인하세요`,
        );
        continue;
      }
      examples.push({ id, code });
      if (meta.title.endsWith('/예시')) compare(id, code, base, readScreen);
      for (const example of base.parameters.dsExamples ?? [])
        examples.push({
          id: `${id} 전체 예시 ${example.title}`,
          code: exampleCode(example, base.parameters),
        });
      // Playground는 Controls로 고르는 값도 하나씩 바꿔 본다
      if (name !== 'Playground') continue;
      for (const prop of propsOf(meta.parameters.dsComponent)?.props ?? []) {
        if (prop.targets === 'figma' || !(prop.name in (meta.argTypes ?? {}))) continue;
        for (const value of prop.values ?? [])
          examples.push({
            id: `${id} ${prop.name}=${value}`,
            code: storyCode({ ...base, args: { ...base.args, [prop.name]: value } }),
          });
      }
    }
  }
} finally {
  await vite.close();
}

/** 붙여 넣은 모습: 함수는 그대로, JSX는 화면 안에 */
const fileOf = (code) => {
  const [imports, ...rest] = code.split('\n\n');
  const body = rest.join('\n\n');
  return body.startsWith('export ')
    ? code
    : `${imports}\n\nexport const example = (\n  <>\n${body}\n  </>\n);\n`;
};

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
examples.forEach(({ code }, i) => writeFileSync(path.join(OUT, `${i}.tsx`), fileOf(code)));
writeFileSync(
  path.join(OUT, 'tsconfig.json'),
  JSON.stringify({
    extends: path.join(ROOT, 'tsconfig.base.json'),
    compilerOptions: { noEmit: true, jsx: 'react-jsx', types: [] },
    include: ['*.tsx'],
  }),
);
for (const { id, code } of examples)
  if (/function \w*\(\)\s*\{\s*\}|React\.Fragment|\bkey=|<Component\b/.test(code))
    errors.push(`${id}: 복사해서 쓸 수 없는 코드가 있습니다`);
try {
  execFileSync(process.execPath, [
    path.join(ROOT, 'node_modules/typescript/bin/tsc'),
    '-p',
    OUT,
    '--pretty',
    'false',
  ]);
} catch (error) {
  errors.push(
    String(error.stdout)
      .trim()
      .replace(/^\S*?(\d+)\.tsx/gm, (_, i) => examples[i].id),
  );
}

if (errors.length) {
  console.error(`✗ Code 탭의 코드 검사 실패\n${errors.join('\n')}`);
  process.exit(1);
}
console.log(`✓ Code 탭의 코드 ${examples.length}개: import와 타입이 맞습니다`);
