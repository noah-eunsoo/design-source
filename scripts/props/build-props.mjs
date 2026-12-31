// components/<name>/<name>.props.json → 코드 타입 · 문서 prop 표 생성기
//
// 사용법:
//   npm run props         생성 (덮어쓰기)
//   npm run props:check   형식 검사 + 생성 결과가 커밋된 파일과 같은지 검사 (CI)
//
// 형식: schemas/props.schema.json (검사 코드는 validate.mjs)
//
// 만드는 것:
//   components/<name>/react/src/<name>.props.gen.ts  값 목록 · 타입 · 기본값 (React)
//   components/<name>/usage.md 의 <!-- props:start --> ~ <!-- props:end --> 사이 prop 표
//   docs/guidelines/props.md 의 같은 표시 사이에 전체 속성 목록 (뜻은 schemas/props-names.json)
//
// 규칙 (docs/vision.md "props.json 규칙"):
// - targets 가 figma 인 prop(Figma 전용 상태 등)은 코드 타입에 넣지 않는다.
// - type 이 event 인 prop과 HTML 기본 속성은 생성하지 않는다. 컴포넌트가 React의 HTML 속성 타입에서 받는다.
//   (props.json 에 프레임워크 정보를 넣지 않기 위해서)
// - event 이름은 중립으로 적고(click) 여기서 React 이름(onClick)으로 바꾼다. aria 속성도 같다(ariaDisabled → aria-disabled).
// - slot 은 ReactNode 로 바꾼다.

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import prettier from 'prettier';
import { nameTables, validateNames } from './names.mjs';
import { validateProps } from './validate.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const COMPONENTS = join(ROOT, 'components');
const CHECK = process.argv.includes('--check');
const START = '<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->';
const END = '<!-- props:end -->';

const pascal = (s) => s.replace(/(^|[-_])(\w)/g, (_, __, c) => c.toUpperCase());
const camel = (s) => s.replace(/[-_](\w)/g, (_, c) => c.toUpperCase());
const plural = (s) => (s.endsWith('s') ? s : `${s}s`);
const lit = (v) => JSON.stringify(v);

/** 접근성 속성(ariaDisabled 등)은 HTML 기본 속성이다 */
const isAria = (p) => /^aria[A-Z]/.test(p.name) || p.name in HTML_NAMES;
/** React가 다른 이름으로 받는 HTML 속성 */
const HTML_NAMES = { for: 'htmlFor' };
/** 중립 이름 → React 이름: click → onClick, disabledClick → onDisabledClick, ariaDisabled → aria-disabled */
const reactName = (p) =>
  p.type === 'event'
    ? `on${pascal(p.name)}`
    : p.name in HTML_NAMES
      ? HTML_NAMES[p.name]
      : isAria(p)
        ? `aria-${p.name.slice(4).toLowerCase()}`
        : p.name;

function buildTs(name, data) {
  const C = pascal(name);
  const lines = [
    `// 생성 파일: components/${name}/${name}.props.json → npm run props. 직접 고치지 않는다.`,
    '',
  ];
  const codeProps = data.props.filter(
    (p) => p.targets !== 'figma' && p.type !== 'event' && !isAria(p),
  );
  if (codeProps.some((p) => p.type === 'slot'))
    lines.push(`import type { ReactNode } from 'react';`, '');

  const typeOf = {};
  for (const p of codeProps.filter((p) => p.type === 'enum')) {
    const T = `${C}${pascal(p.name)}`;
    const values = `${camel(name)}${pascal(plural(p.name))}`;
    lines.push(
      `/** ${p.name} 값 목록 */`,
      `export const ${values} = ${lit(p.values)} as const;`,
      `export type ${T} = (typeof ${values})[number];`,
      '',
    );
    typeOf[p.name] = T;
  }
  const tsType = (p) =>
    ({ enum: typeOf[p.name], boolean: 'boolean', string: 'string', slot: 'ReactNode' })[p.type];

  lines.push(
    `/** props.json 의 공통 · 코드 prop. event 와 HTML 속성은 컴포넌트에서 더한다. */`,
    `export interface ${C}BaseProps {`,
  );
  for (const p of codeProps) {
    lines.push(
      `  /** ${p.description ?? ''} */`,
      `  ${p.name}${p.required ? '' : '?'}: ${tsType(p)};`,
    );
  }
  lines.push('}', '');

  const defaults = codeProps.filter((p) => !p.required && p.default != null);
  lines.push(`/** 기본값 */`, `export const ${camel(name)}Defaults = {`);
  for (const p of defaults) lines.push(`  ${p.name}: ${lit(p.default)},`);
  lines.push(`} as const satisfies Partial<${C}BaseProps>;`, '');

  const skipped = data.props.filter(
    (p) => p.targets === 'figma' || p.type === 'event' || isAria(p),
  );
  if (skipped.length)
    lines.push(
      `// 생성하지 않은 prop: ${skipped.map((p) => `${reactName(p)}(${p.type === 'event' ? 'event' : isAria(p) ? 'HTML 속성' : 'figma 전용'})`).join(', ')}`,
    );
  return lines.join('\n') + '\n';
}

function buildTable(data) {
  const esc = (s) => String(s).replace(/\|/g, '\\|');
  const typeLabel = (p) => (p.required ? `${p.type} (필수)` : p.type);
  const def = (p) => (p.required ? '—' : p.default == null ? '—' : `\`${lit(p.default)}\``);
  const rows = data.props.map(
    (p) =>
      `| \`${reactName(p)}\` | ${typeLabel(p)} | ${p.values ? p.values.map((v) => `\`${v}\``).join(' · ') : '—'} | ${def(p)} | ${p.targets} | ${esc(p.description ?? '')} |`,
  );
  return [
    '| prop | 타입 | 값 | 기본값 | 대상 | 설명 |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows,
  ].join('\n');
}

const pretty = async (text, filepath) =>
  prettier.format(text, { ...(await prettier.resolveConfig(filepath)), filepath });

const results = [];
const names = readdirSync(COMPONENTS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();
const problems = [];
const components = [];
for (const name of names) {
  const json = join(COMPONENTS, name, `${name}.props.json`);
  // 파일이 없거나 이름이 틀리면 검사에서 조용히 빠지지 않도록 실패시킨다
  if (!existsSync(json)) {
    problems.push(`${name}: components/${name}/${name}.props.json 이 없습니다`);
    continue;
  }
  const data = JSON.parse(readFileSync(json, 'utf8'));
  problems.push(...validateProps(name, data));
  components.push([name, data]);
}
const { names: glossary } = JSON.parse(
  readFileSync(join(ROOT, 'schemas', 'props-names.json'), 'utf8'),
);
if (!problems.length) problems.push(...validateNames(components, glossary));
if (problems.length) {
  for (const problem of problems) console.error(`✖ ${problem}`);
  process.exit(1);
}
if (CHECK) console.log(`✔ props.json ${components.length}개가 스키마에 맞습니다.`);

for (const [name, data] of components) {
  const tsPath = join(COMPONENTS, name, 'react', 'src', `${name}.props.gen.ts`);
  results.push([tsPath, await pretty(buildTs(name, data), tsPath)]);

  const usagePath = join(COMPONENTS, name, 'usage.md');
  if (existsSync(usagePath)) {
    const usage = readFileSync(usagePath, 'utf8');
    const a = usage.indexOf(START);
    const b = usage.indexOf(END);
    if (a !== -1 && b > a) {
      const next =
        usage.slice(0, a + START.length) + '\n\n' + buildTable(data) + '\n\n' + usage.slice(b);
      results.push([usagePath, await pretty(next, usagePath)]);
    }
  }
}

const listPath = join(ROOT, 'docs', 'guidelines', 'props.md');
const list = readFileSync(listPath, 'utf8');
const [from, to] = [list.indexOf(START), list.indexOf(END)];
if (from === -1 || to < from)
  throw new Error('docs/guidelines/props.md 에 목록을 넣을 표시가 없습니다');
results.push([
  listPath,
  await pretty(
    `${list.slice(0, from + START.length)}\n\n${nameTables(components, glossary, { reactName, pascal })}\n\n${list.slice(to)}`,
    listPath,
  ),
]);

let stale = 0;
for (const [file, content] of results) {
  const current = existsSync(file) ? readFileSync(file, 'utf8') : null;
  const rel = relative(ROOT, file);
  if (CHECK) {
    if (current !== content) {
      stale++;
      console.error(`✖ ${rel} 가 props.json 과 다릅니다. npm run props 로 다시 생성하세요.`);
    }
  } else if (current !== content) {
    writeFileSync(file, content);
    console.log(`✔ ${rel}`);
  }
}
if (CHECK) {
  if (stale) process.exit(1);
  console.log(`✔ 생성 파일 ${results.length}개가 props.json 과 일치합니다.`);
}
