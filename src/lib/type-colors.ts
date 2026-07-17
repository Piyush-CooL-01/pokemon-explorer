export const TYPE_COLORS: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  normal: {
    bg: "bg-stone-500/20",
    text: "text-stone-400",
    border: "border-stone-500/30",
  },
  fire: {
    bg: "bg-orange-500/20",
    text: "text-orange-400",
    border: "border-orange-500/30",
  },
  water: {
    bg: "bg-blue-500/20",
    text: "text-blue-400",
    border: "border-blue-500/30",
  },
  electric: {
    bg: "bg-yellow-500/20",
    text: "text-yellow-400",
    border: "border-yellow-500/30",
  },
  grass: {
    bg: "bg-green-500/20",
    text: "text-green-400",
    border: "border-green-500/30",
  },
  ice: {
    bg: "bg-cyan-400/20",
    text: "text-cyan-300",
    border: "border-cyan-400/30",
  },
  fighting: {
    bg: "bg-red-600/20",
    text: "text-red-400",
    border: "border-red-600/30",
  },
  poison: {
    bg: "bg-purple-500/20",
    text: "text-purple-400",
    border: "border-purple-500/30",
  },
  ground: {
    bg: "bg-amber-600/20",
    text: "text-amber-400",
    border: "border-amber-600/30",
  },
  flying: {
    bg: "bg-indigo-400/20",
    text: "text-indigo-300",
    border: "border-indigo-400/30",
  },
  psychic: {
    bg: "bg-pink-500/20",
    text: "text-pink-400",
    border: "border-pink-500/30",
  },
  bug: {
    bg: "bg-lime-500/20",
    text: "text-lime-400",
    border: "border-lime-500/30",
  },
  rock: {
    bg: "bg-yellow-700/20",
    text: "text-yellow-600",
    border: "border-yellow-700/30",
  },
  ghost: {
    bg: "bg-violet-600/20",
    text: "text-violet-400",
    border: "border-violet-600/30",
  },
  dragon: {
    bg: "bg-indigo-600/20",
    text: "text-indigo-400",
    border: "border-indigo-600/30",
  },
  dark: {
    bg: "bg-neutral-600/20",
    text: "text-neutral-400",
    border: "border-neutral-600/30",
  },
  steel: {
    bg: "bg-slate-400/20",
    text: "text-slate-300",
    border: "border-slate-400/30",
  },
  fairy: {
    bg: "bg-rose-400/20",
    text: "text-rose-300",
    border: "border-rose-400/30",
  },
};

export function getTypeColor(type: string) {
  return TYPE_COLORS[type] ?? TYPE_COLORS.normal;
}
