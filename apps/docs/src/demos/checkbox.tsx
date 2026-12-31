import { useState } from 'react';
import { Checkbox } from '@noah-eunsoo/react-ui';

const ITEMS = ['메일', '문자', '앱 알림'];

export default function Demo() {
  const [on, setOn] = useState([true, false, false]);
  const count = on.filter(Boolean).length;
  return (
    <>
      <Checkbox
        label="알림 모두 받기"
        checked={count === ITEMS.length}
        indeterminate={count > 0 && count < ITEMS.length}
        onChange={(e) => setOn(ITEMS.map(() => e.target.checked))}
      />
      {ITEMS.map((label, i) => (
        <Checkbox
          key={label}
          label={label}
          checked={on[i]}
          onChange={(e) => setOn(on.map((x, j) => (i === j ? e.target.checked : x)))}
        />
      ))}
      <Checkbox label="약관에 동의합니다 (오류)" invalid />
      <Checkbox label="광고 받기 (비활성)" disabled />
    </>
  );
}
