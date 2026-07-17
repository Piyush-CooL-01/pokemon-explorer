import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { toast } from "sonner";
import type { RootState } from "@/app/store";

export interface FavoritesState {
  ids: number[];
}

export const defaultFavoritesState: FavoritesState = {
  ids: [],
};

const favoritesSlice = createSlice({
  name: "favorites",
  initialState: defaultFavoritesState,
  reducers: {
    toggleFavorite(state, action: PayloadAction<{ id: number; name: string }>) {
      const index = state.ids.indexOf(action.payload.id);

      if (index >= 0) {
        state.ids.splice(index, 1);
        toast.info(`Removed ${action.payload.name} from favorites`);
      } else {
        state.ids.push(action.payload.id);
        toast.success(`Added ${action.payload.name} to favorites`);
      }
    },
    clearFavorites: (state) => {
      state.ids = [];
      toast.info("Cleared all favorites");
    },
  },
});

export const { toggleFavorite, clearFavorites } = favoritesSlice.actions;
export default favoritesSlice.reducer;

export const selectFavoriteIds = (state: RootState) => state.favorite.ids;
export const selectIsFavorite = (id: number) => (state: RootState) =>
  state.favorite.ids.includes(id);
