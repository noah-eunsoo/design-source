// 생성 파일: components/checkbox/checkbox.props.json → npm run props. 직접 고치지 않는다.

/** size 값 목록 */
export const checkboxSizes = ['sm', 'md', 'lg'] as const;
export type CheckboxSize = (typeof checkboxSizes)[number];

/** props.json 의 공통 · 코드 prop. event 와 HTML 속성은 컴포넌트에서 더한다. */
export interface CheckboxBaseProps {
  /** 보이는 이름(필수). 이름을 눌러도 선택된다 */
  label: string;
  /** 네모와 글자 크기. 네모는 16 · 20 · 24px */
  size?: CheckboxSize;
  /** 일부만 선택됨. 아래 항목 중 일부만 고른 "전체 선택"에 쓴다. 모양만 바꾸고 값은 바꾸지 않는다 */
  indeterminate?: boolean;
  /** 꼭 선택해야 하는데 하지 않았는지. 테두리가 빨간색이 되고 스크린리더에 알린다 */
  invalid?: boolean;
  /** 비활성. 포커스를 받지 않고 폼과 함께 보내지 않는다 */
  disabled?: boolean;
}

/** 기본값 */
export const checkboxDefaults = {
  size: 'md',
  indeterminate: false,
  invalid: false,
  disabled: false,
} as const satisfies Partial<CheckboxBaseProps>;

// 생성하지 않은 prop: checked(figma 전용), state(figma 전용)
