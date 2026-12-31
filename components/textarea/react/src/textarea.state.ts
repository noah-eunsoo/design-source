// Textarea 상태 로직: 화면(React)과 무관한 계산만 둔다. React를 import하지 않는다.

export type TextareaState = 'default' | 'invalid' | 'readOnly' | 'disabled';

/** disabled 가 가장 우선한다. 오류는 고칠 수 있는 칸에만 알린다 */
export function getTextareaState({
  disabled,
  readOnly,
  invalid,
}: {
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
}): { state: TextareaState; ariaInvalid: true | undefined } {
  const state = disabled ? 'disabled' : readOnly ? 'readOnly' : invalid ? 'invalid' : 'default';
  return { state, ariaInvalid: state === 'invalid' ? true : undefined };
}
