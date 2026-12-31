import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from '../src/Input';
import { inputSizes } from '../src/input.props.gen';

// 명세: components/input/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Input.test.stories.tsx

/** 상태마다 넣는 속성. 문서의 "전체 예시"도 같은 값을 쓴다 */
const VALUE = { defaultValue: 'mina@example.com' };
const STATES = {
  default: {},
  hover: { className: 'pseudo-hover' },
  focus: { className: 'pseudo-focus-visible' },
  filled: VALUE,
  invalid: { ...VALUE, invalid: true },
  readOnly: { ...VALUE, readOnly: true },
  disabled: { ...VALUE, disabled: true },
};

const meta = {
  title: 'Components/Input',
  component: Input,
  tags: ['autodocs'],
  parameters: { dsComponent: 'input', dsStateArgs: STATES },
  args: { 'aria-label': '이메일', placeholder: 'name@example.com' },
  argTypes: { size: { control: 'inline-radio', options: inputSizes } },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 모든 prop을 Controls로 조작한다. 화면에서는 Label 로 이름을 붙인다. */
export const Playground: Story = {};

/** size × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-lg)' }}>
      {inputSizes.map((size) => (
        <div key={size} style={{ display: 'flex', gap: 'var(--ds-spacing-gap-lg)' }}>
          {Object.entries(STATES).map(([state, props]) => (
            <Input key={state} {...args} {...props} size={size} aria-label={`${size} ${state}`} />
          ))}
        </div>
      ))}
    </div>
  ),
};
