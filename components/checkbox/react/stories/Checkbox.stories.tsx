import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from '../src/Checkbox';
import { checkboxSizes } from '../src/checkbox.props.gen';

// 명세: components/checkbox/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Checkbox.test.stories.tsx

/** 상태마다 넣는 속성. 문서의 "전체 예시"도 같은 값을 쓴다 */
const STATES = {
  default: {},
  hover: { className: 'pseudo-hover' },
  focus: { className: 'pseudo-focus-visible-all' },
  invalid: { invalid: true },
  disabled: { disabled: true },
};
const CHECKED = {
  unchecked: {},
  checked: { defaultChecked: true },
  indeterminate: { indeterminate: true },
};

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  parameters: { dsComponent: 'checkbox', dsStateArgs: STATES },
  args: { label: '약관에 동의합니다' },
  argTypes: { size: { control: 'inline-radio', options: checkboxSizes } },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {};

/** size × 선택 여부 × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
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
