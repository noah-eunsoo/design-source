/** 상태마다 넣는 속성. 문서의 "전체 예시"도 같은 값을 쓴다 */
export const STATES = {
  default: {},
  hover: { className: 'pseudo-hover' },
  focus: { className: 'pseudo-focus-visible-all' },
  invalid: { invalid: true },
  disabled: { disabled: true },
};
export const CHECKED = {
  unchecked: {},
  checked: { defaultChecked: true },
  indeterminate: { indeterminate: true },
};
