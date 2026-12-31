import { forwardRef, type InputHTMLAttributes } from 'react';
import { radioDefaults, type RadioBaseProps } from './radio.props.gen';
import { getRadioState } from './radio.state';
import styles from './Radio.module.css';

// Radio — 명세: components/radio/ (props.json · spec.md · design.md · a11y.md)
// 복사돼도 동작하도록 이 폴더 밖의 파일에 의존하지 않는다.

/** className 과 style 은 바깥 <label> 에, ref 와 나머지 속성(name · value · onChange 등)은 <input> 에 들어간다 */
export type RadioProps = RadioBaseProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof RadioBaseProps | 'type' | 'children'>;

/** 여럿 중 하나만 고르기. 같은 name 끼리 묶이고, fieldset 안에 넣는다 */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(props, ref) {
  const {
    label,
    size = radioDefaults.size,
    invalid = radioDefaults.invalid,
    disabled = radioDefaults.disabled,
    className,
    style,
    ...rest
  } = props;
  const state = getRadioState({ disabled, invalid });

  return (
    <label
      data-ds="radio"
      data-size={size}
      data-ds-state={state}
      className={[styles.root, styles[size], className].filter(Boolean).join(' ')}
      style={style}
    >
      <span className={styles.control}>
        <input {...rest} ref={ref} type="radio" disabled={disabled} className={styles.input} />
        <span className={styles.dot} aria-hidden="true" />
      </span>
      <span className={styles.label}>{label}</span>
    </label>
  );
});
