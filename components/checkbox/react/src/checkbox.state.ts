// Checkbox 상태 로직: 화면(React)과 무관한 계산만 둔다. React를 import하지 않는다.
// 선택 여부는 브라우저가 기억한다(:checked).

export type CheckboxState = 'default' | 'invalid' | 'disabled';

/** disabled 가 우선한다. 고칠 수 없는 칸에는 오류를 알리지 않는다 */
export function getCheckboxState({
  disabled,
  invalid,
}: {
  disabled: boolean;
  invalid: boolean;
}): CheckboxState {
  return disabled ? 'disabled' : invalid ? 'invalid' : 'default';
}
