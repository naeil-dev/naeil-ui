"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import answer from "../../shared/media/film-27-2.webp";
import question from "../../shared/media/film-15-6.webp";
import again from "../../shared/media/film-34-2.webp";
import report from "../../shared/media/film-51-6.webp";
import { Shot } from "../../shared/media";
import { stamp } from "../../../showcases";
import copy from "./copy.json";
import styles from "./showing.module.css";

const t = copy.parts["demo-video"];
const folder = "/images/projects/co-storm-lab/05-showing";
const scenes = { question: [8.8, question], answer: [23.8, answer], again: [32.2, again], report: [45.6, report] } as const;
type Scene = keyof typeof scenes;

export function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [time, setTime] = useState(0);
  const [failed, setFailed] = useState(false);
  function play(from?: number) {
    const player = video.current!;
    if (from !== undefined) player.currentTime = from;
    setStarted(true);
    player.focus({ preventScroll: true });
    player.play().catch((error: Error) => { if (error.name === "NotSupportedError") setFailed(true); });
  }
  const keys = Object.keys(scenes) as Scene[];
  const now = started ? keys.findLast(key => time >= scenes[key][0]) : undefined;
  return (
    <div className={styles.film}>
      <div className={styles.filmScreen}>
        <video ref={video} src={`${folder}/ko.mp4`} poster={`${folder}/ko.jpg`} aria-label={t.video} playsInline preload="metadata"
          controls={started} tabIndex={started ? 0 : -1} onTimeUpdate={event => setTime(event.currentTarget.currentTime)} onError={() => setFailed(true)}>
          <track kind="captions" srcLang="ko" label={t.captions} src={`${folder}/ko.vtt`} default />
        </video>
        {!started && !failed && <button type="button" className="ui-focus" onClick={() => play()}><span><Play fill="currentColor" aria-hidden /></span>{t.play}</button>}
        {failed && <p role="alert">{t.error}</p>}
      </div>
      <ol aria-label={t.chapters}>
        {keys.map(key => (
          <li key={key}>
            <button type="button" className="ui-focus" aria-current={now === key || undefined} onClick={() => play(scenes[key][0])}>
              <Shot src={scenes[key][1]} alt="" />
              <span><time>{stamp(Math.floor(scenes[key][0]))}</time>{t.scenes[key]}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
