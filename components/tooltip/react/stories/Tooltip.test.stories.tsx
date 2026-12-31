import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { createTooltip, describes, placeTooltip, SHOW_DELAY } from '../../core/index';
import { Tooltip } from '../src/Tooltip';

// Tooltip 동작 테스트 — spec.md 완료 기준 · a11y.md 체크리스트 (npm run test)

const meta = {
  title: 'Components/Tooltip/Tests',
  component: Tooltip,
  tags: ['!autodocs', 'tests'],
  args: { content: '위에 고정해요', children: <button>고정</button> },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Tab 으로 포커스하면 바로 나오고, Esc 를 누르면 포커스는 그대로 두고 사라진다 */
export const Keyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: '고정' });
    await expect(canvas.queryByRole('tooltip')).toBeNull();
    await expect(button).toHaveAccessibleDescription('위에 고정해요');
    await userEvent.tab();
    await expect(button).toHaveFocus();
    const tip = canvas.getByRole('tooltip');
    await expect(tip).toBeVisible();
    await expect(tip.matches(':popover-open')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect(tip).not.toBeVisible();
    await expect(button).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await expect(tip).toBeVisible();
    await userEvent.tab();
    await expect(tip).not.toBeVisible();
  },
};

/** 마우스를 올리면 잠시 뒤에 나온다. 툴팁 위로 옮겨도 남아 있고, 벗어나거나 누르면 사라진다 */
export const Pointer: Story = {
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: '고정' });
    await userEvent.hover(button);
    await expect(canvas.queryByRole('tooltip')).toBeNull();
    const tip = await canvas.findByRole('tooltip');
    await userEvent.unhover(button);
    await userEvent.hover(tip);
    await new Promise((done) => setTimeout(done, 250));
    await expect(tip).toBeVisible();
    await userEvent.unhover(tip);
    await waitFor(() => expect(tip).not.toBeVisible());
    await userEvent.hover(button);
    await canvas.findByRole('tooltip');
    await userEvent.click(button);
    await expect(tip).not.toBeVisible();
  },
};

/** 이름과 같은 글자면 설명으로 연결하지 않는다. 원래 있던 설명은 남긴다 */
export const Description: Story = {
  render: () => (
    <>
      <span id="hint">원래 설명</span>
      <Tooltip content="삭제">
        <button aria-label="삭제">x</button>
      </Tooltip>
      <Tooltip content="되돌릴 수 없어요">
        <button aria-describedby="hint">비우기</button>
      </Tooltip>
    </>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '삭제' })).not.toHaveAttribute(
      'aria-describedby',
    );
    await expect(canvas.getByRole('button', { name: '비우기' })).toHaveAccessibleDescription(
      '원래 설명 되돌릴 수 없어요',
    );
  },
};

/** 잘리는 상자 안에 있어도 보이고, 화면 밖으로 나가지 않는다 */
export const Position: Story = {
  render: (args) => (
    <div style={{ position: 'fixed', insetBlockStart: 0, insetInlineStart: 0, overflow: 'hidden' }}>
      <Tooltip {...args} content="화면 왼쪽 위 끝에 있어서 아래로 뒤집혀 나오는 설명입니다" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const tip = canvas.getByRole('tooltip').getBoundingClientRect();
    const button = canvas.getByRole('button').getBoundingClientRect();
    await expect(tip.left).toBeGreaterThanOrEqual(0);
    await expect(tip.top).toBeGreaterThanOrEqual(button.bottom - 1);
    await expect(tip.width).toBeLessThanOrEqual(240);
    const { left, top, width, height } = tip;
    const seen = document.elementFromPoint(left + width / 2, top + height / 2);
    await expect(seen?.closest('[role=tooltip]')).toBeTruthy();
  },
};

const ref = createRef<HTMLSpanElement>();
/** className · style · ref 와 나머지 속성은 바깥에 들어간다. 약속한 data 속성은 바뀌지 않는다 */
export const Extend: Story = {
  render: (args) => (
    <Tooltip {...args} ref={ref} className="service" style={{ order: 1 }} id="pin-tip" />
  ),
  play: async ({ canvas }) => {
    await expect(ref.current).toContainElement(canvas.getByRole('button'));
    await expect(ref.current).toHaveClass('service');
    await expect(ref.current).toHaveStyle({ order: '1' });
    await expect(ref.current).toHaveAttribute('id', 'pin-tip');
    await expect({ ...ref.current!.dataset }).toEqual({ ds: 'tooltip' });
  },
};

/** 코어(core/)는 화면 없이도 확인할 수 있다 */
export const Core: Story = {
  render: () => <></>,
  play: async () => {
    const draw = fn();
    const core = createTooltip();
    const stop = core.subscribe(draw);
    core.enter();
    core.leave(); // 스쳐 지나감
    await new Promise((done) => setTimeout(done, SHOW_DELAY + 50));
    await expect(draw).not.toHaveBeenCalled();
    core.enter();
    stop(); // 화면에서 없어짐
    await new Promise((done) => setTimeout(done, SHOW_DELAY + 50));
    await expect(core.getOpen()).toBe(false);

    const [tip, screen] = [
      { width: 100, height: 40 },
      { width: 400, height: 300 },
    ];
    const at = (left: number, top: number) => ({ left, top, width: 40, height: 40 });
    await expect(placeTooltip(at(180, 100), tip, screen, 'top')).toEqual({ left: 150, top: 60 });
    await expect(placeTooltip(at(180, 100), tip, screen, 'bottom')).toEqual({
      left: 150,
      top: 140,
    });
    await expect(placeTooltip(at(0, 10), tip, screen, 'top')).toEqual({ left: 0, top: 50 });
    await expect(placeTooltip(at(360, 250), tip, screen, 'bottom')).toEqual({
      left: 300,
      top: 210,
    });
    await expect(describes('삭제', ' 삭제 ')).toBe(false);
    await expect(describes('되돌릴 수 없어요', undefined)).toBe(true);
  },
};
