import type { ComponentType } from "react";
import inventory from "./inventory.json";
import { parts as hero } from "./groups/01-hero";
import { parts as why } from "./groups/02-why";
import { parts as features } from "./groups/03-features";
import { parts as how } from "./groups/04-how";
import { parts as showing } from "./groups/05-showing";
import { parts as proof } from "./groups/06-proof";
import { parts as compare } from "./groups/07-compare";
import { parts as trust } from "./groups/08-trust";
import { parts as practical } from "./groups/09-practical";
import { parts as maker } from "./groups/10-maker";
import { parts as next } from "./groups/11-next";
import { parts as wayfinding } from "./groups/12-wayfinding";

/** `id` is the main layout. `id:b` adds a second one that is a different choice. */
export type PartMap = Record<string, ComponentType>;

const built: Record<string, PartMap> = {
  "01-hero": hero, "02-why": why, "03-features": features, "04-how": how,
  "05-showing": showing, "06-proof": proof, "07-compare": compare, "08-trust": trust,
  "09-practical": practical, "10-maker": maker, "11-next": next, "12-wayfinding": wayfinding,
};

export interface Part {
  /** "11", or "11b" for a second layout. Also the anchor (`#part-11`) and `?part=11`. */
  label: string;
  id: string;
  name: string;
  question: string;
  Component?: ComponentType;
}

export const groups = inventory.groups.map(({ slug, name }) => ({
  slug,
  name,
  parts: inventory.parts.filter(part => part.group === slug).flatMap((part): Part[] => {
    const { id, name, question } = part;
    const first = { label: String(part.number), id, name, question, Component: built[slug][id] };
    const second = built[slug][`${id}:b`];
    return second ? [first, { ...first, label: `${part.number}b`, name: `${name} (다른 배치)`, Component: second }] : [first];
  }),
}));

export const builtKeys = Object.fromEntries(Object.entries(built).map(([slug, parts]) => [slug, Object.keys(parts)]));
