import { Fragment, type CSSProperties } from "react";
import type { StaticImageData } from "next/image";
import { cn } from "@/lib/utils";
import { Heading, Note, Section } from "../../shared/section";
import styles from "./flow-diagram.module.css";

interface FlowDiagramProps {
  text: {
    title: string;
    lead?: string;
    /** Three things to put in. `question` and `sources` have their own drawing. */
    in: Record<string, string>;
    /** Three or four parts of the result. */
    out: Record<string, string>;
    /** Without them the phone drawing is short enough for one screen. */
    captions?: Record<string, { title: string; body: string }>;
    /** Names of the faces, written in the drawing when there is an `again`. */
    middle?: { moderator: string; role: string };
    /** Name of the arrow that goes back. With it the middle shows the exchange: a question, an answer from each seat, and the question again. */
    again?: string;
    note?: string;
  };
  labels: { label: string };
  table: TableProps;
}

interface TableProps { center: StaticImageData; seats: readonly { face: StaticImageData; color: string }[] }

/** The round table in the middle, drawn around 0,0 with a radius of 150. */
function Table({ center, seats }: TableProps) {
  return (
    <g>
      <circle r="150" className={styles.tableTop} />
      <circle r="106" className={styles.tableRing} />
      {seats.map(({ face, color }, i) => {
        const a = (-90 + i * 360 / seats.length) * Math.PI / 180, x = Math.round(106 * Math.cos(a)), y = Math.round(106 * Math.sin(a));
        return <g key={i} style={{ "--i": i } as CSSProperties} className={styles.seat}>
          <line x1={x * .36} y1={y * .36} x2={x * .68} y2={y * .68} />
          <circle cx={x} cy={y} r="31" fill="var(--foreground)" stroke={color} strokeWidth="3" />
          <image href={face.src} x={x - 25} y={y - 24} width="50" height="53" clipPath={`circle(28px at 25px 24px)`} />
        </g>;
      })}
      <circle r="37" fill="var(--foreground)" stroke="#7f95ee" strokeWidth="4" />
      <image href={center.src} x="-29" y="-28" width="58" height="62" clipPath="circle(33px at 29px 28px)" />
    </g>
  );
}

function Head({ src, x, y, r, color }: { src: StaticImageData; x: number; y: number; r: number; color: string }) {
  return <g transform={`translate(${x} ${y}) scale(${r / 31})`}>
    <circle r="31" fill="var(--foreground)" stroke={color} strokeWidth="3" />
    <image href={src.src} x="-25" y="-24" width="50" height="53" clipPath="circle(28px at 25px 24px)" />
  </g>;
}

/** A line that ends in an arrow head pointing `turn` degrees from the right. */
function Arrow({ d, end: [x, y], turn, color, className }: { d: string; end: readonly [number, number]; turn: number; color: string; className?: string }) {
  return <g fill="none" stroke={color} className={cn(styles.arrow, className)}><path d={d} /><path d="M-11 -8 L0 0 L-11 8" transform={`translate(${x} ${y}) rotate(${turn})`} /></g>;
}

/** The answer of one seat: a small page with lines, so it reads as grounds. */
function Answer({ x, y, color }: { x: number; y: number; color: string }) {
  return <g transform={`translate(${x} ${y})`}><rect x="-19" y="-14" width="38" height="28" rx="5" className={styles.sheet} /><path d="M-12 -5 H12 M-12 1 H12 M-12 7 H3" stroke={color} strokeWidth="3" /></g>;
}

interface ExchangeProps extends TableProps { names: { moderator: string; role: string }; again: string }

/** Wide: the moderator on the left, the seats on the right. Read it from top to bottom: ask, answer, ask again. */
function WideExchange({ center, seats, names, again }: ExchangeProps) {
  const place = (i: number) => { const t = seats.length > 1 ? i / (seats.length - 1) * 2 - 1 : 0; return { x: 776 - 38 * t * t, y: 218 + 132 * t }; };
  const first = place(0), last = place(seats.length - 1);
  return (
    <g>
      <rect x="262" y="20" width="608" height="460" rx="30" className={styles.tableTop} />
      {seats.map(({ face, color }, i) => {
        const { x, y } = place(i), to = 218 + (y - 218) * .3, mid = [(x - 38 + 448) / 2 + 24, (y + to) / 2 + (y - to) * .1] as const;
        return <Fragment key={i}>
          <Arrow d={`M${x - 38} ${y} L448 ${to}`} end={[448, to]} turn={Math.atan2(to - y, 448 - x + 38) * 180 / Math.PI} color={color} />
          <Answer x={mid[0]} y={mid[1]} color={color} />
          <Head src={face} x={x} y={y} r={30} color={color} />
        </Fragment>;
      })}
      <Arrow d={`M376 146 C396 62 560 36 ${first.x - 32} ${first.y - 20}`} end={[first.x - 32, first.y - 20]} turn={20} color="var(--info)" />
      <Arrow d={`M376 324 C400 424 590 440 ${last.x - 28} ${last.y + 24}`} end={[last.x - 28, last.y + 24]} turn={-31} color="var(--info)" className={styles.again} />
      <g transform="translate(484 66)"><circle r="20" className={styles.ask} /><text y="8" textAnchor="middle">?</text></g>
      <g transform="translate(520 414)"><rect x="-68" y="-25" width="136" height="50" rx="25" className={styles.againName} /><text y="8" textAnchor="middle" className={styles.againText}>{again}</text></g>
      <Head src={center} x={370} y={218} r={62} color="#7f95ee" />
      <text x="370" y="312" textAnchor="middle" className={styles.who}>{names.moderator}</text>
      <text x="776" y="430" textAnchor="middle" className={styles.who}>{names.role}</text>
    </g>
  );
}

/** Tall: the moderator above, the seats in a row below. The question goes down on the left, the question again on the right. */
function TallExchange({ center, seats, names, again }: ExchangeProps) {
  const step = 252 / Math.max(1, seats.length - 1);
  return (
    <g>
      <rect x="3" y="108" width="344" height="272" rx="24" className={styles.tableTop} />
      {seats.map(({ face, color }, i) => {
        const x = 49 + i * step, to = 175 + (x - 175) * .34;
        return <Fragment key={i}>
          <Arrow d={`M${x} 288 L${to} 224`} end={[to, 224]} turn={Math.atan2(-64, to - x) * 180 / Math.PI} color={color} />
          <g transform={`translate(${(x + to) / 2 + (x - to) * .14} 262) scale(.8)`}><Answer x={0} y={0} color={color} /></g>
          <Head src={face} x={x} y={316} r={25} color={color} />
        </Fragment>;
      })}
      <Arrow d="M136 176 C64 172 40 214 42 282" end={[42, 282]} turn={88} color="var(--info)" />
      <Arrow d="M214 176 C290 172 312 214 308 282" end={[308, 282]} turn={94} color="var(--info)" className={styles.again} />
      <g transform="translate(74 192)"><circle r="16" className={styles.ask} /><text y="7" textAnchor="middle">?</text></g>
      <g transform="translate(283 192)"><rect x="-50" y="-19" width="100" height="38" rx="19" className={styles.againName} /><text y="6" textAnchor="middle" className={styles.againText}>{again}</text></g>
      <text x="175" y="133" textAnchor="middle" className={styles.who}>{names.moderator}</text>
      <Head src={center} x={175} y={180} r={36} color="#7f95ee" />
      <text x="175" y="367" textAnchor="middle" className={styles.who}>{names.role}</text>
    </g>
  );
}

function Sheet({ kind }: { kind: string }) {
  return (
    <g>
      {kind === "sources" && <><rect x="14" y="-14" width="150" height="104" rx="10" className={styles.sheetBack} /><rect x="7" y="-7" width="150" height="104" rx="10" className={styles.sheetBack} /></>}
      <rect width="150" height="104" rx="10" className={styles.sheet} />
      {kind === "question" && <text x="75" y="76" textAnchor="middle" className={styles.sheetMark}>?</text>}
      {kind !== "question" && kind !== "sources" && [26, 44, 62, 80].map((y, i) => <rect key={y} x="22" y={y} width={[106, 92, 106, 60][i]} height="6" rx="3" className={styles.sheetLine} />)}
      {kind === "sources" && <><rect x="22" y="24" width="38" height="44" rx="4" className={styles.sheetLine} />{[26, 42, 58].map(y => <rect key={y} x="72" y={y} width="56" height="6" rx="3" className={styles.sheetLine} />)}<rect x="22" y="80" width="106" height="6" rx="3" className={styles.sheetLine} /></>}
    </g>
  );
}

function ReportPage({ height, rows, short }: { height: number; rows: string[]; short?: boolean }) {
  const step = (height - 40) / rows.length;
  return (
    <g>
      <rect width="250" height={height} rx="14" className={styles.sheet} />
      {rows.map((row, i) => <g key={row} transform={`translate(26 ${26 + i * step})`}>
        <circle cx="5" cy="12" r="5" className={styles.rowDot} data-row={i} />
        <text x="22" y="18" className={styles.rowName}>{row}</text>
        <rect x="22" y={short ? 28 : 32} width={[176, 160, 124, 146][i]} height="6" rx="3" className={styles.sheetLine} />
        {!short && <rect x="22" y="46" width={[132, 176, 90, 108][i]} height="6" rx="3" className={styles.sheetLine} />}
      </g>)}
    </g>
  );
}

function Pipes({ paths }: { paths: string[] }) {
  return <g>
    {paths.map(d => <path key={d} d={d} className={styles.pipe} />)}
    {paths.map((d, i) => <circle key={d} r="5" className={styles.drop} style={{ offsetPath: `path("${d}")`, animationDelay: `${i * -.9}s` }} />)}
  </g>;
}

export function FlowDiagram({ text, labels, table }: FlowDiagramProps) {
  const kinds = Object.keys(text.in);
  const rows = Object.values(text.out);
  const exchange = text.again && text.middle && { ...table, names: text.middle, again: text.again };
  const inputs = kinds.map((kind, i) => <g key={kind} transform={`translate(${13 + i * 118} 8) scale(.6)`}><Sheet kind={kind} /><text x="75" y="134" textAnchor="middle" className={styles.sheetName}>{text.in[kind]}</text></g>);
  return (
    <Section tone="night" className={styles.flow}>
      <Heading size="large" align="center" title={text.title} body={text.lead} />
      <svg viewBox="30 0 1150 500" role="img" aria-label={labels.label} className={styles.wide}>
        <Pipes paths={[...(exchange ? ["M190 92 C230 92 226 216 262 226", "M190 250 H262", "M190 408 C230 408 226 284 262 274", "M870 250 H926"] : ["M190 92 C330 92 320 215 445 232", "M190 250 C300 250 330 250 436 250", "M190 408 C330 408 320 285 445 268", "M754 250 C830 250 850 250 926 250"])]} />
        {kinds.map((kind, i) => <g key={kind} transform={`translate(30 ${40 + i * 158})`}><Sheet kind={kind} /><text x="0" y="130" className={styles.sheetName}>{text.in[kind]}</text></g>)}
        {exchange ? <WideExchange {...exchange} /> : <g transform="translate(600 250)"><Table {...table} /></g>}
        <g transform="translate(930 60)"><ReportPage height={380} rows={rows} /></g>
      </svg>
      {text.captions ? <svg viewBox="0 0 350 880" role="img" aria-label={labels.label} className={styles.tall}>
        <Pipes paths={["M58 110 C58 190 130 170 150 232", "M175 110 C175 160 175 180 175 224", "M292 110 C292 190 220 170 200 232", "M175 516 C175 540 175 540 175 566"]} />
        {kinds.map((kind, i) => <g key={kind} transform={`translate(${5 + i * 118} 20) scale(.7)`}><Sheet kind={kind} /><text x="75" y="134" textAnchor="middle" className={styles.sheetName}>{text.in[kind]}</text></g>)}
        <g transform="translate(175 370)"><Table {...table} /></g>
        <g transform="translate(50 570)"><ReportPage height={300} rows={rows} /></g>
      </svg> : exchange ? <svg viewBox="0 0 350 612" role="img" aria-label={labels.label} className={styles.tall}>
        <Pipes paths={["M58 92 V108", "M175 92 V108", "M292 92 V108", "M175 380 V402"]} />
        {inputs}
        <TallExchange {...exchange} />
        <g transform="translate(50 402)"><ReportPage height={206} rows={rows} short /></g>
      </svg> : <svg viewBox="0 0 350 560" role="img" aria-label={labels.label} className={styles.tall}>
        <Pipes paths={["M58 92 C58 118 112 116 124 140", "M175 92 C175 104 175 108 175 118", "M292 92 C292 118 238 116 226 140", "M175 332 C175 338 175 342 175 350"]} />
        {inputs}
        <g transform="translate(175 225) scale(.71)"><Table {...table} /></g>
        <g transform="translate(50 350)"><ReportPage height={206} rows={rows} short /></g>
      </svg>}
      {text.captions && <div className={styles.flowCaptions}>
        {Object.entries(text.captions).map(([key, item]) => <div key={key}><h3>{item.title}</h3><p>{item.body}</p></div>)}
      </div>}
      {text.note && <Note>{text.note}</Note>}
    </Section>
  );
}
