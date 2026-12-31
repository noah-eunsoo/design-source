import type { Meta, StoryObj } from '@storybook/react-vite';
import { Radio } from '../src/Radio';
import { radioSizes } from '../src/radio.props.gen';
import { CHECKED, STATES } from './states';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. 코드는 화면에 그린 컴포넌트에서 만든다(parameters.dsScreen).
// 묶음 제목은 data-code 에 적는다. 만드는 방법은 .storybook/docs/code.ts, 검사는 npm run code:check

const meta = {
  title: 'Components/Radio/예시',
  component: Radio,
  tags: ['!autodocs'],
  parameters: { dsScreen: true },
  args: { label: '최신순' },
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

/** size × 선택 여부 × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-sm)' }}>
      {radioSizes.flatMap((size) =>
        Object.entries(CHECKED).map(([checked, on]) => (
          <div
            key={`${size} ${checked}`}
            data-code={`${size} · ${checked}`}
            style={{ display: 'flex', gap: 'var(--ds-spacing-gap-xl)' }}
          >
            {Object.entries(STATES).map(([state, props]) => (
              <Radio key={state} {...args} {...on} {...props} size={size} />
            ))}
          </div>
        )),
      )}
    </div>
  ),
};
