import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from '../src/Textarea';
import { textareaSizes } from '../src/textarea.props.gen';
import { STATES } from './states';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. 코드는 화면에 그린 컴포넌트에서 만든다(parameters.dsScreen).
// 묶음 제목은 data-code 에 적는다. 만드는 방법은 .storybook/docs/code.ts, 검사는 npm run code:check

const meta = {
  title: 'Components/Textarea/예시',
  component: Textarea,
  tags: ['!autodocs'],
  parameters: { dsScreen: true },
  args: { 'aria-label': '메모', placeholder: '메모를 입력하세요' },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** size × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-lg)' }}>
      {textareaSizes.map((size) => (
        <div
          key={size}
          data-code={size}
          style={{ display: 'flex', gap: 'var(--ds-spacing-gap-lg)' }}
        >
          {Object.entries(STATES).map(([state, props]) => (
            <Textarea key={state} {...args} {...props} size={size} />
          ))}
        </div>
      ))}
    </div>
  ),
};
