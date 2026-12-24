/** Where the sun stands right now. Good to about two minutes, which is all the map needs. */
const rad = Math.PI / 180;
const DAY = 86_400_000;

/** Declination and the longitude where it is noon, both in degrees. */
export function sun(time: number) {
  const days = (time - Date.UTC(2000, 0, 1, 12)) / DAY;
  const anomaly = (357.529 + 0.98560028 * days) * rad;
  const mean = 280.459 + 0.98564736 * days;
  const ecliptic = (mean + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * rad;
  const tilt = 23.439 * rad;
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(ecliptic), Math.cos(ecliptic)) / rad;
  const sidereal = 280.46062 + 360.98564737 * days;
  return { declination: Math.asin(Math.sin(tilt) * Math.sin(ecliptic)) / rad, noon: turn(ascension - sidereal) };
}
/** An angle brought to -180…180. */
const turn = (degrees: number) => ((degrees % 360) + 540) % 360 - 180;

/** Height above the horizon, and hours of turning past noon (negative before it). */
export function light(latitude: number, longitude: number, { declination, noon }: ReturnType<typeof sun>) {
  const past = turn(longitude - noon);
  const height = Math.asin(Math.sin(latitude * rad) * Math.sin(declination * rad) + Math.cos(latitude * rad) * Math.cos(declination * rad) * Math.cos(past * rad)) / rad;
  return { height, past };
}

/** The next sunset after `time`, or undefined when the sun does not set that day. */
export function nextSunset(latitude: number, longitude: number, time: number) {
  for (const day of [0, 1]) {
    let at = time + day * DAY;
    for (let i = 0; i < 4; i++) {
      const { declination, noon } = sun(at);
      const half = (Math.sin(-0.833 * rad) - Math.sin(latitude * rad) * Math.sin(declination * rad)) / (Math.cos(latitude * rad) * Math.cos(declination * rad));
      if (Math.abs(half) > 1) return undefined;
      const left = turn(Math.acos(half) / rad - turn(longitude - noon));
      at += left / 360 * DAY;
    }
    if (at > time) return at;
  }
}
