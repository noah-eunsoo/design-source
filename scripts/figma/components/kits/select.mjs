import { FIELD, box, icon, kit, ring, text } from '../kit.mjs';

export default kit({
  id: 'select',
  name: 'Select',
  axes: ['size', 'state'],
  cell: 184,
  row: 72,
  draw: ({ size, state }) => {
    // 고른 값이 늘 있으므로 글자는 흐리지 않다. 배경과 테두리는 Input과 같다
    const [bg, , bd, bw] = FIELD[state];
    const c = state === 'disabled' ? 'text/disabled' : 'text/default';
    return box(
      {
        d: 'h',
        a: 1,
        g: 'sm',
        w: 160,
        hh: `control/${size}`,
        px: size,
        bg: `background/${bg}`,
        bd,
        bw,
        r: 'control',
      },
      [
        text('최신순', { n: 'text', s: `label/${size}`, c, t: 'value', w: 'fill' }),
        icon('chevron-down', `icon/${size}`, c),
        ...(/hover|focus/.test(state) ? [ring('control')] : []),
      ],
    );
  },
  read: (a, kids) => ({
    b: { size: a.size ?? 'md', state: a.disabled ? 'disabled' : a.invalid ? 'invalid' : 'default' },
    t: { value: kids[0].x },
  }),
});
