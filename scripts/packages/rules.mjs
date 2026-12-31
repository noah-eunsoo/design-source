// 패키지 규칙. 파일을 읽지 않는 순수 함수라 일부러 틀린 예시로 확인할 수 있다 (check.test.mjs)
import { KINDS } from './list.mjs';

export const SCOPE = '@noah-eunsoo';
const REGISTRY = 'https://npm.pkg.github.com';
const DEP_FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies'];

/** 코어가 가져다 쓰면 안 되는 것: 프레임워크, 프레임워크용 아이콘, 연결부 패키지 */
export const FRAMEWORK_IMPORT =
  /^(react|react-dom|preact|vue|svelte|lucide-(react|vue|angular).*|@types\/react(-dom)?|@angular\/.+|@noah-eunsoo\/(react|angular)-.+)($|\/)/;

/** JS 코드가 불러오는 외부 패키지 이름 (import · export from · import() · require) */
export function externalImports(code) {
  const found = new Set();
  const pattern = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)(['"])([^'"]+)\1/g;
  for (const [, , id] of code.matchAll(pattern)) if (!/^[./]/.test(id)) found.add(id);
  return [...found];
}

const packageName = (id) =>
  id
    .split('/')
    .slice(0, id.startsWith('@') ? 2 : 1)
    .join('/');

/**
 * 패키지 하나를 검사해 문제 목록을 돌려준다.
 * files: 배포될 파일 경로 목록, read: 그 파일의 내용을 읽는 함수, tokens: 토큰 CSS 변수 이름 목록
 */
export function checkPackage({ kind, name, manifest, files, read, tokens }) {
  const problems = [];
  const need = (ok, text) => ok || problems.push(`${manifest.name}: ${text}`);
  const has = (path) => files.includes(path);

  const expected = `${SCOPE}/${KINDS.includes(kind) ? `${kind}-` : ''}${name}`;
  need(manifest.name === expected, `이름은 ${expected} 이어야 합니다`);
  need(manifest.publishConfig?.registry === REGISTRY, `배포할 곳이 ${REGISTRY} 가 아닙니다`);
  need(manifest.publishConfig?.access === 'restricted', '비공개(restricted)로 배포해야 합니다');

  // exports: 열어 둔 입구가 실제로 있고, src 는 열지 않는다
  const targets = Object.entries(manifest.exports ?? {}).flatMap(([entry, target]) =>
    (typeof target === 'string' ? [target] : Object.values(target)).map((t) => [entry, t]),
  );
  need(targets.length > 0, 'exports 가 없습니다');
  for (const [entry, target] of targets) {
    need(has(target.replace('./', '')), `exports "${entry}" 의 파일이 없습니다: ${target}`);
    need(!/^\.\/src\b/.test(target), `src 를 import할 수 있게 열면 안 됩니다: "${entry}"`);
  }
  for (const file of files)
    need(!/\.(stories|test)\./.test(file), `테스트 · 스토리가 들어 있습니다: ${file}`);

  if (!KINDS.includes(kind)) return problems;

  for (const doc of ['spec.md', 'design.md', 'a11y.md', 'usage.md', 'props.json'])
    need(has(`docs/${doc}`), `문서가 없습니다: docs/${doc}`);
  need(
    files.some((f) => f.startsWith('src/')),
    '원본 소스(src)가 없습니다',
  );

  const declared = new Set(DEP_FIELDS.flatMap((field) => Object.keys(manifest[field] ?? {})));
  const js = files.filter((f) => /^dist\/.*\.js$/.test(f)).map(read);
  const imports = new Set(js.flatMap(externalImports));
  for (const id of imports)
    need(declared.has(packageName(id)), `선언하지 않은 의존성을 씁니다: ${packageName(id)}`);

  if (kind === 'core') {
    for (const dep of declared)
      need(!FRAMEWORK_IMPORT.test(dep), `코어의 의존성에 프레임워크가 있습니다: ${dep}`);
    for (const id of imports)
      need(!FRAMEWORK_IMPORT.test(id), `코어의 빌드 결과가 프레임워크를 씁니다: ${id}`);
    // import 없이 통째로 묶여 들어온 경우
    need(
      !js.some((code) => /react\.(transitional\.)?element/.test(code)),
      '코어에 React 코드가 묶여 있습니다',
    );
    need(!files.some((f) => f.endsWith('.css')), '코어에 CSS가 있습니다');
  }

  if (kind === 'react') {
    const entry = has('dist/index.js') ? read('dist/index.js') : '';
    need(/^(['"])use client\1/.test(entry), `dist/index.js 가 'use client' 로 시작하지 않습니다`);
    need(/import\s*(['"])\.\/index\.css\1/.test(entry), 'dist/index.js 가 CSS를 불러오지 않습니다');
    const css = has('dist/index.css')
      ? read('dist/index.css').replace(/\/\*[\s\S]*?\*\//g, '')
      : '';
    for (const [, cls] of css.matchAll(/\.(-?[A-Za-z_][\w-]*)/g))
      need(
        cls.startsWith(`ds-${name}-`),
        `클래스 이름이 ds-${name}- 로 시작하지 않습니다: .${cls}`,
      );
    for (const [, variable] of css.matchAll(/var\((--ds-[\w-]+)/g))
      need(tokens.has(variable), `없는 토큰을 씁니다: ${variable}`);
  }
  return problems;
}

/** 같은 컴포넌트의 코어와 연결부는 같은 번호여야 한다 */
export function checkVersions(packages) {
  const byName = Map.groupBy(
    packages.filter(({ kind }) => KINDS.includes(kind)),
    ({ name }) => name,
  );
  return [...byName].flatMap(([name, group]) =>
    new Set(group.map(({ manifest }) => manifest.version)).size > 1
      ? [
          `${name}: 버전이 다릅니다 (${group.map(({ manifest }) => `${manifest.name}@${manifest.version}`).join(', ')})`,
        ]
      : [],
  );
}
