import { Label, Select } from '@noah-eunsoo/react-ui';

export default function Demo() {
  return (
    <>
      <Label htmlFor="demo-sort" label="정렬" />
      <Select id="demo-sort">
        <option>최신순</option>
        <option>이름순</option>
        <option>많이 본 순</option>
      </Select>
      <Select aria-label="오류 예시" invalid>
        <option value="">골라 주세요 (오류)</option>
        <option>서울</option>
      </Select>
      <Select aria-label="비활성 예시" disabled>
        <option>비활성</option>
      </Select>
    </>
  );
}
