// IconButton: props.json + design.md → Figma 컴포넌트 데이터와 화면.
// 색과 라인은 Button의 표를 쓴다 (components/icon-button/design.md "색과 상태")
import { readFileSync } from 'node:fs';
import { BUTTON, first, grid, listScreen } from './button.mjs';
import { plain, table } from './docs.mjs';
import { box, caption, iconButton, screen, screenX } from './tree.mjs';
import { attributes, checkProps, usageError, usageScreen } from './usage.mjs';

const DIR = 'components/icon-button';
export const { props } = JSON.parse(readFileSync(`${DIR}/icon-button.props.json`, 'utf8'));
const prop = (name) => props.find((p) => p.name === name);

const [head, ...body] = table(`${DIR}/design.md`, '크기별 치수');
const dimension = (row, size) => {
  const cell = body.find(([name]) => plain(name) === row)?.[
    head.findIndex((c) => plain(c) === size)
  ];
  const token = cell?.match(/`([a-z][\w.-]+)`/)?.[1];
  if (!token) throw new Error(`${DIR}/design.md 크기별 치수: ${row} · ${size}이 없습니다`);
  return token.replaceAll('.', '/');
};
const sizes = prop('size').values;
const border = (variant) =>
  body.some(([name]) => plain(name) === `테두리 두께 (${variant})`)
    ? `테두리 두께 (${variant})`
    : '테두리 두께';

export const COMPONENT = {
  ...BUTTON, // color · ring
  name: 'IconButton',
  iconOnly: true,
  variants: first(prop('variant')),
  sizes: first(prop('size')),
  states: first(prop('state')),
  label: undefined,
  size: Object.fromEntries(
    sizes.map((s) => [
      s,
      {
        height: dimension('너비와 높이', s),
        icon: dimension('아이콘 · 스피너 크기', s),
        radius: dimension('모서리', s),
      },
    ]),
  ),
  border: Object.fromEntries(
    prop('variant').values.map((v) => [
      v,
      Object.fromEntries(sizes.map((s) => [s, dimension(border(v), s)])),
    ]),
  ),
};
for (const name of ['variants', 'states'])
  if (COMPONENT[name].join() !== BUTTON[name].join())
    throw new Error(`IconButton의 ${name}가 Button과 다릅니다`);

export const list = listScreen(COMPONENT);

const ICONS = ['plus', 'x', 'trash', 'pin', 'pin-filled'];
export const comparison = screen(
  '비교',
  screenX(1),
  'IconButton 비교',
  '같은 버튼을 라이트와 다크로 나란히 둡니다. Storybook의 States · Sizes와 대조하는 곳입니다.',
  [
    grid(
      'States',
      ['variant', ...prop('state').values],
      88,
      prop('variant').values.map((variant) => [
        variant,
        ...prop('state').values.map((state) => iconButton({ variant, state })),
      ]),
    ),
    grid(
      'Sizes',
      ['size', ...ICONS],
      120,
      sizes.map((size) => [
        size,
        ...ICONS.map((icon, i) => iconButton({ size, ...(i && { variant: 'secondary' }) }, icon)),
      ]),
    ),
  ],
);

// ── 사용 예시 ─────────────────────────────────────────────────────────────
const SHOWN = ['variant', 'size', 'icon', 'label', 'loading', 'disabled', 'aria-disabled'];
const kebab = (name) => name.replace(/([a-z])([A-Z\d])/g, (_, a, b) => `${a}-${b}`).toLowerCase();
/** `조건 ? '가' : '나'` → [조건, 가, 나] */
const either = (code) => code?.match(/^(\w+) \? '([^']+)' : '([^']+)'$/)?.slice(1);

/** `<IconButton ... />` → 인스턴스. 이름은 화면에 안 보여서 아래에 적는다 */
function instances(tag, state) {
  const code = tag.getText();
  checkProps(props, tag, SHOWN, /^(on[A-Z]\w+|type|loadingLabel|aria-describedby)$/);
  const { variant, size, label, icon, loading, disabled, 'aria-disabled': aria } = attributes(tag);
  const [, name, fill] = icon?.match(/^<([A-Z]\w*)(?: fill=\{(.+)\})? \/>$/) ?? [];
  if (!name || (fill && !either(fill))) throw usageError('읽을 수 없는 icon', code);
  const draw = (label, state, filled, when) =>
    box({ d: 'v', g: 'xs', a: 1 }, [
      iconButton(
        { ...(variant && { variant }), ...(size && { size }), ...(state && { state }) },
        `${kebab(name)}${filled ? '-filled' : ''}`,
      ),
      caption(`${when ? `${when} · ` : ''}이름 "${label}"`),
    ]);
  const toggle = either(label);
  if (toggle) {
    const [when, on, off] = toggle;
    const [same, filled] = either(fill) ?? [];
    if (same !== when || filled !== 'currentColor')
      throw usageError('이름과 아이콘이 같은 조건으로 바뀌어야 합니다', code);
    return [draw(off, state, false, `${when}: false`), draw(on, state, true, `${when}: true`)];
  }
  const suffix = prop('loadingLabel').default;
  for (const [key, value] of Object.entries({ loading, disabled, 'aria-disabled': aria }))
    if (typeof value === 'string')
      return [
        draw(label, state, false, `${value}: false`),
        draw(key === 'loading' ? `${label} ${suffix}` : label, key, false, `${value}: true`),
      ];
  return [
    draw(label, loading ? 'loading' : disabled ? 'disabled' : aria ? 'aria-disabled' : state),
  ];
}

export const usage = usageScreen({
  name: 'IconButton',
  dir: DIR,
  props,
  instances,
  sample: iconButton({}),
});
