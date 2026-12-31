import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from '../src/Checkbox';
import { checkboxSizes } from '../src/checkbox.props.gen';
import { CHECKED, STATES } from './states';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. Code 탭에는 parameters.dsCode 가 나온다
// (.storybook/docs/code.ts 가 import 줄을 붙이고, npm run code:check 가 타입을 검사한다)

const meta = {
  title: 'Components/Checkbox/예시',
  component: Checkbox,
  tags: ['!autodocs'],
  args: { label: '약관에 동의합니다' },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** size × 선택 여부 × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  parameters: {
    dsCode: [
      '{/* hover · focus는 CSS가 처리해서 코드가 같다 */}',
      ...checkboxSizes.map((size) => `<Checkbox size="${size}" label="약관에 동의합니다" />`),
      '<Checkbox label="약관에 동의합니다" defaultChecked />',
      '<Checkbox label="약관에 동의합니다" indeterminate />',
      '<Checkbox label="약관에 동의합니다" invalid />',
      '<Checkbox label="약관에 동의합니다" disabled />',
    ].join('\n'),
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-sm)' }}>
      {checkboxSizes.flatMap((size) =>
        Object.entries(CHECKED).map(([checked, on]) => (
          <div
            key={`${size} ${checked}`}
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
