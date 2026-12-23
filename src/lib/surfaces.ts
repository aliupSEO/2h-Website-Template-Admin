/** Shared elevated 2H Hub surface tokens — matches 2h-central-hub-production. */

export const HUB_ELEVATED_CARD_CLASS = [
  "bg-[linear-gradient(165deg,#262626_0%,#1e1e1e_48%,#1a1a1a_100%)]",
  "outline outline-1 outline-white/[0.14]",
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
].join(" ");

export const HUB_ELEVATED_INSET_CLASS = [
  "bg-[linear-gradient(165deg,#2a2a2a_0%,#222_100%)]",
  "outline outline-1 outline-white/[0.1]",
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]",
].join(" ");

export const HUB_ICON_WELL_CLASS = [
  "bg-[#2a2a2a] text-primary",
  "outline outline-1 outline-white/[0.1]",
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]",
].join(" ");

export const HUB_DIALOG_SHELL_CLASS = [
  "bg-[linear-gradient(165deg,#242424_0%,#1e1e1e_48%,#1a1a1a_100%)]",
  "outline outline-1 outline-white/[0.14]",
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
].join(" ");

export const HUB_DIALOG_FIELD_CLASS = [
  "h-11 w-full rounded-xl border-0 bg-[#2a2a2a] px-3.5",
  "text-[14px] text-foreground shadow-none outline outline-1 outline-white/[0.1]",
  "placeholder:text-white/40",
  "transition-[background-color,outline-color] duration-200",
  "focus:bg-[#303030] focus:outline-primary/60 focus:outline-none",
].join(" ");

export const HUB_FIELD_CLASS = [
  "h-11 w-full rounded-xl border-0 bg-[#141414] px-3.5",
  "text-[14px] text-foreground shadow-none outline outline-1 outline-white/[0.12]",
  "placeholder:text-white/35",
  "transition-[background-color,outline-color] duration-200",
  "focus:bg-[#191919] focus:outline-primary/60 focus:outline-none",
].join(" ");

export const HUB_CARD_WASH_TOP =
  "pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_12%_-8%,rgba(198,245,50,0.12)_0%,transparent_55%)]";

export const HUB_CARD_WASH_BOTTOM =
  "pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_100%_100%,rgba(198,245,50,0.05)_0%,transparent_50%)]";
