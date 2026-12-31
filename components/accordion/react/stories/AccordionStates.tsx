import { Accordion, AccordionItem } from '../src/Accordion';

const STATES: Record<string, { className?: string; disabled?: boolean }> = {
  default: {},
  hover: { className: 'pseudo-hover-all' },
  focus: { className: 'pseudo-focus-visible-all' },
  disabled: { disabled: true },
};
export const TITLE = '배송은 얼마나 걸리나요?';
export const CONTENT = '결제한 다음 날부터 2~3일 걸려요.';

/** 상태마다 하나씩. 예시 화면과 문서의 "전체 예시"가 함께 쓴다 */
export const accordionRow = (title: string, defaultOpenItems?: string[]) => (
  <div
    key={title}
    data-code={title}
    style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ds-spacing-gap-xl)' }}
  >
    {Object.entries(STATES).map(([state, { className, ...props }]) => (
      <div key={state} className={className} style={{ width: 320 }}>
        <Accordion defaultOpenItems={defaultOpenItems}>
          <AccordionItem {...props} itemId="a" heading={TITLE}>
            {CONTENT}
          </AccordionItem>
        </Accordion>
      </div>
    ))}
  </div>
);

export const ACCORDION_EXAMPLES = [
  { title: '접힘', render: () => accordionRow('접힘') },
  { title: '펼침', render: () => accordionRow('펼침', ['a']) },
];
