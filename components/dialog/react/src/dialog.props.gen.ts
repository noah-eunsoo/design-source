// 생성 파일: components/dialog/dialog.props.json → npm run props. 직접 고치지 않는다.

import type { ReactNode } from 'react';

/** size 값 목록 */
export const dialogSizes = ['sm', 'md'] as const;
export type DialogSize = (typeof dialogSizes)[number];

/** props.json 의 공통 · 코드 prop. event 와 HTML 속성은 컴포넌트에서 더한다. */
export interface DialogBaseProps {
  /** 열려 있는지. 여닫는 상태는 서비스가 정한다 */
  open?: boolean;
  /** 제목(필수). 스크린리더가 대화 상자의 이름으로 읽는다 */
  heading: string;
  /** 아래쪽 버튼. 오른쪽에 모아 둔다. 주요 동작을 마지막에 넣는다 */
  actions?: ReactNode;
  /** 최대 너비. sm 400px 확인용, md 560px 입력할 것이 있을 때 */
  size?: DialogSize;
  /** 닫기 버튼의 이름. 화면에는 보이지 않고 스크린리더가 읽는다 */
  closeLabel?: string;
}

/** 기본값 */
export const dialogDefaults = {
  open: false,
  size: 'sm',
  closeLabel: '닫기',
} as const satisfies Partial<DialogBaseProps>;

// 생성하지 않은 prop: content(figma 전용), onCloseRequest(event)
