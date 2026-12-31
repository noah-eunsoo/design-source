import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from '../src/Checkbox';
import { checkboxSizes } from '../src/checkbox.props.gen';
import { CHECKED, STATES } from './states';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. 코드는 화면에 그린 컴포넌트에서 만든다(parameters.dsScreen).
// 묶음 제목은 data-code 에 적는다. 만드는 방법은 .storybook/docs/code.ts, 검사는 npm run code:check

const meta = {
  title: 'Components/Checkbox/예시',
  component: Checkbox,
  tags: ['!autodocs'],
  parameters: { dsScreen: true },
  args: { label: '약관에 동의합니다' },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** size × 선택 여부 × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-sm)' }}>
      {checkboxSizes.flatMap((size) =>
        Object.entries(CHECKED).map(([checked, on]) => (
          <div
            key={`${size} ${checked}`}
            data-code={`${size} · ${checked}`}
            style={{ display: 'flex', gap: 'var(--ds-spacing-gap-xl)' }}
          >
            {Object.entries(STATES).map(([state, props]) => (
              <Checkbox key={state} {...args} {...on} {...props} size={size} />
            ))}
          </div>
        )),
      )}
    </div>
  ),
};
