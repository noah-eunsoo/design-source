import { forwardRef, type InputHTMLAttributes } from 'react';
import { inputDefaults, type InputBaseProps } from './input.props.gen';
import { getInputState } from './input.state';
import styles from './Input.module.css';

// Input — 명세: components/input/ (props.json · spec.md · design.md · a11y.md)
// 복사돼도 동작하도록 이 폴더 밖의 파일에 의존하지 않는다.

export type InputProps = InputBaseProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof InputBaseProps | 'type'> & {
    /** 글자를 입력하는 종류만 받는다. 체크박스 · 라디오 · 파일 등은 쓰지 않는다 */
    type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';
  };

/** 한 줄 입력칸. 이름은 Label 로 붙인다: `<Label htmlFor="a" …/>` + `<Input id="a" />` */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  const {
    size = inputDefaults.size,
    invalid = inputDefaults.invalid,
    readOnly = inputDefaults.readOnly,
    disabled = inputDefaults.disabled,
    fullWidth = inputDefaults.fullWidth,
    type = 'text',
    className,
    ...rest
  } = props;
  const { state, ariaInvalid } = getInputState({ disabled, readOnly, invalid });
  return (
    <input
      {...rest}
      ref={ref}
      type={type}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={ariaInvalid ?? rest['aria-invalid']}
      data-ds="input"
      data-size={size}
      data-ds-state={state}
      className={[styles.root, styles[size], fullWidth && styles.fullWidth, className]
        .filter(Boolean)
        .join(' ')}
    />
  );
});
