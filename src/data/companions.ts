const mossPortrait = new URL("../../assets/portraits/characters/moss-portrait-v02.webp", import.meta.url).href;
const rowanPortrait = new URL("../../assets/portraits/characters/rowan-portrait-v03.webp", import.meta.url).href;
const tildaPortrait = new URL("../../assets/portraits/characters/tilda-portrait-v02.webp", import.meta.url).href;

export const COMPANION_OPTIONS = {
  rowan: { id: "rowan", name: "Rowan Reedshield", icon: "🛡️", portraitSrc: rowanPortrait, role: "Guardian", style: "guardian", maxHp: 18, pronouns: { subject: "he", object: "him", possessive: "his" }, description: "Steady, protective, and serious about keeping ordinary people safe." },
  tilda: { id: "tilda", name: "Tilda Quickstep", icon: "🎯", portraitSrc: tildaPortrait, role: "Skirmisher", style: "skirmisher", maxHp: 14, pronouns: { subject: "she", object: "her", possessive: "her" }, description: "Fast-talking, quick-moving, and good at being where trouble is not." },
  moss: { id: "moss", name: "Moss Fenmere", icon: "✨", portraitSrc: mossPortrait, role: "Sage", style: "sage", maxHp: 15, pronouns: { subject: "he", object: "him", possessive: "his" }, description: "Quiet, observant, and calm around old magic." },
};

const FALLBACK_COMPANION_PRONOUNS = {
  subject: "he",
  object: "him",
  possessive: "his",
} as const;

export function getCompanionPronouns(companionId?: string | null) {
  if (!companionId || !(companionId in COMPANION_OPTIONS)) return FALLBACK_COMPANION_PRONOUNS;
  return COMPANION_OPTIONS[companionId as keyof typeof COMPANION_OPTIONS].pronouns;
}

// Lifetime XP needed to reach levels 1–5. XP is never spent.
export const COMPANION_XP_THRESHOLDS = [0, 20, 45, 75, 120] as const;

export const COMPANION_PROGRESSION = {
  rowan: { xpCurve: COMPANION_XP_THRESHOLDS, futurePaths: [{ id: "bulwark", name: "Bulwark", preview: "Your first Shielding Step each battle also grants Rowan 2 Guard." }, { id: "bannerguard", name: "Banner Guard", preview: "Your first Steadying Support each battle heals both travelers for 2 extra HP." }] },
  tilda: { xpCurve: COMPANION_XP_THRESHOLDS, futurePaths: [{ id: "duelist", name: "Duelist", preview: "The first Quick Feint against a wounded foe each battle deals 2 extra damage." }, { id: "trickrunner", name: "Trickrunner", preview: "The first Pocket Tricks each battle also weakens the target, reducing its next attack by 2." }] },
  moss: { xpCurve: COMPANION_XP_THRESHOLDS, futurePaths: [{ id: "wayhealer", name: "Wayhealer", preview: "The first Field Mending each battle restores 3 extra HP to whoever is missing more." }, { id: "veilseer", name: "Veilseer", preview: "The first Subtle Pressure each battle also weakens the target, reducing its next attack by 2." }] },
};
