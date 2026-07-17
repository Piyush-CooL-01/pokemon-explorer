export interface NamedResource {
  name: string;
  url: string;
}
export interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: NamedResource[];
}

export interface PokedexFilters {
  search: string;
  types: string[];
  generation: number | null;
  habitat: string | null;
  color: string | null;
  shape: string | null;
  legendary: boolean | null;
  mythical: boolean | null;
  baby: boolean | null;
  minWeight: number | null;
  maxWeight: number | null;
  minHeight: number | null;
  maxHeight: number | null;
}

export interface PokemonSprites {
  front_default: string | null;
  other?: {
    "official-artwork"?: {
      front_default: string | null;
      front_shiny: string | null;
    };
    home?: {
      front_default: string | null;
    };
  };
}

export interface PokemonStat {
  base_stat: number;
  effort: number;
  stat: NamedResource;
}

export interface PokemonAbility {
  ability: NamedResource;
  is_hidden: boolean;
  slot: number;
}

export interface PokemonType {
  slot: number;
  type: NamedResource;
}

export interface PokemonMove {
  move: NamedResource;
  version_group_details: {
    level_learned_at: number;
    move_learn_method: NamedResource;
    version_group: NamedResource;
  }[];
}

export interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  sprites: PokemonSprites;
  stats: PokemonStat[];
  abilities: PokemonAbility[];
  types: PokemonType[];
  moves: PokemonMove[];
  species: NamedResource;
  location_area_encounters: string;
}

export interface FlavorTextEntry {
  flavor_text: string;
  language: NamedResource;
  version: NamedResource;
}

export interface PokemonSpecies {
  id: number;
  name: string;
  order: number;
  gender_rate: number;
  capture_rate: number;
  base_happiness: number;
  is_baby: boolean;
  is_legendary: boolean;
  is_mythical: boolean;
  hatch_counter: number;
  has_gender_differences: boolean;
  growth_rate: NamedResource;
  habitat: NamedResource | null;
  color: NamedResource;
  shape: NamedResource;
  evolves_from_species: NamedResource | null;
  evolution_chain: { url: string };
  genera: { genus: string; language: NamedResource }[];
  flavor_text_entries: FlavorTextEntry[];
  egg_groups: NamedResource[];
}

export interface EvolutionChainLink {
  is_baby: boolean;
  species: NamedResource;
  evolution_details: {
    min_level: number | null;
    trigger: NamedResource;
    item: NamedResource | null;
  }[];
  evolves_to: EvolutionChainLink[];
}

export interface EvolutionChain {
  id: number;
  chain: EvolutionChainLink;
}

export interface TypeInfo {
  id: number;
  name: string;
  damage_relations: {
    double_damage_from: NamedResource[];
    double_damage_to: NamedResource[];
    half_damage_from: NamedResource[];
    half_damage_to: NamedResource[];
    no_damage_from: NamedResource[];
    no_damage_to: NamedResource[];
  };
  pokemon: { pokemon: NamedResource; slot: number }[];
}

export interface AbilityInfo {
  id: number;
  name: string;
  effect_entries: {
    effect: string;
    short_effect: string;
    language: NamedResource;
  }[];
  flavor_text_entries: {
    flavor_text: string;
    language: NamedResource;
    version_group: NamedResource;
  }[];
}

export interface PokemonEncounter {
  location_area: NamedResource;
  version_details: {
    max_chance: number;
    encounter_details: {
      min_level: number;
      max_level: number;
      method: NamedResource;
    }[];
    version: NamedResource;
  }[];
}

export interface TeamSlot {
  id: number | null;
  name: string | null;
}


export interface GenerationInfo {
  id: number
  name: string
  pokemon_species: NamedResource[]
  main_region: NamedResource
}


export type ViewMode = "grid" | "list" | "compact";
export type PaginationMode = "classic" | "infinite";
export type ThemeMode = "light" | "dark" | "system";
export type GridSize = "sm" | "md" | "lg";
export type SortOption =
  (typeof import("@/lib/constants").SORT_OPTIONS)[number]["value"];

export interface AppSettings {
  theme: ThemeMode;
  gridSize: GridSize;
  viewMode: ViewMode;
  paginationMode: PaginationMode;
  sortBy: SortOption;
}
