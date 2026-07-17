import type { RootState } from "@/app/store";
import { RECENTLY_VIEWED_MAX } from "@/lib/constants";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface RecentlyViewedState {
  items: { id: number; name: string; viewedAt: number }[];
}

export const defaultRecentlyViewedState: RecentlyViewedState = {
  items: [],
};

const recentlyViewedSlice = createSlice({
  name: "recentlyViewed",
  initialState : defaultRecentlyViewedState,
  reducers: {

    addRecentlyViewed: (state, action: PayloadAction<{ id: number; name: string }>) => {
      state.items = state.items.filter((item) => item.id !== action.payload.id)
      state.items.unshift({ ...action.payload, viewedAt: Date.now() })
      state.items = state.items.slice(0, RECENTLY_VIEWED_MAX)
    },


    clearRecentlyViewed: (state) => {
      state.items = []
    },
  },
});


export const { addRecentlyViewed, clearRecentlyViewed } = recentlyViewedSlice.actions
export default recentlyViewedSlice.reducer


export const selectRecentlyViewed = (state: RootState) => state.recentlyViewed.items;
