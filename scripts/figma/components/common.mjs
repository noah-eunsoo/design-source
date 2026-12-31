// 공통 규칙의 예시 화면. 설명은 docs/guidelines/common.md를 Specs로 넣는다.
import { box, button, example, rows, screen } from './tree.mjs';

export const common = screen(
  '공통 사용 방법',
  0,
  '공통 사용 방법',
  'Button으로 보여 주는 예시입니다. 설명은 오른쪽의 common.md 문서에 있습니다.',
  [
    box({ d: 'v', g: 'lg', w: 'fill', n: '예시' }, [
      ...rows([
        example('포커스', [
          button({ state: 'focus' }, '저장'),
          button({ state: 'focus', variant: 'secondary' }, '취소'),
        ]),
        example('비활성과 처리 중', [
          button({ state: 'disabled' }, '저장'),
          button({ state: 'aria-disabled' }, '저장'),
          button({ state: 'loading' }, '저장'),
        ]),
        example(
          '다크 모드 (같은 버튼, 변수 모드만 Dark)',
          [
            button({}, '저장'),
            button({ variant: 'secondary' }, '취소'),
            button({ state: 'focus' }, '저장'),
          ],
          [],
          { mode: 'Dark' },
        ),
        example('접근성 기본: 장식용 아이콘', [button({}, '추가', 'start')]),
        example('가로 꽉 채우기 (fullWidth)', [button({ size: 'lg' }, '결제하기', null, true)]),
      ]),
    ]),
  ],
);
