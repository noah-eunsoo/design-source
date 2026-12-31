// Button: props.json + design.md → Figma 컴포넌트 데이터, 비교 화면, "사용 예시" 화면
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { codeBlocks, plain, table } from './docs.mjs';
import {
  bothModes,
  box,
  button,
  caption,
  card,
  example,
  groups,
  heading,
  icon,
  line,
  note,
  screen,
  screenX,
  text,
} from './tree.mjs';

const DIR = 'components/button';
const md = (name) => `${DIR}/${name}.md`;
export const { props } = JSON.parse(readFileSync(`${DIR}/button.props.json`, 'utf8'));
const prop = (name) => {
  const found = props.find((p) => p.name === name);
  if (!found) throw new Error(`props.json에 ${name}이 없습니다`);
  return found;
};

// ── 컴포넌트 데이터: 상태 표와 치수 표를 읽는다 ─────────────────────────────
const token = (cell) => cell.match(/`([a-z][\w.-]+)`/)?.[1].replaceAll('.', '/') ?? null;
const ROW_STATE = { 기본: 'default' };

const colors = Object.fromEntries(
  prop('variant').values.map((variant) => {
    const states = {};
    for (const [name, ...cells] of table(md('design'), variant).slice(1)) {
      states[ROW_STATE[name] ?? name] = cells.slice(0, 3).map((cell, i) => {
        if (cell === '(기본과 같음)' || cell === '—') return states.default[i];
        if (cell.startsWith('없음')) return null;
        const found = token(cell);
        if (!found) throw new Error(`design.md ${variant} ${name}: 읽을 수 없는 칸 "${cell}"`);
        return found;
      });
    }
    const missing = prop('state').values.filter((s) => !states[s]);
    if (missing.length) throw new Error(`design.md ${variant}: 상태가 없습니다 ${missing}`);
    return [variant, states];
  }),
);

/** "기타" 칸이 focus-ring뿐인 상태에 라인을 그린다 ("focus이면 focus-ring"은 focus 상태가 따로 보여 준다) */
const ringStates = table(md('design'), prop('variant').default)
  .slice(1)
  .filter((r) => r[4] === '`focus-ring`')
  .map(([name]) => ROW_STATE[name] ?? name);
/** 라인 구조 표: 바깥 → 안쪽 순서의 [두께, 색] */
const ringBands = table(md('design'), '라인 구조')
  .slice(1)
  .map((r) => [...r[3].matchAll(/`([a-z][\w.-]+)`/g)].map((m) => m[1].replaceAll('.', '/')))
  .filter((r) => r.length);
if (!ringStates.length || ringBands.length !== 3 || ringBands.some((b) => b.length !== 2))
  throw new Error('design.md: 라인 구조나 라인을 쓰는 상태를 읽을 수 없습니다');

const [sizeHead, ...sizeRows] = table(md('design'), '크기별 치수');
const dimension = (row, size) => {
  const cells = sizeRows.find(([name]) => plain(name) === row);
  const column = sizeHead.findIndex((c) => plain(c) === size);
  if (!cells || column < 0) throw new Error(`design.md 크기별 치수: ${row} · ${size}이 없습니다`);
  return token(cells[column]);
};
const sizes = Object.fromEntries(
  prop('size').values.map((size) => [
    size,
    {
      height: dimension('높이', size),
      padding: dimension('좌우 여백', size),
      gap: dimension('아이콘 ↔ 글자 간격', size),
      icon: dimension('아이콘 · 스피너 크기', size),
      font: dimension('글자', size),
      radius: dimension('모서리', size),
      border: dimension('테두리 두께', size),
    },
  ]),
);

/** "테두리 두께 (variant)" 행이 있으면 그 variant만 다르다 */
const borders = Object.fromEntries(
  prop('variant').values.map((variant) => {
    const own = `테두리 두께 (${variant})`;
    const row = sizeRows.some(([name]) => plain(name) === own) ? own : '테두리 두께';
    return [variant, Object.fromEntries(prop('size').values.map((s) => [s, dimension(row, s)]))];
  }),
);

const first = (p) => [p.default, ...p.values.filter((v) => v !== p.default)];
export const BUTTON = {
  // 기본값을 앞에 둔다: Figma는 왼쪽 위 Variant를 기본으로 쓴다
  variants: first(prop('variant')),
  sizes: first(prop('size')),
  states: first(prop('state')),
  label: prop('label').default,
  color: colors,
  size: sizes,
  border: borders,
  ring: { states: ringStates, bands: ringBands },
};

// ── 컴포넌트 목록: 이름표가 붙은 카드 ───────────────────────────────────────
// Figma는 컴포넌트 묶음 안에 글자를 둘 수 없다. 카드에 이름표만 그리고, runtime이 묶음을 그 위에 맞춰 올린다
const count = [BUTTON.variants, BUTTON.sizes, BUTTON.states].map((v) => v.length);
export const list = {
  ...screen(
    '컴포넌트',
    screenX(0),
    'Button 컴포넌트',
    `variant ${count[0]} × size ${count[1]} × state ${count[2]} = ${count[0] * count[1] * count[2]}개. 필요한 버튼을 찾아 쓰는 곳입니다.`,
    [
      card('목록', [
        box({ d: 'h', a: 1, w: 'fill', h: 40, n: '머리글' }, [
          caption('variant', 160),
          caption('size', 120),
          ...BUTTON.states.map((s) => caption(s, 205)),
        ]),
        ...BUTTON.variants.flatMap((variant) => [
          line(),
          box({ d: 'h', w: 'fill', n: variant }, [
            box({ d: 'h', a: 1, w: 160, h: 72 }, [
              text(variant, { s: 'label/md', c: 'text/default' }),
            ]),
            box({ d: 'v', w: 'fill' }, [
              ...BUTTON.sizes.map((size, i) =>
                box({ d: 'h', a: 1, w: 'fill', h: 72, n: `${variant} · ${size}` }, [
                  caption(i ? size : `${size} (기본)`, 120),
                ]),
              ),
            ]),
          ]),
        ]),
      ]),
    ],
  ),
  list: true,
};

// ── Storybook과 나란히 볼 화면 (Button.stories.tsx의 States · Sizes · Variants) ──
const row = (...k) => box({ d: 'h', g: 'md', a: 1 }, k);
/** 머리글이 있는 표. 칸 너비가 같아서 세 표의 열이 서로 맞는다 */
const grid = (name, head, w, body) =>
  box({ d: 'v', g: 'lg', w: 'fill', n: name }, [
    heading(name),
    bothModes(
      card(
        name,
        [
          row(caption(head[0], 110), ...head.slice(1).map((x) => caption(x, w))),
          line(),
          ...body.map(([label, ...cells]) =>
            row(caption(label, 110), ...cells.map((b) => box({ d: 'h', w }, [b]))),
          ),
        ],
        { g: 'lg' },
      ),
    ),
  ]);
const ICONS = ['글자만', '앞 아이콘', '뒤 아이콘'];

export const comparison = screen(
  '비교',
  screenX(1),
  'Button 비교',
  '같은 버튼을 라이트와 다크로 나란히 둡니다. Storybook의 States · Sizes · Variants와 대조하는 곳입니다.',
  [
    grid(
      'States',
      ['variant', ...prop('state').values],
      88,
      prop('variant').values.map((variant) => [
        variant,
        ...prop('state').values.map((state) => button({ variant, state }, '저장')),
      ]),
    ),
    grid(
      'Sizes',
      ['size', ...ICONS],
      188,
      prop('size').values.map((size) => [
        size,
        button({ size }, `크기 ${size}`),
        button({ size }, '추가', 'start'),
        button({ size, variant: 'secondary' }, '다음', 'end'),
      ]),
    ),
    grid(
      'Variants',
      ['variant', ...ICONS],
      188,
      prop('variant').values.map((variant) => [
        variant,
        button({ variant }, variant),
        button({ variant }, '추가', 'start'),
        button({ variant }, '다음', 'end'),
      ]),
    ),
  ],
);

// ── 사용 예시: usage.md의 코드 블록을 순서대로 읽는다 ──────────────────────
const usageError = (why, code) => new Error(`usage.md 예시: ${why}\n${code}`);

/** 태그의 속성: 문자열은 그 값, 값이 없으면 true, {식}은 식의 코드 */
const attributes = (tag) =>
  Object.fromEntries(
    tag.attributes.properties.map((a) => {
      if (!ts.isJsxAttribute(a)) throw usageError('{...}로 펼친 속성', tag.getText());
      const v = a.initializer;
      const x = !v ? true : ts.isStringLiteral(v) ? v.text : v.expression.getText();
      return [a.name.getText(), x];
    }),
  );
/** props.json은 중립 이름(click, ariaDisabled)이라 기호와 on을 빼고 비교한다 */
const bare = (name) => name.replace(/^on(?=[A-Z])|-/g, '').toLowerCase();
const known = (name) => props.some((p) => bare(p.name) === bare(name));

/** `<Button ... />` → 인스턴스. Figma로 옮길 줄 모르는 prop이 있으면 실패한다 */
function instances(tag, state) {
  const line = tag.getText();
  const { variant, size, label, iconStart, iconEnd, fullWidth, ...rest } = attributes(tag);
  const { loading, disabled, 'aria-disabled': ariaDisabled, ...code } = rest;
  for (const name of Object.keys(attributes(tag)))
    if (!known(name)) throw usageError(`props.json에 없는 prop ${name}`, line);
  if (Object.keys(code).some((k) => !/^(on[A-Z]\w+|type|loadingLabel)$/.test(k)))
    throw usageError('Figma로 옮기는 방법이 없는 prop', line);
  // 컴포넌트의 기본 아이콘이 plus · arrow-right다. 다른 아이콘을 쓰면 교체 방법을 더해야 한다
  if ((iconStart && iconStart !== '<Plus />') || (iconEnd && iconEnd !== '<ArrowRight />'))
    throw usageError('기본 아이콘이 아닌 아이콘', line);
  const draw = (state) =>
    button(
      { ...(variant && { variant }), ...(size && { size }), ...(state && { state }) },
      label,
      iconStart ? 'start' : iconEnd ? 'end' : null,
      Boolean(fullWidth),
    );
  // {값}은 값에 따라 모양이 달라서 두 경우를 나란히 둔다
  for (const [name, value] of Object.entries({ loading, disabled, 'aria-disabled': ariaDisabled }))
    if (typeof value === 'string')
      return [
        [draw(), `${value}: false`],
        [draw(name), `${value}: true`],
      ].map(([b, x]) => box({ d: 'v', g: 'xs' }, [b, caption(x)]));
  const fixed = loading ? 'loading' : disabled ? 'disabled' : ariaDisabled ? 'aria-disabled' : null;
  return [draw(fixed ?? state)];
}

/** `<div style={{ … }}>` → 같은 간격과 여백의 상자. 라인이 잘리는지 보이도록 버튼은 focus로 둔다 */
function container(node, code) {
  const { style, ...other } = attributes(node.openingElement);
  const css = Object.fromEntries(
    [...(style ?? '').matchAll(/(\w+): '([^']*)'/g)].map((m) => [m[1], m[2]]),
  );
  const step = (value, kind) => {
    const found = value?.match(new RegExp(`^var\\(--ds-spacing-${kind}-(\\w+)\\)$`))?.[1];
    if (value && !found) throw usageError(`읽을 수 없는 간격 ${value}`, code);
    return found;
  };
  const { display, gap, padding, overflow, ...unknown } = css;
  if (Object.keys({ ...other, ...unknown }).length || display !== 'flex' || overflow !== 'hidden')
    throw usageError('display: flex와 overflow: hidden인 <div>만 읽을 수 있습니다', code);
  const kids = node.children.filter((c) => !ts.isJsxText(c));
  if (!kids.every(ts.isJsxSelfClosingElement)) throw usageError('<div> 안에는 Button만', code);
  const o = { d: 'h', g: step(gap, 'gap'), p: step(padding, 'inset') };
  return box({ ...o, clip: true, bg: 'background/default', n: '잘리는 영역' }, [
    ...kids.flatMap((k) => instances(k, 'focus')),
  ]);
}

/** 예시의 화면 부분을 읽는다: Button, Button을 담은 <div>, 안내 문구 <p>{값}</p> */
function design(code) {
  const start = code.search(/^</m);
  if (start < 0) throw usageError('화면 코드가 없습니다', code);
  const file = ts.createSourceFile(
    'example.tsx',
    `<>${code.slice(start)}</>`,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  if (file.parseDiagnostics.length) throw usageError('읽을 수 없는 코드', code);
  const nodes = file.statements[0].expression.children;
  return nodes.flatMap((node) => {
    if (ts.isJsxText(node)) {
      if (node.text.trim()) throw usageError(`읽지 못한 부분 "${node.text.trim()}"`, code);
      return [];
    }
    const tag = (node.openingElement ?? node).tagName.getText();
    if (tag === 'Button') return instances(node);
    if (tag === 'div') return [container(node, code)];
    // 안내 문구: 코드에서 그 값을 정하는 set…('문구')를 찾아 보여 준다
    const name = tag === 'p' && node.children[0]?.expression?.getText();
    const message = name && code.match(new RegExp(`set${name}\\('([^']+)'\\)`, 'i'))?.[1];
    if (!message) throw usageError(`Figma로 옮기는 방법이 없는 <${tag}>`, code);
    return [text(message, { s: 'body/sm', c: 'text/default' })];
  });
}

/** 화면에 안 보이는 prop의 주석. 같은 prop은 처음 나온 예시에만 단다 */
const noted = new Set();
const invisible = (code) =>
  [
    [/ onClick=/, 'click', 'onClick'],
    [/ onDisabledClick=/, 'disabledClick', 'onDisabledClick'],
    [/ loading=/, 'loadingLabel', 'loadingLabel'],
    [/ type=/, 'type', 'type'],
    [/overflow: 'hidden'/, null, '라인은 focus 상태로 표시'],
  ].flatMap(([used, name, shown]) => {
    if (!used.test(code) || noted.has(name)) return [];
    noted.add(name);
    if (!name)
      return [
        note(shown, '코드의 버튼은 기본 상태입니다. 라인이 잘리는지 보이도록 focus로 두었습니다.'),
      ];
    const p = prop(name);
    const base = p.default ? ` (기본 "${p.default}")` : '';
    return [note(`화면에 안 보임 · ${shown}${base}`, plain(p.description))];
  });

/** 주석의 앞부분을 제목으로 쓴다: "주요 동작 (한 영역에 하나)" → "주요 동작" */
const titleOf = (comment) => comment.split(/[:(]/)[0].trim();

function exampleOf(lang, code, above) {
  if (lang === 'bash') return ['설치', [caption('터미널 명령이라 화면이 없습니다.')], []];
  if (lang === 'css') {
    const title = code.match(/^\/\* (.*) \*\/\n/)?.[1];
    const radius = code.match(/^\s+--ds-radius-pill: var\(--ds-(radius)-(\w+)\);$/m);
    if (!title || !radius || code.split(';').length !== 2)
      throw usageError('--ds-radius-pill을 바꾸는 CSS만 읽을 수 있습니다', code);
    const variable = `${radius[1]}/${radius[2]}`;
    return [
      titleOf(title),
      [{ ...button({}, '저장'), rad: variable }],
      [
        note(
          'Figma에서는',
          `CSS 선택자가 없어서, 이 인스턴스의 모서리만 ${variable} 변수로 바꿔 보여 줍니다.`,
        ),
      ],
    ];
  }
  if (lang !== 'tsx') throw usageError(`지원하지 않는 언어 ${lang}`, code);
  if (code.startsWith('import '))
    return ['불러오기', [caption('코드를 불러오는 줄이라 화면이 없습니다.')], []];
  // 첫 줄 "// 제목" 주석이 제목이다. 없으면 문서의 제목을 쓴다
  const comment = code.match(/^\/\/ (.*)/)?.[1];
  const own = comment && titleOf(comment);
  return [own || above, design(code), invisible(code)];
}

/** tsx 예시는 빈 줄로 나눈다. "// 제목"이나 import로 시작하지 않는 조각은 앞 조각에 이어진다 */
const chunks = (block) =>
  block
    .split('\n\n')
    .reduce(
      (all, part) =>
        all.length && !/^(\/\/ |import )/.test(part)
          ? [...all.slice(0, -1), `${all.at(-1)}\n\n${part}`]
          : [...all, part],
      [],
    );

/** 좋은 예와 나쁜 예는 색만으로 구분하지 않도록 아이콘을 붙인다 */
const MARK = {
  '좋은 예': icon('check', 'status/success'),
  '나쁜 예': icon('x', 'status/danger'),
};

/** 구역 제목은 usage.md의 제목을 그대로 쓴다 */
const sections = new Map();
for (const [lang, block, above] of codeBlocks(md('usage')))
  for (const code of lang === 'tsx' ? chunks(block) : [block]) {
    const [title, shown, notes] = exampleOf(lang, code, above);
    const body = [line(), text(code, { s: 'body/sm', c: 'text/default', w: 'fill' }), ...notes];
    const cards = sections.get(above) ?? sections.set(above, []).get(above);
    cards.push(example(title, shown, body, { mark: MARK[title] }));
  }

export const usage = screen(
  '사용 예시',
  screenX(2),
  'Button 사용 예시',
  'usage.md의 코드 예시를 그린 화면입니다. 설명은 오른쪽의 usage.md 문서에 있습니다.',
  groups([...sections]),
);
