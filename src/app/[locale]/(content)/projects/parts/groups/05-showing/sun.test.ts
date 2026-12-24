import { expect, it } from "vitest";
import { nextSunset } from "./sun";

const minutesOff = (found: number | undefined, expected: string) => Math.abs(found! - Date.parse(expected)) / 60_000;

it("finds published sunset times within three minutes", () => {
  expect(minutesOff(nextSunset(37.57, 126.98, Date.parse("2026-12-24T09:00+09:00")), "2026-12-24T17:18+09:00")).toBeLessThan(3);
  expect(minutesOff(nextSunset(51.51, -0.13, Date.parse("2026-06-21T12:00+01:00")), "2026-06-21T21:21+01:00")).toBeLessThan(3);
});

it("moves on to tomorrow after sunset and gives up in the polar night", () => {
  expect(minutesOff(nextSunset(37.57, 126.98, Date.parse("2026-12-24T18:00+09:00")), "2026-12-25T17:19+09:00")).toBeLessThan(3);
  expect(nextSunset(78.2, 15.6, Date.parse("2026-12-24T12:00Z"))).toBeUndefined();
});
