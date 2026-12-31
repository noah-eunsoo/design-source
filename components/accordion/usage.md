---
component: accordion
doc: usage
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-69' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Accordion — 사용법

> 작업 순서: 코드 완성 후 작성한다.

## prop 표

<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->

| prop           | 타입          | 값                                         | 기본값                               | 대상  | 설명                                                                                              |
| -------------- | ------------- | ------------------------------------------ | ------------------------------------ | ----- | ------------------------------------------------------------------------------------------------- |
| `openMode`     | enum          | `multiple` · `single`                      | `"multiple"`                         | code  | 여러 개를 함께 펼칠 수 있는지. single은 하나를 펼치면 나머지가 접힌다                             |
| `headingLevel` | enum          | `2` · `3` · `4` · `5` · `6`                | `"3"`                                | code  | 제목의 단계(h2~h6). 모양은 바뀌지 않는다. 페이지의 제목 순서에 맞춘다                             |
| `onOpenChange` | event         | —                                          | —                                    | code  | 펼친 항목이 바뀔 때. 펼친 항목의 itemId 목록을 받는다                                             |
| `heading`      | string (필수) | —                                          | —                                    | both  | (항목) 제목(필수). 누르면 펼치고 접는다                                                           |
| `content`      | string        | —                                          | `"결제한 다음 날부터 2~3일 걸려요."` | figma | (항목) 펼쳤을 때의 내용. 코드에서는 안쪽에 넣는다(children)                                       |
| `itemId`       | string        | —                                          | —                                    | code  | (항목) 항목을 구분하는 이름. 처음부터 펼치거나 밖에서 펼칠 때 쓴다. 넣지 않으면 자동으로 정해진다 |
| `expanded`     | enum          | `collapsed` · `expanded`                   | `"collapsed"`                        | figma | (항목) 펼침 여부. 코드에서는 Accordion의 defaultOpenItems · openItems로 정한다                    |
| `state`        | enum          | `default` · `hover` · `focus` · `disabled` | `"default"`                          | figma | (항목) 보이는 상태. 코드에서는 브라우저와 disabled로 정해진다                                     |
| `disabled`     | boolean       | —                                          | `false`                              | code  | (항목) 비활성. 펼치거나 접을 수 없고 포커스를 받지 않는다                                         |

<!-- props:end -->

- 설명이 "(항목)"으로 시작하면 `AccordionItem`의 속성이고, 나머지는 `Accordion`의 속성이다.
- `Accordion`은 `defaultOpenItems` · `openItems`(항목의 `itemId` 목록)과 `onOpenChange`도 받는다.

## 사용 예시

```bash
npm install @noah-eunsoo/react-ui
```

```tsx
// 자주 묻는 질문
<Accordion>
  <AccordionItem heading="배송은 얼마나 걸리나요?">결제한 다음 날부터 2~3일 걸려요.</AccordionItem>
  <AccordionItem heading="교환할 수 있나요?">받은 날부터 7일 안에 할 수 있어요.</AccordionItem>
</Accordion>
```

```tsx
// 처음부터 펼쳐 두기: 항목에 itemId를 붙이고 defaultOpenItems에 적는다
<Accordion defaultOpenItems={['shipping']}>
  <AccordionItem itemId="shipping" heading="배송">
    2~3일 걸려요.
  </AccordionItem>
  <AccordionItem itemId="exchange" heading="교환">
    7일 안에 할 수 있어요.
  </AccordionItem>
</Accordion>
```

```tsx
// 비활성 항목
<Accordion>
  <AccordionItem heading="해외 배송" disabled>
    준비하고 있어요.
  </AccordionItem>
</Accordion>
```

```tsx
// 서비스가 상태를 기억하기: 주소에 남기거나 "모두 펼치기"를 만들 때
const [openItems, setOpenItems] = useState<string[]>([]);
return <Accordion openItems={openItems} onOpenChange={setOpenItems} />;
```

## 언제 쓰지 않나

- 꼭 읽어야 하는 내용은 숨기지 않는다. 가격, 주의할 점, 오류는 펼쳐서 보여준다.
- 화면을 나누어 바꿔 보여주는 것은 탭이다. 아직 없다.

## 스타일 맞추기 (data 속성)

| 속성            | 값                             | 바뀌는 때         |
| --------------- | ------------------------------ | ----------------- |
| `data-ds`       | `accordion` · `accordion-item` | 항상 같다         |
| `data-ds-state` | `default` · `disabled`         | 항목의 `disabled` |

- 펼친 항목은 CSS로 고른다: `[data-ds='accordion-item']:has(> * > [aria-expanded='true'])`

## 문구 규칙

- 제목만 읽고 펼칠지 정할 수 있게 쓴다: "배송은 얼마나 걸리나요?". "자세히"처럼 쓰지 않는다.
