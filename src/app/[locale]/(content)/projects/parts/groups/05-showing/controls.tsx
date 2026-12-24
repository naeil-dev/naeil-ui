"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Check, ChevronDown, ChevronUp, Copy, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading, keep, Note, Section } from "../../shared/section";
import copy from "./copy.json";
import peaks from "./peaks.json";
import styles from "./showing.module.css";

const c = copy.parts;
const number = new Intl.NumberFormat("ko-KR");

/* 51 A document that unfolds */
export function Result() {
  const t = c["sample-result"];
  const id = useId();
  const [open, setOpen] = useState(false);
  const note = (key: keyof typeof t.notes) => <aside className={styles.margin}><b>{t.notes[key].title}</b><span>{t.notes[key].body}</span></aside>;
  return (
    <Section width="full" className={styles.result}>
      <Heading size="large" align="center" title={t.title} />
      <div className={styles.resultDesk}>
        <article id={id} className={styles.paper} data-open={open}>
          <p>{t.kind}</p>
          <h3>{t.question}</h3>
          <section data-note="conclusion"><h4>{t.conclusion.title}</h4><p>{keep(t.conclusion.text)}</p>{note("conclusion")}</section>
          <section data-note="missing">
            <h4>{t.missing.title}</h4>
            <dl>{Object.entries(t.missing.rows).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{keep(value)}</dd></div>)}</dl>
            <p>{t.missing.warning}</p>
            {note("missing")}
          </section>
          <section data-note="next" inert={!open}>
            <h4>{t.next.title}</h4>
            <ol>{Object.entries(t.next.rows).map(([key, value]) => <li key={key}><b>{key}</b><span>{keep(value)}</span></li>)}</ol>
            {note("next")}
          </section>
        </article>
      </div>
      <Button size="lg" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{open ? <ChevronUp aria-hidden /> : <ChevronDown aria-hidden />}{open ? t.close : t.open}</Button>
      <Note>{keep(t.caption)}</Note>
    </Section>
  );
}

/* 58 One number, one slider */
const used = 380_457;
export function Calculator() {
  const t = c.calculator;
  const id = useId();
  const [limit, setLimit] = useState(500_000);
  const max = 1_000_000;
  const stop = limit * 0.8;
  return (
    <Section tone="soft" className={styles.calculator}>
      <Heading title={t.title} body={t.body} />
      <output htmlFor={id}><b>{number.format(stop)}</b><span>{t.unit}</span><em>{t.stops}</em></output>
      <div className={styles.gauge} style={{ "--limit": limit / max, "--used": used / max } as CSSProperties}>
        <div aria-hidden><i /><b /><s><span>{t.case}</span></s></div>
        <label htmlFor={id}>{t.label}<strong>{t.limit.replace("{n}", number.format(limit))}</strong></label>
        <input id={id} type="range" min={50_000} max={max} step={50_000} value={limit} onChange={event => setLimit(+event.target.value)} aria-valuetext={t.limit.replace("{n}", number.format(limit))} />
      </div>
      <div className={styles.verdict}>
        <p role="status" data-fits={stop >= used}>{stop >= used ? t.fits : t.over}</p>
        <Button variant="ghost" disabled={limit === 500_000} onClick={() => setLimit(500_000)}><RotateCcw aria-hidden />{t.reset}</Button>
      </div>
      <Note>{t.note}</Note>
    </Section>
  );
}

/* 59 The waveform is the player */
type Track = keyof typeof peaks;
const clock = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`;
export function Listen() {
  const t = c["audio-player"];
  const id = useId();
  const audio = useRef<HTMLAudioElement>(null);
  const [track, setTrack] = useState<Track>("turn");
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [failed, setFailed] = useState(false);
  const { seconds, peaks: bars } = peaks[track];
  useEffect(() => {
    if (!playing) return;
    let frame = requestAnimationFrame(function tick() { setTime(audio.current!.currentTime); frame = requestAnimationFrame(tick); });
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  function pick(next: Track) { audio.current!.pause(); setTrack(next); setTime(0); setFailed(false); }
  function toggle() {
    const player = audio.current!;
    if (!player.paused) player.pause();
    else player.play().catch((error: Error) => { if (error.name !== "AbortError") setFailed(true); });
  }
  return (
    <Section tone="night" width="full" className={styles.listen}>
      <Heading size="large" title={t.title} />
      <audio ref={audio} src={`/images/projects/co-storm-lab/05-showing-${track}.mp3`} preload="metadata"
        onPlay={() => { setPlaying(true); setFailed(false); }} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); setTime(0); }} onError={() => setFailed(true)} />
      <div className={styles.wave} data-track={track}>
        <div aria-hidden>{bars.map((height, i) => <i key={i} data-past={(i + 0.5) / bars.length <= time / seconds} style={{ height: `${Math.max(4, height)}%` }} />)}</div>
        <input type="range" min={0} max={seconds} step={0.1} value={Math.min(time, seconds)} aria-label={t.position} aria-valuetext={`${clock(time)} / ${clock(seconds)}`}
          onChange={event => { const next = +event.target.value; audio.current!.currentTime = next; setTime(next); }} />
      </div>
      <div className={styles.deck}>
        <button type="button" className="ui-focus" onClick={toggle} aria-label={`${t.tracks[track].name} ${playing ? t.pause : t.play}`}>{playing ? <Pause fill="currentColor" aria-hidden /> : <Play fill="currentColor" aria-hidden />}</button>
        <p><b>{t.tracks[track].body}</b><span>{clock(time)} / {clock(seconds)}</span></p>
        <fieldset>
          <legend className="sr-only">{t.pick}</legend>
          {(Object.keys(t.tracks) as Track[]).map(key => <label key={key}><input type="radio" className="sr-only" name={id} checked={track === key} onChange={() => pick(key)} />{t.tracks[key].name}</label>)}
        </fieldset>
      </div>
      {failed && <p role="alert">{t.error}</p>}
      <Note>{t.caption}</Note>
    </Section>
  );
}

/* 60 One handle over the same screen in two languages */
/* 61 Sentences to take away */
export function Prompts() {
  const t = c["prompt-examples"];
  const [last, setLast] = useState<{ line: string; ok: boolean }>();
  async function take(line: string) {
    try { await navigator.clipboard.writeText(line); setLast({ line, ok: true }); } catch { setLast({ line, ok: false }); }
  }
  return (
    <Section width="full" className={styles.prompts}>
      <div className={styles.promptsHead}>
        <Heading size="large" title={t.title} body={t.body} />
        <p role="status" data-ok={last?.ok}>{last && (last.ok ? t.copied : t.failed)}</p>
      </div>
      {Object.entries(t.topics).map(([key, topic]) => (
        <section key={key}>
          <h3>{topic.name}</h3>
          <ul>
            {topic.lines.map(line => {
              const done = last?.ok && last.line === line;
              return <li key={line}><button type="button" className="ui-focus" onClick={() => take(line)}><span>{line}</span><i>{done ? <Check aria-hidden /> : <Copy aria-hidden />}{done ? t.copied : t.copy}</i></button></li>;
            })}
          </ul>
        </section>
      ))}
      <Note example>{t.note}</Note>
    </Section>
  );
}
