// Project showcase registry. The catalog copy lives in messages/*.json under
// site.showcase.projects.<slug>; this file holds media and menu metadata.
// A project with its own page keeps that page's text beside it, see co-storm-lab/.
// The transcript is keyed by its "m:ss" start time.

export interface ShowcaseCopy {
  name: string;
  promise: string;
  subline: string;
  status: string;
  access: string;
  /** One short line for the home cards and the site menus. */
  menu?: string;
  /** Film transcript of a project without its own page. */
  transcript?: Record<string, string>;
}

export interface Showcase {
  /** Optional home and header artwork and short copy key relative to this project's messages. */
  menu?: { iconSrc?: string; descriptionKey?: "menu" };
  /** Public folder holding `<locale>.mp4`, `<locale>.jpg` (poster) and `<locale>.vtt`. */
  media?: string;
  /** Length in seconds, the same in every language. */
  video?: { length: number };
}

export const showcases: Record<string, Showcase> = {
  "co-storm-lab": {
    media: "/images/projects/co-storm-lab",
    menu: { iconSrc: "/images/jellyfish.png", descriptionKey: "menu" },
    video: { length: 59.9 },
  },
  jev: {
    media: "/images/projects/jev",
    menu: { descriptionKey: "menu" },
    video: { length: 47.67 },
  },
};

export const showcaseSlugs = Object.keys(showcases);

/** The projects with their catalog copy, in registry order. `projects` is the site.showcase.projects translator. */
export function showcaseCatalog(projects: { raw: (slug: string) => unknown }) {
  return showcaseSlugs.map(slug => ({ slug, ...showcases[slug], copy: projects.raw(slug) as ShowcaseCopy }));
}

/** Home cards and both site menus share localized links and artwork. */
export function showcaseLinks(projects: { raw: (slug: string) => unknown }) {
  return showcaseCatalog(projects).map(({ slug, menu, copy }) => ({
    key: slug,
    href: `/projects/${slug}`,
    name: copy.name,
    description: copy[menu?.descriptionKey ?? "promise"] ?? copy.promise,
    tags: [copy.status, copy.access],
    iconSrc: menu?.iconSrc ?? "/images/fish.png",
    accent: "var(--primary)",
  }));
}

export const stamp = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** "m:ss" or "m:ss.sss" transcript keys to [seconds, line] pairs. */
export function transcriptLines(transcript: Record<string, string>): [number, string][] {
  return Object.entries(transcript).map(([at, line]) => {
    const [minutes, seconds] = at.split(":").map(Number);
    return [minutes * 60 + seconds, line];
  });
}

/** WebVTT for the transcript; the committed public/<media>/<locale>.vtt files must equal this. */
export function toVtt(transcript: Record<string, string>, length: number) {
  const lines = transcriptLines(transcript);
  const time = (s: number) => `00:0${stamp(s)}.${String(Math.round(s * 1000) % 1000).padStart(3, "0")}`;
  return "WEBVTT\n\n" + lines.map(([at, line], i) => `${time(at)} --> ${time(lines[i + 1]?.[0] ?? length)}\n${line}\n`).join("\n");
}
