import {
  cloneElement,
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type ReactElement,
} from 'react';
import { createTooltip, describes, placeTooltip } from '../../core/index';
import { tooltipDefaults, type TooltipBaseProps } from './tooltip.props.gen';
import styles from './Tooltip.module.css';

// Tooltip — 명세: components/tooltip/ (props.json · spec.md · design.md · a11y.md)
// 보이고 숨기는 규칙과 위치 계산은 코어(core/)에 있고, 여기서는 화면에 잇기만 한다.

type TriggerProps = { 'aria-describedby'?: string; 'aria-label'?: string; label?: unknown };

/** className · style · ref 와 나머지 속성은 버튼을 감싸는 바깥 <span> 에 들어간다 */
export type TooltipProps = TooltipBaseProps &
  Omit<HTMLAttributes<HTMLSpanElement>, keyof TooltipBaseProps | 'children'> & {
    /** 설명할 요소 하나. 포커스를 받을 수 있어야 한다(버튼 · 링크 · 입력칸) */
    children: ReactElement<TriggerProps>;
  };

// React 18 의 타입에는 popover 가 없어서 따로 둔다. 다른 요소에 가리거나 잘리지 않게 맨 위에 그린다
const POPOVER = { popover: 'manual' } as const;

// 포커스 라인이 보일 때만 나온다. 두 속성은 focusWithRing 이 붙인다
const RING = ":focus-visible:not([data-focus-hidden='true']), [data-focus-visible='true']";

/** 마우스를 올리거나 키보드로 포커스하면 나오는 짧은 설명 */
export const Tooltip = forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(props, ref) {
  const {
    content,
    placement = tooltipDefaults.placement,
    className,
    children,
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onFocus,
    onBlur,
    ...rest
  } = props;
  const id = useId();
  const tip = useRef<HTMLSpanElement>(null);
  const [core] = useState(createTooltip);
  const open = useSyncExternalStore(core.subscribe, core.getOpen, () => false);

  useEffect(() => {
    const node = tip.current;
    const trigger = node?.parentElement?.firstElementChild;
    if (!open || !node || !trigger) return;
    node.showPopover?.();
    const place = () => {
      const { left, top } = placeTooltip(
        trigger.getBoundingClientRect(),
        node.getBoundingClientRect(),
        { width: document.documentElement.clientWidth, height: window.innerHeight },
        placement,
      );
      node.style.left = `${left}px`;
      node.style.top = `${top}px`;
    };
    place();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault(); // 툴팁만 닫는다. 함께 열린 Dialog 는 다음 Esc 로 닫힌다
      core.dismiss();
    };
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      if (node.isConnected) node.hidePopover?.();
    };
  }, [open, placement, content, core]);

  const { 'aria-describedby': own, 'aria-label': ariaLabel, label } = children.props;
  const described = describes(content, ariaLabel ?? label);
  return (
    <span
      {...rest}
      ref={ref}
      data-ds="tooltip"
      className={[styles.root, className].filter(Boolean).join(' ')}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== 'touch') core.enter();
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        core.leave();
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        core.press();
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (event.target.matches(RING)) core.focus();
      }}
      onBlur={(event) => {
        onBlur?.(event);
        core.blur();
      }}
    >
      {described
        ? cloneElement(children, { 'aria-describedby': [own, id].filter(Boolean).join(' ') })
        : children}
      <span
        {...POPOVER}
        ref={tip}
        id={id}
        role="tooltip"
        className={[styles.tip, open && styles.open].filter(Boolean).join(' ')}
      >
        <span className={styles.bubble}>{content}</span>
      </span>
    </span>
  );
});
