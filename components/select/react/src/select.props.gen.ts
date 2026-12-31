// 생성 파일: components/select/select.props.json → npm run props. 직접 고치지 않는다.

/** size 값 목록 */
export const selectSizes = ['sm', 'md', 'lg'] as const;
export type SelectSize = (typeof selectSizes)[number];

/** props.json 의 공통 · 코드 prop. event 와 HTML 속성은 컴포넌트에서 더한다. */
export interface SelectBaseProps {
  /** 높이와 글자 크기. 32 · 40 · 48px. Input과 같다 */
  size?: SelectSize;
  /** 오류인지. 테두리가 빨간색 2px이 되고 스크린리더에 알린다 */
  invalid?: boolean;
  /** 비활성. 포커스를 받지 않고 폼과 함께 보내지 않는다 */
  disabled?: boolean;
  /** 부모의 너비를 채운다 */
  fullWidth?: boolean;
}

/** 기본값 */
export const selectDefaults = {
  size: 'md',
  invalid: false,
  disabled: false,
  fullWidth: false,
} as const satisfies Partial<SelectBaseProps>;

// 생성하지 않은 prop: state(figma 전용), value(figma 전용)
