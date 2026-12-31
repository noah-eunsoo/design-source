// Accordion 코어: 상태 · 동작 · 접근성 속성 · 변경 알림. 화면 도구(React 등)와 CSS를 쓰지 않는다.
// 연결부(react/src/)가 이것을 화면에 잇는다.

export interface AccordionOptions {
  /** multiple: 여러 개를 함께 펼친다. single: 하나를 펼치면 나머지가 접힌다 */
  type: 'multiple' | 'single';
  /** 밖에서 상태를 정할 때. 있으면 코어는 스스로 바꾸지 않고 알리기만 한다 */
  open?: readonly string[] | undefined;
  /** 처음에 펼쳐 둘 항목 */
  defaultOpen?: readonly string[] | undefined;
  onOpenChange?: ((open: string[]) => void) | undefined;
}

/** 누른 뒤의 펼친 목록. 펼친 것을 누르면 접힌다(single 도 모두 접을 수 있다) */
export function toggleOpen(
  open: readonly string[],
  value: string,
  type: AccordionOptions['type'],
): string[] {
  if (open.includes(value)) return open.filter((v) => v !== value);
  return type === 'single' ? [value] : [...open, value];
}

export function createAccordion(initial: AccordionOptions) {
  let options = initial;
  let state: readonly string[] = initial.defaultOpen ?? [];
  const listeners = new Set<() => void>();

  return {
    getOpen: () => options.open ?? state,
    setOptions(next: AccordionOptions) {
      options = next;
    },
    toggle(value: string) {
      const next = toggleOpen(options.open ?? state, value, options.type);
      if (!options.open) {
        state = next;
        for (const listener of listeners) listener();
      }
      options.onOpenChange?.(next);
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** 제목 버튼과 내용에 붙이는 속성. 이름은 HTML 그대로다 */
export function itemAttributes(id: string, expanded: boolean) {
  return {
    button: { 'aria-expanded': expanded, 'aria-controls': `${id}-panel` },
    panel: { id: `${id}-panel`, hidden: !expanded },
  };
}
