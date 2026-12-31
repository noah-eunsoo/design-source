import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState } from 'react';
import { expect, fn } from 'storybook/test';
import { createAccordion, toggleOpen } from '../../core/index';
import { Accordion, AccordionItem, type AccordionProps } from '../src/Accordion';

// Accordion 동작 테스트 — spec.md 완료 기준 · a11y.md 체크리스트 (npm run test)

const items = (
  <>
    <AccordionItem itemId="a" heading="배송">
      2~3일 걸려요
    </AccordionItem>
    <AccordionItem itemId="b" heading="비활성" disabled>
      보이지 않아요
    </AccordionItem>
    <AccordionItem itemId="c" heading="교환">
      7일 안에 할 수 있어요
    </AccordionItem>
  </>
);

const meta = {
  title: 'Components/Accordion/Tests',
  component: Accordion,
  tags: ['!autodocs', 'tests'],
  args: { children: items, onOpenChange: fn() },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Enter · Space 로 펼치고 접는다. Tab 은 제목을 차례로 지나고 disabled 는 건너뛴다 */
export const Keyboard: Story = {
  play: async ({ canvas, args, userEvent }) => {
    const [a, c] = ['배송', '교환'].map((name) => canvas.getByRole('button', { name }));
    await userEvent.tab();
    await expect(a).toHaveFocus();
    await expect(a).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getByText('2~3일 걸려요')).not.toBeVisible();
    await userEvent.keyboard('{Enter}');
    await expect(a).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('2~3일 걸려요')).toBeVisible();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(['a']);
    await userEvent.tab();
    await expect(c).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(['a', 'c']);
    await userEvent.keyboard(' ');
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(['a']);
    await expect(canvas.getByRole('button', { name: '비활성' })).toBeDisabled();
  },
};

/** 버튼이 제목 안에 있고, 버튼과 내용이 연결되어 있다 */
export const Semantics: Story = {
  args: { headingLevel: '4', defaultOpenItems: ['a'] },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', { name: '배송', level: 4 });
    const button = canvas.getByRole('button', { name: '배송' });
    await expect(heading).toContainElement(button);
    const panel = document.getElementById(button.getAttribute('aria-controls')!);
    await expect(panel).toHaveTextContent('2~3일 걸려요');
    await expect(panel).toBeVisible();
  },
};

/** 서비스가 제목에 여백과 크기를 정해 두어도 모양이 바뀌지 않는다 */
export const ServiceHeadings: Story = {
  render: (args) => (
    <div className="article">
      <style>{'.article h3 { margin: 40px 0; font-size: 40px }'}</style>
      <Accordion {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: '배송' });
    await expect(button.parentElement).toHaveStyle({ margin: '0px' });
    await expect(button).toHaveStyle({ fontSize: '16px' });
  },
};

/** single: 하나를 펼치면 나머지가 접히고, 펼친 것을 다시 누르면 모두 접힌다 */
export const Single: Story = {
  args: { openMode: 'single', defaultOpenItems: ['a'] },
  play: async ({ canvas, userEvent }) => {
    const c = canvas.getByRole('button', { name: '교환' });
    await userEvent.click(c);
    await expect(canvas.getByText('2~3일 걸려요')).not.toBeVisible();
    await expect(canvas.getByText('7일 안에 할 수 있어요')).toBeVisible();
    await userEvent.click(c);
    await expect(canvas.getByText('7일 안에 할 수 있어요')).not.toBeVisible();
  },
};

function Outside(props: AccordionProps) {
  const [openItems, setOpenItems] = useState<string[]>([]);
  return (
    <>
      <button onClick={() => setOpenItems(['a', 'c'])}>모두 펼치기</button>
      <Accordion
        {...props}
        openItems={openItems}
        onOpenChange={(next) => setOpenItems(next.slice(-1))}
      />
    </>
  );
}
/** openItems 를 넣으면 밖에서 정한 대로만 바뀐다 */
export const Controlled: Story = {
  render: (args) => <Outside {...args} />,
  play: async ({ canvas, userEvent }) => {
    const [a, c] = ['배송', '교환'].map((name) => canvas.getByRole('button', { name }));
    await userEvent.click(canvas.getByRole('button', { name: '모두 펼치기' }));
    await expect(a).toHaveAttribute('aria-expanded', 'true');
    await expect(c).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(a!);
    await expect(a).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(a!);
    await expect(a).toHaveAttribute('aria-expanded', 'true');
    await expect(c).toHaveAttribute('aria-expanded', 'false');
  },
};

const ref = createRef<HTMLDivElement>();
const itemRef = createRef<HTMLDivElement>();
/** className · style · ref 와 나머지 속성은 각자의 바깥 요소에 들어간다. 약속한 data 속성은 바뀌지 않는다 */
export const Extend: Story = {
  render: () => (
    <Accordion ref={ref} className="service" style={{ order: 1 }} id="faq">
      <AccordionItem ref={itemRef} className="mine" heading="배송" id="first">
        내용
      </AccordionItem>
    </Accordion>
  ),
  play: async () => {
    await expect(ref.current).toHaveClass('service');
    await expect(ref.current).toHaveStyle({ order: '1' });
    await expect(ref.current).toHaveAttribute('id', 'faq');
    await expect({ ...ref.current!.dataset }).toEqual({ ds: 'accordion' });
    await expect(itemRef.current).toHaveClass('mine');
    await expect(itemRef.current).toHaveAttribute('id', 'first');
    await expect({ ...itemRef.current!.dataset }).toEqual({
      ds: 'accordion-item',
      dsState: 'default',
    });
  },
};

/** 코어(core/)는 화면 없이도 확인할 수 있다 */
export const Core: Story = {
  render: () => <></>,
  play: async () => {
    await expect(toggleOpen(['a'], 'b', 'multiple')).toEqual(['a', 'b']);
    await expect(toggleOpen(['a'], 'b', 'single')).toEqual(['b']);
    await expect(toggleOpen(['a', 'b'], 'a', 'multiple')).toEqual(['b']);

    const [draw, change] = [fn(), fn()];
    const core = createAccordion({
      openMode: 'multiple',
      defaultOpenItems: ['a'],
      onOpenChange: change,
    });
    const stop = core.subscribe(draw);
    core.toggle('b');
    await expect(core.getOpen()).toEqual(['a', 'b']);
    await expect(draw).toHaveBeenCalledTimes(1);
    stop();
    core.toggle('b');
    await expect(draw).toHaveBeenCalledTimes(1);

    // 밖에서 정하면 알리기만 한다
    core.setOptions({ openMode: 'multiple', openItems: ['a'], onOpenChange: change });
    core.toggle('c');
    await expect(change).toHaveBeenLastCalledWith(['a', 'c']);
    await expect(core.getOpen()).toEqual(['a']);
  },
};

/** 펼친 내용은 제목 줄에서 16px 떨어져 있다 */
export const Gap: Story = {
  args: { defaultOpenItems: ['a'] },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: '배송' }).getBoundingClientRect();
    const panel = canvas.getByText('2~3일 걸려요');
    await expect(getComputedStyle(panel).paddingTop).toBe('16px');
    await expect(panel.getBoundingClientRect().top).toBe(button.bottom);
  },
};
