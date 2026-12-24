import { Logo } from "@/components/logo";
import { Shot } from "../../shared/media";
import { Heading, Note, Section } from "../../shared/section";
import type { PartMap } from "../../registry";
import { media } from "../../samples";
import { AnnotatedShot } from "./annotated-shot";
import { CodeExample, Layers, StepsScroll } from "./client";
import { FlowDiagram } from "./flow-diagram";
import { LoopDiagram } from "./loop-diagram";
import { ScreenMap } from "./screen-map";
import { ExplodedView } from "./exploded";
import copy from "./copy.json";
import styles from "./how.module.css";
import write from "./media/step-write-light.webp";
import writeDark from "./media/step-write-dark.webp";
import people from "./media/step-people-light.webp";
import peopleDark from "./media/step-people-dark.webp";
import report from "./media/step-report-light.webp";
import reportDark from "./media/step-report-dark.webp";

const c = copy.parts;
const stepShots = { write: [write, writeDark], people: [people, peopleDark], report: [report, reportDark] };

function StepsCards() {
  const t = c["steps-cards"];
  return (
    <Section className={styles.steps}>
      <Heading size="large" title={t.title} />
      <ol>
        {Object.entries(t.items).map(([key, item]) => {
          const [light, dark] = stepShots[key as keyof typeof stepShots];
          return <li key={key} data-step={key}>
            <div className={styles.stepScene}><div><Shot src={light} dark={dark} alt={item.alt} /></div></div>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>;
        })}
      </ol>
      <Note>{t.note}</Note>
    </Section>
  );
}

/* ---- 39 hub ---- */
function HubDiagram() {
  const t = c["hub-diagram"];
  return (
    <Section className={styles.hub}>
      <Heading title={t.title} body={t.body} />
      <div className={styles.hubMap} role="img" aria-label={t.label}>
        <svg viewBox="0 0 1200 620" aria-hidden preserveAspectRatio="none">
          <path d="M600 310 C420 310 420 130 190 130 M600 310 C420 310 420 490 190 490 M600 310 V110 M600 310 C780 310 780 130 1010 130 M600 310 C780 310 780 490 1010 490" />
        </svg>
        <div className={styles.hubCore}><Logo size={72} label={null} /><b>{t.center}</b></div>
        {Object.entries(t.sites).map(([key, suffix]) => (
          <div key={key} className={styles.site} data-site={key}>
            <div className={styles.siteBar}><Logo variant="horizontal" size={20} label={null} />{suffix && <span>{suffix}</span>}<i /></div>
            <div className={styles.siteBody}>{[0, 1, 2, 3].map(i => <i key={i} />)}</div>
          </div>
        ))}
      </div>
      <Note>{t.note}</Note>
    </Section>
  );
}

/* ---- 43 sources ---- */
function DataSources() {
  const t = c["data-sources"];
  return (
    <Section width="full" className={styles.sources}>
      <Heading size="large" align="center" title={t.title} body={t.body} />
      <ul className={styles.fan}>
        {Object.entries(t.kinds).map(([key, name]) => (
          <li key={key} data-kind={key}>
            <b>{name}</b>
            <span aria-hidden>
              {key === "web" && <><i data-a /><i data-b /><i /><i /><i data-short /></>}
              {key === "docs" && <><i data-title /><i /><i /><i data-short /><i /><i /><i data-short /></>}
              {key === "pdf" && <><i data-title /><i data-c /><i /><i data-short /></>}
              {key === "txt" && <><i /><i /><i /><i /><i data-short /><i /><i /><i data-short /></>}
              {key === "md" && <><em># </em><i data-title /><em>– </em><i data-short /><em>– </em><i data-short /><em>– </em><i data-short /></>}
            </span>
          </li>
        ))}
      </ul>
      <div className={styles.facts}>
        {Object.entries(t.facts).map(([key, fact]) => <div key={key}><h3>{fact.title}</h3><p>{fact.body}</p></div>)}
      </div>
    </Section>
  );
}

/* ---- 45 time ---- */
function TimePlan() {
  const t = c["time-plan"];
  return (
    <Section width="full" className={styles.day}>
      <Heading size="large" align="center" title={t.title} />
      <div className={styles.sky} role="img" aria-label={t.label}>
        <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden>
          {[[70, 60], [150, 130], [250, 50], [330, 150], [1210, 60], [1290, 140], [1370, 80], [1160, 150], [40, 190], [1400, 210]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 2 : 3.2} fill="#fff" />)}
          <path d="M-40 340 C200 340 420 90 720 90 S1240 340 1480 340" className={styles.arc} />
          <circle cx="102" cy="314" r="18" fill="#cdd8ff" />
          <circle cx="392" cy="178" r="38" fill="#fff0cf" />
          <circle cx="765" cy="92" r="50" fill="#fff6d2" />
          <path d="M1066 154 a38 38 0 1 0 40 48 a32 32 0 0 1 -40 -48z" fill="#f4f1ff" />
          <path d="M0 420 V380 C160 340 260 400 420 372 S700 340 860 380 1180 350 1440 384 V420z" className={styles.hill} />
        </svg>
      </div>
      <ol>
        {Object.entries(t.times).map(([key, item]) => <li key={key}><time>{item.time}</time><h3>{item.title}</h3><p>{item.body}</p></li>)}
      </ol>
      <Note example>{t.note}</Note>
    </Section>
  );
}

/* ---- 46 journey ---- */
/** A small person with a prop, standing with the feet at 0,0. */
function Walker({ doing }: { doing: string }) {
  return (
    <g className={styles.walker}>
      <circle cy="-86" r="15" className={styles.head} />
      <path d="M-15 -30 C-17 -58 -12 -68 0 -68 S17 -58 15 -30z" className={styles.body} />
      {doing === "watch" ? <path d="M-8 -30 L-10 -14 L16 -14 L18 0 M6 -30 L22 -22 L26 0" className={styles.limb} /> : <path d="M-7 -30 L-10 0 M7 -30 L11 0" className={styles.limb} />}
      {doing === "write" && <><path d="M10 -58 L28 -50 L38 -64" className={styles.limb} /><path d="M36 -60 l16 -22 l6 4 l-16 22z" className={styles.prop} /></>}
      {doing === "check" && <><path d="M10 -58 L26 -56 L36 -66" className={styles.limb} /><circle cx="46" cy="-78" r="13" className={styles.lens} /><path d="M37 -68 L30 -58" className={styles.limb} /></>}
      {doing === "watch" && <path d="M12 -56 L24 -44 L34 -46 M34 -58 h14 v18 h-14z" className={styles.limb} />}
      {doing === "answer" && <><path d="M10 -58 L24 -66 L28 -82" className={styles.limb} /><path d="M24 -128 h46 a9 9 0 0 1 9 9 v16 a9 9 0 0 1 -9 9 h-30 l-12 11 v-11 h-4 a9 9 0 0 1 -9 -9 v-16 a9 9 0 0 1 9 -9z" className={styles.prop} /></>}
      {doing === "read" && <><path d="M10 -56 L26 -48" className={styles.limb} /><path d="M20 -74 h26 v34 h-26z" className={styles.prop} /></>}
    </g>
  );
}
const spots: [string, number, number][] = [["write", 130, 180], ["check", 410, 226], ["watch", 690, 372], ["answer", 970, 190], ["read", 1240, 362]];
const curve = "C40 178 80 176 130 180 C230 190 310 206 410 226 C530 252 580 372 690 372 C810 372 850 190 970 190 C1090 190 1110 356 1240 362 C1320 366 1380 366 1440 366";

function JourneyMap() {
  const t = c["journey-map"];
  const entries = Object.entries(t.moments);
  return (
    <Section width="full" flush="bottom" className={styles.journey}>
      <Heading size="large" title={t.title} />
      <svg viewBox="0 0 1440 520" role="img" aria-label={t.label} className={styles.wide}>
        <path d={`M0 184 ${curve} V520 H0z`} className={styles.land} />
        <path d={`M0 184 ${curve}`} className={styles.ridge} />
        {spots.map(([key, x, y]) => <g key={key} transform={`translate(${x} ${y})`}><Walker doing={key} /></g>)}
      </svg>
      <ol>
        {entries.map(([key, item]) => (
          <li key={key} data-moment={key}>
            <svg viewBox="-40 -135 130 140" aria-hidden><Walker doing={key} /></svg>
            <h3>{item.name}</h3><p>{item.body}</p>
          </li>
        ))}
      </ol>
      <Note>{t.note}</Note>
    </Section>
  );
}

export const parts: PartMap = {
  "steps-cards": StepsCards,
  "steps-scroll": StepsScroll,
  "flow-diagram": () => <FlowDiagram text={c["flow-diagram"]} labels={c["flow-diagram"]} table={media["flow-diagram"]} />,
  "loop-diagram": () => <LoopDiagram text={c["loop-diagram"]} labels={c["loop-diagram"]} />,
  "hub-diagram": HubDiagram,
  "layers-diagram": Layers,
  "exploded-view": ExplodedView,
  "annotated-shot": () => <AnnotatedShot text={c["annotated-shot"]} labels={c["annotated-shot"]} {...media["annotated-shot"]} />,
  "data-sources": DataSources,
  "code-example": CodeExample,
  "time-plan": TimePlan,
  "journey-map": JourneyMap,
  "screen-map": () => <ScreenMap text={c["screen-map"]} labels={c["screen-map"]} {...media["screen-map"]} />,
};
