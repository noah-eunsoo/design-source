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
  if (Array.isArray(value) && value.every((item) => typeof item === 'string'))
    return `${key}={[${value.map((item) => `'${item}'`).join(', ')}]}`;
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

const CSS_STATE: Record<string, string> = {
  hover: 'hover',
  pressed: 'pressed',
  active: 'pressed',
  focus: 'focus',
  'focus-visible': 'focus',
};

type ScreenLine = { group: number; title?: string; code: string; states: string[] };

/** 화면에 그린 우리 컴포넌트를 순서대로 읽는다. 배치용 요소는 건너뛰고 data-code="제목"에서 묶음을 나눈다 */
export function readScreen(screen: ReactNode): ScreenLine[] {
  const ui = new Set(UI_NAMES.values());
  const lines: ScreenLine[] = [];
  let group = 0;
  let title: string | undefined;
  const visit = (node: ReactNode, inherited: string[]) =>
    Children.forEach(node, (child) => {
      if (!isValidElement<Record<string, unknown>>(child)) return;
      const { type, props } = child;
      const { className, ...rest } = props;
      const classes = String(className ?? '').split(' ');
      const states = [
        ...inherited,
        ...classes.flatMap((name) => CSS_STATE[name.replace(/^(state|pseudo)-|-all$/g, '')] ?? []),
      ];
      const tag = tagOf(type);
      if (!ui.has(tag)) {
        if (typeof props['data-code'] === 'string') {
          title = props['data-code'];
          group += 1;
        }
        visit(props.children as ReactNode, states);
        return;
      }
      const kept = classes.filter((name) => name && !/^(state|pseudo)-/.test(name)).join(' ');
      const shown = Object.entries(rest).filter(([, value]) => typeof value !== 'function');
      const code = element(tag, { ...Object.fromEntries(shown), className: kept || undefined });
      lines.push({ group, title, code, states });
    });
  visit(screen, []);
  return lines;
}

/**
 * 화면에 그린 것 → 복사할 코드. 화면과 코드를 따로 적지 않으므로 어긋나지 않는다.
 * - 상태를 흉내 내는 클래스(state-hover, pseudo-hover)와 예시용 빈 함수는 뺀다. 그래서 코드가 같아지는 줄은 한 번만 적는다
 * - 코드가 같은 묶음은 제목을 합친다
 */
export function codeOfScreen(screen: ReactNode): string {
  type Group = { titles: string[]; lines: string[]; states: Set<string> };
  const groups = new Map<number, Group>();
  for (const { group, title, code, states } of readScreen(screen)) {
    const own = groups.get(group) ?? { titles: title ? [title] : [], lines: [], states: new Set() };
    if (!own.lines.includes(code)) own.lines.push(code);
    states.forEach((state) => own.states.add(state));
    groups.set(group, own);
  }

  const merged: Group[] = [];
  for (const group of groups.values()) {
    const same = merged.find(({ lines }) => lines.join('\n') === group.lines.join('\n'));
    if (same) same.titles.push(...group.titles);
    else merged.push(group);
  }
  // CSS 상태는 맨 위에 한 번만 설명한다
  const states = [...new Set(merged.flatMap((group) => [...group.states]))];
  const note = states.length
    ? [`{/* ${states.join(' · ')}: CSS가 처리하는 상태라 따로 넣을 코드가 없다 */}`]
    : [];
  return withImports(
    [
      ...note,
      ...merged.map(({ titles, lines }) =>
        [...(titles.length ? [`{/* ${titles.join(' · ')} */}`] : []), ...lines].join('\n'),
      ),
    ].join('\n\n'),
  );
}

type StoryLike = {
  args?: Record<string, unknown>;
  parameters: Record<string, unknown>;
  globals?: Record<string, unknown>;
  originalStoryFn?: (args: never, context: never) => unknown;
};
/** 문서의 "전체 예시"를 표로 펼칠 수 없는 컴포넌트의 parameters.dsExamples. args 를 적으면 스토리의 dsCode 로, 없으면 화면에서 코드를 만든다 */
export type DocsExample = {
  title: string;
  render: () => ReactNode;
  args?: Record<string, unknown>;
};

/** 스토리의 parameters.dsCode: 코드 그대로, 또는 지금 값(args)으로 코드를 만드는 함수 */
export type DsCode =
  | string
  | ((
      args: Record<string, unknown>,
      jsx: (args: Record<string, unknown>, expressions?: Record<string, string>) => string,
    ) => string);

/**
 * 스토리 → 복사할 코드. 우리 컴포넌트의 스토리가 아니면 undefined
 * - Playground(dsComponent): Controls의 값으로 만든다
 * - 예시(dsScreen): 화면에 그린 것으로 만든다
 * - dsCode 를 적은 스토리: 그 코드. 상태를 기억하거나 배치까지 보여야 하는 예시에 쓴다
 */
export function storyCode(story: StoryLike): string | undefined {
  const { args = {}, parameters, originalStoryFn } = story;
  const name = parameters.dsComponent as string | undefined;
  const dsCode = parameters.dsCode as DsCode | undefined;
  if (typeof dsCode === 'string') return withImports(dsCode);
  if (!dsCode && parameters.dsScreen && originalStoryFn)
    return codeOfScreen(originalStoryFn(args as never, story as never) as ReactNode);
  if (!name) return undefined;
  const props = propsOf(name)?.props ?? [];
  if (!dsCode) return withImports(jsxOf(name, args, props));
  return withImports(dsCode(args, (more, expressions) => jsxOf(name, more, props, expressions)));
}

/** 문서의 예시 하나 → 복사할 코드 */
export const exampleCode = (example: DocsExample, parameters: Record<string, unknown>) =>
  example.args ? storyCode({ args: example.args, parameters }) : codeOfScreen(example.render());
