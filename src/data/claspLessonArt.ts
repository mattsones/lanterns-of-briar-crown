import type { CLASP_LESSONS } from "../game/companionTraining";

export const claspLessonArt = {
  rowan: {
    src: new URL("../../assets/scenes/rowan-clasp-lesson-v01.webp", import.meta.url).href,
    alt: "Rowan loops a leather binding around the green stone and copper knot of the Guardian’s Knot clasp.",
  },
  tilda: {
    src: new URL("../../assets/scenes/tilda-clasp-lesson-v01.webp", import.meta.url).href,
    alt: "Tilda holds up the Second Thought clasp, two silver feathers curled around a blue stone.",
  },
  moss: {
    src: new URL("../../assets/scenes/moss-clasp-lesson-v01.webp", import.meta.url).href,
    alt: "Moss offers the Last Light clasp in his open palm, its amber stone catching the lantern light.",
  },
} satisfies Record<keyof typeof CLASP_LESSONS, { src: string; alt: string }>;
