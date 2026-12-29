import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ListingStatus, ListingType } from "@/lib/validation";

export type AdminUiState = {
  listingQuery: { status?: ListingStatus; type?: ListingType; q: string; page: number };
};

const initialState: AdminUiState = { listingQuery: { q: "", page: 1 } };

export const adminUiSlice = createSlice({
  name: "adminUi",
  initialState,
  reducers: {
    setListingQuery(state, action: PayloadAction<Partial<AdminUiState["listingQuery"]>>) {
      state.listingQuery = {
        ...state.listingQuery,
        ...action.payload,
        page: action.payload.page ?? 1,
      };
    },
    resetListingQuery(state) {
      state.listingQuery = initialState.listingQuery;
    },
  },
});

export const { setListingQuery, resetListingQuery } = adminUiSlice.actions;
