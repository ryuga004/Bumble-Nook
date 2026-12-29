"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makePublicStore } from "@/store/public-store";

export function PublicStoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => makePublicStore());
  return <Provider store={store}>{children}</Provider>;
}
