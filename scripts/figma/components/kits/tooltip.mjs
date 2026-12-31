import { box, kit, text } from '../kit.mjs';

export default kit({
  id: 'tooltip',
  name: 'Tooltip',
  axes: ['placement'],
  cell: 260,
  row: 80,
  // 버튼과의 사이(투명한 여백)까지 컴포넌트에 넣는다. 버튼 바로 위나 아래에 붙이면 간격이 맞는다
  draw: ({ placement }) =>
    box({ d: 'v', ...(placement === 'top' ? { pb: 'sm' } : { pt: 'sm' }) }, [
      box(
        {
          d: 'h',
          px: 'sm',
          py: 'xs',
          bg: 'background/default',
          bd: 'border/strong',
          bl: true,
          r: 'control',
          n: 'bubble',
        },
        [
          text('메모는 이 브라우저에만 저장돼요', {
            n: 'content',
            s: 'body/sm',
            c: 'text/default',
            t: 'content',
          }),
        ],
      ),
    ]),
  // 예시에서는 툴팁과 버튼을 나온 모습 그대로 쌓는다
  read: (a, kids) => {
    const placement = a.placement ?? 'top';
    const tip = { b: { placement }, m: 'Tooltip', t: { content: a.content } };
    return box(
      { d: 'v', a: 1, n: 'Tooltip' },
      placement === 'top' ? [tip, ...kids] : [...kids, tip],
    );
  },
});
