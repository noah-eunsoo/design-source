// 생성 파일: components/button/button.props.json → npm run props. 직접 고치지 않는다.

import type { ReactNode } from 'react';

/** variant 값 목록 */
export const buttonVariants = ['primary', 'secondary', 'ghost', 'danger'] as const;
export type ButtonVariant = (typeof buttonVariants)[number];

/** size 값 목록 */
export const buttonSizes = ['sm', 'md', 'lg'] as const;
export type ButtonSize = (typeof buttonSizes)[number];

/** type 값 목록 */
export const buttonTypes = ['button', 'submit', 'reset'] as const;
export type ButtonType = (typeof buttonTypes)[number];

/** props.json 의 공통 · 코드 prop. event 와 HTML 속성은 컴포넌트에서 더한다. */
export interface ButtonBaseProps {
  /** 강조 정도. primary 주요 동작, secondary 보조 동작, ghost 낮은 강조, danger 되돌리기 어려운 동작 */
  variant?: ButtonVariant;
  /** 높이 · 여백 · 글자 크기. 글자는 font.label.{sm,md,lg} */
  size?: ButtonSize;
  /** 버튼 글자(필수). 한 줄. 접근 가능한 이름(accessible name)이 된다. default는 Figma 텍스트 속성의 자리표시 글자 */
  label: string;
  /** 글자 앞 아이콘. Lucide 아이콘 권장(docs/icons.md). 장식용(스크린리더에서 숨김) */
  iconStart?: ReactNode;
  /** 글자 뒤 아이콘. Lucide 아이콘 권장(docs/icons.md). 장식용(스크린리더에서 숨김) */
  iconEnd?: ReactNode;
  /** 비활성. 누를 수 없고 포커스도 받지 않는다. Figma에서는 state=disabled */
  disabled?: boolean;
  /** 처리 중. 스피너(Lucide loader-circle)를 보이고 누를 수 없지만 포커스는 유지한다(aria-disabled, 동작은 코드에서 막음). Figma에서는 state=loading */
  loading?: boolean;
  /** loading일 때 스크린리더에 읽히는 상태 문구 (화면에는 보이지 않음) */
  loadingLabel?: string;
  /** 부모 너비를 꽉 채운다. Figma에서는 레이어 너비를 Fill container로 지정 */
  fullWidth?: boolean;
  /** HTML button type. 기본값 button (폼 안에서 의도치 않은 제출 방지) */
  type?: ButtonType;
}

/** 기본값 */
export const buttonDefaults = {
  variant: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
  loadingLabel: '처리 중',
  fullWidth: false,
  type: 'button',
} as const satisfies Partial<ButtonBaseProps>;

// 생성하지 않은 prop: aria-disabled(HTML 속성), onClick(event), onDisabledClick(event), state(figma 전용)
