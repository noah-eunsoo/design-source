import { forwardRef, type LabelHTMLAttributes } from 'react';
import { labelDefaults, type LabelBaseProps } from './label.props.gen';
import styles from './Label.module.css';

// Label — 명세: components/label/ (props.json · spec.md · design.md · a11y.md)
// 복사돼도 동작하도록 이 폴더 밖의 파일에 의존하지 않는다.

export type LabelProps = LabelBaseProps &
  Omit<LabelHTMLAttributes<HTMLLabelElement>, keyof LabelBaseProps | 'children' | 'htmlFor'> & {
    /** 이름을 붙일 입력칸의 id. 이름을 누르면 그 칸으로 포커스가 간다 */
    htmlFor: string;
  };

/** 입력칸의 보이는 이름. `showRequired` 는 글자만 붙이므로 입력칸에도 `required` 를 넣는다. */
export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(props, ref) {
  const {
    label,
    size = labelDefaults.size,
    showRequired = labelDefaults.showRequired,
    requiredLabel = labelDefaults.requiredLabel,
    className,
    ...rest
  } = props;
  return (
    <label
      {...rest}
      ref={ref}
      data-ds="label"
      data-size={size}
      className={[styles.root, styles[size], className].filter(Boolean).join(' ')}
    >
      {label}
      {showRequired ? <span className={styles.required}> {requiredLabel}</span> : null}
    </label>
  );
});
