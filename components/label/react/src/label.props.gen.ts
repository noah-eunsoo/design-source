// 생성 파일: components/label/label.props.json → npm run props. 직접 고치지 않는다.

/** size 값 목록 */
export const labelSizes = ['sm', 'md', 'lg'] as const;
export type LabelSize = (typeof labelSizes)[number];

/** props.json 의 공통 · 코드 prop. event 와 HTML 속성은 컴포넌트에서 더한다. */
export interface LabelBaseProps {
  /** 입력칸의 이름(필수). 화면에 보이고 스크린리더도 읽는다 */
  label: string;
  /** 글자 크기. 함께 쓰는 입력칸의 size와 같게 둔다 */
  size?: LabelSize;
  /** 이름 뒤에 "(필수)"를 글자로 붙인다. 입력칸에도 required를 넣는다 */
  showRequired?: boolean;
  /** showRequired일 때 이름 뒤에 붙는 문구. 언어가 한국어가 아니면 바꾼다 */
  requiredLabel?: string;
}

/** 기본값 */
export const labelDefaults = {
  size: 'md',
  showRequired: false,
  requiredLabel: '(필수)',
} as const satisfies Partial<LabelBaseProps>;

// 생성하지 않은 prop: htmlFor(HTML 속성)
