import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Radio } from '../src/Radio';
import { radioSizes } from '../src/radio.props.gen';
import { getRadioState } from '../src/radio.state';

// Radio 동작 테스트 — spec.md 완료 기준 · a11y.md 체크리스트 (npm run test)

const meta = {
  title: 'Components/Radio/Tests',
  component: Radio,
  tags: ['!autodocs', 'tests'],
  args: { label: '최신순', onChange: fn() },
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 화살표로 옮기면 바로 선택된다. Tab 은 묶음에 한 번만 멈추고, disabled 는 건너뛴다 */
export const Arrows: Story = {
  render: (args) => (
    <fieldset>
      <legend>정렬</legend>
      <Radio {...args} name="sort" value="new" label="최신순" defaultChecked />
      <Radio {...args} name="sort" value="off" label="비활성" disabled />
      <Radio {...args} name="sort" value="name" label="이름순" />
    </fieldset>
  ),
  play: async ({ canvas, args, userEvent }) => {
    const [first, last] = ['최신순', '이름순'].map((name) => canvas.getByRole('radio', { name }));
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(last).toHaveFocus();
    await expect(last).toBeChecked();
    await expect(first).not.toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{ArrowDown}');
    await expect(first).toBeChecked();
    await userEvent.click(canvas.getByText('이름순'));
    await expect(last).toBeChecked();
  },
};

const ref = createRef<HTMLInputElement>();
/** className · style 은 바깥에, ref 와 나머지 속성은 <input> 에 들어간다. 약속한 data 속성은 바뀌지 않는다 */
export const Extend: Story = {
  render: (args) => (
    <Radio
      {...args}
      ref={ref}
      className="service"
      style={{ order: 1 }}
      name="field"
      value="a"
      size="lg"
      aria-describedby="hint"
    />
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole('radio', { name: '최신순' });
    const root = input.closest('label')!;
    await expect(ref.current).toBe(input);
    await expect(root).toHaveClass('service');
    await expect(root).toHaveStyle({ order: '1' });
    await expect(input).toHaveAttribute('name', 'field');
    await expect(input).toHaveAttribute('aria-describedby', 'hint');
    await expect({ ...root.dataset }).toEqual({ ds: 'radio', size: 'lg', dsState: 'default' });
  },
};

/** 선택 표시가 원 한가운데, 테두리 안쪽에 있다 */
export const Mark: Story = {
  render: (args) => (
    <>
      {radioSizes.map((size) => (
        <Radio key={size} {...args} size={size} label={size} defaultChecked />
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    for (const name of radioSizes) {
      const input = canvas.getByRole('radio', { name });
      const box = input.getBoundingClientRect();
      const mark = [...input.parentElement!.children]
        .slice(1)
        .find((el) => getComputedStyle(el).display !== 'none')!
        .getBoundingClientRect();
      await expect(mark.width).toBe(box.width / 2);
      await expect(mark.x + mark.width / 2).toBeCloseTo(box.x + box.width / 2, 1);
      await expect(mark.y + mark.height / 2).toBeCloseTo(box.y + box.height / 2, 1);
    }
  },
};

/** 누르는 곳은 24px 이상이고, 이름이 여러 줄이어도 표시가 첫 줄에 있다 */
export const Layout: Story = {
  render: (args) => (
    <div style={{ display: 'grid', width: 'calc(var(--ds-size-control-lg) * 3)' }}>
      {radioSizes.map((size) => (
        <Radio key={size} {...args} size={size} label={size} />
      ))}
      <Radio {...args} label="이름이 아주 길어서 두 줄이 넘는 경우에도 나란히 보입니다" />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = (name: string) => canvas.getByRole('radio', { name }).getBoundingClientRect();
    await expect(radioSizes.map((s) => box(s).width)).toEqual([16, 20, 24]);
    for (const size of radioSizes) {
      const root = canvas.getByText(size).closest('label')!.getBoundingClientRect();
      await expect(root.height).toBeGreaterThanOrEqual(24);
    }
    const long = canvas.getByText(/아주 길어서/);
    await expect(long.getBoundingClientRect().height).toBeGreaterThan(20);
    const input = canvas.getByRole('radio', { name: /아주 길어서/ });
    await expect(input.getBoundingClientRect().top).toBe(long.getBoundingClientRect().top);
  },
};

// 필수 prop: 빠뜨리면 타입 검사가 실패한다
void (() => [
  // @ts-expect-error label 이 없다
  <Radio key="1" />,
]);

/** 상태 로직(radio.state.ts)은 화면 없이도 확인할 수 있다 */
export const StateLogic: Story = {
  render: () => <></>,
  play: async () => {
    await expect(getRadioState({ disabled: false, invalid: false })).toBe('default');
    await expect(getRadioState({ disabled: false, invalid: true })).toBe('invalid');
    await expect(getRadioState({ disabled: true, invalid: true })).toBe('disabled');
  },
};

/** 포커스 라인은 배경을 바꾸지 않는다. focusWithRing 이 붙이는 두 속성으로 켜고 끈다 */
export const Ring: Story = {
  // 테스트를 돌리는 곳에 따라 마우스 커서가 칸 위에 있을 수 있다. hover 라인이 섞이지 않게 막는다
  render: () => (
    <div style={{ pointerEvents: 'none' }}>
      <Radio defaultChecked label="칸" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('radio', { name: '칸' });
    const look = () => {
      const { outlineColor, boxShadow, backgroundColor } = getComputedStyle(field);
      return { outlineColor, boxShadow, backgroundColor };
    };
    const base = look();
    await userEvent.tab();
    await expect(field).toHaveFocus();
    await waitFor(() => expect(look().outlineColor).not.toBe(base.outlineColor));
    await new Promise((done) => setTimeout(done, 150)); // 전환 0.1초
    const focused = look();
    await expect(focused.backgroundColor).toBe(base.backgroundColor);
    field.setAttribute('data-focus-hidden', 'true');
    await waitFor(() => expect(look()).toEqual(base));
    field.removeAttribute('data-focus-hidden');
    field.blur();
    field.setAttribute('data-focus-visible', 'true');
    await waitFor(() => expect(look()).toEqual(focused));
  },
};
