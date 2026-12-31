import { Label, Textarea } from '@noah-eunsoo/react-ui';

export default function Demo() {
  return (
    <>
      <Label htmlFor="demo-memo" label="메모" />
      <Textarea id="demo-memo" placeholder="메모를 입력하세요" />
      <Label htmlFor="demo-reason" label="사유" showRequired />
      <Textarea
        id="demo-reason"
        defaultValue="네"
        required
        invalid
        aria-describedby="demo-reason-error"
      />
      <p id="demo-reason-error">10자 이상 입력해 주세요</p>
    </>
  );
}
