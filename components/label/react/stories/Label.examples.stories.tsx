import type { Meta, StoryObj } from '@storybook/react-vite';
import { Label } from '../src/Label';
import { labelSizes } from '../src/label.props.gen';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. Code 탭에는 parameters.dsCode 가 나온다
// (.storybook/docs/code.ts 가 import 줄을 붙이고, npm run code:check 가 타입을 검사한다)

const meta = {
  title: 'Components/Label/예시',
  component: Label,
  tags: ['!autodocs'],
  args: { label: '이메일', htmlFor: 'email' },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

/** size 3종과 필수 표시. Figma와 나란히 볼 화면 */
export const States: Story = {
  parameters: {
    dsCode: labelSizes
      .flatMap((size) => [
        `<Label size="${size}" label="이메일" htmlFor="email" />`,
        `<Label size="${size}" label="이메일" htmlFor="email" required />`,
      ])
      .join('\n'),
  },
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
