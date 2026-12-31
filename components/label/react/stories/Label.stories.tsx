import type { Meta, StoryObj } from '@storybook/react-vite';
import { Label } from '../src/Label';
import { labelSizes } from '../src/label.props.gen';

// 명세: components/label/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Label.test.stories.tsx

const meta = {
  title: 'Components/Label',
  component: Label,
  tags: ['autodocs'],
  parameters: { dsComponent: 'label' },
  args: { label: '이메일', htmlFor: 'email' },
  argTypes: { size: { control: 'inline-radio', options: labelSizes } },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {};

/** size 3종과 필수 표시. Figma와 나란히 볼 화면 */
export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-lg)' }}>
      {labelSizes.map((size) => (
        <div key={size} style={{ display: 'flex', gap: 'var(--ds-spacing-gap-xl)' }}>
          <Label {...args} size={size} />
          <Label {...args} size={size} required />
        </div>
      ))}
    </div>
  ),
};
