/** 상태마다 넣는 속성. 문서의 "전체 예시"도 같은 값을 쓴다 */
const VALUE = { defaultValue: 'mina@example.com' };
export const STATES = {
  default: {},
  hover: { className: 'pseudo-hover' },
  focus: { className: 'pseudo-focus-visible' },
  filled: VALUE,
  invalid: { ...VALUE, invalid: true },
  readOnly: { ...VALUE, readOnly: true },
  disabled: { ...VALUE, disabled: true },
};
