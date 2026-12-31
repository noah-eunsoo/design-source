// "특징" 페이지의 원고(docs/features.md)를 읽는다. 글은 원고에만 두고 화면에 다시 적지 않는다.
// 원고의 구조가 바뀌어 읽을 수 없으면 빌드가 멈춘다 (vite.config.ts)

const ROLES = ['기획자', '디자이너', '퍼블리셔', '개발자', '접근성 담당'] as const;
export type Role = (typeof ROLES)[number];

/** 기록의 이름이 흐름의 단계 이름과 다른 것 */
const RECORD_STEP: Record<string, string> = {
  '원본에 추가': '원본에 다시 제작',
  '1.1.0 버전': '배포',
};

function must<T>(value: T | undefined | null | false, what: string): T {
  if (!value) throw new Error(`docs/features.md 를 읽을 수 없습니다: ${what}`);
  return value;
}

export function readFeatures(md: string) {
  const [intro = '', ...rest] = md.trim().split(/^## /m);
  const [title = '', ...lead] = intro.trim().split('\n');
  const sections = rest.map((text) => {
    const [heading = '', ...body] = text.trim().split('\n');
    return { heading, body: body.join('\n').trim() };
  });
  const section = (word: string) =>
    must(
      sections.find(({ heading }) => heading.includes(word)),
      `"${word}" 섹션`,
    );
  const paragraphs = (text: string) =>
    text
      .split(/\n{2,}/)
      .filter((part) => !/^[-!]/.test(part))
      .map((part) => part.replace(/\n/g, ' '));

  const features = section('특징');
  const cards = [
    ...features.body.matchAll(/^\d+\. \*\*(.+)\*\*\n\s+- 문제: (.+)\n\s+- 해결: (.+)$/gm),
  ].map(([, name = '', problem = '', solution = '']) => ({ name, problem, solution }));
  must(cards.length === (features.body.match(/^\d+\. /gm) ?? []).length, '특징의 문제와 해결');

  must(parseInt(features.heading) === cards.length, '제목의 특징 개수가 카드 수와 다릅니다');

  const flow = section('흐름');
  const steps = [...flow.body.matchAll(/^\d+\. \*\*(.+)\*\* — (.+)$/gm)].map(
    ([, name = '', text = '']) => ({ name, text, roles: ROLES.filter((r) => text.includes(r)) }),
  );
  must(steps.length && steps.every(({ roles }) => roles.length), '흐름의 단계와 담당');

  const example = section('역기여');
  const records = [...example.body.matchAll(/^- (.+): (https:\S+)$/gm)].map(
    ([, name = '', url = '']) => ({ step: RECORD_STEP[name] ?? name, name, url }),
  );
  const loop = must(paragraphs(example.body)[0], '역기여의 순서')
    .split(' → ')
    .map((text) => ({ text, record: records.find(({ step }) => text.includes(step)) }));
  must(
    records.every((record) => loop.some((step) => step.record === record)),
    '역기여의 단계와 기록 링크',
  );
  const captures = [...example.body.matchAll(/^!\[(.+?): (.+)\]\((.+)\)$/gm)].map(
    ([, name = '', alt = '', file = '']) => ({ name, alt, file }),
  );
  must(captures.length === 2, '전후 캡처');

  const goal = section('목적');
  const [before = '', next = '', after = ''] = goal.body.split(/^- (.+)$/m);
  return {
    title: title.replace(/^# /, ''),
    lead: must(lead.join(' ').trim(), '소개 글'),
    features: { heading: features.heading, cards },
    flow: { heading: flow.heading, steps },
    example: { heading: example.heading, loop, captures },
    goal: {
      heading: goal.heading,
      paragraphs: paragraphs(before.trim()),
      next: must(next, '앞으로 할 것').split(', '),
      more: must(after.trim(), '앞으로 할 것 아래의 글'),
    },
  };
}
