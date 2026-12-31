import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef } from 'react';
import { expect } from 'storybook/test';
import { Label } from '../src/Label';

// Label 동작 테스트 — spec.md 완료 기준 · a11y.md 체크리스트 (npm run test)

const meta = {
  title: 'Components/Label/Tests',
  component: Label,
  tags: ['!autodocs', 'tests'],
  args: { label: '이메일', htmlFor: 'field' },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 입력칸의 이름이 되고, 누르면 입력칸에 포커스가 간다 */
export const NamesField: Story = {
  render: (args) => (
    <>
      <Label {...args} />
      <input id="field" />
      <Label {...args} htmlFor="must" label="이름" showRequired />
      <input id="must" required />
      <Label {...args} htmlFor="en" label="Name" showRequired requiredLabel="(required)" />
      <input id="en" required />
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('이메일'));
    await expect(canvas.getByRole('textbox', { name: '이메일' })).toHaveFocus();
    await expect(canvas.getByRole('textbox', { name: '이름 (필수)' })).toBeRequired();
    await expect(canvas.getByRole('textbox', { name: 'Name (required)' })).toBeVisible();
  },
};

// 필수 prop: 빠뜨리면 타입 검사가 실패한다
void (() => [
  // @ts-expect-error htmlFor 가 없다
  <Label key="1" label="이메일" />,
  // @ts-expect-error label 이 없다
  <Label key="2" htmlFor="a" />,
]);

const ref = createRef<HTMLLabelElement>();
/** className · style · ref · 나머지 속성을 루트에 전달하고, 약속한 data 속성은 바뀌지 않는다 */
export const Extend: Story = {
  render: (args) => (
    <>
      <Label
        {...args}
        {...{ 'data-ds': 'other' }}
        ref={ref}
        size="lg"
        className="service"
        style={{ order: 1 }}
        title="안내"
      />
      <input id="field" />
    </>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByText('이메일');
    await expect(ref.current).toBe(root);
    await expect(root).toHaveClass('service');
    await expect(root).toHaveStyle({ order: '1' });
    await expect(root).toHaveAttribute('title', '안내');
    await expect({ ...root.dataset }).toEqual({ ds: 'label', size: 'lg' });
  },
};
