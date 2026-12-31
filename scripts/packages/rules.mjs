// 패키지 규칙. 파일을 읽지 않는 순수 함수라 일부러 틀린 예시로 확인할 수 있다 (check.test.mjs)
import { posix } from 'node:path';

/** 컴포넌트마다 패키지에 들어가야 하는 문서 (docs/<이름>/) */
export const COMPONENT_DOCS = [
  'spec.md',
  'design.md',
  'a11y.md',
  'usage.md',
  'development.md',
  'publishing.md',
  'props.json',
];

export const SCOPE = '@noah-eunsoo';
const REGISTRY = 'https://npm.pkg.github.com';
const DEP_FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies'];
const REACT_UI = `${SCOPE}/react-ui`;
const TOKENS = `${SCOPE}/tokens`;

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
 * files: 배포될 파일 경로 목록, read: 그 파일의 내용을 읽는 함수
 * components: 저장소에 있는 React 컴포넌트 이름, tokens: 토큰 CSS 변수 이름 목록
 */
export function checkPackage({ name, manifest, files, read, components = [], tokens }) {
  const problems = [];
  const need = (ok, text) => ok || problems.push(`${manifest.name}: ${text}`);
  const has = (path) => files.includes(path);
  const text = (path) => (has(path) ? read(path) : '');

  need(manifest.name === `${SCOPE}/${name}`, `이름은 ${SCOPE}/${name} 이어야 합니다`);
  need(manifest.publishConfig?.registry === REGISTRY, `배포할 곳이 ${REGISTRY} 가 아닙니다`);
  need(manifest.publishConfig?.access === 'restricted', '비공개(restricted)로 배포해야 합니다');

  // exports: 열어 둔 입구가 실제로 있고, src 는 열지 않는다. "*" 자리에는 컴포넌트 이름이 들어간다
  const targets = Object.entries(manifest.exports ?? {})
    .flatMap(([entry, target]) =>
      (typeof target === 'string' ? [target] : Object.values(target)).map((t) => [entry, t]),
    )
    .flatMap(([entry, target]) =>
      target.includes('*')
        ? components.map((component) => [entry, target.replace('*', component)])
        : [[entry, target]],
    );
  need(targets.length > 0, 'exports 가 없습니다');
  for (const [entry, target] of targets) {
    need(has(target.replace('./', '')), `exports "${entry}" 의 파일이 없습니다: ${target}`);
    need(!/^\.\/src\b/.test(target), `src 를 import할 수 있게 열면 안 됩니다: "${entry}"`);
  }
  for (const file of files)
    need(!/\.(stories|test)\./.test(file), `테스트 · 스토리가 들어 있습니다: ${file}`);

  const declared = new Set(DEP_FIELDS.flatMap((field) => Object.keys(manifest[field] ?? {})));
  const imports = new Set(
    files
      .filter((f) => /^dist\/.*\.js$/.test(f))
      .map(read)
      .flatMap(externalImports),
  );
  for (const id of imports)
    need(declared.has(packageName(id)), `선언하지 않은 의존성을 씁니다: ${packageName(id)}`);

  if (name === 'react-ui') {
    // 서비스가 react-ui 하나만 설치해도 토큰이 함께 들어와야 한다
    need(manifest.dependencies?.[TOKENS], `${TOKENS} 가 dependencies 에 없습니다`);
    for (const css of ['tokens.css', 'fonts.css', 'focus.css'])
      need(
        text(`dist/${css}`).includes(`'${TOKENS}/${css}'`),
        `dist/${css} 가 토큰 패키지의 파일을 불러오지 않습니다`,
      );
    const entry = text('dist/index.js');
    // Next.js 는 'use client' 파일의 export * 를 막는다. 'use client' 는 컴포넌트마다 붙인다
    need(!/use client/.test(entry), `dist/index.js 에 'use client' 를 붙이면 안 됩니다`);
    for (const component of components) {
      const at = (path) => `${component}: ${path}`;
      for (const file of ['index.js', 'index.d.ts'])
        need(
          text(`dist/${file}`).includes(`'./${component}/index.js'`),
          at(`dist/${file} 가 내보내지 않습니다`),
        );
      need(has(`dist/${component}/index.d.ts`), at('타입이 없습니다'));
      for (const doc of COMPONENT_DOCS)
        need(has(`docs/${component}/${doc}`), at(`문서가 없습니다: ${doc}`));
      need(
        files.some((f) => f.startsWith(`src/${component}/`)),
        at('원본 소스(src)가 없습니다'),
      );
      const code = text(`dist/${component}/index.js`);
      need(/^(['"])use client\1/.test(code), at(`index.js 가 'use client' 로 시작하지 않습니다`));
      need(/import\s*(['"])\.\/index\.css\1/.test(code), at('index.js 가 CSS를 불러오지 않습니다'));
      const css = text(`dist/${component}/index.css`).replace(/\/\*[\s\S]*?\*\//g, '');
      for (const [, cls] of css.matchAll(/\.(-?[A-Za-z_][\w-]*)/g))
        need(
          cls.startsWith(`ds-${component}-`),
          at(`클래스 이름이 ds-${component}- 로 시작하지 않습니다: .${cls}`),
        );
      for (const [, variable] of css.matchAll(/var\((--ds-[\w-]+)/g))
        need(tokens.has(variable), at(`없는 토큰을 씁니다: ${variable}`));
    }
  }

  if (name === 'react-button') {
    // 더 이상 쓰지 않는 패키지: 안내가 있고, 코드를 따로 갖지 않는다
    need(manifest.deprecated?.includes(REACT_UI), `deprecated 에 ${REACT_UI} 안내가 없습니다`);
    need(
      [...imports].join() === REACT_UI,
      `${REACT_UI} 만 내보내야 합니다 (실제: ${[...imports].join(', ')})`,
    );
  }
  return problems;
}

/**
 * 코어(components/<이름>/core/)와 *.state.ts 는 화면 도구를 쓰지 않는다. react-ui 에 묶여 나가므로 소스로 검사한다.
 * file: 저장소 기준 경로, code: 내용
 */
export function checkFrameworkFree(file, code) {
  const problems = externalImports(code)
    .filter((id) => FRAMEWORK_IMPORT.test(id))
    .map((id) => `${file}: 코어와 상태 로직이 프레임워크를 씁니다: ${id}`);
  const core = /^components\/[^/]+\/core(?=\/)/.exec(file)?.[0];
  for (const [, , id] of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.[^'"]+)\1/g)) {
    if (/\.css$/.test(id)) problems.push(`${file}: 코어와 상태 로직이 CSS를 불러옵니다: ${id}`);
    if (core && !posix.join(posix.dirname(file), id).startsWith(`${core}/`))
      problems.push(`${file}: 코어가 코어 폴더 밖을 가져다 씁니다: ${id}`);
  }
  return problems;
}

/**
 * hover 와 포커스 규칙(docs/guidelines/common.md "hover와 포커스")을 CSS 소스로 검사한다.
 * file: 저장소 기준 경로, code: 내용
 */
export function checkInteraction(file, code) {
  const problems = [];
  const css = code.replace(/\/\*[\s\S]*?\*\//g, '');
  const parents = [];
  for (const [, head, end, at] of [...css.matchAll(/([^{};]*)([{};])/g)].map((m) => [
    ...m,
    m.index + m[0].length,
  ])) {
    if (end === '}') parents.pop();
    if (end !== '{') continue;
    const selector = head.trim().replace(/\s+/g, ' ');
    parents.push(selector);
    if (selector.startsWith('@')) continue;
    const bad = (why) => problems.push(`${file}: ${why}: ${selector}`);
    if (
      /:hover(?![-\w])/.test(selector) &&
      !parents.some((p) => /^@media .*\(hover: ?hover\) and \(pointer: ?fine\)$/.test(p))
    )
      bad(':hover 가 @media (hover: hover) and (pointer: fine) 밖에 있습니다');
    // 숨기는 용도의 :not(:focus) 와, 라인을 지우기만 하는 규칙은 된다
    const body = css.slice(at, css.indexOf('}', at)).trim();
    if (
      /:focus(?![-\w])/.test(selector.replaceAll(':not(:focus)', '')) &&
      !/^outline: ?none;?$/.test(body)
    )
      bad(':focus 대신 :focus-visible 을 씁니다');
    if (/:focus-visible(?!:not\(\[data-focus-hidden='true'\]\))/.test(selector))
      bad(":focus-visible 뒤에 :not([data-focus-hidden='true']) 가 없습니다");
    if (/:focus-visible/.test(selector) && !selector.includes("[data-focus-visible='true']"))
      bad("[data-focus-visible='true'] 를 함께 쓰지 않았습니다");
  }
  return problems;
}
