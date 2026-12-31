---
'@noah-eunsoo/react-ui': major
---

속성 이름을 정리했습니다. 같은 이름의 HTML 속성과 뜻이 다르거나 컴포넌트마다 뜻이 다른 이름을 바꿨습니다. **옛 이름은 동작하지 않습니다.** 모양과 동작은 바뀌지 않습니다.

- Accordion: `type` → `openMode`, `open` → `openItems`, `defaultOpen` → `defaultOpenItems`. AccordionItem: `value` → `itemId`, `title` → `heading`
- Accordion: 타입과 값 목록 `AccordionType` → `AccordionOpenMode`, `accordionTypes` → `accordionOpenModes`
- Dialog: `title` → `heading`, `onClose` → `onCloseRequest`
- Label: `required` → `showRequired`. 입력칸의 `required`는 그대로입니다

TypeScript를 쓰면 고칠 곳이 오류로 나옵니다.
