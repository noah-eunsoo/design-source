import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionItem } from '../src/Accordion';
import { ACCORDION_EXAMPLES, CONTENT, TITLE } from './AccordionStates';

// 명세: components/accordion/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Accordion.test.stories.tsx

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  subcomponents: { AccordionItem },
  tags: ['autodocs'],
  parameters: { dsComponent: 'accordion', dsExamples: ACCORDION_EXAMPLES },
  args: {
    children: [
      <AccordionItem key="1" heading={TITLE}>
        {CONTENT}
      </AccordionItem>,
      <AccordionItem key="2" heading="교환할 수 있나요?">
        받은 날부터 7일 안에 할 수 있어요.
      </AccordionItem>,
      <AccordionItem key="3" heading="해외로도 보내나요?" disabled>
        준비하고 있어요.
      </AccordionItem>,
    ],
  },
  argTypes: { children: { control: false } },
  decorators: [
    (Story) => (
      <div style={{ width: 480, maxWidth: '100%' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {};
