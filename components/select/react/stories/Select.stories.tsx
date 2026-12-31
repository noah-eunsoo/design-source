import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from '../src/Select';
import { selectSizes } from '../src/select.props.gen';

// 명세: components/select/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Select.test.stories.tsx

/** 상태마다 넣는 속성. 문서의 "전체 예시"도 같은 값을 쓴다 */
const STATES = {
  default: {},
  hover: { className: 'pseudo-hover' },
  focus: { className: 'pseudo-focus-visible-all' },
  invalid: { invalid: true },
  disabled: { disabled: true },
};

const meta = {
  title: 'Components/Select',
  component: Select,
  tags: ['autodocs'],
  parameters: { dsComponent: 'select', dsStateArgs: STATES },
  args: {
    'aria-label': '정렬',
    children: (
      <>
        <option value="new">최신순</option>
        <option value="name">이름순</option>
      </>
    ),
  },
  argTypes: {
    size: { control: 'inline-radio', options: selectSizes },
    children: { control: false },
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {};

/** size × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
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
