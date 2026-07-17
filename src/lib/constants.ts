export const POKEAPI_BASE = "https://pokeapi.co/api/v2";
export const TOTAL_POKEMON = 1025;
export const PAGE_SIZE = 24;
export const RECENTLY_VIEWED_MAX = 12;
export const TEAM_SIZE = 6;
export const FEATURED_GENERATION = 1;

export const STAT_NAMES: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

export const SORT_OPTIONS = [
  { value: "id-asc", label: "ID (Low → High)" },
  { value: "id-desc", label: "ID (High → Low)" },
  { value: "name-asc", label: "Name (A → Z)" },
  { value: "name-desc", label: "Name (Z → A)" },
  { value: "height-asc", label: "Height (Low → High)" },
  { value: "height-desc", label: "Height (High → Low)" },
  { value: "weight-asc", label: "Weight (Low → High)" },
  { value: "weight-desc", label: "Weight (High → Low)" },
  { value: "hp-desc", label: "HP (High → Low)" },
  { value: "attack-desc", label: "Attack (High → Low)" },
  { value: "defense-desc", label: "Defense (High → Low)" },
  { value: "speed-desc", label: "Speed (High → Low)" },
] as const;

export const STAT_ORDER = [
  "hp",
  "attack",
  "defense",
  "special-attack",
  "special-defense",
  "speed",
];

export const POKEMON_TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
];

export const GENERATIONS = [
  { id: 1, name: "Generation I", range: [1, 151] },
  { id: 2, name: "Generation II", range: [152, 251] },
  { id: 3, name: "Generation III", range: [252, 386] },
  { id: 4, name: "Generation IV", range: [387, 493] },
  { id: 5, name: "Generation V", range: [494, 649] },
  { id: 6, name: "Generation VI", range: [650, 721] },
  { id: 7, name: "Generation VII", range: [722, 809] },
  { id: 8, name: "Generation VIII", range: [810, 905] },
  { id: 9, name: "Generation IX", range: [906, 1025] },
];

export const TRENDING_POKEMON = [
  25, 6, 94, 143, 150, 151, 448, 658, 778, 906, 1, 4, 7,
];

export const TYPE_CHART: Record<string, { weak: string[]; strong: string[] }> = {
  normal: { weak: ['fighting'], strong: [] },
  fire: { weak: ['water', 'ground', 'rock'], strong: ['grass', 'ice', 'bug', 'steel'] },
  water: { weak: ['electric', 'grass'], strong: ['fire', 'ground', 'rock'] },
  electric: { weak: ['ground'], strong: ['water', 'flying'] },
  grass: { weak: ['fire', 'ice', 'poison', 'flying', 'bug'], strong: ['water', 'ground', 'rock'] },
  ice: { weak: ['fire', 'fighting', 'rock', 'steel'], strong: ['grass', 'ground', 'flying', 'dragon'] },
  fighting: { weak: ['flying', 'psychic', 'fairy'], strong: ['normal', 'ice', 'rock', 'dark', 'steel'] },
  poison: { weak: ['ground', 'psychic'], strong: ['grass', 'fairy'] },
  ground: { weak: ['water', 'grass', 'ice'], strong: ['fire', 'electric', 'poison', 'rock', 'steel'] },
  flying: { weak: ['electric', 'ice', 'rock'], strong: ['grass', 'fighting', 'bug'] },
  psychic: { weak: ['bug', 'ghost', 'dark'], strong: ['fighting', 'poison'] },
  bug: { weak: ['fire', 'flying', 'rock'], strong: ['grass', 'psychic', 'dark'] },
  rock: { weak: ['water', 'grass', 'fighting', 'ground', 'steel'], strong: ['fire', 'ice', 'flying', 'bug'] },
  ghost: { weak: ['ghost', 'dark'], strong: ['psychic', 'ghost'] },
  dragon: { weak: ['ice', 'dragon', 'fairy'], strong: ['dragon'] },
  dark: { weak: ['fighting', 'bug', 'fairy'], strong: ['psychic', 'ghost'] },
  steel: { weak: ['fire', 'fighting', 'ground'], strong: ['ice', 'rock', 'fairy'] },
  fairy: { weak: ['poison', 'steel'], strong: ['fighting', 'dragon', 'dark'] },
}