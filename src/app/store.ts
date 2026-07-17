import { configureStore } from "@reduxjs/toolkit";
import { pokemonApi } from "@/services/pokemonApis";
import { storage } from "@/lib/storage";
import favoriteReducer from "@/store/favoritesSlice";
import recentlyViewedReducer from "@/store/recentlyViewedSlice";
import teamBuilderReducer from "@/store/teamBuilderSlice";
import settingsReducer from "@/store/settingsSlice";

export const store = configureStore({
  reducer: {
    [pokemonApi.reducerPath]: pokemonApi.reducer,
    favorite: favoriteReducer,
    recentlyViewed: recentlyViewedReducer,
    teamBuilder: teamBuilderReducer,
    settings: settingsReducer,
  },

  preloadedState: {
    favorite: storage.getFavoriteState(),
    recentlyViewed: storage.getRecentlyViewedState(),
    teamBuilder: storage.getTeamBuilderState(),
    settings: storage.getSettingsState(),
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredPaths: [pokemonApi.reducerPath],
      },
      immutableCheck: {
        ignoredPaths: [pokemonApi.reducerPath],
      },
    }).concat(pokemonApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

let previous = store.getState();
let persistTimer: ReturnType<typeof setTimeout> | undefined;

function persistChangedSlices() {
  const next = store.getState();

  if (next.favorite !== previous.favorite) {
    storage.saveFavoriteState(next.favorite);
  }
  if (next.recentlyViewed !== previous.recentlyViewed) {
    storage.saveRecentlyViewedState(next.recentlyViewed);
  }
  if (next.teamBuilder !== previous.teamBuilder) {
    storage.saveTeamBuilderState(next.teamBuilder);
  }
  if (next.settings !== previous.settings) {
    storage.saveSettingsState(next.settings);
  }

  previous = next;
}

store.subscribe(() => {
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(persistChangedSlices, 500);
});
