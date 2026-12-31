// 분류별 컴포넌트 목록. 미리보기는 실제 컴포넌트이고, 누를 수 없게(inert) 둔다. 카드 전체가 링크다
import type { ReactNode } from 'react';
import { Pin, Plus, X } from 'lucide-react';
import {
  Accordion,
  AccordionItem,
  Button,
  Checkbox,
  IconButton,
  Input,
  Label,
  Radio,
  Select,
  Textarea,
} from '@noah-eunsoo/react-ui';
import { GROUPS, componentsIn } from './site';
import styles from './docs.module.css';

const PREVIEWS: Record<string, ReactNode> = {
  button: (
    <>
      <Button label="저장" />
      <Button label="취소" variant="secondary" />
    </>
  ),
  'icon-button': (
    <>
      <IconButton label="추가" icon={<Plus />} />
      <IconButton label="고정" variant="secondary" icon={<Pin />} />
    </>
  ),
  label: <Label htmlFor="list-none" label="이메일" showRequired />,
  input: <Input aria-label="예시" placeholder="홍길동" />,
  textarea: <Textarea aria-label="예시" placeholder="메모를 입력하세요" />,
  checkbox: (
    <div>
      <Checkbox label="메일" defaultChecked />
      <br />
      <Checkbox label="문자" />
    </div>
  ),
  radio: (
    <div>
      <Radio label="최신순" name="list-radio" defaultChecked />
      <br />
      <Radio label="이름순" name="list-radio" />
    </div>
  ),
  select: (
    <Select aria-label="예시">
      <option>최신순</option>
    </Select>
  ),
  accordion: (
    <Accordion className={styles.listAccordion}>
      <AccordionItem heading="배송은 얼마나 걸리나요?">2~3일</AccordionItem>
      <AccordionItem heading="교환할 수 있나요?">7일 안에</AccordionItem>
    </Accordion>
  ),
  // Dialog와 Tooltip은 열려 있을 때만 화면 맨 위에 그려져서, 목록에서는 닮은 상자를 그린다
  dialog: (
    <div className={styles.listDialog}>
      <div>
        메모를 삭제할까요?
        <X />
      </div>
      <Button size="sm" label="취소" variant="secondary" />
      <Button size="sm" label="삭제" variant="danger" />
    </div>
  ),
  tooltip: (
    <div className={styles.listTooltip}>
      <span>고정</span>
      <IconButton label="고정" variant="secondary" icon={<Pin />} />
    </div>
  ),
};

export function ComponentList({ root, level }: { root: string; level: 2 | 3 }) {
  const Group = `h${level}` as 'h2';
  const Name = `h${level + 1}` as 'h3';
  return GROUPS.map((group) => (
    <section key={group} className={styles.group}>
      <Group>
        {group} <span className={styles.count}>{componentsIn(group).length}</span>
      </Group>
      <div className={styles.cards}>
        {componentsIn(group).map(({ id, title, path }) => (
          <div key={id} className={styles.card}>
            <Name>
              <a href={`${root}${path}`}>{title}</a>
            </Name>
            <div className={styles.cardPreview} inert aria-hidden="true">
              {PREVIEWS[id]}
            </div>
          </div>
        ))}
      </div>
    </section>
  ));
}
