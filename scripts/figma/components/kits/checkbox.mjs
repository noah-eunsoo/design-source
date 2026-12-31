import { box, icon, kit, ring, text } from '../kit.mjs';

export default kit({
  id: 'checkbox',
  name: 'Checkbox',
  axes: ['size', 'checked', 'state'],
  cell: 220,
  row: 56,
  draw: ({ size, checked, state }) => {
    const off = state === 'disabled';
    const on = checked !== 'unchecked';
    const bg = off
      ? 'background/disabled'
      : on
        ? ({ hover: 'primary-hover' }[state] ?? 'primary')
        : ({ hover: 'background/hover' }[state] ?? 'background/default');
    const bd = { disabled: 'border/disabled', invalid: 'status/danger' }[state] ?? 'border/strong';
    // 아이콘은 네모에서 테두리 2px씩을 뺀 안쪽 크기다. 변수가 없는 크기라 계산한 값을 쓴다
    const inner = { sm: 12, md: 16, lg: 20 }[size];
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
          r: 'mark',
        },
        [
          ...(on
            ? [
                icon(
                  checked === 'checked' ? 'check' : 'minus',
                  inner,
                  off ? 'text/disabled' : 'text/on-primary',
                ),
              ]
            : []),
          ...(state === 'focus' ? [ring('mark')] : []),
        ],
      ),
      text('약관에 동의합니다', {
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
      checked: a.indeterminate
        ? 'indeterminate'
        : a.defaultChecked || a.checked
          ? 'checked'
          : 'unchecked',
      state: a.disabled ? 'disabled' : a.invalid ? 'invalid' : 'default',
    },
    t: { label: a.label },
  }),
});
