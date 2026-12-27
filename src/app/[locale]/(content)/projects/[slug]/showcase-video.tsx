"use client";

import { useEffect, useRef, useState } from "react";
import { Captions, ChevronDown, Pause, Play, TextAlignStart, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { stamp } from "../showcases";
import styles from "./showcase.module.css";

export interface ShowcaseVideoProps {
  src: string;
  poster: string;
  captions: string;
  /** While captions are on, show them in a strip under the film instead of over it. Fullscreen keeps the browser's own. */
  captionsBelow?: boolean;
  locale: string;
  length: number;
  lines: [number, string][];
  labels: {
    video: string; play: string; pause: string; soundOn: string; soundOff: string;
    captions: string; captionsLabel: string; transcript: string; playVideo: string; error: string;
    /** A few words beside the play control, such as the length. */
    guide?: string;
  };
}

/** Part numbers such as C-UB, and a Korean quotation mark with its particle, stay on one line. */
function keepNames(line: string, locale: string) {
  return line.split(locale === "ko" ? /(\S+[-”’]\S+)/ : /([A-Z]-[A-Z]+|\.naeil storm)/).map((part, index) =>
    index % 2 ? <span key={index} className={styles.identifier}>{part}</span> : part
  );
}

// Muted looping autoplay. Under reduced motion the poster stays with a play button.
export function ShowcaseVideo({ src, poster, captions, captionsBelow = false, locale, length, lines, labels }: ShowcaseVideoProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [captionsOn, setCaptionsOn] = useState(false);
  const [line, setLine] = useState("");
  const [full, setFull] = useState(false);
  const [cover, setCover] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = video.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = () => { player.pause(); setCover(true); };
    const onMotion = (event: MediaQueryListEvent) => { if (event.matches) reduce(); };
    const tracks = player.textTracks;
    const onTracks = () => setCaptionsOn(tracks[0]?.mode === "showing");
    motion.addEventListener("change", onMotion);
    tracks.addEventListener("change", onTracks);
    if (motion.matches) reduce();
    else player.play().catch(() => { if (player.paused) setCover(true); });
    return () => { motion.removeEventListener("change", onMotion); tracks.removeEventListener("change", onTracks); };
  }, []);

  // The track stays "showing", so the browser's own captions menu and this strip agree; CSS hides the drawn cue.
  useEffect(() => {
    if (!captionsBelow) return;
    const player = video.current!;
    const track = player.textTracks[0];
    const onCue = () => setLine((track.activeCues?.[0] as VTTCue | undefined)?.text ?? "");
    const onFull = () => setFull(document.fullscreenElement === player);
    // iPhone has its own fullscreen player and events.
    const onPhone = (event: Event) => setFull(event.type === "webkitbeginfullscreen");
    track.addEventListener("cuechange", onCue);
    document.addEventListener("fullscreenchange", onFull);
    player.addEventListener("webkitbeginfullscreen", onPhone);
    player.addEventListener("webkitendfullscreen", onPhone);
    return () => {
      track.removeEventListener("cuechange", onCue);
      document.removeEventListener("fullscreenchange", onFull);
      player.removeEventListener("webkitbeginfullscreen", onPhone);
      player.removeEventListener("webkitendfullscreen", onPhone);
    };
  }, [captionsBelow]);

  function toggle() {
    const player = video.current!;
    if (!player.paused) { player.pause(); return; }
    if (cover) player.focus({ preventScroll: true });
    setCover(false);
    player.play().catch((error: Error) => { if (error.name !== "AbortError") setCover(true); });
  }

  function toggleSound() {
    const player = video.current!;
    if (muted && player.volume === 0) player.volume = 1;
    player.muted = !muted;
  }

  function toggleCaptions() {
    const track = video.current!.textTracks[0];
    if (track) track.mode = captionsOn ? "hidden" : "showing";
    setCaptionsOn(!captionsOn);
  }

  const strip = captionsBelow && captionsOn;
  return (
    <div className={styles.film} data-captions-below={strip || undefined}>
      <div className={styles.screen} data-cue-hidden={captionsBelow && !full || undefined}>
        <video
          ref={video}
          aria-label={labels.video}
          poster={poster}
          src={src}
          muted={muted}
          loop
          playsInline
          preload="none"
          controls={!cover && !failed}
          tabIndex={cover ? -1 : 0}
          data-showcase-video=""
          onPlaying={() => { setPlaying(true); setCover(false); }}
          onPause={() => setPlaying(false)}
          onVolumeChange={event => setMuted(event.currentTarget.muted || event.currentTarget.volume === 0)}
          onError={() => setFailed(true)}
        >
          <track kind="captions" label={labels.captionsLabel} srcLang={locale} src={captions} />
        </video>
        {cover && !failed && (
          <button type="button" className={`${styles.start} ui-focus`} onClick={toggle} data-showcase-controls="">
            <span><Play fill="currentColor" size={18} aria-hidden />{labels.playVideo}<b>{stamp(length)}</b></span>
          </button>
        )}
        {failed && <p role="alert" className={styles.error}>{labels.error}</p>}
      </div>
      {strip && <p className={styles.strip} data-showcase-captions=""><span>{keepNames(line, locale)}</span></p>}
      <div className={styles.tools} data-showcase-controls="">
        {!failed && (
          <div className={styles.mediaButtons}>
            {!cover && (
              <Button size="sm" variant="ghost" onClick={toggle}>
                {playing ? <Pause aria-hidden /> : <Play aria-hidden />}{playing ? labels.pause : labels.play}
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={toggleSound}>
              {muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}{muted ? labels.soundOn : labels.soundOff}
            </Button>
            <Button size="sm" variant="ghost" aria-pressed={captionsOn} onClick={toggleCaptions}>
              <Captions aria-hidden />{labels.captions}
            </Button>
            {labels.guide && <span className={styles.guide}>{labels.guide}</span>}
          </div>
        )}
        <details className={styles.transcript}>
          <summary className="ui-focus"><TextAlignStart size={18} aria-hidden />{labels.transcript}<ChevronDown size={16} aria-hidden /></summary>
          {lines.map(([at, line]) => (
            <p key={at}>
              <time>{stamp(at)}</time>
              <span>{keepNames(line, locale)}</span>
            </p>
          ))}
        </details>
      </div>
    </div>
  );
}
