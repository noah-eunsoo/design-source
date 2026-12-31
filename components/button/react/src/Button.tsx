import {
  forwardRef,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type MouseEventHandler,
} from 'react';
import { LoaderCircle } from 'lucide-react';
import { buttonDefaults, type ButtonBaseProps } from './button.props.gen';
import { getButtonState } from './button.state';
import styles from './Button.module.css';

// Button — 명세: components/button/ (props.json · spec.md · design.md · a11y.md)
// 복사돼도 동작하도록 이 폴더 밖의 파일에 의존하지 않는다. 토큰은 CSS 변수(--ds-*)로만 쓴다.

export type ButtonProps = ButtonBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps | 'children'> & {
    /**
     * `aria-disabled` 버튼을 눌렀을 때. 왜 누를 수 없는지 안내하는 용도다.
     * `disabled` · `loading` 이면 호출되지 않는다.
     */
    onDisabledClick?: MouseEventHandler<HTMLButtonElement>;
  };

const isTrue = (value: unknown) => value === true || value === 'true';

/**
 * 동작을 실행하는 버튼. 이동은 링크(`<a>`)를 쓴다.
 *
 * - `loading`: 스피너를 보이고 누를 수 없지만 포커스는 유지한다(`aria-disabled`).
 * - `disabled`: 네이티브 disabled. 포커스를 받지 않는다. `loading`과 함께면 `disabled`가 우선한다.
 * - `aria-disabled`: 비활성이지만 포커스를 받는다. 이유를 `onDisabledClick`으로 안내할 수 있다.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  const {
    variant = buttonDefaults.variant,
    size = buttonDefaults.size,
    label,
    iconStart,
    iconEnd,
    disabled = buttonDefaults.disabled,
    loading = buttonDefaults.loading,
    loadingLabel = buttonDefaults.loadingLabel,
    fullWidth = buttonDefaults.fullWidth,
    type = buttonDefaults.type,
    className,
    onClickCapture,
    onDisabledClick,
    'aria-disabled': ariaDisabled,
    ...rest
  } = props;

  const { state, blocked } = getButtonState({
    disabled,
    loading,
    ariaDisabled: isTrue(ariaDisabled),
  });
  const isLoading = state === 'loading';

  // 네이티브 <button>은 Enter · Space 도 click 으로 보내므로 여기서 세 입력을 모두 막는다.
  // 버튼에 닿기 전(capture)에 멈춰야 onClick 과 부모의 클릭 처리가 모두 실행되지 않는다.
  const handleClickCapture = (event: MouseEvent<HTMLButtonElement>) => {
    if (!blocked) {
      onClickCapture?.(event);
      return;
    }
    event.preventDefault(); // type="submit" · "reset" 의 폼 동작을 막는다
    event.stopPropagation();
    if (!isLoading) onDisabledClick?.(event);
  };

  const classes = [
    styles.root,
    styles[variant],
    styles[size],
    fullWidth ? styles.fullWidth : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...rest}
      ref={ref}
      // 서비스가 스타일을 맞추는 입구. 이름과 값은 약속이다(바꾸거나 지우면 major).
      // {...rest} 뒤에 두어 서비스가 넘긴 값으로 바뀌지 않게 한다.
      data-ds="button"
      data-variant={variant}
      data-size={size}
      data-ds-state={state}
      type={type}
      className={classes}
      disabled={disabled}
      aria-disabled={blocked ? true : undefined}
      aria-busy={isLoading ? true : undefined}
      onClickCapture={handleClickCapture}
    >
      <span className={styles.content}>
        {iconStart ? (
          <span className={styles.icon} aria-hidden="true">
            {iconStart}
          </span>
        ) : null}
        <span className={styles.label}>{label}</span>
        {iconEnd ? (
          <span className={styles.icon} aria-hidden="true">
            {iconEnd}
          </span>
        ) : null}
      </span>
      {isLoading ? (
        <>
          <span className={styles.spinner} aria-hidden="true">
            <LoaderCircle />
          </span>
          {/* 화면에는 보이지 않고 접근 가능한 이름에 붙는다: "저장 처리 중" */}
          <span className={styles.srOnly}> {loadingLabel}</span>
        </>
      ) : null}
    </button>
  );
});
