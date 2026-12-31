// variant 표가 없는 컴포넌트의 미리보기. 컴포넌트 페이지 맨 위에 실제 컴포넌트를 보여준다
import type { ReactNode } from 'react';
import { Input, Label, Textarea } from '@noah-eunsoo/react-ui';

export const DEMOS: Record<string, () => ReactNode> = {
  label: () => (
    <>
      <Label htmlFor="demo-email" label="이메일" required />
      <Input id="demo-email" type="email" placeholder="name@example.com" required />
    </>
  ),
  input: () => (
    <>
      <Label htmlFor="demo-name" label="이름" />
      <Input id="demo-name" placeholder="홍길동" />
      <Label htmlFor="demo-mail" label="이메일" />
      <Input id="demo-mail" defaultValue="mina@" invalid aria-describedby="demo-mail-error" />
      <p id="demo-mail-error">@ 뒤에 주소를 입력해 주세요</p>
      <Label htmlFor="demo-id" label="회원 번호 (읽기 전용)" />
      <Input id="demo-id" defaultValue="A-1024" readOnly />
      <Label htmlFor="demo-code" label="초대 코드 (비활성)" />
      <Input id="demo-code" defaultValue="가입 후에 쓸 수 있어요" disabled />
    </>
  ),
  textarea: () => (
    <>
      <Label htmlFor="demo-memo" label="메모" />
      <Textarea id="demo-memo" placeholder="메모를 입력하세요" />
      <Label htmlFor="demo-reason" label="사유" required />
      <Textarea
        id="demo-reason"
        defaultValue="네"
        required
        invalid
        aria-describedby="demo-reason-error"
      />
      <p id="demo-reason-error">10자 이상 입력해 주세요</p>
    </>
  ),
};
