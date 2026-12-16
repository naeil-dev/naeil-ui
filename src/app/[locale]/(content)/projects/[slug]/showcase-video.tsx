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
  locale: string;
  length: number;
  lines: [number, string][];
  labels: {
    video: string; play: string; pause: string; soundOn: string; soundOff: string;
    captions: string; captionsLabel: string; transcript: string; playVideo: string; error: string;
  };
}

// Muted looping autoplay. Under reduced motion the poster stays with a play button.
export function ShowcaseVideo({ src, poster, captions, locale, length, lines, labels }: ShowcaseVideoProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [captionsOn, setCaptionsOn] = useState(false);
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

  return (
    <div className={styles.film}>
      <div className={styles.screen}>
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
          </div>
        )}
        <details className={styles.transcript}>
          <summary className="ui-focus"><TextAlignStart size={18} aria-hidden />{labels.transcript}<ChevronDown size={16} aria-hidden /></summary>
          {lines.map(([at, line]) => <p key={at}><time>{stamp(at)}</time>{line}</p>)}
        </details>
      </div>
    </div>
  );
}
