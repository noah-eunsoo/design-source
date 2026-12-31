import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from '../src/Textarea';
import { textareaSizes } from '../src/textarea.props.gen';
import { STATES } from './states';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. Code 탭에는 parameters.dsCode 가 나온다
// (.storybook/docs/code.ts 가 import 줄을 붙이고, npm run code:check 가 타입을 검사한다)

const meta = {
  title: 'Components/Textarea/예시',
  component: Textarea,
  tags: ['!autodocs'],
  args: { 'aria-label': '메모', placeholder: '메모를 입력하세요' },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** size × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  parameters: {
    dsCode: [
      '{/* hover · focus는 CSS가 처리해서 코드가 같다 */}',
      ...textareaSizes.map(
        (size) => `<Textarea size="${size}" aria-label="메모" placeholder="메모를 입력하세요" />`,
      ),
      '<Textarea aria-label="메모" defaultValue="오늘 할 일" invalid />',
      '<Textarea aria-label="메모" defaultValue="오늘 할 일" readOnly />',
      '<Textarea aria-label="메모" defaultValue="오늘 할 일" disabled />',
    ].join('\n'),
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-lg)' }}>
      {textareaSizes.map((size) => (
        <div key={size} style={{ display: 'flex', gap: 'var(--ds-spacing-gap-lg)' }}>
          {Object.entries(STATES).map(([state, props]) => (
            <Textarea
              key={state}
              {...args}
              {...props}
              size={size}
              aria-label={`${size} ${state}`}
            />
          ))}
        </div>
      ))}
    </div>
  ),
};
