import type { Meta, StoryObj } from '@storybook/react-vite';
import { Radio } from '../src/Radio';
import { radioSizes } from '../src/radio.props.gen';
import { STATES } from './states';

// 명세: components/radio/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Radio.test.stories.tsx

const meta = {
  title: 'Components/Radio',
  component: Radio,
  tags: ['autodocs'],
  parameters: { dsComponent: 'radio', dsStateArgs: STATES },
  args: { label: '최신순' },
  argTypes: { size: { control: 'inline-radio', options: radioSizes } },
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {};
