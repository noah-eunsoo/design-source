import { box, kit, text } from '../kit.mjs';

export default kit({
  id: 'label',
  name: 'Label',
  axes: ['size'],
  cell: 240,
  draw: ({ size }) =>
    box({ d: 'h', g: 'xs' }, [
      text('이메일', { n: 'label', s: `label/${size}`, c: 'text/default', t: 'label' }),
      text('(필수)', { n: 'required', s: `label/${size}`, c: 'text/subtle', v: 'showRequired' }),
    ]),
  read: (a) => ({
    b: { size: a.size ?? 'md' },
    t: { label: a.label, showRequired: Boolean(a.showRequired) },
  }),
});
