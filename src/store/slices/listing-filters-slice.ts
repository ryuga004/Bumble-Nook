import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type ListingFiltersState = { key: string; page: number };

const initialState: ListingFiltersState = { key: "", page: 1 };

export const listingFiltersSlice = createSlice({
  name: "listingFilters",
  initialState,
  reducers: {
    setFilterKey(state, action: PayloadAction<string>) {
      if (state.key === action.payload) return;
      state.key = action.payload;
      state.page = 1;
    },
    setPage(state, action: PayloadAction<{ key: string; page: number }>) {
      state.key = action.payload.key;
      state.page = action.payload.page;
    },
    reset: () => initialState,
  },
});

export const { setFilterKey, setPage, reset } = listingFiltersSlice.actions;
