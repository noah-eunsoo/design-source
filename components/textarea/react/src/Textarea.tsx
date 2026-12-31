import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { textareaDefaults, type TextareaBaseProps } from './textarea.props.gen';
import { getTextareaState } from './textarea.state';
import styles from './Textarea.module.css';

// Textarea — 명세: components/textarea/ (props.json · spec.md · design.md · a11y.md)
// 복사돼도 동작하도록 이 폴더 밖의 파일에 의존하지 않는다.

export type TextareaProps = TextareaBaseProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, keyof TextareaBaseProps>;

/** 여러 줄 입력칸. 이름은 Label 로 붙인다: `<Label htmlFor="a" …/>` + `<Textarea id="a" />` */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(props, ref) {
    const {
      size = textareaDefaults.size,
      invalid = textareaDefaults.invalid,
      readOnly = textareaDefaults.readOnly,
      disabled = textareaDefaults.disabled,
      fullWidth = textareaDefaults.fullWidth,
      rows = 3,
      className,
      ...rest
    } = props;
    const { state, ariaInvalid } = getTextareaState({ disabled, readOnly, invalid });
    return (
      <textarea
        {...rest}
        ref={ref}
        rows={rows}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={ariaInvalid ?? rest['aria-invalid']}
        data-ds="textarea"
        data-size={size}
        data-ds-state={state}
        className={[styles.root, styles[size], fullWidth && styles.fullWidth, className]
          .filter(Boolean)
          .join(' ')}
      />
    );
  },
);
