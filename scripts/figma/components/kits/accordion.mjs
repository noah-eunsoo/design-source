import { box, icon, kit, line, ring, text } from '../kit.mjs';

const item = kit({
  id: 'accordion',
  name: 'AccordionItem',
  axes: ['expanded', 'state'],
  cell: 344,
  row: 136,
  draw: ({ expanded, state }) => {
    const c = state === 'disabled' ? 'text/disabled' : 'text/default';
    return box({ d: 'v', w: 320 }, [
      box(
        {
          d: 'h',
          a: 1,
          g: 'sm',
          p: 'md',
          w: 'fill',
          r: 'control',
          n: 'button',
        },
        [
          text('배송은 얼마나 걸리나요?', {
            n: 'heading',
            s: 'label/lg',
            c,
            t: 'heading',
            w: 'fill',
          }),
          icon('chevron-down', 'icon/md', c, { ...(expanded === 'expanded' && { up: 1 }) }),
          ...(/hover|focus/.test(state) ? [ring('control')] : []),
        ],
      ),
      ...(expanded === 'expanded'
        ? [
            box({ d: 'v', px: 'md', py: 'lg', w: 'fill', n: 'panel' }, [
              text('결제한 다음 날부터 2~3일 걸려요.', {
                n: 'content',
                s: 'body/md',
                c: 'text/default',
                t: 'content',
                w: 'fill',
              }),
            ]),
          ]
        : []),
      line(),
    ]);
  },
  // 펼침은 묶음의 defaultOpenItems가 정한다. Accordion을 읽을 때 넣는다(kit.mjs)
  read: (a, kids) => ({
    b: { expanded: 'collapsed', state: a.disabled ? 'disabled' : 'default' },
    t: { heading: a.heading },
    itemId: a.itemId,
    content: kids.map((k) => k.x).join(' '),
  }),
});

export default { ...item, page: 'Accordion' };
