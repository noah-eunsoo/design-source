import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { selectDefaults, type SelectBaseProps } from './select.props.gen';
import { getSelectState } from './select.state';
import styles from './Select.module.css';

// Select — 명세: components/select/ (props.json · spec.md · design.md · a11y.md)
// 복사돼도 동작하도록 이 폴더 밖의 파일에 의존하지 않는다.

/** className 과 style 은 바깥 <span> 에, ref 와 나머지 속성(id · name · value · onChange 등)은 <select> 에 들어간다 */
export type SelectProps = SelectBaseProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, keyof SelectBaseProps | 'multiple'>;

/** 목록에서 하나 고르기. 항목은 <option> 으로 넣고, 이름은 Label 로 붙인다 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(props, ref) {
  const {
    size = selectDefaults.size,
    invalid = selectDefaults.invalid,
    disabled = selectDefaults.disabled,
    fullWidth = selectDefaults.fullWidth,
    className,
    style,
    children,
    ...rest
  } = props;
  const state = getSelectState({ disabled, invalid });
  return (
    <span
      data-ds="select"
      data-size={size}
      data-ds-state={state}
      className={[styles.root, styles[size], fullWidth && styles.fullWidth, className]
        .filter(Boolean)
        .join(' ')}
      style={style}
    >
      <select
        {...rest}
        ref={ref}
        disabled={disabled}
        aria-invalid={state === 'invalid' ? true : rest['aria-invalid']}
        className={styles.select}
      >
        {children}
      </select>
      <ChevronDown className={styles.icon} aria-hidden="true" />
    </span>
  );
});
