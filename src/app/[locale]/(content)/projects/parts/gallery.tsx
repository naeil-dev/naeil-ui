import Link from "next/link";
import { notFound } from "next/navigation";
import { groups, type Part } from "./registry";
import styles from "./gallery.module.css";

const base = "/ko/projects/parts";

function Entry({ part }: { part: Part }) {
  const { label, name, question, Component } = part;
  return (
    <article id={`part-${label}`} className={styles.entry} aria-labelledby={`part-${label}-name`}>
      <header className={styles.label}>
        <span className={styles.number}>{label}</span>
        <div>
          <h3 id={`part-${label}-name`}>{name}</h3>
          <p>{question}</p>
        </div>
        {Component && <Link className="ui-focus" href={`${base}?part=${label}`} aria-label={`${label}번만 보기`}>이것만 보기</Link>}
      </header>
      {Component
        ? <div data-part={label}><Component /></div>
        : <p className={styles.pending}>아직</p>}
    </article>
  );
}

function Thumb({ part }: { part: Part }) {
  const { label, name, Component } = part;
  return (
    <li className={styles.thumb}>
      <div className={styles.window} data-built={!!Component}>
        {Component ? <div className={styles.mini} inert aria-hidden><Component /></div> : <span>아직</span>}
      </div>
      <Link className="ui-focus" href={`${base}#part-${label}`}><b>{label}</b>{name}</Link>
    </li>
  );
}

export function Gallery({ only, overview }: { only?: string; overview: boolean }) {
  if (only) {
    const part = groups.flatMap(group => group.parts).find(part => part.label === only);
    if (!part?.Component) notFound();
    return (
      <div className={styles.page} data-parts="single">
        <div className={styles.solo}>
          <h1><span className={styles.number}>{part.label}</span>{part.name}</h1>
          <Link className="ui-focus" href={`${base}#part-${part.label}`}>전체 보기</Link>
        </div>
        <div data-part={part.label}><part.Component /></div>
      </div>
    );
  }

  const all = groups.flatMap(group => group.parts).filter(part => !part.label.endsWith("b"));
  const done = all.filter(part => part.Component).length;
  return (
    <div className={styles.page} data-parts={overview ? "overview" : "all"}>
      <header className={styles.intro}>
        <h1>부품 모음</h1>
        <p>마음에 드는 번호를 골라 주세요. {all.length}개 가운데 {done}개를 만들었어요.</p>
        <nav className={styles.views} aria-label="보기 방식">
          <Link className="ui-focus" href={base} aria-current={overview ? undefined : "page"}>크게 보기</Link>
          <Link className="ui-focus" href={`${base}?view=overview`} aria-current={overview ? "page" : undefined}>한눈에 보기</Link>
        </nav>
      </header>
      <nav className={styles.jump} aria-label="묶음 바로가기">
        {groups.map(group => (
          <a key={group.slug} className="ui-focus" href={`#group-${group.slug}`}>
            {group.name}<span>{group.parts.filter(part => part.Component).length}/{group.parts.length}</span>
          </a>
        ))}
      </nav>
      {groups.map(group => (
        <section key={group.slug} aria-labelledby={`group-${group.slug}`}>
          <h2 id={`group-${group.slug}`} className={styles.group}>{group.name}</h2>
          {overview
            ? <ul className={styles.grid}>{group.parts.map(part => <Thumb key={part.label} part={part} />)}</ul>
            : group.parts.map(part => <Entry key={part.label} part={part} />)}
        </section>
      ))}
    </div>
  );
}
