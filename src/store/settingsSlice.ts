import type { RootState } from "@/app/store";
import type {
  AppSettings,
  GridSize,
  PaginationMode,
  SortOption,
  ThemeMode,
  ViewMode,
} from "@/types/pokemon";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export const defaultSettings: AppSettings = {
  theme: "light",
  gridSize: "md",
  viewMode: "grid",
  paginationMode: "classic",
  sortBy: "id-asc",
};

const settingsSlice = createSlice({
  name: "settings",
  initialState: defaultSettings,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.theme = action.payload;
    },
    setGridSize: (state, action: PayloadAction<GridSize>) => {
      state.gridSize = action.payload;
    },
    setViewMode: (state, action: PayloadAction<ViewMode>) => {
      state.viewMode = action.payload;
    },
    setPaginationMode: (state, action: PayloadAction<PaginationMode>) => {
      state.paginationMode = action.payload;
    },
    setSortBy: (state, action: PayloadAction<SortOption>) => {
      state.sortBy = action.payload;
    },
    updateSettings: (state, action: PayloadAction<Partial<AppSettings>>) => {
      Object.assign(state, action.payload);
    },
  },
});

export const {
  setTheme,
  setGridSize,
  setViewMode,
  setPaginationMode,
  setSortBy,
  updateSettings,
} = settingsSlice.actions;

export default settingsSlice.reducer;

export const selectSettings = (state: RootState) => state.settings;
