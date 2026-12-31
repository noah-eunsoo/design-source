// 컴포넌트 스토리 템플릿 — components/<name>/react/stories/<Name>.stories.tsx 로 복사해서 쓴다.
// __Name__ → 컴포넌트 이름(PascalCase), __name__ → 폴더 이름(components/<name>)으로 바꾼다.
//
// 이 파일만 있으면 Docs 페이지가 자동으로 만들어진다 (.storybook/docs/ComponentDocsPage.tsx):
// - 머리말: 이름, 상태(md frontmatter status), spec.md "목적", Figma 링크(frontmatter figma), 설치 명령(react/package.json)
// - Playground: 이 파일의 첫 번째 스토리 + Controls + 코드(Controls 값에 따라 바뀜)
// - 전체 예시: props.json 의 양쪽(both) enum × Figma 전용 state 로 표를 만들고 칸마다 코드를 보여 준다
// - 사용법 · 디자인 · 접근성 · 명세: components/__name__/*.md 를 그대로 표시
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { __Name__ } from '../src/__Name__';

const meta = {
  title: 'Components/__Name__',
  component: __Name__,
  tags: ['autodocs'], // Docs 페이지 만들기
  parameters: { dsComponent: '__name__' }, // components/<name> 폴더 이름
  args: {
    // 필수 prop의 예시 값, 이벤트는 fn()
    onClick: fn(),
  },
} satisfies Meta<typeof __Name__>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 첫 번째 스토리 = Playground (Controls · 코드 예시의 대상). 이름과 순서를 바꾸지 않는다. */
export const Playground: Story = {};

// 보여 주기만 하는 스토리(Variants · Sizes · States)는 <Name>.examples.stories.tsx 에 둔다:
//   title: 'Components/__Name__/예시', tags: ['!autodocs'], parameters: { dsScreen: true }
//   복사할 코드는 화면에 그린 컴포넌트에서 만든다. 묶음 제목은 data-code="제목" 으로 붙인다 (npm run code:check 가 검사)
// 동작 테스트는 <Name>.test.stories.tsx 에 둔다:
//   title: 'Components/__Name__/Tests', tags: ['!autodocs', 'tests'], 스토리마다 play 함수
