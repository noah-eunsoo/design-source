// Tooltip 코어: 언제 보이고 숨기는지, 어디에 놓는지. 화면 도구(React 등)와 CSS를 쓰지 않는다.
// 연결부(react/src/)가 이것을 화면에 잇는다.

/** 마우스가 스쳐 지나갈 때 나타나지 않게 기다린다 */
export const SHOW_DELAY = 300;
/** 버튼에서 툴팁으로 마우스를 옮기는 동안 사라지지 않게 기다린다 */
export const HIDE_DELAY = 100;

export function createTooltip() {
  let open = false;
  let pressed = false; // 누른 뒤에는 벗어날 때까지 다시 나오지 않는다
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  const set = (next: boolean) => {
    clearTimeout(timer);
    if (open === next) return;
    open = next;
    for (const listener of listeners) listener();
  };
  const later = (next: boolean, delay: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => set(next), delay);
  };

  return {
    getOpen: () => open,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        // 화면에서 없어지면 예약한 것도 멈춘다
        if (!listeners.size) clearTimeout(timer);
      };
    },
    /** 마우스가 버튼이나 툴팁 위에 올라왔다 */
    enter: () => later(true, SHOW_DELAY),
    /** 마우스가 버튼과 툴팁을 모두 벗어났다 */
    leave() {
      pressed = false;
      later(false, HIDE_DELAY);
    },
    /** 키보드로 포커스했다. 일부러 찾아온 것이라 기다리지 않는다 */
    focus() {
      if (!pressed) set(true);
    },
    blur() {
      pressed = false;
      set(false);
    },
    /** 눌렀다. 누르면서 포커스가 옮겨 와도 다시 나오지 않는다 */
    press() {
      pressed = true;
      set(false);
    },
    /** Esc 를 눌렀다 */
    dismiss: () => set(false),
  };
}

type Box = { left: number; top: number; width: number; height: number };

/** 화면(window) 기준 위치. 고른 쪽에 자리가 없고 반대쪽에 있으면 뒤집고, 양옆은 화면 안으로 민다 */
export function placeTooltip(
  trigger: Box,
  tip: { width: number; height: number },
  screen: { width: number; height: number },
  placement: 'top' | 'bottom',
) {
  const above = trigger.top - tip.height;
  const below = trigger.top + trigger.height;
  const fits = { top: above >= 0, bottom: below + tip.height <= screen.height };
  const other = placement === 'top' ? 'bottom' : 'top';
  const side = !fits[placement] && fits[other] ? other : placement;
  const middle = trigger.left + trigger.width / 2 - tip.width / 2;
  return {
    left: Math.max(0, Math.min(middle, screen.width - tip.width)),
    top: side === 'top' ? above : below,
  };
}

/** 설명으로 연결할지. 이름과 같은 글자면 두 번 읽히므로 연결하지 않는다 */
export function describes(content: string, name: unknown) {
  return content.trim() !== (typeof name === 'string' ? name.trim() : undefined);
}
