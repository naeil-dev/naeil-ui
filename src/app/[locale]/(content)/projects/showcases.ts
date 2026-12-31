// Project showcase registry. The catalog copy lives in messages/*.json under
// site.showcase.projects.<slug>; this file holds media and menu metadata.
// A project with its own page keeps that page's text beside it, see co-storm-lab/.
// The transcript is keyed by its "m:ss" start time.

export interface FilmText {
  transcript: Record<string, string>;
  /** A film is available in this language when it has a transcript here. */
  transcripts?: Record<string, Record<string, string>>;
}

export interface ShowcaseCopy extends Partial<FilmText> {
  name: string;
  promise: string;
  subline: string;
  status: string;
  access: string;
  /** One short line for the home cards and the site menus. */
  menu?: string;
}

export interface Showcase {
  /** Existing site route with a built-in header entry. */
  href?: string;
  iconSrc?: string;
  /** Public folder holding `<locale>.mp4`, `<locale>.jpg` (poster) and `<locale>.vtt`. */
  media?: string;
  /** Best first, in the media folder itself. Only a single film may omit its credit. */
  films?: [{ length: number }] | [{ model: string; length: number }, ...{ id: string; model: string; length: number }[]];
}

export const showcases: Record<string, Showcase> = {
  "co-storm-lab": {
    media: "/images/projects/co-storm-lab",
    iconSrc: "/images/jellyfish.png",
    films: [
      { model: "Opus 5.6", length: 49.4 },
      { id: "gpt-6-3-astra", model: "GPT 6.3 Astra", length: 52.933 },
      { id: "fable-5-2", model: "Fable 5.2", length: 44.138 },
    ],
  },
  jev: {
    media: "/images/projects/jev",
    iconSrc: "/images/fish.png",
    films: [
      { model: "Opus 5.6", length: 47.67 },
      { id: "gpt-6-3-astra", model: "GPT 6.3 Astra", length: 56.467 },
      { id: "fable-5-2", model: "Fable 5.2", length: 46.767 },
    ],
  },
  "naeil-ui": { href: "/design", iconSrc: "/images/whale.png" },
};

export function filmsFor({ films, media }: Showcase, locale: string, text: Partial<FilmText>) {
  return (films ?? []).flatMap(film => {
    const id = "id" in film ? film.id : "";
    const transcript = id ? text.transcripts?.[id] : text.transcript;
    if (!transcript) return [];
    const base = id ? `${media}/${id}/${locale}` : `${media}/${locale}`;
    return [{ base, model: "model" in film ? film.model : "", length: film.length, transcript }];
  });
}

export const projectKeys = Object.keys(showcases);
export const showcaseSlugs = projectKeys.filter(key => !showcases[key].href);
export const projectPath = (key: string) => showcases[key].href ?? `/projects/${key}`;

/** The projects with their catalog copy, in registry order. `projects` is the site.showcase.projects translator. */
export function showcaseCatalog(projects: { raw: (slug: string) => unknown }) {
  return projectKeys.map(slug => ({ slug, ...showcases[slug], href: projectPath(slug), copy: projects.raw(slug) as ShowcaseCopy }));
}

/** The shared header already supplies /design. Feed its localized copy separately. */
export function showcaseLinks(projects: { raw: (slug: string) => unknown }) {
  return showcaseCatalog(projects).map(({ slug, href, iconSrc, copy }) => ({
    key: slug, href, name: copy.name, description: copy.menu ?? copy.promise,
    tags: [copy.status, copy.access],
    iconSrc: iconSrc ?? "/images/fish.png", accent: "var(--primary)",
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
