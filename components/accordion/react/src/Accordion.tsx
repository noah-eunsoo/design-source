import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
} from 'react';
import { ChevronDown } from 'lucide-react';
import { createAccordion, itemAttributes } from '../../core/index';
import { accordionDefaults, type AccordionBaseProps } from './accordion.props.gen';
import styles from './Accordion.module.css';

// Accordion — 명세: components/accordion/ (props.json · spec.md · design.md · a11y.md)
// 상태와 동작은 코어(core/)에 있고, 여기서는 화면에 잇기만 한다.

type GroupProps = Pick<AccordionBaseProps, 'openMode' | 'headingLevel'>;
type ItemProps = Pick<AccordionBaseProps, 'heading' | 'itemId' | 'disabled'>;

export type AccordionProps = GroupProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof GroupProps> &
  // 코어의 타입을 그대로 쓰지 않는다. 코어는 따로 배포하지 않아서 패키지의 타입 파일이 가리킬 수 없다
  {
    /** 펼친 항목의 itemId 목록. 넣으면 서비스가 상태를 정한다. onOpenChange 와 함께 쓴다 */
    openItems?: readonly string[];
    /** 처음에 펼쳐 둘 항목의 itemId 목록 */
    defaultOpenItems?: readonly string[];
    /** 펼친 항목이 바뀔 때 */
    onOpenChange?: (openItems: string[]) => void;
  };

export type AccordionItemProps = ItemProps & Omit<HTMLAttributes<HTMLDivElement>, keyof ItemProps>;

const Context = createContext<{
  openItems: readonly string[];
  toggle: (itemId: string) => void;
  level: NonNullable<GroupProps['headingLevel']>;
} | null>(null);

/** 제목을 누르면 내용을 펼치고 접는다. 안에 AccordionItem 을 넣는다 */
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(props, ref) {
  const {
    openMode = accordionDefaults.openMode,
    headingLevel = accordionDefaults.headingLevel,
    openItems,
    defaultOpenItems,
    onOpenChange,
    className,
    ...rest
  } = props;
  const options = { openMode, openItems, defaultOpenItems, onOpenChange };
  const [core] = useState(() => createAccordion(options));
  useEffect(() => core.setOptions(options));
  const own = useSyncExternalStore(core.subscribe, core.getOpen, core.getOpen);
  return (
    <Context.Provider
      value={{ openItems: openItems ?? own, toggle: core.toggle, level: headingLevel }}
    >
      <div
        {...rest}
        ref={ref}
        data-ds="accordion"
        className={[styles.root, className].filter(Boolean).join(' ')}
      />
    </Context.Provider>
  );
});

/** 펼치고 접는 항목 하나. 내용은 children 으로 넣는다 */
export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(
  function AccordionItem(props, ref) {
    const {
      heading,
      itemId,
      disabled = accordionDefaults.disabled,
      className,
      children,
      ...rest
    } = props;
    const group = useContext(Context);
    const id = useId();
    if (!group) throw new Error('AccordionItem 은 Accordion 안에 넣어야 합니다');
    const key = itemId ?? id;
    const attributes = itemAttributes(id, group.openItems.includes(key));
    const Heading = `h${group.level}` as const;
    return (
      <div
        {...rest}
        ref={ref}
        data-ds="accordion-item"
        data-ds-state={disabled ? 'disabled' : 'default'}
        className={[styles.item, className].filter(Boolean).join(' ')}
      >
        <Heading className={styles.heading}>
          <button
            {...attributes.button}
            type="button"
            disabled={disabled}
            onClick={() => group.toggle(key)}
            className={styles.button}
          >
            <span className={styles.title}>{heading}</span>
            <ChevronDown className={styles.icon} aria-hidden="true" />
          </button>
        </Heading>
        <div {...attributes.panel} className={styles.panel}>
          {children}
        </div>
      </div>
    );
  },
);
