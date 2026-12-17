"use client";

import { createContext, useContext } from "react";

export interface ShellSearchValue {
  query: string;
  setQuery: (value: string) => void;
}

export const ShellSearchContext = createContext<ShellSearchValue | null>(null);

export function useShellSearch() {
  return useContext(ShellSearchContext);
}
