import type { Meta, StoryObj } from '@storybook/react-vite';
import { Label } from '../src/Label';
import { labelSizes } from '../src/label.props.gen';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. 코드는 화면에 그린 컴포넌트에서 만든다(parameters.dsScreen).
// 묶음 제목은 data-code 에 적는다. 만드는 방법은 .storybook/docs/code.ts, 검사는 npm run code:check

const meta = {
  title: 'Components/Label/예시',
  component: Label,
  tags: ['!autodocs'],
  parameters: { dsScreen: true },
  args: { label: '이메일', htmlFor: 'email' },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

/** size 3종과 필수 표시. Figma와 나란히 볼 화면 */
export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-lg)' }}>
      {labelSizes.map((size) => (
        <div
          key={size}
          data-code={size}
          style={{ display: 'flex', gap: 'var(--ds-spacing-gap-xl)' }}
        >
          <Label {...args} size={size} />
          <Label {...args} size={size} showRequired />
        </div>
      ))}
    </div>
  ),
};
