// 생성 파일: components/radio/radio.props.json → npm run props. 직접 고치지 않는다.

/** size 값 목록 */
export const radioSizes = ['sm', 'md', 'lg'] as const;
export type RadioSize = (typeof radioSizes)[number];

/** props.json 의 공통 · 코드 prop. event 와 HTML 속성은 컴포넌트에서 더한다. */
export interface RadioBaseProps {
  /** 보이는 이름(필수). 이름을 눌러도 선택된다 */
  label: string;
  /** 원과 글자 크기. 원은 16 · 20 · 24px */
  size?: RadioSize;
  /** 꼭 골라야 하는데 고르지 않았는지. 테두리가 빨간색이 된다. 스크린리더에는 묶음(fieldset)의 aria-invalid로 알린다 */
  invalid?: boolean;
  /** 비활성. 포커스를 받지 않고 폼과 함께 보내지 않는다 */
  disabled?: boolean;
}

/** 기본값 */
export const radioDefaults = {
  size: 'md',
  invalid: false,
  disabled: false,
} as const satisfies Partial<RadioBaseProps>;

// 생성하지 않은 prop: checked(figma 전용), state(figma 전용)
