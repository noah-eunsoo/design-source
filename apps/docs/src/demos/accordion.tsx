import { Accordion, AccordionItem } from '@noah-eunsoo/react-ui';

export default function Demo() {
  return (
    <Accordion defaultOpenItems={['shipping']} style={{ width: '100%' }}>
      <AccordionItem itemId="shipping" heading="배송은 얼마나 걸리나요?">
        결제한 다음 날부터 2~3일 걸려요.
      </AccordionItem>
      <AccordionItem heading="교환할 수 있나요?">받은 날부터 7일 안에 할 수 있어요.</AccordionItem>
      <AccordionItem heading="해외로도 보내나요? (비활성)" disabled>
        준비하고 있어요.
      </AccordionItem>
    </Accordion>
  );
}
