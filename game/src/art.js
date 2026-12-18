// Hand-drawn inline SVG art: family shapes, card pictures and the two
// merchants. Shape plus colour tells every family apart, never text alone.
import { FAMILIES } from "./cards.js";

export function familyMark(family, size) {
  const s = size || 22;
  const c = FAMILIES[family].color;
  const shapes = {
    flame: `<path d="M12 2 C15 7 19 9 19 14 a7 7 0 1 1 -14 0 C5 10 8 8 9 5 c1 2 2 3 3 3 c-1-2 0-4 0-6z" fill="${c}"/>`,
    sun: `<circle cx="12" cy="12" r="5" fill="${c}"/><g stroke="${c}" stroke-width="2.4" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></g>`,
    leaf: `<path d="M20 4 C10 4 4 10 4 20 C14 20 20 14 20 4z" fill="${c}"/><path d="M4 20 C8 14 13 9 19 5" stroke="#fff8ea" stroke-width="1.8" fill="none"/>`,
    diamond: `<path d="M12 2 L21 12 L12 22 L3 12z" fill="${c}"/><path d="M12 7 L16 12 L12 17 L8 12z" fill="#fff8ea" opacity="0.55"/>`,
  };
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${shapes[FAMILIES[family].shape]}</svg>`;
}

const ART = {
  spark: "M32 6 L40 26 L58 28 L43 39 L48 58 L32 46 L16 58 L21 39 L6 28 L24 26z",
  mortar: "M10 30 h44 l-6 22 a6 6 0 0 1 -6 5 H22 a6 6 0 0 1 -6-5z M40 8 l14 14 -6 6 L34 14z",
  pot: "M14 26 h36 l-3 30 H17z M10 26 h44 M24 14 q8-8 16 0",
  ladle: "M38 6 a10 10 0 1 0 10 10 L38 6z M34 24 L14 52",
  ember: "M20 44 a14 14 0 1 1 24 0 a14 14 0 1 1 -24 0 M32 18 q6 10 0 18 q-6-8 0-18",
  shield: "M32 5 L52 12 v16 c0 14-9 24-20 31 C21 52 12 42 12 28 V12z",
  bowl: "M8 28 h48 a24 18 0 0 1 -48 0z M22 16 q4-6 0-10 M34 16 q4-6 0-10 M46 16 q4-6 0-10",
  coin: "M32 8 a24 24 0 1 0 0 48 a24 24 0 1 0 0-48 M32 20 v24 M24 26 q8-6 16 0 q-8 6-16 0",
  sun: "M32 18 a14 14 0 1 0 0 28 a14 14 0 1 0 0-28 M32 4v8 M32 52v8 M4 32h8 M52 32h8 M12 12l6 6 M46 46l6 6 M52 12l-6 6 M18 46l-6 6",
  leaf: "M54 10 C30 10 12 28 10 54 C36 54 54 36 54 10z M10 54 C22 38 36 24 52 12",
  basket: "M10 26 h44 l-6 30 H16z M18 26 q14-20 28 0 M22 36 v12 M32 36 v12 M42 36 v12",
  snip: "M16 10 a7 7 0 1 0 0 14 a7 7 0 1 0 0-14 M16 40 a7 7 0 1 0 0 14 a7 7 0 1 0 0-14 M21 20 L50 48 M21 44 L50 16",
  feast: "M8 40 a24 14 0 0 1 48 0z M6 44 h52 M24 24 q8-12 16 0",
  splash: "M32 6 C40 20 50 28 50 40 a18 14 0 1 1 -36 0 C14 28 24 20 32 6z",
  hand: "M18 54 V26 a5 5 0 0 1 10 0 V18 a5 5 0 0 1 10 0 v6 a5 5 0 0 1 10 0 v14 c0 12-8 18-16 18z",
  storm: "M18 44 a12 12 0 1 1 4-23 a16 16 0 0 1 28 6 a10 10 0 0 1 -2 17z M30 46 l-6 12 h10 l-6 10",
  wall: "M10 14 h44 v36 H10z M10 26 h44 M10 38 h44 M24 14 v12 M40 26 v12 M24 38 v12",
  fizz: "M24 58 V30 a8 8 0 0 1 16 0 v28z M28 20 a4 4 0 1 0 0-8 M40 14 a3 3 0 1 0 0-6",
  heart: "M32 56 C12 40 8 26 16 16 a10 10 0 0 1 16 4 a10 10 0 0 1 16-4 c8 10 4 24-16 40z",
  book: "M16 8 h36 v48 H16z M16 8 a6 6 0 0 0 -6 6 v36 a6 6 0 0 1 6 6 M24 22 h20 M24 32 h20",
  bite: "M32 10 a22 22 0 1 0 22 22 a14 14 0 0 1 -14-14 a10 10 0 0 1 -8-8z",
};

export function cardArt(art, family, size) {
  const s = size || 64;
  const c = FAMILIES[family].color;
  const path = ART[art] || ART.spark;
  return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><path d="${path}" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export function merchantPortrait(who, size) {
  const s = size || 84;
  if (who === "rival") {
    return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#3d1f16"/>
      <path d="M14 92 q36-26 72 0 v8 H14z" fill="#7a3b5e"/>
      <circle cx="50" cy="46" r="24" fill="#c98a5e"/>
      <path d="M26 42 q4-26 24-26 q20 0 24 26 l-8-4 q-16-10-32 0z" fill="#241611"/>
      <circle cx="50" cy="18" r="7" fill="#e09a00"/>
      <circle cx="41" cy="46" r="3" fill="#241611"/><circle cx="59" cy="46" r="3" fill="#241611"/>
      <path d="M36 38 q5-3 10 0 M54 38 q5-3 10 0" stroke="#241611" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M42 60 q8 5 16 0" stroke="#8a3b2a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="26" cy="56" r="4" fill="#e09a00"/><circle cx="74" cy="56" r="4" fill="#e09a00"/>
    </svg>`;
  }
  return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="48" fill="#173d2a"/>
    <path d="M14 92 q36-26 72 0 v8 H14z" fill="#2e7d4f"/>
    <circle cx="50" cy="46" r="24" fill="#e0aa76"/>
    <path d="M24 40 q26-22 52 0 l4 8 H20z" fill="#b97a06"/>
    <rect x="20" y="44" width="60" height="6" rx="3" fill="#8a5a04"/>
    <circle cx="41" cy="54" r="3" fill="#241611"/><circle cx="59" cy="54" r="3" fill="#241611"/>
    <path d="M42 66 q8 5 16 0" stroke="#8a3b2a" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function emberField(count) {
  let dots = "";
  for (let i = 0; i < count; i++) {
    const x = (i * 137) % 1280;
    const y = 120 + ((i * 89) % 520);
    const r = 1.6 + (i % 3);
    dots += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffb347" opacity="${0.25 + (i % 4) * 0.14}"/>`;
  }
  return `<svg class="embers" viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden="true">${dots}</svg>`;
}
