import {
  defaultFavoritesState,
  type FavoritesState,
} from "@/store/favoritesSlice";
import {
  defaultRecentlyViewedState,
  type RecentlyViewedState,
} from "@/store/recentlyViewedSlice";
import { defaultSettings } from "@/store/settingsSlice";
import {
  defaultTeamBuilderState,
  type TeamBuilderState,
} from "@/store/teamBuilderSlice";
import type { AppSettings } from "@/types/pokemon";

const STORAGE_KEYS = {
  favorites: "pokedex_favorites",
  settings: "pokedex_settings",
  team: "pokedex_team",
  recentlyViewed: "pokedex_recently_viewed",
} as const;

function read<T>(key: string, fallback: T) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable
  }
}

export const storage = {
  getSettingsState() {
    return read<AppSettings>(STORAGE_KEYS.settings, defaultSettings);
  },

  saveSettingsState(state: AppSettings) {
    write(STORAGE_KEYS.settings, state);
  },

  clearSettingsState() {
    localStorage.removeItem(STORAGE_KEYS.settings);
  },

  getFavoriteState() {
    return read<FavoritesState>(STORAGE_KEYS.favorites, defaultFavoritesState);
  },

  saveFavoriteState(state: FavoritesState) {
    write(STORAGE_KEYS.favorites, state);
  },

  clearFavorites() {
    localStorage.removeItem(STORAGE_KEYS.favorites);
  },

  getRecentlyViewedState() {
    return read<RecentlyViewedState>(
      STORAGE_KEYS.recentlyViewed,
      defaultRecentlyViewedState,
    );
  },

  saveRecentlyViewedState(state: RecentlyViewedState) {
    write(STORAGE_KEYS.recentlyViewed, state);
  },

  clearRecentlyViewed() {
    localStorage.removeItem(STORAGE_KEYS.recentlyViewed);
  },

  getTeamBuilderState() {
    return read<TeamBuilderState>(STORAGE_KEYS.team, defaultTeamBuilderState);
  },

  saveTeamBuilderState(state: TeamBuilderState) {
    write(STORAGE_KEYS.team, state);
  },

  clearTeamBuilder() {
    localStorage.removeItem(STORAGE_KEYS.team);
  },

  clearAll() {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
  },
};
