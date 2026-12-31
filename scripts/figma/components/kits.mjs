// kit.mjs로 만드는 컴포넌트의 그림. 치수와 색은 components/<이름>/design.md와 같게 둔다.
// 값은 모두 의미 토큰의 이름이다. draw는 Figma에서 실행되므로 kit.mjs의 HELPERS만 쓴다. 컴포넌트를 더하면 KITS의 끝에 넣는다.
import { box, kit, text } from './kit.mjs';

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

export const KITS = [{ id: 'label', page: 'Label', sets: [label] }];
