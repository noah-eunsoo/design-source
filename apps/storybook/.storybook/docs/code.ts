// 코드 예시 만들기: 스토리의 Code 탭, 문서 페이지의 Playground 와 "전체 예시"가 함께 쓴다.
// 복사하면 그대로 쓸 수 있게 import 줄을 붙이고, 기본값과 같은 prop은 뺀다. npm run code:check 가 타입을 검사한다.
import { Children, isValidElement, type ReactNode } from 'react';
import { propsOf, UI_PACKAGE, type PropSpec } from './source';

export const pascal = (s: string) =>
  s.replace(/(^|[-_])(\w)/g, (_, __, c: string) => c.toUpperCase());

/** 패키지가 내보내는 이름. 빌드하면 함수 이름이 줄어들어서 값으로 찾는다 */
const UI_NAMES = new Map(
  Object.values(
    import.meta.glob<Record<string, unknown>>('../../../../components/*/react/src/index.ts', {
      eager: true,
    }),
  )
    .flatMap((module) => Object.entries(module))
    .filter(([name]) => /^[A-Z]/.test(name))
    .map(([name, value]) => [value, name] as const),
);

const WIDTH = 80;
const indent = (text: string) => text.replace(/^(?=.)/gm, '  ');

function tagOf(type: unknown): string {
  if (typeof type === 'string') return type;
  const own = type as { displayName?: string; name?: string };
  return UI_NAMES.get(type) ?? own.displayName ?? own.name ?? 'Component';
}

/** 화면에 넣은 내용(children)을 줄마다 */
function linesOf(node: ReactNode): string[] {
  return Children.toArray(node).map((child) => {
    if (isValidElement<Record<string, unknown>>(child))
      return element(tagOf(child.type), child.props);
    const text = String(child);
    return /[{}<>\n]|^\s|\s$/.test(text) ? `{${JSON.stringify(text)}}` : text;
  });
}

function attribute(key: string, value: unknown): string {
  if (value === true) return key;
  if (typeof value === 'string')
    return /["\\\n]/.test(value) ? `${key}={${JSON.stringify(value)}}` : `${key}="${value}"`;
  if (typeof value === 'function') return `${key}={() => {}}`;
  if (isValidElement<Record<string, unknown>>(value))
    return `${key}={${element(tagOf(value.type), value.props)}}`;
  return `${key}={${JSON.stringify(value)}}`;
}

function element(
  tag: string,
  { children, ...props }: Record<string, unknown>,
  specs: PropSpec[] = [],
  expressions: Record<string, string> = {},
): string {
  const defaults = new Map(specs.filter((p) => !p.required).map((p) => [p.name, p.default]));
  const attributes = [
    ...Object.entries(expressions).map(([key, code]) => `${key}={${code}}`),
    ...Object.entries(props)
      .filter(([key, value]) => {
        if (value == null || (defaults.has(key) && defaults.get(key) === value)) return false;
        return value !== false || defaults.get(key) === true;
      })
      .map(([key, value]) => attribute(key, value)),
  ];
  const inside = linesOf(children as ReactNode);
  const start = [`<${tag}`, ...attributes].join(' ');
  const oneLine = inside.length ? `${start}>${inside.join('')}</${tag}>` : `${start} />`;
  if (oneLine.length <= WIDTH && !oneLine.includes('\n') && inside.length < 2) return oneLine;
  const wrapped = start.length > WIDTH || start.includes('\n');
  const open = wrapped ? `<${tag}\n${indent(attributes.join('\n'))}\n` : start;
  if (!inside.length) return wrapped ? `${open}/>` : `${open} />`;
  return `${open}>\n${indent(inside.join('\n'))}\n</${tag}>`;
}

/** prop 객체 → JSX. expressions 는 값 대신 그대로 적을 코드다: { open: 'open' } → open={open} */
export const jsxOf = (
  name: string,
  args: Record<string, unknown>,
  props: PropSpec[],
  expressions?: Record<string, string>,
) => element(pascal(name), args, props, expressions);

/** 코드에 쓴 이름의 import 줄을 붙인다: useState → react, 컴포넌트 → 우리 패키지, 나머지 → lucide-react */
export function withImports(code: string): string {
  const unique = (matches: Iterable<RegExpMatchArray>) => [
    ...new Set([...matches].map((m) => m[1] ?? '')),
  ];
  const ui = new Set(UI_NAMES.values());
  const tags = unique(code.matchAll(/<([A-Z]\w*)/g));
  const line = (names: string[], from: string) =>
    names.length ? [`import { ${names.sort().join(', ')} } from '${from}';`] : [];
  const imports = [
    ...line(unique(code.matchAll(/\b(use[A-Z]\w*)\(/g)), 'react'),
    ...line(
      tags.filter((tag) => !ui.has(tag)),
      'lucide-react',
    ),
    ...line(
      tags.filter((tag) => ui.has(tag)),
      UI_PACKAGE.name,
    ),
  ];
  return `${imports.join('\n')}\n\n${code}`;
}

type StoryLike = {
  args?: Record<string, unknown>;
  parameters: Record<string, unknown>;
};
/** 스토리의 parameters.dsCode: 코드 그대로, 또는 지금 값(args)으로 코드를 만드는 함수 */
export type DsCode =
  | string
  | ((
      args: Record<string, unknown>,
      jsx: (args: Record<string, unknown>, expressions?: Record<string, string>) => string,
    ) => string);

/** 스토리 → 복사할 코드. 우리 컴포넌트의 스토리가 아니면 undefined */
export function storyCode({ args = {}, parameters }: StoryLike): string | undefined {
  const name = parameters.dsComponent as string | undefined;
  const dsCode = parameters.dsCode as DsCode | undefined;
  if (typeof dsCode === 'string') return withImports(dsCode);
  if (!name) return undefined;
  const props = propsOf(name)?.props ?? [];
  if (!dsCode) return withImports(jsxOf(name, args, props));
  return withImports(dsCode(args, (more, expressions) => jsxOf(name, more, props, expressions)));
}
