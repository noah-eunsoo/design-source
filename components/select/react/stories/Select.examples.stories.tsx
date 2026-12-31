import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from '../src/Select';
import { selectSizes } from '../src/select.props.gen';
import { STATES } from './states';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. Code 탭에는 parameters.dsCode 가 나온다
// (.storybook/docs/code.ts 가 import 줄을 붙이고, npm run code:check 가 타입을 검사한다)

const meta = {
  title: 'Components/Select/예시',
  component: Select,
  tags: ['!autodocs'],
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
  parameters: {
    dsCode: [
      '{/* hover · focus는 CSS가 처리해서 코드가 같다 */}',
      ...[...selectSizes.map((size) => `size="${size}"`), 'invalid', 'disabled'].map(
        (prop) => `<Select aria-label="정렬" ${prop}>
  <option value="new">최신순</option>
  <option value="name">이름순</option>
</Select>`,
      ),
    ].join('\n'),
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-xl)' }}>
      {selectSizes.map((size) => (
        <div key={size} style={{ display: 'flex', gap: 'var(--ds-spacing-gap-xl)' }}>
          {Object.entries(STATES).map(([state, props]) => (
            <Select key={state} {...args} {...props} size={size} aria-label={`${size} ${state}`} />
          ))}
        </div>
      ))}
    </div>
  ),
};
