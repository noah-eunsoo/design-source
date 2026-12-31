import { FIELD, box, ring, text } from '../kit.mjs';
import { field } from './field.mjs';

export default field('textarea', 'Textarea', '메모를 입력하세요', ({ size, state }) => {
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
      clip: !/hover|focus/.test(state),
    },
    [
      text(empty ? '메모를 입력하세요' : '오늘 할 일', {
        n: 'text',
        s: `body/${{ sm: 'sm', md: 'sm', lg: 'md' }[size]}`,
        c: `text/${c}`,
        t: empty ? 'placeholder' : 'value',
      }),
      ...(/hover|focus/.test(state) ? [ring('control')] : []),
    ],
  );
});
