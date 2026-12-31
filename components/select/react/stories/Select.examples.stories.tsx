import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from '../src/Select';
import { selectSizes } from '../src/select.props.gen';
import { STATES } from './states';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. 코드는 화면에 그린 컴포넌트에서 만든다(parameters.dsScreen).
// 묶음 제목은 data-code 에 적는다. 만드는 방법은 .storybook/docs/code.ts, 검사는 npm run code:check

const meta = {
  title: 'Components/Select/예시',
  component: Select,
  tags: ['!autodocs'],
  parameters: { dsScreen: true },
  args: {
    'aria-label': '정렬',
    children: [
      <option key="new" value="new">
        최신순
      </option>,
      <option key="name" value="name">
        이름순
      </option>,
    ],
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** size × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-xl)' }}>
      {selectSizes.map((size) => (
        <div
          key={size}
          data-code={size}
          style={{ display: 'flex', gap: 'var(--ds-spacing-gap-xl)' }}
        >
          {Object.entries(STATES).map(([state, props]) => (
            <Select key={state} {...args} {...props} size={size} />
          ))}
        </div>
      ))}
    </div>
  ),
};
