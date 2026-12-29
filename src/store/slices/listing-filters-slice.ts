import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type ListingFiltersState = { category: string | null; page: number };

const initialState: ListingFiltersState = { category: null, page: 1 };

export const listingFiltersSlice = createSlice({
  name: "listingFilters",
  initialState,
  reducers: {
    setCategory(state, action: PayloadAction<string | null>) {
      state.category = action.payload;
      state.page = 1;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    reset: () => initialState,
  },
});

export const { setCategory, setPage, reset } = listingFiltersSlice.actions;
