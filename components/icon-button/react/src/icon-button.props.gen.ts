// 생성 파일: components/icon-button/icon-button.props.json → npm run props. 직접 고치지 않는다.

import type { ReactNode } from 'react';

/** variant 값 목록 */
export const iconButtonVariants = ['primary', 'secondary', 'ghost', 'danger'] as const;
export type IconButtonVariant = (typeof iconButtonVariants)[number];

/** size 값 목록 */
export const iconButtonSizes = ['sm', 'md', 'lg'] as const;
export type IconButtonSize = (typeof iconButtonSizes)[number];

/** type 값 목록 */
export const iconButtonTypes = ['button', 'submit', 'reset'] as const;
export type IconButtonType = (typeof iconButtonTypes)[number];

/** props.json 의 공통 · 코드 prop. event 와 HTML 속성은 컴포넌트에서 더한다. */
export interface IconButtonBaseProps {
  /** 강조 정도. primary 주요 동작, secondary 보조 동작, ghost 낮은 강조, danger 되돌리기 어려운 동작 */
  variant?: IconButtonVariant;
  /** 지름과 아이콘 크기. sm 32px, md 40px, lg 48px */
  size?: IconButtonSize;
  /** 아이콘 하나(필수). Lucide 아이콘 권장(docs/icons.md). 스크린리더는 읽지 않는다. Figma의 기본 아이콘은 plus */
  icon: ReactNode;
  /** 버튼의 이름(필수). 화면에 보이지 않고 스크린리더가 읽는다(aria-label). 아이콘의 모양이 아니라 동작으로 쓴다(예: "삭제") */
  label: string;
  /** 비활성. 누를 수 없고 포커스도 받지 않는다. Figma에서는 state=disabled */
  disabled?: boolean;
  /** 처리 중. 아이콘 자리에 스피너(Lucide loader-circle)를 보이고 누를 수 없지만 포커스는 유지한다(aria-disabled, 동작은 코드에서 막음). Figma에서는 state=loading */
  loading?: boolean;
  /** loading일 때 이름 뒤에 붙는 문구 (예: "삭제 처리 중"). 화면에는 보이지 않음 */
  loadingLabel?: string;
  /** HTML button type. 기본값 button (폼 안에서 의도치 않은 제출 방지) */
  type?: IconButtonType;
}

/** 기본값 */
export const iconButtonDefaults = {
  variant: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
  loadingLabel: '처리 중',
  type: 'button',
} as const satisfies Partial<IconButtonBaseProps>;

// 생성하지 않은 prop: aria-disabled(HTML 속성), onClick(event), onDisabledClick(event), state(figma 전용)
