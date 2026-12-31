// "특징" 페이지. 글은 모두 docs/features.md 에서 읽고, 여기서는 카드와 그림으로 그리기만 한다.
import {
  Accessibility,
  ArrowRight,
  BookOpen,
  Check,
  ClipboardList,
  Code,
  LayoutTemplate,
  PanelsTopLeft,
  PenTool,
} from 'lucide-react';
import source from '../../../docs/features.md?raw';
import { PICTURES } from './FeaturePictures';
import { Logo } from './Logo';
import { readFeatures, type Role } from './readFeatures';
import { slug } from './site';
import styles from './features.module.css';

const images = import.meta.glob<string>('../../../docs/images/*.png', {
  query: '?url',
  import: 'default',
  eager: true,
});
const imageOf = (file: string) => images[`../../../docs/${file}`];

const ORIGIN = ['토큰', '속성 데이터', '문서'];
const OUTPUTS = [
  [PenTool, 'Figma'],
  [Code, '코드'],
  [PanelsTopLeft, 'Storybook'],
  [BookOpen, '가이드 사이트'],
] as const;
const ROLE_ICON: Record<Role, typeof Code> = {
  기획자: ClipboardList,
  디자이너: PenTool,
  퍼블리셔: LayoutTemplate,
  개발자: Code,
  '접근성 담당': Accessibility,
};

/** 하나의 원본 → 네 곳. 선까지 그림이라 하나의 이미지로 읽힌다 */
function OriginPicture() {
  return (
    <div
      className={styles.origin}
      role="img"
      aria-label={`하나의 원본(${ORIGIN.join(', ')})에서 ${OUTPUTS.map(([, name]) => name).join(', ')}로 이어지는 그림`}
    >
      <div className={styles.originSource}>
        <Logo size={40} />
        <strong>하나의 원본</strong>
        <div>
          {ORIGIN.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
      </div>
      <div className={styles.originOutputs}>
        {OUTPUTS.map(([Icon, name]) => (
          <div key={name}>
            <Icon />
            {name}
          </div>
        ))}
      </div>
    </div>
  );
}

const Arrow = () => <ArrowRight className={styles.arrow} aria-hidden="true" />;

export function Features() {
  const { title, lead, features, flow, example, goal } = readFeatures(source);
  const heading = (text: string) => <h2 id={slug(text)}>{text}</h2>;
  return (
    <main id="content" className={styles.main} tabIndex={-1}>
      <div className={styles.intro}>
        <h1>{title}</h1>
        <p>{lead}</p>
        <OriginPicture />
      </div>

      <section>
        {heading(features.heading)}
        <ol className={styles.cards}>
          {features.cards.map(({ name, problem, solution }, i) => (
            <li key={name}>
              <h3>{name}</h3>
              <div className={styles.compare}>
                <div className={styles.problem}>
                  {PICTURES[i]?.[0]}
                  <strong>문제</strong>
                  <p>{problem}</p>
                </div>
                <Arrow />
                <div className={styles.solution}>
                  {PICTURES[i]?.[1]}
                  <strong>해결</strong>
                  <p>{solution}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        {heading(flow.heading)}
        <p className={styles.kind} data-kind="aim">
          앞으로 지향하는 모습
        </p>
        <ol className={styles.flow}>
          {flow.steps.map(({ name, text, roles }) => (
            <li key={name}>
              <h3>{name}</h3>
              <ul aria-label="담당">
                {roles.map((role) => {
                  const Icon = ROLE_ICON[role];
                  return (
                    <li key={role}>
                      <Icon aria-hidden="true" />
                      {role}
                    </li>
                  );
                })}
              </ul>
              <p>{text}</p>
              <Arrow />
            </li>
          ))}
        </ol>
      </section>

      <section>
        {heading(example.heading)}
        <p className={styles.kind} data-kind="done">
          실제로 한 것
        </p>
        <div className={styles.loop}>
          <ol>
            {example.loop.map(({ text, record }) => {
              const place = record && !record.url.includes('-pilot/') ? 'design-source' : 'pilot';
              return (
                <li key={text} data-place={place}>
                  <span>{place}</span>
                  <strong>{text}</strong>
                  {record ? (
                    <a href={record.url} aria-label={`${record.name} 기록 보기`}>
                      기록 보기
                    </a>
                  ) : null}
                  <Arrow />
                </li>
              );
            })}
          </ol>
          <div className={styles.back} aria-hidden="true">
            <ArrowRight />
          </div>
        </div>
        <div className={styles.captures}>
          {example.captures.map(({ name, alt, file }) => (
            <figure key={file}>
              <figcaption>{name}</figcaption>
              {/* 고른 모드의 캡처만 보인다. 숨긴 쪽은 스크린리더도 읽지 않는다 */}
              <img className={styles.onLight} src={imageOf(file)} alt={alt} />
              <img
                className={styles.onDark}
                src={imageOf(file.replace('-light', '-dark'))}
                alt={alt}
              />
            </figure>
          ))}
        </div>
      </section>

      <section>
        {heading(goal.heading)}
        {goal.paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <div className={styles.roadmap}>
          <div data-kind="done">
            <h3>지금 한 것</h3>
            <ul>
              {features.cards.map(({ name }) => (
                <li key={name}>
                  <Check aria-hidden="true" />
                  {name}
                </li>
              ))}
            </ul>
          </div>
          <Arrow />
          <div data-kind="aim">
            <h3>앞으로 할 것</h3>
            <ul>
              {goal.next.map((name) => (
                <li key={name}>
                  <i aria-hidden="true" />
                  {name}
                </li>
              ))}
            </ul>
            <p>{goal.more}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
