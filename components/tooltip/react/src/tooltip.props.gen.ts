// 생성 파일: components/tooltip/tooltip.props.json → npm run props. 직접 고치지 않는다.

/** placement 값 목록 */
export const tooltipPlacements = ['top', 'bottom'] as const;
export type TooltipPlacement = (typeof tooltipPlacements)[number];

/** props.json 의 공통 · 코드 prop. event 와 HTML 속성은 컴포넌트에서 더한다. */
export interface TooltipBaseProps {
  /** 보여줄 설명(필수). 짧은 글자만 넣는다 */
  content: string;
  /** 나타나는 쪽. 자리가 없으면 반대쪽에 나타난다 */
  placement?: TooltipPlacement;
}

/** 기본값 */
export const tooltipDefaults = {
  placement: 'top',
} as const satisfies Partial<TooltipBaseProps>;
