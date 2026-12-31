// 코드로 포커스를 옮기면서 포커스 라인을 보일지 정한다. React 를 쓰지 않는다.
// 브라우저마다 판단이 다르고(focusVisible 을 모르는 브라우저도 있다), 그래서 속성으로도 표시한다.

const SHOWN = 'data-focus-visible';
const HIDDEN = 'data-focus-hidden';

/** 지금 포커스 라인이 보이는 요소인지 */
export const showsRing = (element: Element | null) =>
  !!element?.matches(`:focus-visible:not([${HIDDEN}='true']), [${SHOWN}='true']`);

/**
 * 요소에 포커스하고 라인을 보이거나(showRing: true) 숨긴다(false). 숨긴 채로 키보드를 누르면 보인다. 포커스가 떠나면 표시한 속성은 저절로 지워진다.
 * 제목처럼 포커스를 받지 못하는 요소는 tabindex="-1" 을 잠깐 붙인다. Tab 순서에는 들어가지 않는다.
 */
export function focusWithRing(
  element: HTMLElement | null | undefined,
  { showRing }: { showRing: boolean },
): void {
  if (!element) return;
  const borrowed = element.tabIndex < 0 && !element.hasAttribute('tabindex');
  const clear = () => {
    element.removeAttribute(SHOWN);
    element.removeAttribute(HIDDEN);
    if (borrowed) element.removeAttribute('tabindex');
    element.removeEventListener('keydown', reveal);
  };
  // 숨긴 채로 키보드를 쓰기 시작하면 어디에 있는지 보여야 한다
  const reveal = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || !element.hasAttribute(HIDDEN)) return;
    element.removeAttribute(HIDDEN);
    element.setAttribute(SHOWN, 'true');
  };
  if (borrowed) element.setAttribute('tabindex', '-1');
  // 포커스 이벤트를 듣는 쪽(Tooltip 등)도 볼 수 있게 포커스하기 전에 표시한다
  element.removeAttribute(showRing ? HIDDEN : SHOWN);
  element.setAttribute(showRing ? SHOWN : HIDDEN, 'true');
  const options: FocusOptions & { focusVisible?: boolean } = { focusVisible: showRing };
  element.focus(options);
  if (!element.matches(':focus')) return clear(); // disabled 처럼 포커스를 받지 못했다
  element.addEventListener('blur', clear, { once: true });
  if (!showRing) element.addEventListener('keydown', reveal);
}
