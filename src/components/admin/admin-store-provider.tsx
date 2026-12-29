"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeAdminStore } from "@/store/admin-store";

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => makeAdminStore());
  return <Provider store={store}>{children}</Provider>;
}
