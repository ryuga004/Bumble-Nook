import { configureStore } from "@reduxjs/toolkit";
import { adminApi } from "./admin-api";
import { adminUiSlice } from "./slices/admin-ui-slice";

export function makeAdminStore() {
  return configureStore({
    reducer: {
      [adminApi.reducerPath]: adminApi.reducer,
      adminUi: adminUiSlice.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(adminApi.middleware),
  });
}

export type AdminStore = ReturnType<typeof makeAdminStore>;
export type AdminState = ReturnType<AdminStore["getState"]>;
export type AdminDispatch = AdminStore["dispatch"];
