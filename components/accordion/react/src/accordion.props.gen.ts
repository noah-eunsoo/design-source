// 생성 파일: components/accordion/accordion.props.json → npm run props. 직접 고치지 않는다.

/** openMode 값 목록 */
export const accordionOpenModes = ['multiple', 'single'] as const;
export type AccordionOpenMode = (typeof accordionOpenModes)[number];

/** headingLevel 값 목록 */
export const accordionHeadingLevels = ['2', '3', '4', '5', '6'] as const;
export type AccordionHeadingLevel = (typeof accordionHeadingLevels)[number];

/** props.json 의 공통 · 코드 prop. event 와 HTML 속성은 컴포넌트에서 더한다. */
export interface AccordionBaseProps {
  /** 여러 개를 함께 펼칠 수 있는지. single은 하나를 펼치면 나머지가 접힌다 */
  openMode?: AccordionOpenMode;
  /** 제목의 단계(h2~h6). 모양은 바뀌지 않는다. 페이지의 제목 순서에 맞춘다 */
  headingLevel?: AccordionHeadingLevel;
  /** (항목) 제목(필수). 누르면 펼치고 접는다 */
  heading: string;
  /** (항목) 항목을 구분하는 이름. 처음부터 펼치거나 밖에서 펼칠 때 쓴다. 넣지 않으면 자동으로 정해진다 */
  itemId?: string;
  /** (항목) 비활성. 펼치거나 접을 수 없고 포커스를 받지 않는다 */
  disabled?: boolean;
}

/** 기본값 */
export const accordionDefaults = {
  openMode: 'multiple',
  headingLevel: '3',
  disabled: false,
} as const satisfies Partial<AccordionBaseProps>;

// 생성하지 않은 prop: onOpenChange(event), content(figma 전용), expanded(figma 전용), state(figma 전용)
