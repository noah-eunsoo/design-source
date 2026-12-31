import { FIELD, box, ring, text } from '../kit.mjs';
import { field } from './field.mjs';

export default field('input', 'Input', 'name@example.com', ({ size, state }) => {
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
      clip: !/hover|focus/.test(state),
    },
    [
      text(empty ? 'name@example.com' : 'mina@example.com', {
        n: 'text',
        s: `label/${size}`,
        c: `text/${c}`,
        t: empty ? 'placeholder' : 'value',
      }),
      ...(/hover|focus/.test(state) ? [ring('control')] : []),
    ],
  );
});
