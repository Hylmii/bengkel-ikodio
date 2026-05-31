"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { PenyediaSesi } from "../src/konteks/sesi";
import { PenyediaNotifikasi } from "../src/konteks/notifikasi";

// QueryClient dibuat sekali per mount (pakai useState) supaya tidak
// kena reset di tiap render — pola standar TanStack Query untuk Next App Router.
export function Providers({ children }: { children: React.ReactNode }) {
  const [klien] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={klien}>
      <PenyediaSesi>
        <PenyediaNotifikasi>{children}</PenyediaNotifikasi>
      </PenyediaSesi>
    </QueryClientProvider>
  );
}
