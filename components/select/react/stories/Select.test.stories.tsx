import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Select } from '../src/Select';
import { selectSizes } from '../src/select.props.gen';
import { getSelectState } from '../src/select.state';

// Select 동작 테스트 — spec.md 완료 기준 · a11y.md 체크리스트 (npm run test)
// 펼친 목록은 브라우저가 페이지 밖에 그려서 여기서 열어 볼 수 없다.

const options = (
  <>
    <option value="">골라 주세요</option>
    <option value="new">최신순</option>
    <option value="name">이름순</option>
  </>
);

const meta = {
  title: 'Components/Select/Tests',
  component: Select,
  tags: ['!autodocs', 'tests'],
  args: { children: options, onChange: fn() },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 이름을 label 로 붙이고, 고르면 값이 바뀐다. disabled 는 Tab 으로 건너뛴다 */
export const Choose: Story = {
  render: (args) => (
    <>
      <label htmlFor="sort">정렬</label>
      <Select {...args} id="sort" />
      <Select {...args} aria-label="비활성" disabled />
      <Select {...args} aria-label="마지막" />
    </>
  ),
  play: async ({ canvas, args, userEvent }) => {
    const select = canvas.getByRole('combobox', { name: '정렬' });
    await userEvent.tab();
    await expect(select).toHaveFocus();
    await userEvent.selectOptions(select, 'name');
    await expect(select).toHaveValue('name');
    await expect(select).toHaveDisplayValue('이름순');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    await expect(canvas.getByRole('combobox', { name: '마지막' })).toHaveFocus();
    await expect(canvas.getByRole('combobox', { name: '비활성' })).toBeDisabled();
  },
};

/** 오류는 aria-invalid 로도 알리고, 테두리가 두꺼워져도 크기가 같다 */
export const Invalid: Story = {
  render: (args) => (
    <>
      <Select {...args} aria-label="오류" invalid required />
      <Select {...args} aria-label="보통" />
    </>
  ),
  play: async ({ canvas }) => {
    const bad = canvas.getByRole('combobox', { name: '오류' });
    const ok = canvas.getByRole('combobox', { name: '보통' });
    await expect(bad).toBeInvalid();
    await expect(ok).toBeValid();
    await expect(bad.getBoundingClientRect().width).toBe(ok.getBoundingClientRect().width);
  },
};

const ref = createRef<HTMLSelectElement>();
/** className · style 은 바깥에, ref 와 나머지 속성은 <select> 에 들어간다. 약속한 data 속성은 바뀌지 않는다 */
export const Extend: Story = {
  render: (args) => (
    <Select
      {...args}
      ref={ref}
      aria-label="정렬"
      className="service"
      style={{ order: 1 }}
      name="field"
      size="lg"
      aria-describedby="hint"
    />
  ),
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: '정렬' });
    const root = select.parentElement!;
    await expect(ref.current).toBe(select);
    await expect(root).toHaveClass('service');
    await expect(root).toHaveStyle({ order: '1' });
    await expect(select).toHaveAttribute('name', 'field');
    await expect(select).toHaveAttribute('aria-describedby', 'hint');
    await expect({ ...root.dataset }).toEqual({ ds: 'select', size: 'lg', dsState: 'default' });
  },
};

/** 높이는 Input 과 같고, 아이콘은 안쪽 오른쪽 가운데에 있다. 좁아도 부모 밖으로 넘치지 않는다 */
export const Layout: Story = {
  render: (args) => (
    <div style={{ width: 'calc(var(--ds-size-control-lg) * 3)' }}>
      {selectSizes.map((size) => (
        <Select key={size} {...args} size={size} aria-label={size} fullWidth />
      ))}
      <Select aria-label="긴 글자">
        <option>이름이 아주 길어서 한 줄에 들어가지 않는 항목입니다</option>
      </Select>
    </div>
  ),
  play: async ({ canvas }) => {
    const get = (name: string) => canvas.getByRole('combobox', { name });
    await expect(selectSizes.map((s) => get(s).getBoundingClientRect().height)).toEqual([
      32, 40, 48,
    ]);
    for (const [i, size] of selectSizes.entries()) {
      const box = get(size).getBoundingClientRect();
      const icon = get(size).parentElement!.querySelector('svg')!.getBoundingClientRect();
      await expect(icon.width).toBe([16, 20, 24][i]);
      await expect(icon.y + icon.height / 2).toBeCloseTo(box.y + box.height / 2, 1);
      await expect(icon.right).toBeLessThan(box.right);
      await expect(box.width).toBe(144);
    }
    await expect(get('긴 글자').getBoundingClientRect().width).toBeLessThanOrEqual(144);
  },
};

/** 상태 로직(select.state.ts)은 화면 없이도 확인할 수 있다 */
export const StateLogic: Story = {
  render: () => <></>,
  play: async () => {
    await expect(getSelectState({ disabled: false, invalid: false })).toBe('default');
    await expect(getSelectState({ disabled: false, invalid: true })).toBe('invalid');
    await expect(getSelectState({ disabled: true, invalid: true })).toBe('disabled');
  },
};

/** 포커스 라인은 배경을 바꾸지 않는다. focusWithRing 이 붙이는 두 속성으로 켜고 끈다 */
export const Ring: Story = {
  // 테스트를 돌리는 곳에 따라 마우스 커서가 칸 위에 있을 수 있다. hover 라인이 섞이지 않게 막는다
  render: () => (
    <div style={{ pointerEvents: 'none' }}>
      <Select aria-label="칸" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: '칸' });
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
