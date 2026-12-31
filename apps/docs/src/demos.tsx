// variant 표가 없는 컴포넌트의 미리보기. 컴포넌트 페이지 맨 위에 실제 컴포넌트를 보여준다
import type { ReactNode } from 'react';
import { Label } from '@noah-eunsoo/react-ui';

export const DEMOS: Record<string, () => ReactNode> = {
  label: () => (
    <>
      <Label htmlFor="demo-email" label="이메일" required />
      <input id="demo-email" type="email" required />
    </>
  ),
};
