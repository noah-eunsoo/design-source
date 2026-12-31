// kit.mjs로 만드는 컴포넌트의 그림. 치수와 색은 components/<이름>/design.md와 같게 둔다.
// 값은 모두 의미 토큰의 이름이다. draw는 Figma에서 실행되므로 kit.mjs의 HELPERS만 쓴다. 컴포넌트를 더하면 KITS의 끝에 넣는다.
import { FIELD, box, kit, ring, text } from './kit.mjs';

const label = kit({
  id: 'label',
  name: 'Label',
  axes: ['size'],
  cell: 240,
  draw: ({ size }) =>
    box({ d: 'h', g: 'xs' }, [
      text('이메일', { n: 'label', s: `label/${size}`, c: 'text/default', t: 'label' }),
      text('(필수)', { n: 'required', s: `label/${size}`, c: 'text/subtle', v: 'required' }),
    ]),
  read: (a) => ({
    b: { size: a.size ?? 'md' },
    t: { label: a.label, required: Boolean(a.required) },
  }),
});

const field = (id, name, placeholder, draw) =>
  kit({
    id,
    name,
    axes: ['size', 'state'],
    cell: 216,
    row: id === 'input' ? 72 : 120,
    draw,
    read: (a) => {
      const text = a.value ?? a.defaultValue;
      const state = a.disabled
        ? 'disabled'
        : a.readOnly
          ? 'readOnly'
          : a.invalid
            ? 'invalid'
            : text
              ? 'filled'
              : 'default';
      return {
        b: { size: a.size ?? 'md', state },
        t: text ? { value: text } : { placeholder: a.placeholder ?? placeholder },
        w: 260,
      };
    },
  });

const input = field('input', 'Input', 'name@example.com', ({ size, state }) => {
  const [bg, c, bd, bw] = FIELD[state];
  const empty = c === 'subtle';
  return box(
    {
      d: 'h',
      a: 1,
      w: 200,
      hh: `control/${size}`,
      px: size,
      bg: `background/${bg}`,
      bd,
      bw,
      r: 'control',
      clip: state !== 'focus',
    },
    [
      text(empty ? 'name@example.com' : 'mina@example.com', {
        n: 'text',
        s: `label/${size}`,
        c: `text/${c}`,
        t: empty ? 'placeholder' : 'value',
      }),
      ...(state === 'focus' ? [ring('control')] : []),
    ],
  );
});

const textarea = field('textarea', 'Textarea', '메모를 입력하세요', ({ size, state }) => {
  const [bg, c, bd, bw] = FIELD[state];
  const empty = c === 'subtle';
  return box(
    {
      d: 'h',
      w: 200,
      // 3줄 + 위아래 여백. 줄 수로 정해지는 높이라 변수가 없다
      h: { sm: 71, md: 79, lg: 88 }[size],
      px: size,
      py: { sm: 'xs', md: 'sm', lg: 'sm' }[size],
      bg: `background/${bg}`,
      bd,
      bw,
      r: 'control',
      clip: state !== 'focus',
    },
    [
      text(empty ? '메모를 입력하세요' : '오늘 할 일', {
        n: 'text',
        s: `body/${{ sm: 'sm', md: 'sm', lg: 'md' }[size]}`,
        c: `text/${c}`,
        t: empty ? 'placeholder' : 'value',
      }),
      ...(state === 'focus' ? [ring('control')] : []),
    ],
  );
});

export const KITS = [
  { id: 'label', page: 'Label', sets: [label] },
  { id: 'input', page: 'Input', sets: [input] },
  { id: 'textarea', page: 'Textarea', sets: [textarea] },
];
