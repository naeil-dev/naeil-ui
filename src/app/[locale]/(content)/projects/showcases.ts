// Project showcase registry. Visible copy lives in messages/*.json under
// site.showcase.projects.<slug>; this file holds media, layout and menu metadata.
// A project omits a section by leaving it out of its messages. The shared
// message checker allows only strings and objects, so ordered lists are keyed
// objects; the transcript is keyed by its "m:ss" start time.

export interface ShowcaseCopy {
  name: string;
  promise: string;
  subline: string;
  status: string;
  access: string;
  videoNote?: string;
  transcript?: Record<string, string>;
  problem?: { title: string; body: string };
  how?: { title: string; steps: Record<string, { title: string; body: string; alt: string }> };
  output?: { title: string; body: string; alt: string; caption: string; callouts: Record<string, { title: string; body: string }> };
  /** Before/after: `miss` is the weaker result, `catch` the stronger one. */
  proof?: {
    title: string;
    question: string;
    sides: Record<"miss" | "catch", { label: string; lead?: string; mark: string; figure: string; count: string }>;
    limit: string;
  };
}

interface Picture { src: string; width: number; height: number }

export interface Showcase {
  /** Optional home and header artwork and short copy key relative to this project's messages. */
  menu?: { iconSrc?: string; descriptionKey?: string };
  /** Public folder holding `<locale>.mp4`, `<locale>.jpg` (poster) and `<locale>.vtt`. */
  media: string;
  /** Length in seconds; captions and transcript come from the messages. */
  video?: { length: number };
  /** Keyed like how.steps in the messages. */
  steps?: Record<string, Picture>;
  /** Pins are keyed like output.callouts, in percent of the screenshot. */
  screen?: Picture & { pins: Record<string, { x: number; y: number }> };
}

const media = "/images/projects/co-storm-lab";

export const showcases: Record<string, Showcase> = {
  "co-storm-lab": {
    media,
    menu: { iconSrc: "/images/jellyfish.png", descriptionKey: "how.steps.debate.title" },
    video: { length: 47 },
    steps: {
      input: { src: `${media}/step-input.jpg`, width: 1680, height: 945 },
      debate: { src: `${media}/step-debate.jpg`, width: 1600, height: 900 },
      report: { src: `${media}/step-report.jpg`, width: 1760, height: 990 },
    },
    screen: {
      src: `${media}/report-screen.jpg`, width: 1420, height: 920,
      pins: { source: { x: 85.6, y: 62.4 }, rerun: { x: 6.6, y: 37.2 }, format: { x: 6.6, y: 50.8 } },
    },
  },
};

export const showcaseSlugs = Object.keys(showcases);

/** Home cards and both site menus share localized links and artwork. */
export function showcaseLinks(project: (key: string) => string) {
  return Object.entries(showcases).map(([slug, { menu }]) => ({
    key: slug,
    href: `/projects/${slug}`,
    name: project(`${slug}.name`),
    description: project(`${slug}.${menu?.descriptionKey ?? "promise"}`),
    iconSrc: menu?.iconSrc ?? "/images/fish.png",
    accent: "var(--primary)",
  }));
}

export const stamp = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** "m:ss" transcript keys to [seconds, line] pairs. */
export function transcriptLines(transcript: Record<string, string>): [number, string][] {
  return Object.entries(transcript).map(([at, line]) => {
    const [minutes, seconds] = at.split(":").map(Number);
    return [minutes * 60 + seconds, line];
  });
}

/** WebVTT for the transcript; the committed public/<media>/<locale>.vtt files must equal this. */
export function toVtt(transcript: Record<string, string>, length: number) {
  const lines = transcriptLines(transcript);
  const time = (s: number) => `00:0${stamp(s)}.000`;
  return "WEBVTT\n\n" + lines.map(([at, line], i) => `${time(at)} --> ${time(lines[i + 1]?.[0] ?? length)}\n${line}\n`).join("\n");
}
