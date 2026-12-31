import { Accordion, AccordionItem } from '../src/Accordion';

const STATES = {
  default: {},
  hover: { className: 'pseudo-hover-all' },
  focus: { className: 'pseudo-focus-visible-all' },
  disabled: { disabled: true },
};
export const TITLE = '배송은 얼마나 걸리나요?';
export const CONTENT = '결제한 다음 날부터 2~3일 걸려요.';

/** 펼침 여부 × 상태. 예시 화면과 문서의 "전체 예시"가 함께 쓴다 */
export function AccordionStates() {
  return (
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
  );
}
