import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading, keep, Note, phrases, Section } from "../../shared/section";
import type { PartMap } from "../../registry";
import { Changelog, Coverage, Downloads, Ecosystem, InstallSteps, Plans, Templates } from "./client";
import copy from "./copy.json";
import styles from "./practical.module.css";

const c = copy.parts;

/* ---- 79 ---- */
function Faq() {
  const t = c.faq;
  return (
    <Section className={styles.faq}>
      <Heading size="large" title={t.title} />
      <div>
        {Object.entries(t.items).map(([key, item], i) => (
          <details key={key} open={i === 0}>
            <summary className="ui-focus"><h3>{item.q}</h3><Plus aria-hidden /></summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

/* ---- 80 ---- */
function Pricing() {
  const t = c.pricing;
  return (
    <Section width="full" flush="both" className={styles.free}>
      <div>
        <div className={styles.freeTop}>
          <div><p className={styles.zero}>{t.price}</p><h2>{phrases(t.title)}</h2></div>
          <div className={styles.receipt}><p>{t.receipt.title}</p><dl>{[...t.receipt.lines, t.receipt.total].map(line => <div key={line}><dt>{line}</dt><dd>{t.price}</dd></div>)}</dl></div>
        </div>
        <ul>{Object.entries(t.items).map(([key, item]) => <li key={key}><h3>{item.title}</h3><p>{item.body}</p></li>)}</ul>
        <Note>{t.note}</Note>
      </div>
    </Section>
  );
}

/* ---- 81 ---- */
const dots = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Each picture has exactly as many marks as the number says. */
function Pictogram({ of }: { of: string }) {
  if (of === "roles") return <svg viewBox="0 0 300 120">{dots(6).map(i => <g key={i} fill={["#d3a13c", "#a678d0", "#3fb3c4", "#c478c9", "#4fae80", "#7f95ee"][i]}><circle cx={25 + i * 50} cy="40" r="15" /><path d={`M${3 + i * 50} 104 c0 -56 44 -56 44 0z`} /></g>)}</svg>;
  if (of === "sources") return <svg viewBox="0 0 300 120">{dots(20).map(i => <rect key={i} x={(i % 10) * 30 + 1} y={i < 10 ? 14 : 66} width="23" height="40" rx="4" fill={i % 10 < 6 ? "#ffb46b" : "#e8893f"} />)}</svg>;
  if (of === "size") return <svg viewBox="0 0 300 120"><path d="M12 14 h66 l22 22 v72 h-88z" fill="#ff8d78" /><path d="M78 14 l22 22 h-22z" fill="#ffd0c6" />{dots(3).map(i => <rect key={i} x="28" y={52 + i * 16} width={[54, 54, 32][i]} height="6" rx="3" fill="#7d2415" />)}{dots(200).map(i => <path key={i} d={`M${114 + (i % 50) * 3.7} ${16 + Math.floor(i / 50) * 24} v18`} stroke={i % 10 ? "#ff8d78" : "#ffd0c6"} strokeWidth="1.8" />)}</svg>;
  if (of === "languages") return <svg viewBox="0 0 300 120">{["가", "あ", "A"].map((mark, i) => <g key={mark}><circle cx={50 + i * 98} cy="60" r="46" fill={["#7fd3b0", "#4fae80", "#2d7d5a"][i]} /><text x={50 + i * 98} y="78" textAnchor="middle" lang={["ko", "ja", "en"][i]} fill={i === 2 ? "#fff" : "#08251a"}>{mark}</text></g>)}</svg>;
  if (of === "share") return <svg viewBox="0 0 300 120">{dots(50).map(i => <circle key={i} cx={10 + (i % 13) * 23} cy={18 + Math.floor(i / 13) * 28} r="8" fill={i ? "#b99bf0" : "#fff"} />)}</svg>;
  return null;
}

/** Who talks to whom: a ring of roles, a chair in the middle when there is one. */
function MethodArt({ n }: { n: number }) {
  const seats = dots(5).map(i => { const a = (i * 72 - 90) * Math.PI / 180; return [Math.round(60 + 42 * Math.cos(a)), Math.round(60 + 42 * Math.sin(a))]; });
  if (n === 0) return <svg viewBox="0 0 120 120" aria-hidden><circle cx="60" cy="60" r="24" fill="#8fb4ff" /><circle cx="60" cy="60" r="46" fill="none" stroke="#8fb4ff" strokeWidth="9" strokeDasharray="60 12.3" /></svg>;
  if (n === 1) return <svg viewBox="0 0 120 120" aria-hidden><circle cx="60" cy="60" r="24" fill="#8fb4ff" /></svg>;
  const chair = n !== 4;
  return (
    <svg viewBox="0 0 120 120" aria-hidden>
      {seats.map(([x, y], i) => <path key={i} d={chair ? `M60 60 L${x} ${y}` : `M${x} ${y} L${seats[(i + 1) % 5].join(" ")} L${seats[(i + 3) % 5].join(" ")}`} fill="none" stroke="#4d679e" strokeWidth="3" />)}
      {seats.map(([x, y], i) => <rect key={i} x={x - 12} y={y - 12} width="24" height="24" rx={n === 5 ? 6 : 12} fill={n === 2 ? "#090c11" : "#8fb4ff"} stroke={n === 2 ? "#8fb4ff" : "none"} strokeWidth="3" strokeDasharray="5 4" />)}
      {chair && <circle cx="60" cy="60" r="15" fill="#ffc97f" />}
    </svg>
  );
}

function Specs() {
  const t = c.specs;
  return (
    <Section tone="night" className={styles.specs}>
      <Heading size="large" title={t.title} />
      <dl>
        {Object.entries(t.items).map(([key, item]) => (
          <div key={key} data-spec={key}>
            <dt>{item.name}</dt>
            <dd>{key !== "methods" && <span aria-hidden><Pictogram of={key} /></span>}<b>{item.value}</b><span>{item.body}</span>{key === "methods" && <ul className={styles.methods}>{t.methods.map((name, i) => <li key={name}><MethodArt n={i} />{phrases(name)}</li>)}</ul>}</dd>
          </div>
        ))}
      </dl>
      <Note>{t.note}</Note>
    </Section>
  );
}

/* ---- 82 ---- */
function Integrations() {
  const t = c.integrations;
  return (
    <Section width="full" className={styles.tools}>
      <Heading title={t.title} />
      <div className={styles.lanes}>
        {t.rows.map((row, i) => (
          <div key={i}><ul>{row.map(name => <li key={name}>{name}</li>)}</ul><p aria-hidden>{row.map(name => <span key={name}>{name}</span>)}</p></div>
        ))}
      </div>
      <dl>{Object.entries(t.items).map(([key, item]) => <div key={key}><dt>{item.name}</dt><dd>{item.body}</dd></div>)}</dl>
      <Note>{t.note}</Note>
    </Section>
  );
}

/* ---- 86b ---- */
/** A square that only looks like a QR code: no finder timing, so nothing can read it. */
const cells = dots(441).filter(i => {
  const x = i % 21, y = Math.floor(i / 21);
  const corner = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
  const middle = x > 5 && x < 15 && y > 7 && y < 13;
  return !corner && !middle && (x * 7 + y * 13 + x * y * 3) % 5 < 2;
});

function AddFriend() {
  const t = c["install-steps:b"];
  return (
    <Section width="full" flush="both" className={styles.friend}>
      <div className={styles.friendText}>
        <Heading size="large" title={t.title} body={t.body} />
        <div className={styles.qr}>
          <svg viewBox="-1 -1 23 23" role="img" aria-label={t.alt}>
            {cells.map(i => <rect key={i} x={i % 21} y={Math.floor(i / 21)} width="1.02" height="1.02" />)}
            {[[0, 0], [14, 0], [0, 14]].map(([x, y]) => <g key={`${x}${y}`}><rect x={x + .5} y={y + .5} width="6" height="6" rx="1.4" fill="none" stroke="currentColor" /><rect x={x + 2} y={y + 2} width="3" height="3" rx=".8" /></g>)}
          </svg>
          <b>{t.qr}</b>
        </div>
        <Note example>{t.note}</Note>
      </div>
      <div className={styles.friendChat}>
        <div>
          <p>{t.bot}</p>
          <ul>{t.chat.map(([who, line]) => <li key={line} data-who={who}>{line}</li>)}</ul>
        </div>
      </div>
    </Section>
  );
}

/* ---- 88 ---- */
function Cover({ of }: { of: string }) {
  if (of === "paper") return <svg viewBox="0 0 240 180" aria-hidden><circle cx="92" cy="92" r="62" fill="#f0b45a" /><circle cx="150" cy="92" r="62" fill="#e0713c" style={{ mixBlendMode: "multiply" }} /></svg>;
  if (of === "code") return <svg viewBox="0 0 240 180" aria-hidden fill="none" stroke="#bfe8d6" strokeWidth="7" strokeLinecap="round">{dots(6).map(i => <path key={i} d={`M${38 + i * 15} ${26 + i * 24} C${90 + i * 4} ${4 + i * 24} ${150 - i * 4} ${50 + i * 24} ${204 - i * 15} ${26 + i * 24}`} />)}</svg>;
  return <svg viewBox="0 0 240 180" aria-hidden><rect x="24" y="22" width="118" height="44" rx="12" fill="#fff" /><rect x="158" y="22" width="58" height="44" rx="22" fill="#8fa6ff" /><circle cx="194" cy="44" r="16" fill="#fff" /><rect x="24" y="82" width="192" height="44" rx="12" fill="none" stroke="#fff" strokeWidth="4" /><rect x="24" y="142" width="80" height="22" rx="11" fill="#ffc97f" /></svg>;
}

function DocsLinks() {
  const t = c["docs-links"];
  return (
    <Section width="full" className={styles.shelf}>
      <Heading size="large" title={t.title} />
      <ul>
        {Object.entries(t.books).map(([key, book]) => (
          <li key={key}>
            <a href={book.href} className="ui-focus" data-book={key}>
              <span className={styles.book}><small>{book.kind}</small><b>{book.title}</b><Cover of={key} /></span>
              <span className={styles.bookText}><span>{keep(book.body)}</span><strong>{book.link}<ArrowUpRight aria-hidden /></strong></span>
            </a>
          </li>
        ))}
      </ul>
      <Note>{t.note}</Note>
    </Section>
  );
}

/* ---- 89 ---- */
function Thumb({ n }: { n: number }) {
  if (n === 0) return <svg viewBox="0 0 120 120" aria-hidden><rect width="120" height="120" fill="#cfe3ff" />{dots(3).map(i => <rect key={i} x="22" y={22 + i * 28} width="76" height="18" rx="4" fill={i === 1 ? "none" : "#2348a0"} stroke="#2348a0" strokeWidth="3" strokeDasharray={i === 1 ? "6 5" : undefined} />)}</svg>;
  if (n === 1) return <svg viewBox="0 0 120 120" aria-hidden>{["#0c0d10", "#1d1f25", "#33363f", "#565a66", "#868b98", "#c0c4ce"].map((fill, i) => <rect key={fill} x={i * 20} width="20.5" height="120" fill={fill} />)}</svg>;
  return <svg viewBox="0 0 120 120" aria-hidden><rect width="120" height="120" fill="#bfe6cf" /><rect x="34" y="12" width="52" height="96" rx="10" fill="#174d33" />{dots(8).map(i => <rect key={i} x={i % 2 ? 62 : 41} y={24 + Math.floor(i / 2) * 19} width="17" height="13" rx="3" fill={i < 2 ? "#ffd84a" : "#bfe6cf"} />)}</svg>;
}

function BlogCards() {
  const t = c["blog-cards"];
  return (
    <Section className={styles.blog}>
      <div className={styles.blogHead}><Heading title={t.title} /><Button asChild variant="outline"><Link href="/ko/blog">{t.all}<ArrowRight aria-hidden /></Link></Button></div>
      <div className={styles.blogGrid}>
        <article>
          <svg viewBox="0 0 720 420" aria-hidden preserveAspectRatio="xMidYMid slice">
            <rect width="720" height="420" fill="#ef6f45" />
            <path d="M360 -40 a250 250 0 0 1 0 500" fill="#f9c04d" />
            {dots(5).map(i => <circle key={i} cx="360" cy="210" r={56 + i * 40} fill="none" stroke="#2b1650" strokeWidth="14" strokeDasharray={i % 2 ? "180 60" : "90 40"} style={{ "--turn": `${i * 47}deg` } as CSSProperties} />)}
            <circle cx="360" cy="210" r="26" fill="#2b1650" />
          </svg>
          <p>{t.main.date}</p>
          <h3>{t.main.title}</h3>
          <p>{t.main.body}</p>
        </article>
        <ul>{t.items.map((item, i) => <li key={item.title}><Thumb n={i} /><div><p>{item.date}</p><h3>{item.title}</h3></div></li>)}</ul>
      </div>
      <Note example>{t.note}</Note>
    </Section>
  );
}

export const parts: PartMap = {
  faq: Faq,
  pricing: Pricing,
  "pricing:b": Plans,
  specs: Specs,
  integrations: Integrations,
  ecosystem: Ecosystem,
  templates: Templates,
  downloads: Downloads,
  "install-steps": InstallSteps,
  "install-steps:b": AddFriend,
  changelog: Changelog,
  "docs-links": DocsLinks,
  "blog-cards": BlogCards,
  "coverage-list": Coverage,
};
