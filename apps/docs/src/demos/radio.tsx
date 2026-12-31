import { Radio } from '@noah-eunsoo/react-ui';

export default function Demo() {
  return (
    <>
      <fieldset>
        <legend>정렬</legend>
        <Radio label="최신순" name="sort" value="new" defaultChecked />
        <br />
        <Radio label="이름순" name="sort" value="name" />
        <br />
        <Radio label="많이 본 순 (비활성)" name="sort" value="view" disabled />
      </fieldset>
      <Radio label="오류" name="error" invalid />
    </>
  );
}
