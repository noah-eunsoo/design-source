import type { Meta, StoryObj } from '@storybook/react-vite';
import { QuestionMark } from 'lucide-react';
import { IconButton } from '../../../icon-button/react/src/index';
import { Tooltip } from '../src/Tooltip';
import { tooltipPlacements } from '../src/tooltip.props.gen';

// 명세: components/tooltip/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Tooltip.test.stories.tsx

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  parameters: {
    dsComponent: 'tooltip',
    // 마우스를 올리거나 포커스해야 나타나서 표로 펼치지 않는다
    dsExamples: tooltipPlacements.map((placement) => ({
      title: `placement: ${placement}`,
      render: () => (
        <Tooltip placement={placement} content="메모는 이 브라우저에만 저장돼요">
          <IconButton icon={<QuestionMark />} label="저장 안내" variant="secondary" />
        </Tooltip>
      ),
    })),
  },
  args: {
    content: '메모는 이 브라우저에만 저장돼요',
    children: <IconButton icon={<QuestionMark />} label="저장 안내" variant="secondary" />,
  },
  argTypes: {
    placement: { control: 'inline-radio', options: tooltipPlacements },
    children: { control: false },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 마우스를 올리거나 Tab으로 포커스한다. 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {};
