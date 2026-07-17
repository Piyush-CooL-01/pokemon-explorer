import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPokemonId(id: number): string {
  return `#${String(id).padStart(4, "0")}`;
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/-/g, " ");
}


export function getStatValue(
  stats: { stat: { name: string }; base_stat: number }[],
  name: string,
): number {
  return stats.find((s) => s.stat.name === name)?.base_stat ?? 0
}

export function formatHeight(dm: number): string {
  return `${(dm / 10).toFixed(1)} m`
}

export function formatWeight(hg: number): string {
  return `${(hg / 10).toFixed(1)} kg`
}


export function extractIdFromUrl(url: string): number {
  const parts = url.split('/').filter(Boolean)
  return Number(parts[parts.length - 1])
}

export function getPokemonImageUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

export function getPokemonSpriteUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}
