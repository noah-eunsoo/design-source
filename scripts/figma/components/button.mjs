// Button: props.json + design.md → Figma 컴포넌트 데이터, 비교 화면, "사용 예시" 화면
import { readFileSync } from 'node:fs';
import { plain, table } from './docs.mjs';
import { attributes, checkProps, usageError, usageScreen } from './usage.mjs';
import {
  bothModes,
  box,
  button,
  caption,
  card,
  heading,
  line,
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

export const first = (p) => [p.default, ...p.values.filter((v) => v !== p.default)];
export const BUTTON = {
  name: 'Button',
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
export const listScreen = (B) => {
  const count = [B.variants, B.sizes, B.states].map((v) => v.length);
  return {
    ...screen(
      '컴포넌트',
      screenX(0),
      `${B.name} 컴포넌트`,
      `variant ${count[0]} × size ${count[1]} × state ${count[2]} = ${count[0] * count[1] * count[2]}개. 필요한 버튼을 찾아 쓰는 곳입니다.`,
      [
        card('목록', [
          box({ d: 'h', a: 1, w: 'fill', h: 40, n: '머리글' }, [
            caption('variant', 160),
            caption('size', 120),
            ...B.states.map((s) => caption(s, 205)),
          ]),
          ...B.variants.flatMap((variant) => [
            line(),
            box({ d: 'h', w: 'fill', n: variant }, [
              box({ d: 'h', a: 1, w: 160, h: 72 }, [
                text(variant, { s: 'label/md', c: 'text/default' }),
              ]),
              box({ d: 'v', w: 'fill' }, [
                ...B.sizes.map((size, i) =>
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
    list: B.name,
  };
};
export const list = listScreen(BUTTON);

// ── Storybook과 나란히 볼 화면 (Button.stories.tsx의 States · Sizes · Variants) ──
const row = (...k) => box({ d: 'h', g: 'md', a: 1 }, k);
/** 머리글이 있는 표. 칸 너비가 같아서 세 표의 열이 서로 맞는다 */
export const grid = (name, head, w, body) =>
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

// ── 사용 예시 ─────────────────────────────────────────────────────────────
const SHOWN = [
  'variant',
  'size',
  'label',
  'iconStart',
  'iconEnd',
  'fullWidth',
  'loading',
  'disabled',
  'aria-disabled',
];
/** `<Button ... />` → 인스턴스. Figma로 옮길 줄 모르는 prop이 있으면 실패한다 */
function instances(tag, state) {
  const line = tag.getText();
  const { variant, size, label, iconStart, iconEnd, fullWidth, ...rest } = attributes(tag);
  const { loading, disabled, 'aria-disabled': ariaDisabled } = rest;
  checkProps(props, tag, SHOWN, /^(on[A-Z]\w+|type|loadingLabel)$/);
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

export const usage = usageScreen({
  name: 'Button',
  dir: DIR,
  props,
  instances,
  sample: button({}, '저장'),
});
