import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Input } from '../src/Input';
import { inputSizes } from '../src/input.props.gen';
import { getInputState } from '../src/input.state';

// Input 동작 테스트 — spec.md 완료 기준 · a11y.md 체크리스트 (npm run test)

const meta = {
  title: 'Components/Input/Tests',
  component: Input,
  tags: ['!autodocs', 'tests'],
  args: { onChange: fn() },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

const css = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name);

/** 이름 · 입력 · 변경 알림. readOnly 는 포커스만 받고, disabled 는 건너뛴다 */
export const Typing: Story = {
  render: (args) => (
    <>
      <label htmlFor="a">첫째</label>
      <Input {...args} id="a" />
      <Input {...args} aria-label="비활성" disabled />
      <Input {...args} aria-label="읽기 전용" readOnly defaultValue="그대로" />
    </>
  ),
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.tab();
    const first = canvas.getByRole('textbox', { name: '첫째' });
    await expect(first).toHaveFocus();
    await userEvent.keyboard('가나{Enter}');
    await expect(first).toHaveValue('가나');
    await expect(args.onChange).toHaveBeenCalledTimes(2);
    await userEvent.tab();
    const fixed = canvas.getByRole('textbox', { name: '읽기 전용' });
    await expect(fixed).toHaveFocus();
    await userEvent.keyboard('다');
    await expect(fixed).toHaveValue('그대로');
  },
};

/** 오류는 aria-invalid 와 두꺼운 빨간 테두리로 알린다. 글자 위치와 크기는 그대로다 */
export const Invalid: Story = {
  render: (args) => (
    <>
      <Input {...args} aria-label="정상" />
      <Input {...args} aria-label="오류" invalid aria-describedby="why" />
      <span id="why">다시 확인해 주세요</span>
    </>
  ),
  play: async ({ canvas }) => {
    const [ok, bad] = ['정상', '오류'].map((name) => canvas.getByRole('textbox', { name }));
    await expect(ok).not.toHaveAttribute('aria-invalid');
    await expect(bad).toBeInvalid();
    await expect(bad).toHaveAccessibleDescription('다시 확인해 주세요');
    await expect(css(bad!, 'box-shadow')).not.toBe(css(ok!, 'box-shadow'));
    await expect(bad!.getBoundingClientRect().height).toBe(ok!.getBoundingClientRect().height);
    await expect(css(bad!, 'padding')).toBe(css(ok!, 'padding'));
  },
};

/** 크기와 너비 */
export const Layout: Story = {
  render: (args) => (
    <div style={{ width: 'calc(var(--ds-size-control-lg) * 6)' }}>
      {inputSizes.map((size) => (
        <Input key={size} {...args} aria-label={size} size={size} fullWidth />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const boxes = inputSizes.map((name) =>
      canvas.getByRole('textbox', { name }).getBoundingClientRect(),
    );
    await expect(boxes.map((b) => b.width)).toEqual([288, 288, 288]);
    await expect(boxes.map((b) => b.height)).toEqual([32, 40, 48]);
  },
};

const ref = createRef<HTMLInputElement>();
/** className · style · ref · 나머지 속성을 루트에 전달하고, 약속한 data 속성은 바뀌지 않는다 */
export const Extend: Story = {
  render: (args) => (
    <Input
      {...args}
      {...{ 'data-ds': 'other', 'data-ds-state': 'other', 'data-state': 'open' }}
      ref={ref}
      className="service"
      style={{ order: 1 }}
      aria-label="이름"
      name="field"
      required
    />
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByRole('textbox', { name: '이름' });
    await expect(ref.current).toBe(root);
    await expect(root).toHaveClass('service');
    await expect(root).toHaveStyle({ order: '1' });
    await expect(root).toHaveAttribute('name', 'field');
    await expect(root).toBeRequired();
    await expect({ ...root.dataset }).toEqual({
      ds: 'input',
      size: 'md',
      dsState: 'default',
      state: 'open',
    });
  },
};

/** 상태 로직(input.state.ts)은 화면 없이도 확인할 수 있다 */
export const StateLogic: Story = {
  render: () => <></>,
  play: async () => {
    const of = (disabled: boolean, readOnly: boolean, invalid: boolean) =>
      getInputState({ disabled, readOnly, invalid }).state;
    await expect(of(false, false, false)).toBe('default');
    await expect(of(false, false, true)).toBe('invalid');
    await expect(of(false, true, true)).toBe('readOnly');
    await expect(of(true, true, true)).toBe('disabled');
  },
};

/** 포커스 라인은 배경을 바꾸지 않는다. focusWithRing 이 붙이는 두 속성으로 켜고 끈다 */
export const Ring: Story = {
  // 테스트를 돌리는 곳에 따라 마우스 커서가 칸 위에 있을 수 있다. hover 라인이 섞이지 않게 막는다
  render: () => (
    <div style={{ pointerEvents: 'none' }}>
      <Input aria-label="칸" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: '칸' });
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
