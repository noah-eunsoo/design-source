// 새 컴포넌트용 공용 생성기: 컴포넌트마다 "그림"만 적으면 목록 · 비교 · 사용 예시 화면과 검사가 함께 나온다.
// Button과 IconButton은 button.mjs · icon-button.mjs의 방법을 그대로 쓴다.
//
// 그림의 표시는 tree.mjs와 같고, 컴포넌트 안에서만 쓰는 것이 더 있다:
// px · py 좌우 · 위아래 여백 · pt · pb 위 · 아래 여백이 다를 때 · up 위아래로 뒤집은 아이콘 · bw 테두리 두께(bd와 함께) · bl 테두리가 자리를 차지함(코드가 border로 그린 상자. 그림자로 그린 입력칸은 넣지 않음) · z 아이콘 크기(변수 이름 또는 숫자) · ring 라인(r: 모서리) · op 투명도
// t 글자를 바꾸는 속성 이름 · v 보이기를 켜고 끄는 속성 이름 · hh 높이 변수(size/…) · ww 너비 변수
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { codeBlocks } from './docs.mjs';
import {
  WIDTH,
  box,
  button,
  caption,
  card,
  heading,
  iconButton,
  line,
  screen,
  screenX,
  text,
} from './tree.mjs';
import { attributes, usageError } from './usage.mjs';

const first = (p) => [p.default, ...p.values.filter((v) => v !== p.default)];
const product = (axes) =>
  axes.reduce(
    (all, [n, values]) => all.flatMap((o) => values.map((v) => ({ ...o, [n]: v }))),
    [{}],
  );
const kebab = (name) => name.replace(/([a-z])([A-Z\d])/g, (_, a, b) => `${a}-${b}`).toLowerCase();

const rowKey = (o, name) => Object.values(o).join(' · ') || name;
/** 목록: 이름표만 그린다. 컴포넌트 묶음은 실행할 때 이 위에 올린다 */
export function listOf({ name, values, cell, row }) {
  const cols = values.at(-1)[1];
  const heads = values.slice(0, -1);
  const count = values.map(([n, v]) => `${n} ${v.length}`).join(' × ');
  const total = values.reduce((n, [, v]) => n * v.length, 1);
  return {
    ...screen(
      '컴포넌트',
      screenX(0),
      `${name} 컴포넌트`,
      `${count} = ${total}개. 필요한 것을 찾아 쓰는 곳입니다.`,
      [
        card('목록', [
          box({ d: 'h', a: 1, w: 'fill', h: 40, n: '머리글' }, [
            caption(heads.map(([n]) => n).join(' · ') || ' ', 200),
            ...cols.map((c) => caption(c, cell)),
          ]),
          ...product(heads).flatMap((r) => [
            line(),
            box({ d: 'h', a: 1, w: 'fill', h: row, n: rowKey(r, name) }, [
              caption(rowKey(r, name), 200),
            ]),
          ]),
        ]),
      ],
    ),
    list: name,
  };
}
/** 비교: 모든 Variant를 인스턴스로, 라이트와 다크로 */
export function comparisonOf({ name, values, cell }) {
  const [col, cols] = values.at(-1);
  const grid = card(
    'States',
    [
      box({ d: 'h' }, [caption(' ', 200), ...cols.map((c) => caption(c, cell))]),
      line(),
      ...product(values.slice(0, -1)).map((r) =>
        box({ d: 'h', a: 1 }, [
          caption(rowKey(r, name), 200),
          ...cols.map((c) => box({ d: 'h', w: cell }, [{ b: { ...r, [col]: c }, m: name }])),
        ]),
      ),
    ],
    { g: 'lg' },
  );
  const about = '같은 컴포넌트를 라이트와 다크로 둡니다. Storybook의 States와 대조하는 곳입니다.';
  return screen('비교', screenX(1), `${name} 비교`, about, [{ both: grid, stack: true }]);
}
/** 입력칸의 상태 표(input · textarea · select의 design.md): [배경, 글자, 테두리, 두께] */
export const FIELD = {
  default: ['default', 'subtle', 'border/strong'],
  hover: ['default', 'subtle', 'border/strong'],
  focus: ['default', 'subtle', 'border/strong'],
  filled: ['default', 'default', 'border/strong'],
  invalid: ['default', 'default', 'status/danger', 'strong'],
  readOnly: ['subtle', 'default', 'border/default'],
  disabled: ['disabled', 'disabled', 'border/disabled'],
};
/** 사용 예시: 카드 높이가 많이 달라서 줄을 맞추지 않고 세 열에 번갈아 쌓는다 */
export function usageScreenOf(name, examples) {
  const cards = examples.map(([title, shown, code]) =>
    card(
      title,
      [
        text(title, { s: 'label/lg', c: 'text/default' }),
        box(
          {
            d: 'v',
            g: 'sm',
            p: 'lg',
            w: 'fill',
            bd: 'border/default',
            r: 'control',
            n: '미리보기',
          },
          shown,
        ),
        text(code, { s: 'body/sm', c: 'text/default', w: 'fill' }),
      ],
      { g: 'md' },
    ),
  );
  const about = 'usage.md의 코드 예시를 그린 화면입니다. 설명은 오른쪽의 usage.md 문서에 있습니다.';
  return screen('사용 예시', screenX(2), `${name} 사용 예시`, about, [
    box(
      { d: 'h', g: 'lg', w: 'fill', n: '예시' },
      [0, 1, 2].map((c) =>
        box(
          { d: 'v', g: 'lg', w: 'fill', n: `열 ${c + 1}` },
          cards.filter((_, i) => i % 3 === c),
        ),
      ),
    ),
  ]);
}
/** Figma에서 실행할 코드에 함께 넣는 함수들. draw는 이것과 자기 인자만 쓴다 */
export const HELPERS = () =>
  Object.entries({
    text,
    box,
    heading,
    caption,
    line,
    screenX,
    screen,
    card,
    ring,
    icon,
    product,
    rowKey,
  })
    .map(([n, f]) => `const ${n} = ${f};`)
    .concat(
      `const WIDTH = ${WIDTH};`,
      `const FIELD = ${JSON.stringify(FIELD)};`,
      `${listOf}`,
      `${comparisonOf}`,
      `${usageScreenOf}`,
    )
    .join('\n')
    // 줄바꿈과 들여쓰기만 줄인다(한 번에 보낼 수 있는 글자 수가 정해져 있다)
    .replace(/\n\s*/g, ' ');

/** 다른 컴포넌트의 예시에도 나올 수 있어서 이름으로 찾아 둔다 */
const READERS = {
  Button: (a) =>
    button(
      { ...(a.variant && { variant: a.variant }), ...(a.size && { size: a.size }) },
      a.label,
      a.iconStart ? 'start' : null,
    ),
  IconButton: (a) =>
    iconButton(
      { ...(a.variant && { variant: a.variant }), ...(a.size && { size: a.size }) },
      kebab(a.icon.match(/^<(\w+)/)[1]),
    ),
  Accordion: (a, kids) => {
    const open = [...(a.defaultOpenItems ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
    return box(
      { d: 'v', w: 'fill', n: 'Accordion' },
      kids.map(({ item, ...k }) =>
        open.includes(item.itemId)
          ? {
              ...k,
              w: 'fill',
              b: { ...k.b, expanded: 'expanded' },
              t: { ...k.t, content: item.content },
            }
          : { ...k, w: 'fill' },
      ),
    );
  },
};

/**
 * id: components/ 의 폴더, name: 컴포넌트 이름, axes: Variant로 만들 prop 이름(마지막이 열)
 * draw(값): Variant 하나의 그림, cell: 목록에서 한 칸의 너비, row: 줄의 높이
 * read(속성, 자식): usage.md의 태그 → { b: Variant, t: 글자와 켜고 끄는 속성, w } 또는 화면 상자
 * part: 한 폴더에 컴포넌트가 둘일 때 props.json의 parts에서 쓸 이름
 */
export function kit({ id, name, axes, draw, cell, row = 72, read, bools = {}, part }) {
  const json = JSON.parse(readFileSync(`components/${id}/${id}.props.json`, 'utf8'));
  const { props } = part ? json.parts.find((p) => p.component === part) : json;
  const prop = (n) => {
    const found = props.find((p) => p.name === n);
    if (!found) throw new Error(`${id}: props.json에 ${n}이 없습니다`);
    return found;
  };
  const values = axes.map((n) => [n, first(prop(n))]);
  const variants = product(values).map((v) => ({ v, tree: draw(v) }));
  const texts = Object.fromEntries(
    props
      .filter((p) => p.targets !== 'code' && p.type === 'string')
      .map((p) => [p.name, p.default]),
  );
  const flags = Object.fromEntries(
    props
      .filter((p) => p.targets !== 'code' && p.type === 'boolean')
      .map((p) => [p.name, bools[p.name] ?? p.default]),
  );
  const figma = props.filter((p) => p.targets !== 'code' && p.type !== 'slot').map((p) => p.name);
  const made = [...axes, ...Object.keys(texts), ...Object.keys(flags)];
  if ([...figma].sort().join() !== [...made].sort().join())
    throw new Error(`${id}: Figma 속성이 props.json과 다릅니다 (${figma} / ${made})`);

  const instance = (b, t, w) => ({ b, m: name, ...(t && { t }), ...(w && { w }) });
  READERS[name] = (a, kids) => {
    const r = read(a, kids);
    if (!r.b) return r;
    const made = instance(r.b, r.t, r.w);
    // 접힌 항목에는 내용의 글자가 없다. 펼칠지는 Accordion이 정하므로 그때까지 들고 있는다
    return r.content ? { ...made, item: { itemId: r.itemId, content: r.content } } : made;
  };
  return { id, name, draw, values, cell, row, variants, axes, texts, flags };
}

// ── usage.md의 코드 예시 → "사용 예시" 화면 ─────────────────────────────────
const LAYOUT = { form: 1, div: 1, fieldset: 1 };
function convert(node, code) {
  if (ts.isJsxText(node)) {
    const x = node.text.replace(/\s+/g, ' ').trim();
    return x ? [text(x, { s: 'body/sm', c: 'text/default' })] : [];
  }
  if (ts.isJsxExpression(node)) {
    // 주석과 문자열만 읽는다. 값에 따라 바뀌는 부분은 예시로 적지 않는다
    if (!node.expression) return [];
    if (ts.isStringLiteral(node.expression))
      return [text(node.expression.text, { s: 'body/sm', c: 'text/default' })];
    throw usageError('읽을 수 없는 {식}', node.getText());
  }
  const kids = () => (node.children ?? []).flatMap((c) => convert(c, code));
  if (ts.isJsxFragment(node)) return kids();
  const open = node.openingElement ?? node;
  const tag = open.tagName.getText();
  if (READERS[tag]) return [READERS[tag](attributes(open), kids())].flat();
  if (['p', 'span', 'legend', 'option'].includes(tag)) {
    const subtle = /subtle|hint/.test(open.getText());
    return kids().map((k) => ({ ...k, ...(subtle && { c: 'text/subtle' }) }));
  }
  if (LAYOUT[tag]) {
    const row = /display: 'flex'(?!.*column)/.test(open.getText());
    return [box({ d: row ? 'h' : 'v', g: 'sm', ...(row && { a: 1 }), n: tag }, kids())];
  }
  throw usageError(`Figma로 옮기는 방법이 없는 <${tag}>`, code);
}
function preview(code) {
  const start = code.search(/^</m);
  if (start < 0) return [caption('화면이 없는 코드입니다.')];
  const file = ts.createSourceFile(
    'example.tsx',
    `<>${code.slice(start)}</>`,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  if (file.parseDiagnostics.length) throw usageError('읽을 수 없는 코드', code);
  return file.statements[0].expression.children.flatMap((n) => convert(n, code));
}
/** 예시마다 [제목, 미리보기, 코드]. 화면은 usageScreenOf가 만든다 */
export const usageOf = (id) =>
  codeBlocks(`components/${id}/usage.md`).map(([lang, code, above]) => [
    code.match(/^(?:\/\/|\/\*) ([^(:*\n]+)/)?.[1].trim() ?? above,
    lang === 'tsx'
      ? preview(code)
      : [caption(`${lang === 'bash' ? '터미널 명령' : 'CSS 예시'}이라 화면이 없습니다.`)],
    code,
  ]);

/** 라인: 바깥 띠 → 선 → 안쪽 띠. r은 두르는 것의 모서리 */
export const ring = (r) => ({ ring: r });
export const icon = (name, z, c, o) => ({ ic: name, z, c, ...o });
export { box, line, text };
