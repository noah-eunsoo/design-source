import { box, icon, kit, text } from '../kit.mjs';

const draw = ({ size }) => {
  const button = (variant, label) => ({ b: { variant, size: 'md' }, m: 'Button', t: { label } });
  return box(
    {
      d: 'v',
      g: 'sm',
      p: 'xl',
      ww: `dialog/${size}`,
      bg: 'background/default',
      bd: 'border/default',
      bl: true,
      r: 'container',
    },
    [
      box({ d: 'h', a: 1, g: 'sm', w: 'fill', n: 'header' }, [
        text('메모를 삭제할까요?', {
          n: 'heading',
          s: 'heading/sm',
          c: 'text/default',
          t: 'heading',
          w: 'fill',
        }),
        box(
          {
            d: 'h',
            a: 1,
            j: 'center',
            n: 'close',
            ww: 'control/sm',
            hh: 'control/sm',
            r: 'pill',
          },
          [icon('x', 'icon/sm', 'text/default')],
        ),
      ]),
      text('삭제하면 되돌릴 수 없어요.', {
        n: 'content',
        s: 'body/md',
        c: 'text/default',
        t: 'content',
        w: 'fill',
      }),
      // 내용과 버튼 사이는 gap.xl(24)이다. 위의 gap.sm(8)에 여백 inset.lg(16)를 더해 맞춘다
      box({ d: 'h', j: 'end', g: 'sm', pt: 'lg', w: 'fill', n: 'actions' }, [
        button('secondary', '취소'),
        button('danger', '삭제'),
      ]),
    ],
  );
};

export default kit({
  id: 'dialog',
  name: 'Dialog',
  axes: ['size'],
  cell: 600,
  row: 240,
  draw,
  read: (a, kids) => {
    if (kids.every((k) => k.x))
      return {
        b: { size: a.size ?? 'sm' },
        t: { heading: a.heading, content: kids.map((k) => k.x).join(' ') },
      };
    // 입력칸처럼 글자가 아닌 내용은 인스턴스에 넣을 수 없어, 같은 그림에 내용과 버튼을 바꿔 넣는다
    const [header, , actions] = draw({ size: 'md' }).k;
    const [title, ...rest] = header.k;
    const buttons = [...a.actions.matchAll(/<Button[^/]*\/>/g)].map(([tag]) => {
      const of = (n) => tag.match(new RegExp(`${n}="([^"]+)"`))?.[1];
      return {
        b: { variant: of('variant') ?? 'primary', size: 'md' },
        m: 'Button',
        t: { label: of('label') },
      };
    });
    return {
      ...draw({ size: 'md' }),
      ww: undefined,
      w: 'fill',
      n: 'Dialog',
      k: [
        { ...header, k: [{ ...title, x: a.heading, t: undefined }, ...rest] },
        ...kids.map((k) => (k.m === 'Input' ? { ...k, w: 'fill' } : k)),
        { ...actions, k: buttons },
      ],
    };
  },
});
