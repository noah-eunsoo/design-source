import { Input, Label } from '@noah-eunsoo/react-ui';

export default function Demo() {
  return (
    <>
      <Label htmlFor="demo-email" label="이메일" showRequired />
      <Input id="demo-email" type="email" placeholder="name@example.com" required />
    </>
  );
}
