import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionItem } from '../src/Accordion';

// 명세: components/accordion/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Accordion.test.stories.tsx

const STATES = {
  default: {},
  hover: { className: 'pseudo-hover-all' },
  focus: { className: 'pseudo-focus-visible-all' },
  disabled: { disabled: true },
};
const TITLE = '배송은 얼마나 걸리나요?';
const CONTENT = '결제한 다음 날부터 2~3일 걸려요.';

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  subcomponents: { AccordionItem },
  tags: ['autodocs'],
  parameters: { dsComponent: 'accordion', dsExamples: 'story' },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {
  render: (args) => (
    <Accordion {...args} style={{ maxWidth: 480 }}>
      <AccordionItem title={TITLE}>{CONTENT}</AccordionItem>
      <AccordionItem title="교환할 수 있나요?">받은 날부터 7일 안에 할 수 있어요.</AccordionItem>
      <AccordionItem title="해외로도 보내나요?" disabled>
        준비하고 있어요.
      </AccordionItem>
    </Accordion>
  ),
};

/** 펼침 여부 × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-xl)' }}>
      {[[], ['a']].map((open) => (
        <div key={open.length} style={{ display: 'flex', gap: 'var(--ds-spacing-gap-xl)' }}>
          {Object.entries(STATES).map(([state, props]) => (
            <Accordion key={state} defaultOpen={open} style={{ width: 320 }}>
              <AccordionItem {...props} value="a" title={TITLE}>
                {CONTENT}
              </AccordionItem>
            </Accordion>
          ))}
        </div>
      ))}
    </div>
  ),
};
