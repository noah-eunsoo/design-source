import type { Meta, StoryObj } from '@storybook/react-vite';
import { Radio } from '../src/Radio';
import { radioSizes } from '../src/radio.props.gen';
import { CHECKED, STATES } from './states';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. Code 탭에는 parameters.dsCode 가 나온다
// (.storybook/docs/code.ts 가 import 줄을 붙이고, npm run code:check 가 타입을 검사한다)

const meta = {
  title: 'Components/Radio/예시',
  component: Radio,
  tags: ['!autodocs'],
  args: { label: '최신순' },
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

/** size × 선택 여부 × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  parameters: {
    dsCode: [
      '{/* hover · focus는 CSS가 처리해서 코드가 같다 */}',
      ...radioSizes.map((size) => `<Radio size="${size}" name="sort" label="최신순" />`),
      '<Radio name="sort" label="최신순" defaultChecked />',
      '<Radio name="sort" label="최신순" invalid />',
      '<Radio name="sort" label="최신순" disabled />',
    ].join('\n'),
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-sm)' }}>
      {radioSizes.flatMap((size) =>
        Object.entries(CHECKED).map(([checked, on]) => (
          <div
            key={`${size} ${checked}`}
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
