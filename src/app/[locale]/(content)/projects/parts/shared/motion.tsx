"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import styles from "./shared.module.css";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Counts 0…count while its element is on screen, then stops.
 * Reduced motion jumps to the end. `replay` starts over.
 */
export function useSteps<T extends HTMLElement>(count: number, interval: number) {
  const ref = useRef<T>(null);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting && reduced()) setStep(count);
    }, { threshold: 0.35 });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [count]);
  useEffect(() => {
    if (!visible || step >= count) return;
    const timer = setTimeout(() => setStep(value => value + 1), interval);
    return () => clearTimeout(timer);
  }, [visible, step, count, interval]);
  return { ref, step, done: step >= count, replay: () => setStep(reduced() ? count : 0) };
}

/** Short silent loop. Plays on screen, can be paused, and stays on its poster under reduced motion. */
export function Loop({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const player = video.current!;
    stopped.current = reduced();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player.pause();
      else if (!stopped.current) player.play().catch(() => {});
    }, { threshold: 0.25 });
    observer.observe(player);
    return () => observer.disconnect();
  }, []);
  function toggle() {
    const player = video.current!;
    stopped.current = !player.paused;
    if (player.paused) player.play().catch(() => {}); else player.pause();
  }
  return (
    <div className={styles.loop}>
      <video ref={video} src={src} poster={poster} aria-label={label} muted loop playsInline preload="metadata"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className="ui-focus" onClick={toggle} aria-label={playing ? "영상 멈추기" : "영상 재생"}>
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
      </button>
    </div>
  );
}
