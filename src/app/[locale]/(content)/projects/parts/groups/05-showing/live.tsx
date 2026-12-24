"use client";

import { useMemo, useSyncExternalStore } from "react";
import { Heading, Note, Section } from "../../shared/section";
import copy from "./copy.json";
import land from "./land.json";
import { light, nextSunset, sun } from "./sun";
import styles from "./showing.module.css";

const t = copy.parts["live-data"];
const places: Record<keyof typeof t.cities, [latitude: number, longitude: number]> = {
  seoul: [37.57, 126.98], tokyo: [35.68, 139.69], singapore: [1.35, 103.82], bangkok: [13.76, 100.5], delhi: [28.61, 77.21],
  dubai: [25.2, 55.27], cairo: [30.04, 31.24], paris: [48.86, 2.35], reykjavik: [64.15, -21.94], saopaulo: [-23.55, -46.63],
  newyork: [40.71, -74.01], mexico: [19.43, -99.13], losangeles: [34.05, -118.24], honolulu: [21.31, -157.86], auckland: [-36.85, 174.76], sydney: [-33.87, 151.21],
};
const minute = 60_000;
const tick = (redraw: () => void) => { const timer = setInterval(redraw, 1000); return () => clearInterval(timer); };
const across = (longitude: number) => ((longitude - land.left + 361.5) % 360) / land.step;
const down = (latitude: number) => (land.top - latitude) / land.step;

function sky(time: number) {
  const now = sun(time);
  const dots = { day: "", dusk: "", dawn: "", night: "" };
  land.rows.forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell === "0") return;
    const { height, past } = light(land.top - y * land.step, land.left + x * land.step, now);
    dots[height > 7 ? "day" : height < -7 ? "night" : past > 0 ? "dusk" : "dawn"] += `M${x + .5} ${y + .5}h0`;
  }));
  const next = (Object.keys(places) as (keyof typeof places)[])
    .flatMap(key => { const at = nextSunset(...places[key], time); return at ? [{ key, minutes: Math.max(1, Math.round((at - time) / minute)) }] : []; })
    .sort((a, b) => a.minutes - b.minutes).slice(0, 3);
  return { dots, next };
}
const wait = (minutes: number) => minutes < 60 ? t.minutes.replace("{m}", String(minutes)) : t.hours.replace("{h}", String(Math.floor(minutes / 60))).replace("{m}", String(minutes % 60));
const clock = new Intl.DateTimeFormat("ko-KR", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Seoul" });

/** Day, night and the sunset line, worked out from the visitor's clock. No request leaves the page. */
export function LiveSunset() {
  // The server does not know the visitor's minute, so the picture appears once the browser answers.
  const now = useSyncExternalStore(tick, () => Math.floor(Date.now() / minute) * minute, () => 0);
  const { dots, next } = useMemo(() => now ? sky(now) : { dots: undefined, next: [] }, [now]);
  return (
    <Section width="full" className={styles.sunset}>
      <div className={styles.sunsetHead}>
        <Heading size="large" title={t.title} body={t.body} />
        <p><i aria-hidden />{now ? t.now.replace("{time}", clock.format(now)) : t.loading}</p>
      </div>
      <svg viewBox={`0 0 ${land.rows[0].length} ${land.rows.length}`} role="img" aria-label={t.map}>
        {dots && Object.entries(dots).map(([key, d]) => <path key={key} data-light={key} d={d} />)}
        {next.map(({ key }, i) => <circle key={key} data-first={i === 0 || undefined} cx={across(places[key][1])} cy={down(places[key][0]) + .5} r={i === 0 ? 1.5 : 1} />)}
      </svg>
      <ol>{next.map(({ key, minutes }, i) => <li key={key}><span>{i === 0 ? t.first : t.then}</span><b>{t.cities[key]}</b><em>{wait(minutes)}</em></li>)}</ol>
      <Note>{t.caption}</Note>
    </Section>
  );
}
