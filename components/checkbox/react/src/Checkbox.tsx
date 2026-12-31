import { forwardRef, useEffect, useRef, type InputHTMLAttributes } from 'react';
import { Check, Minus } from 'lucide-react';
import { checkboxDefaults, type CheckboxBaseProps } from './checkbox.props.gen';
import { getCheckboxState } from './checkbox.state';
import styles from './Checkbox.module.css';

// Checkbox — 명세: components/checkbox/ (props.json · spec.md · design.md · a11y.md)
// 복사돼도 동작하도록 이 폴더 밖의 파일에 의존하지 않는다.

/** className 과 style 은 바깥 <label> 에, ref 와 나머지 속성(name · value · onChange 등)은 <input> 에 들어간다 */
export type CheckboxProps = CheckboxBaseProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof CheckboxBaseProps | 'type' | 'children'>;

/** 켜고 끄는 선택. 하나만 두거나 여러 개를 고르게 할 때 쓴다 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(props, ref) {
  const {
    label,
    size = checkboxDefaults.size,
    indeterminate = checkboxDefaults.indeterminate,
    invalid = checkboxDefaults.invalid,
    disabled = checkboxDefaults.disabled,
    className,
    style,
    ...rest
  } = props;
  const state = getCheckboxState({ disabled, invalid });
  const input = useRef<HTMLInputElement | null>(null);

  // HTML 속성이 없어 요소에 직접 넣는다. 누르면 브라우저가 지우므로 그릴 때마다 다시 맞춘다
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  });

  return (
    <label
      data-ds="checkbox"
      data-size={size}
      data-ds-state={state}
      className={[styles.root, styles[size], className].filter(Boolean).join(' ')}
      style={style}
    >
      <span className={styles.control}>
        <input
          {...rest}
          ref={(node) => {
            input.current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) ref.current = node;
          }}
          type="checkbox"
          disabled={disabled}
          aria-invalid={state === 'invalid' ? true : rest['aria-invalid']}
          className={styles.input}
        />
        <Check className={styles.check} aria-hidden="true" />
        <Minus className={styles.minus} aria-hidden="true" />
      </span>
      <span className={styles.label}>{label}</span>
    </label>
  );
});
