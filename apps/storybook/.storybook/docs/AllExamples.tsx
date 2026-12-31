// 전체 예시: props.json 에서 표의 축을 만든다 (다른 컴포넌트도 그대로 동작)
// - 양쪽(both) enum prop: 첫 번째 = 행, 두 번째 = 표 나눔 (Button: variant 행, size 표)
// - Figma 전용 state enum = 열. 같은 이름의 boolean prop이 있으면 그 prop을 켜고(disabled · aria-disabled · loading),
//   나머지는 pseudo-states 클래스로 화면에 고정한다(hover · pressed · focus).
import { useState, type ComponentType } from 'react';
import { Code } from './DocsContainer';
import { jsxOf, withImports } from './code';
import type { PropSpec } from './source';
import styles from './docs.module.css';

const PSEUDO: Record<string, string> = {
  hover: 'pseudo-hover pseudo-hover-all',
  pressed: 'pseudo-active',
  active: 'pseudo-active',
  focus: 'pseudo-focus-visible pseudo-focus-visible-all',
};
const PSEUDO_NOTE: Record<string, string> = {
  hover: '마우스를 올린 상태(:hover)',
  pressed: '누르는 동안(:active)',
  active: '누르는 동안(:active)',
  focus: '키보드 포커스(:focus-visible)',
};

type Props = {
  name: string;
  component: ComponentType<Record<string, unknown>>;
  props: PropSpec[];
  baseArgs: Record<string, unknown>;
  /** 상태마다 더 넣는 속성(스토리의 parameters.dsStateArgs). 없으면 props.json으로 정한다 */
  stateArgs?: Record<string, Record<string, unknown>>;
};

type Cell = { key: string; title: string; args: Record<string, unknown>; pseudo?: string };

export function AllExamples({ name, component: Component, props, baseArgs, stateArgs }: Props) {
  const enums = props.filter((p) => p.type === 'enum' && p.targets === 'both' && p.values);
  const [rowProp, tableProp] = enums;
  const stateProp = props.find((p) => p.name === 'state' && p.targets === 'figma' && p.values);
  // props.json의 중립 이름을 HTML 속성 이름으로 바꾼다: ariaDisabled → aria-disabled
  const boolProps = new Set(
    props
      .filter((p) => p.type === 'boolean')
      .map((p) => p.name.replace(/^aria([A-Z])/, (_, c: string) => `aria-${c.toLowerCase()}`)),
  );
  const [selected, setSelected] = useState<Cell | null>(null);

  const tables = tableProp?.values ?? [undefined];
  const rows = rowProp?.values ?? [undefined];
  const states = stateProp?.values ?? ['default'];

  const cellOf = (table?: string, row?: string, state = 'default'): Cell => {
    const args: Record<string, unknown> = { ...baseArgs };
    if (rowProp && row) args[rowProp.name] = row;
    if (tableProp && table) args[tableProp.name] = table;
    let pseudo: string | undefined;
    if (boolProps.has(state)) args[state] = true;
    if (stateArgs?.[state]) {
      const { className, ...more } = stateArgs[state];
      Object.assign(args, more);
      pseudo = className as string | undefined;
    } else if (!boolProps.has(state)) pseudo = PSEUDO[state];
    const title = [row, table, state].filter(Boolean).join(' · ');
    return { key: title, title, args, pseudo };
  };

  const codeOf = (cell: Cell) => {
    const state = cell.key.split(' · ').pop() ?? '';
    const note = PSEUDO_NOTE[state]
      ? `// ${state}: ${PSEUDO_NOTE[state]} — CSS 상태라 코드는 기본과 같다\n`
      : '';
    // 이벤트는 예시를 위한 빈 함수라 표의 코드에서는 뺀다
    const args = Object.fromEntries(
      Object.entries(cell.args).filter(([, value]) => typeof value !== 'function'),
    );
    return withImports(note + jsxOf(name, args, props));
  };

  return (
    <div className={styles.examples}>
      {tables.map((table) => (
        <section key={table ?? 'all'}>
          {tableProp && table ? (
            <h3 id={`examples-${tableProp.name}-${table}`}>
              {tableProp.name}: {table}
            </h3>
          ) : null}
          <div className={styles.tableScroll}>
            <table className={styles.matrix}>
              <thead>
                <tr>
                  <th scope="col">
                    {[rowProp?.name, stateProp?.name].filter(Boolean).join(' \\ ')}
                  </th>
                  {states.map((state) => (
                    <th key={state} scope="col">
                      {state}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row ?? 'all'}>
                    <th scope="row">{row}</th>
                    {states.map((state) => {
                      const cell = cellOf(table, row, state);
                      const active = selected?.key === cell.key;
                      return (
                        <td key={state} className={active ? styles.selectedCell : undefined}>
                          <div className={styles.cell} onClickCapture={() => setSelected(cell)}>
                            <Component {...cell.args} className={cell.pseudo} />
                          </div>
                          <button
                            type="button"
                            className={styles.codeToggle}
                            aria-pressed={active}
                            aria-label={`${cell.title} 코드 보기`}
                            onClick={() => setSelected(active ? null : cell)}
                          >
                            코드
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selected && (tableProp ? selected.args[tableProp.name] === table : true) ? (
            <div className={styles.codePanel}>
              <p className={styles.codeTitle}>{selected.title}</p>
              <Code code={codeOf(selected)} language="tsx" />
            </div>
          ) : null}
        </section>
      ))}
    </div>
  );
}
