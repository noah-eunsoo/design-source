import { box, kit, ring, text } from '../kit.mjs';

export default kit({
  id: 'radio',
  name: 'Radio',
  axes: ['size', 'checked', 'state'],
  cell: 160,
  row: 56,
  draw: ({ size, checked, state }) => {
    const off = state === 'disabled';
    const on = checked === 'checked';
    const bg = off
      ? 'background/disabled'
      : on
        ? ({ hover: 'primary-hover' }[state] ?? 'primary')
        : ({ hover: 'background/hover' }[state] ?? 'background/default');
    const bd = { disabled: 'border/disabled', invalid: 'status/danger' }[state] ?? 'border/strong';
    // 점은 원의 절반이다. 변수가 없는 크기라 계산한 값을 쓴다
    const dot = { sm: 8, md: 10, lg: 12 }[size];
    return box({ d: 'h', g: 'sm', py: 'xs', a: 1 }, [
      box(
        {
          d: 'h',
          a: 1,
          j: 'center',
          n: 'control',
          ww: `icon/${size}`,
          hh: `icon/${size}`,
          bg,
          bd,
          bw: 'strong',
          r: 'pill',
        },
        [
          ...(on
            ? [
                box({
                  n: 'dot',
                  w: dot,
                  h: dot,
                  bg: off ? 'text/disabled' : 'text/on-primary',
                  r: 'pill',
                }),
              ]
            : []),
          ...(state === 'focus' ? [ring('pill')] : []),
        ],
      ),
      text('최신순', {
        n: 'label',
        s: `label/${size}`,
        c: off ? 'text/disabled' : 'text/default',
        t: 'label',
      }),
    ]);
  },
  read: (a) => ({
    b: {
      size: a.size ?? 'md',
      checked: a.defaultChecked || a.checked ? 'checked' : 'unchecked',
      state: a.disabled ? 'disabled' : a.invalid ? 'invalid' : 'default',
    },
    t: { label: a.label },
  }),
});
