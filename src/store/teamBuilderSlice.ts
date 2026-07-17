import type { RootState } from "@/app/store";
import { TEAM_SIZE } from "@/lib/constants";
import type { TeamSlot } from "@/types/pokemon";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface TeamBuilderState {
  slots: TeamSlot[];
}

const createEmptySlots = (): TeamSlot[] =>
  Array.from({ length: TEAM_SIZE }, () => ({
    id: null,
    name: null,
  }));

export const defaultTeamBuilderState: TeamBuilderState = {
  slots: createEmptySlots(),
};

const teamBuilderSlice = createSlice({
  name: "teamBuilder",
  initialState: defaultTeamBuilderState,
  reducers: {
    setTeamSlot: (
      state,
      action: PayloadAction<{ index: number; id: number; name: string }>,
    ) => {
      state.slots[action.payload.index] = {
        id: action.payload.id,
        name: action.payload.name,
      };
    },
    removeTeamSlot: (state, action: PayloadAction<number>) => {
      state.slots[action.payload] = { id: null, name: null };
    },
    clearTeam: (state) => {
      state.slots = createEmptySlots();
    },
  },
});

export const { setTeamSlot, removeTeamSlot, clearTeam } =
  teamBuilderSlice.actions;
export default teamBuilderSlice.reducer;

export const selectTeamSlots = (state: RootState) => state.teamBuilder.slots;

export const selectTeamIds = (state: RootState) =>
  state.teamBuilder.slots.filter((s) => s.id !== null).map((s) => s.id!);
