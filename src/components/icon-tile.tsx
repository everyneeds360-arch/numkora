import type { CSSProperties } from "react";
import type { CategoryId } from "@/calculators/catalog";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

/** Two-stop gradients for the glossy icon tiles. Text never sits on these: they carry a white glyph only. */
export const TONES = {
  blue: ["#4f7bff", "#1d3fe0"],
  emerald: ["#34d399", "#059669"],
  violet: ["#b07cff", "#7c3aed"],
  cyan: ["#38d3f0", "#0284c7"],
  orange: ["#ffb057", "#f2542d"],
  amber: ["#fcd34d", "#d97706"],
  rose: ["#fb7185", "#db2777"],
  indigo: ["#8b93ff", "#4f46e5"],
  teal: ["#5eead4", "#0d9488"],
  pink: ["#f9a8d4", "#c026d3"],
} as const satisfies Record<string, readonly [string, string]>;

export type Tone = keyof typeof TONES;

export const CATEGORY_TONE: Record<CategoryId, Tone> = {
  taxes: "blue",
  salary: "emerald",
  vat: "violet",
  finance: "cyan",
  daily: "orange",
  construction: "amber",
  health: "rose",
  units: "indigo",
};

const SIZES = {
  xs: { box: "h-7 w-7 rounded-lg", icon: "h-3.5 w-3.5" },
  sm: { box: "h-9 w-9 rounded-[10px]", icon: "h-[18px] w-[18px]" },
  md: { box: "h-11 w-11 rounded-xl", icon: "h-5 w-5" },
  lg: { box: "h-14 w-14 rounded-2xl", icon: "h-7 w-7" },
  xl: { box: "h-16 w-16 rounded-[20px]", icon: "h-8 w-8" },
} as const;

/** Glossy gradient tile with a white Lucide glyph, a top highlight and a soft coloured shadow. */
export function IconTile({
  name,
  tone,
  category,
  size = "md",
  className,
}: {
  name: string;
  tone?: Tone;
  category?: CategoryId;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const [from, to] = TONES[tone ?? (category ? CATEGORY_TONE[category] : "blue")];
  const s = SIZES[size];
  const style: CSSProperties = {
    backgroundImage: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
    boxShadow: `0 10px 24px -10px color-mix(in oklab, ${to} 70%, transparent), inset 0 1px 0 rgb(255 255 255 / 0.35)`,
  };
  return (
    <span className={cn("relative grid shrink-0 place-items-center overflow-hidden text-white", s.box, className)} style={style} aria-hidden="true">
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent" />
      <span className="pointer-events-none absolute -bottom-3 -right-3 h-2/3 w-2/3 rounded-full bg-white/10 blur-md" />
      <Icon name={name} className={cn("relative drop-shadow-[0_1px_1px_rgb(0_0_0/0.18)]", s.icon)} strokeWidth={2} />
    </span>
  );
}

/** Soft background wash in a tone, for card corners. */
export const toneWash = (tone: Tone, strength = 14) =>
  `radial-gradient(18rem 10rem at 100% 0%, color-mix(in oklab, ${TONES[tone][1]} ${strength}%, transparent), transparent 70%)`;
