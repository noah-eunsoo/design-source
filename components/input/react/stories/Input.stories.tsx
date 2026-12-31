import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from '../src/Input';
import { inputSizes } from '../src/input.props.gen';
import { STATES } from './states';

// 명세: components/input/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Input.test.stories.tsx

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
