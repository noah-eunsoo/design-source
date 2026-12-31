import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Checkbox } from '../src/Checkbox';
import { checkboxSizes } from '../src/checkbox.props.gen';
import { getCheckboxState } from '../src/checkbox.state';

// Checkbox 동작 테스트 — spec.md 완료 기준 · a11y.md 체크리스트 (npm run test)

const meta = {
  title: 'Components/Checkbox/Tests',
  component: Checkbox,
  tags: ['!autodocs', 'tests'],
  args: { label: '약관에 동의합니다', onChange: fn() },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 이름을 누르거나 Space 를 누르면 바뀐다. disabled 는 Tab 으로 건너뛴다 */
export const Toggle: Story = {
  render: (args) => (
    <>
      <Checkbox {...args} />
      <Checkbox {...args} label="비활성" disabled />
      <Checkbox {...args} label="마지막" />
    </>
  ),
  play: async ({ canvas, args, userEvent }) => {
    const input = canvas.getByRole('checkbox', { name: '약관에 동의합니다' });
    await userEvent.click(canvas.getByText('약관에 동의합니다'));
    await expect(input).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(input).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(input).not.toBeChecked();
    await userEvent.keyboard('{Enter}');
    await expect(input).not.toBeChecked();
    await userEvent.tab();
    await expect(canvas.getByRole('checkbox', { name: '마지막' })).toHaveFocus();
    await expect(canvas.getByRole('checkbox', { name: '비활성' })).toBeDisabled();
  },
};

function SelectAll() {
  const [on, setOn] = useState([true, false]);
  const count = on.filter(Boolean).length;
  return (
    <fieldset>
      <legend>알림</legend>
      <Checkbox
        label="전체"
        checked={count === 2}
        indeterminate={count === 1}
        onChange={(e) => setOn([e.target.checked, e.target.checked])}
      />
      {['메일', '문자'].map((label, i) => (
        <Checkbox
          key={label}
          label={label}
          checked={on[i]}
          onChange={(e) => setOn(on.map((x, j) => (i === j ? e.target.checked : x)))}
        />
      ))}
    </fieldset>
  );
}
/** 일부만 선택됨: 스크린리더에도 "일부 선택"으로 전해지고, 다시 그려도 유지된다 */
export const Indeterminate: Story = {
  render: () => <SelectAll />,
  play: async ({ canvas, userEvent }) => {
    const all = canvas.getByRole<HTMLInputElement>('checkbox', { name: '전체' });
    await expect(all).toBePartiallyChecked();
    await userEvent.click(all);
    await expect(all).toBeChecked();
    await expect(all).not.toBePartiallyChecked();
    await userEvent.click(canvas.getByRole('checkbox', { name: '메일' }));
    await expect(all).toBePartiallyChecked();
    await userEvent.click(canvas.getByRole('checkbox', { name: '문자' }));
    await expect(all).not.toBeChecked();
    await expect(all).not.toBePartiallyChecked();
  },
};

/** 오류는 aria-invalid 로도 알린다 */
export const Invalid: Story = {
  args: { invalid: true, required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toBeInvalid();
    await expect(canvas.getByRole('checkbox')).toBeRequired();
  },
};

const ref = createRef<HTMLInputElement>();
/** className · style 은 바깥에, ref 와 나머지 속성은 <input> 에 들어간다. 약속한 data 속성은 바뀌지 않는다 */
export const Extend: Story = {
  render: (args) => (
    <Checkbox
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
    const input = canvas.getByRole('checkbox', { name: '약관에 동의합니다' });
    const root = input.closest('label')!;
    await expect(ref.current).toBe(input);
    await expect(root).toHaveClass('service');
    await expect(root).toHaveStyle({ order: '1' });
    await expect(input).toHaveAttribute('name', 'field');
    await expect(input).toHaveAttribute('aria-describedby', 'hint');
    await expect({ ...root.dataset }).toEqual({ ds: 'checkbox', size: 'lg', dsState: 'default' });
  },
};

/** 선택 표시가 네모 한가운데, 테두리 안쪽에 있다 */
export const Mark: Story = {
  render: (args) => (
    <>
      {checkboxSizes.map((size) => (
        <Checkbox key={size} {...args} size={size} label={size} defaultChecked />
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    for (const name of checkboxSizes) {
      const input = canvas.getByRole('checkbox', { name });
      const box = input.getBoundingClientRect();
      const mark = [...input.parentElement!.children]
        .slice(1)
        .find((el) => getComputedStyle(el).display !== 'none')!
        .getBoundingClientRect();
      await expect(mark.width).toBe(box.width - 4);
      await expect(mark.x + mark.width / 2).toBeCloseTo(box.x + box.width / 2, 1);
      await expect(mark.y + mark.height / 2).toBeCloseTo(box.y + box.height / 2, 1);
    }
  },
};

/** 누르는 곳은 24px 이상이고, 이름이 여러 줄이어도 표시가 첫 줄에 있다 */
export const Layout: Story = {
  render: (args) => (
    <div style={{ display: 'grid', width: 'calc(var(--ds-size-control-lg) * 3)' }}>
      {checkboxSizes.map((size) => (
        <Checkbox key={size} {...args} size={size} label={size} />
      ))}
      <Checkbox {...args} label="이름이 아주 길어서 두 줄이 넘는 경우에도 나란히 보입니다" />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = (name: string) => canvas.getByRole('checkbox', { name }).getBoundingClientRect();
    await expect(checkboxSizes.map((s) => box(s).width)).toEqual([16, 20, 24]);
    for (const size of checkboxSizes) {
      const root = canvas.getByText(size).closest('label')!.getBoundingClientRect();
      await expect(root.height).toBeGreaterThanOrEqual(24);
    }
    const long = canvas.getByText(/아주 길어서/);
    await expect(long.getBoundingClientRect().height).toBeGreaterThan(20);
    const input = canvas.getByRole('checkbox', { name: /아주 길어서/ });
    await expect(input.getBoundingClientRect().top).toBe(long.getBoundingClientRect().top);
  },
};

// 필수 prop: 빠뜨리면 타입 검사가 실패한다
void (() => [
  // @ts-expect-error label 이 없다
  <Checkbox key="1" />,
]);

/** 상태 로직(checkbox.state.ts)은 화면 없이도 확인할 수 있다 */
export const StateLogic: Story = {
  render: () => <></>,
  play: async () => {
    await expect(getCheckboxState({ disabled: false, invalid: false })).toBe('default');
    await expect(getCheckboxState({ disabled: false, invalid: true })).toBe('invalid');
    await expect(getCheckboxState({ disabled: true, invalid: true })).toBe('disabled');
  },
};

/** 포커스 라인은 배경을 바꾸지 않는다. focusWithRing 이 붙이는 두 속성으로 켜고 끈다 */
export const Ring: Story = {
  // 테스트를 돌리는 곳에 따라 마우스 커서가 칸 위에 있을 수 있다. hover 라인이 섞이지 않게 막는다
  render: () => (
    <div style={{ pointerEvents: 'none' }}>
      <Checkbox defaultChecked label="칸" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('checkbox', { name: '칸' });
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
