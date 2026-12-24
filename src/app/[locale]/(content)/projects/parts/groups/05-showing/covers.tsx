import type { ReactNode } from "react";

export type DeckKey = "stars" | "tide" | "coffee" | "garden" | "paper";

/** Drawn covers for the example decks. 1600 x 1000, words are set over them in HTML. */
const art: Record<DeckKey, ReactNode> = {
  stars: <>
    <rect width="1600" height="1000" fill="#10183a" />
    <circle cx="1240" cy="1060" r="560" fill="#1c2a5e" />
    <circle cx="1240" cy="1060" r="380" fill="#2a3d80" />
    <g stroke="#8ea4ff" strokeWidth="3" fill="none" opacity=".7"><path d="M900 190 1010 420 1070 400 1130 380 1290 150M1010 420 940 680M1130 380 1240 640M940 680 1240 640" /></g>
    <g fill="#fff4c9"><circle cx="900" cy="190" r="20" fill="#ff9d6e" /><circle cx="1290" cy="150" r="13" /><circle cx="1010" cy="420" r="13" /><circle cx="1070" cy="400" r="13" /><circle cx="1130" cy="380" r="13" /><circle cx="940" cy="680" r="12" /><circle cx="1240" cy="640" r="22" fill="#bcd0ff" /><circle cx="1470" cy="330" r="6" /><circle cx="700" cy="110" r="6" /><circle cx="760" cy="520" r="5" /><circle cx="1420" cy="560" r="7" /><circle cx="560" cy="300" r="4" /></g>
  </>,
  tide: <>
    <rect width="1600" height="1000" fill="#f3d9ae" />
    <circle cx="1210" cy="330" r="190" fill="#e4572e" />
    <path d="M0 520q200-90 400 0t400 0 400 0 400 0V1000H0z" fill="#78b7b5" />
    <path d="M0 640q200-90 400 0t400 0 400 0 400 0V1000H0z" fill="#2f7f86" />
    <path d="M0 770q200-90 400 0t400 0 400 0 400 0V1000H0z" fill="#12474f" />
  </>,
  coffee: <>
    <rect width="1600" height="1000" fill="#c23f22" />
    <circle cx="1130" cy="500" r="400" fill="#f7ead9" />
    <circle cx="1130" cy="500" r="290" fill="#5a2c1a" />
    <path d="M880 440a290 290 0 0 1 500 0 420 420 0 0 1-500 0" fill="#8d4a2b" />
    <path d="M1500 420h100v160h-100a80 80 0 0 0 0-160" fill="#f7ead9" />
  </>,
  garden: <>
    <rect width="1600" height="1000" fill="#dfe8c8" />
    <path d="M760 1000V120h840v880z" fill="#b9d3e8" />
    <path d="M1170 120h20v880h-20zM760 520h840v20H760z" fill="#f7f7ef" />
    <g fill="#c9663d"><path d="M820 780h200l-30 220H850zM1080 780h200l-30 220h-140zM1340 780h200l-30 220h-140z" /></g>
    <g fill="#2f6b3c"><path d="M920 780c-120-60-120-190-40-250 70 60 90 150 40 250M930 780c0-120 50-200 130-220 20 100-30 190-130 220M1180 780c-60-150-40-260 0-330 50 80 60 200 0 330M1440 780c-130-20-160-120-140-190 90 10 150 80 140 190M1450 780c10-130 70-180 140-190 10 100-40 170-140 190" /></g>
  </>,
  paper: <>
    <rect width="1600" height="1000" fill="#e9e6df" />
    <path d="M620 720 800 260l160 460z" fill="#6d5bd0" /><path d="M960 720 800 260l360 0z" fill="#8f7fe8" />
    <path d="M960 720 1160 260l160 460z" fill="#6d5bd0" /><path d="M1320 720 1160 260h340z" fill="#8f7fe8" />
    <path d="M1320 720 1500 260l100 280v180z" fill="#6d5bd0" />
    <path d="M620 720h980v30H620z" fill="#2a2350" />
  </>,
};

export const inkOnCover: Record<DeckKey, string> = { stars: "#ffffff", tide: "#2b2013", coffee: "#ffffff", garden: "#1c3320", paper: "#241d47" };

export function Cover({ deck }: { deck: DeckKey }) {
  return <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMaxYMid slice" aria-hidden>{art[deck]}</svg>;
}

/** The ground colour, for tall covers where the drawing fills only the lower part. */
export const groundOfCover: Record<DeckKey, string> = { stars: "#10183a", tide: "#f3d9ae", coffee: "#c23f22", garden: "#dfe8c8", paper: "#e9e6df" };
