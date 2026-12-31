// 컴포넌트 페이지 맨 위의 실제 컴포넌트. variant 와 size 의 값은 props.json 에서 읽는다
import { useState, type ComponentType, type ReactNode } from 'react';
import { Button, IconButton, type ButtonVariant, type ButtonSize } from '@noah-eunsoo/react-ui';
import { ArrowRight, Pin, Plus, Trash, X } from 'lucide-react';
import { propsOf } from '../../storybook/.storybook/docs/source';
import styles from './docs.module.css';

type State = { disabled?: boolean; 'aria-disabled'?: boolean; loading?: boolean };
type Demo = {
  /** 표의 한 칸 */
  cell: (variant: ButtonVariant, state: State) => ReactNode;
  size: (size: ButtonSize) => ReactNode;
  more: () => ReactNode;
};

const STATES: [string, State][] = [
  ['기본', {}],
  ['disabled', { disabled: true }],
  ['aria-disabled', { 'aria-disabled': true }],
  ['loading', { loading: true }],
];

function PinToggle() {
  const [pinned, setPinned] = useState(false);
  return (
    <IconButton
      variant="ghost"
      label={pinned ? '고정 풀기' : '고정'}
      icon={<Pin fill={pinned ? 'currentColor' : 'none'} />}
      onClick={() => setPinned(!pinned)}
    />
  );
}

// variant 표가 없는 컴포넌트의 미리보기는 demos/<이름>.tsx 에 하나씩 둔다
const SIMPLE = import.meta.glob<ComponentType>('./demos/*.tsx', { eager: true, import: 'default' });

const DEMOS: Record<string, Demo> = {
  button: {
    cell: (variant, state) => (
      <Button variant={variant} label={variant === 'danger' ? '삭제' : '저장'} {...state} />
    ),
    size: (size) => <Button size={size} label={`크기 ${size}`} />,
    more: () => (
      <>
        <Button variant="ghost" label="항목 추가" iconStart={<Plus />} />
        <Button label="다음" iconEnd={<ArrowRight />} />
      </>
    ),
  },
  'icon-button': {
    cell: (variant, state) =>
      variant === 'danger' ? (
        <IconButton variant={variant} label="삭제" icon={<Trash />} {...state} />
      ) : (
        <IconButton variant={variant} label="추가" icon={<Plus />} {...state} />
      ),
    size: (size) => <IconButton size={size} label={`추가 (크기 ${size})`} icon={<Plus />} />,
    more: () => (
      <>
        <IconButton variant="secondary" label="닫기" icon={<X />} />
        <PinToggle />
      </>
    ),
  },
};

export function ComponentDemo({ name }: { name: string }) {
  const Simple = SIMPLE[`./demos/${name}.tsx`];
  if (Simple)
    return (
      <section aria-labelledby="demo">
        <h2 id="demo" className={styles.srOnly}>
          직접 써 보기
        </h2>
        <div className={styles.preview}>
          <Simple />
        </div>
      </section>
    );
  const demo = DEMOS[name];
  if (!demo) throw new Error(`ComponentDemo.tsx 에 ${name} 이 없습니다`);
  const valuesOf = (prop: string) =>
    propsOf(name)?.props.find((item) => item.name === prop)?.values ?? [];
  return (
    <section aria-labelledby="demo" className={styles.demoBox}>
      <h2 id="demo" className={styles.srOnly}>
        직접 눌러 보기
      </h2>
      <div className={styles.scroll} role="region" aria-label="종류와 상태" tabIndex={0}>
        <table className={styles.demo}>
          <thead>
            <tr>
              <th scope="col">variant</th>
              {STATES.map(([state]) => (
                <th key={state} scope="col">
                  {state}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(valuesOf('variant') as ButtonVariant[]).map((variant) => (
              <tr key={variant}>
                <th scope="row">{variant}</th>
                {STATES.map(([state, props]) => (
                  <td key={state}>{demo.cell(variant, props)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.row}>
        {(valuesOf('size') as ButtonSize[]).map((size) => (
          <span key={size}>{demo.size(size)}</span>
        ))}
        {demo.more()}
      </div>
    </section>
  );
}
