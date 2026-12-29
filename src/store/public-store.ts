import { configureStore } from "@reduxjs/toolkit";
import { publicApi } from "./public-api";
import { listingFiltersSlice } from "./slices/listing-filters-slice";

export function makePublicStore() {
  return configureStore({
    reducer: {
      [publicApi.reducerPath]: publicApi.reducer,
      listingFilters: listingFiltersSlice.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(publicApi.middleware),
  });
}

export type PublicStore = ReturnType<typeof makePublicStore>;
export type PublicState = ReturnType<PublicStore["getState"]>;
export type PublicDispatch = PublicStore["dispatch"];
