import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from '../src/Input';
import { inputSizes } from '../src/input.props.gen';
import { STATES } from './states';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. Code 탭에는 parameters.dsCode 가 나온다
// (.storybook/docs/code.ts 가 import 줄을 붙이고, npm run code:check 가 타입을 검사한다)

const meta = {
  title: 'Components/Input/예시',
  component: Input,
  tags: ['!autodocs'],
  args: { 'aria-label': '이메일', placeholder: 'name@example.com' },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

/** size × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  parameters: {
    dsCode: [
      '{/* hover · focus는 CSS가 처리해서 코드가 같다 */}',
      ...inputSizes.map(
        (size) => `<Input size="${size}" aria-label="이메일" placeholder="name@example.com" />`,
      ),
      '<Input aria-label="이메일" defaultValue="mina@example.com" invalid />',
      '<Input aria-label="이메일" defaultValue="mina@example.com" readOnly />',
      '<Input aria-label="이메일" defaultValue="mina@example.com" disabled />',
    ].join('\n'),
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-lg)' }}>
      {inputSizes.map((size) => (
        <div key={size} style={{ display: 'flex', gap: 'var(--ds-spacing-gap-lg)' }}>
          {Object.entries(STATES).map(([state, props]) => (
            <Input key={state} {...args} {...props} size={size} aria-label={`${size} ${state}`} />
          ))}
        </div>
      ))}
    </div>
  ),
};
