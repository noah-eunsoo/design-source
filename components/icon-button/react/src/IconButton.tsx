import {
  forwardRef,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type MouseEventHandler,
} from 'react';
import { LoaderCircle } from 'lucide-react';
import { iconButtonDefaults, type IconButtonBaseProps } from './icon-button.props.gen';
import { getIconButtonState } from './icon-button.state';
import styles from './IconButton.module.css';

// IconButton — 명세: components/icon-button/ (props.json · spec.md · design.md · a11y.md)
// 복사돼도 동작하도록 이 폴더 밖의 파일에 의존하지 않는다. Button과 비슷한 코드가 두 벌인 이유다.
// 색 · 라인 · 누르기 막기를 바꾸면 Button도 함께 바꾼다 (테스트 SameAsButton 이 비교한다).

export type IconButtonProps = IconButtonBaseProps &
  Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    keyof IconButtonBaseProps | 'children' | 'aria-label'
  > & {
    /**
     * `aria-disabled` 버튼을 눌렀을 때. 왜 누를 수 없는지 안내하는 용도다.
     * `disabled` · `loading` 이면 호출되지 않는다.
     */
    onDisabledClick?: MouseEventHandler<HTMLButtonElement>;
  };

const isTrue = (value: unknown) => value === true || value === 'true';

/**
 * 아이콘만 있는 버튼. 글자를 둘 자리가 있으면 Button을 쓴다.
 *
 * - `label`: 화면에 보이지 않는 이름(필수). 누르면 일어날 동작을 적는다.
 * - 상태가 바뀌면 `icon` 과 `label` 을 함께 바꾼다(고정 ↔ 고정 풀기).
 * - `loading` · `disabled` · `aria-disabled` 는 Button과 같다.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(props, ref) {
    const {
      variant = iconButtonDefaults.variant,
      size = iconButtonDefaults.size,
      icon,
      label,
      disabled = iconButtonDefaults.disabled,
      loading = iconButtonDefaults.loading,
      loadingLabel = iconButtonDefaults.loadingLabel,
      type = iconButtonDefaults.type,
      className,
      onClickCapture,
      onDisabledClick,
      'aria-disabled': ariaDisabled,
      ...rest
    } = props;

    const { state, blocked } = getIconButtonState({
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

    const classes = [styles.root, styles[variant], styles[size], className]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        {...rest}
        ref={ref}
        // 서비스가 스타일을 맞추는 입구. 이름과 값은 약속이다(바꾸거나 지우면 major).
        // {...rest} 뒤에 두어 서비스가 넘긴 값으로 바뀌지 않게 한다.
        data-ds="icon-button"
        data-variant={variant}
        data-size={size}
        data-ds-state={state}
        type={type}
        className={classes}
        disabled={disabled}
        aria-label={isLoading ? `${label} ${loadingLabel}` : label}
        aria-disabled={blocked ? true : undefined}
        aria-busy={isLoading ? true : undefined}
        onClickCapture={handleClickCapture}
      >
        <span className={isLoading ? styles.spinner : styles.icon} aria-hidden="true">
          {isLoading ? <LoaderCircle /> : icon}
        </span>
      </button>
    );
  },
);
