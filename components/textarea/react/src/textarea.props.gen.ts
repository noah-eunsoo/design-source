// 생성 파일: components/textarea/textarea.props.json → npm run props. 직접 고치지 않는다.

/** size 값 목록 */
export const textareaSizes = ['sm', 'md', 'lg'] as const;
export type TextareaSize = (typeof textareaSizes)[number];

/** props.json 의 공통 · 코드 prop. event 와 HTML 속성은 컴포넌트에서 더한다. */
export interface TextareaBaseProps {
  /** 글자 크기와 안쪽 여백 */
  size?: TextareaSize;
  /** 값이 잘못됐는지. 테두리가 빨간색이 되고 스크린리더에 알린다. 이유는 안내 문구로 따로 적는다 */
  invalid?: boolean;
  /** 읽기 전용. 고칠 수 없지만 포커스와 복사는 된다 */
  readOnly?: boolean;
  /** 비활성. 포커스를 받지 않고 폼과 함께 보내지 않는다 */
  disabled?: boolean;
  /** 부모 너비를 채운다 */
  fullWidth?: boolean;
}

/** 기본값 */
export const textareaDefaults = {
  size: 'md',
  invalid: false,
  readOnly: false,
  disabled: false,
  fullWidth: false,
} as const satisfies Partial<TextareaBaseProps>;

// 생성하지 않은 prop: state(figma 전용), placeholder(figma 전용), value(figma 전용)
