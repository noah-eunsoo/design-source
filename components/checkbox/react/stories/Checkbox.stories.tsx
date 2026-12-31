import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from '../src/Checkbox';
import { checkboxSizes } from '../src/checkbox.props.gen';
import { STATES } from './states';

// 명세: components/checkbox/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Checkbox.test.stories.tsx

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
