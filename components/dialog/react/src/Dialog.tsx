import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type DialogHTMLAttributes,
  type RefObject,
} from 'react';
import { X } from 'lucide-react';
import { dialogDefaults, type DialogBaseProps } from './dialog.props.gen';
import { focusWithRing, showsRing } from './focus-with-ring';
import styles from './Dialog.module.css';

// Dialog — 명세: components/dialog/ (props.json · spec.md · design.md · a11y.md)
// 복사돼도 동작하도록 이 폴더 밖의 파일에 의존하지 않는다.

export type DialogProps = DialogBaseProps &
  Omit<DialogHTMLAttributes<HTMLDialogElement>, keyof DialogBaseProps | 'onClose' | 'onCancel'> & {
    /** 닫기 버튼이나 Esc 로 닫으려 할 때. 여기서 open 을 false 로 바꾼다 */
    onCloseRequest: () => void;
    /** 열릴 때 포커스할 요소. 넣지 않으면 닫기 버튼이다 */
    initialFocusRef?: RefObject<HTMLElement | null>;
  };

// 서버에서 그릴 때 React 18 이 내는 경고를 피한다
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// 글자를 입력하는 칸은 마우스로 왔어도 라인을 보인다. 브라우저도 그렇게 한다
const moveFocus = (element: Element | null, keyboard: boolean) => {
  if (element instanceof HTMLElement && element !== document.body)
    focusWithRing(element, { showRing: keyboard || element.matches('input, textarea') });
};

/** 화면 위에 띄워 먼저 답하게 하는 창. 뒤의 화면은 누를 수 없다 */
export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(props, ref) {
  const {
    open = dialogDefaults.open,
    heading,
    actions,
    size = dialogDefaults.size,
    closeLabel = dialogDefaults.closeLabel,
    onCloseRequest,
    initialFocusRef,
    className,
    children,
    ...rest
  } = props;
  const dialog = useRef<HTMLDialogElement | null>(null);
  const escaped = useRef(false);
  const titleId = useId();

  useBrowserLayoutEffect(() => {
    const node = dialog.current;
    if (!open || !node) return;
    // 키보드로 열었으면 라인을 보이고, 마우스로 열었으면 숨긴다. 닫을 때도 같다
    const keyboard = showsRing(document.activeElement);
    escaped.current = false;
    if (!node.open) node.showModal();
    moveFocus(initialFocusRef?.current ?? document.activeElement, keyboard);
    // 닫거나 화면에서 없어질 때. 포커스는 브라우저가 열기 전의 요소로 돌려놓는다
    return () => {
      const keyboard = escaped.current || showsRing(document.activeElement);
      node.close();
      moveFocus(document.activeElement, keyboard);
    };
  }, [open, initialFocusRef]);

  return (
    <dialog
      aria-labelledby={titleId}
      {...rest}
      ref={(node) => {
        dialog.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      data-ds="dialog"
      data-size={size}
      className={[styles.root, styles[size], className].filter(Boolean).join(' ')}
      onCancel={(event) => {
        // 안쪽의 파일 선택 창을 취소해도 같은 이벤트가 올라온다
        if (event.target !== event.currentTarget) return;
        event.preventDefault(); // 스스로 닫지 않는다. 닫을지는 서비스가 open 으로 정한다
        escaped.current = true;
        onCloseRequest();
      }}
      onClose={(event) => {
        // 브라우저가 먼저 닫은 경우(<form method="dialog"> 등)에 서비스의 상태를 맞춘다
        if (event.target === event.currentTarget && open && !event.currentTarget.open)
          onCloseRequest();
      }}
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {heading}
        </h2>
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onCloseRequest}
          className={styles.close}
        >
          <X className={styles.icon} aria-hidden="true" />
        </button>
      </div>
      <div className={styles.body}>{children}</div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </dialog>
  );
});
