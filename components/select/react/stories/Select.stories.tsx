import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from '../src/Select';
import { selectSizes } from '../src/select.props.gen';
import { STATES } from './states';

// 명세: components/select/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Select.test.stories.tsx

const meta = {
  title: 'Components/Select',
  component: Select,
  tags: ['autodocs'],
  parameters: { dsComponent: 'select', dsStateArgs: STATES },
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
  argTypes: {
    size: { control: 'inline-radio', options: selectSizes },
    children: { control: false },
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {};
