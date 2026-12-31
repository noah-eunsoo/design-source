// Button 페이지 맨 위의 실제 버튼. 값은 props.json 에서 읽는다
import type { ComponentProps } from 'react';
import { Button } from '@noah-eunsoo/react-button';
import { ArrowRight, Plus } from 'lucide-react';
import { propsOf } from '../../storybook/.storybook/docs/source';
import styles from './docs.module.css';

type ButtonProps = ComponentProps<typeof Button>;
const valuesOf = (name: string) =>
  propsOf('button')?.props.find((prop) => prop.name === name)?.values ?? [];

const STATES: [string, Partial<ButtonProps>][] = [
  ['기본', {}],
  ['disabled', { disabled: true }],
  ['aria-disabled', { 'aria-disabled': true }],
  ['loading', { loading: true }],
];

export function ButtonDemo() {
  const sizes = valuesOf('size') as ButtonProps['size'][];
  return (
    <section aria-labelledby="demo">
      <h2 id="demo">직접 눌러 보기</h2>
      <p>실제 컴포넌트입니다. 마우스를 올리거나, 누르거나, Tab 키로 이동해 보세요.</p>
      <div className={styles.scroll} role="region" aria-label="종류와 상태" tabIndex={0}>
        <table className={styles.demo}>
          <thead>
            <tr>
              <th scope="col">variant</th>
              {STATES.map(([name]) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(valuesOf('variant') as NonNullable<ButtonProps['variant']>[]).map((variant) => (
              <tr key={variant}>
                <th scope="row">{variant}</th>
                {STATES.map(([name, props]) => (
                  <td key={name}>
                    <Button
                      variant={variant}
                      label={variant === 'danger' ? '삭제' : '저장'}
                      {...props}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.row}>
        {sizes.map((size) => (
          <Button key={size} size={size} label={`크기 ${size}`} />
        ))}
        <Button variant="ghost" label="항목 추가" iconStart={<Plus />} />
        <Button label="다음" iconEnd={<ArrowRight />} />
      </div>
    </section>
  );
}
