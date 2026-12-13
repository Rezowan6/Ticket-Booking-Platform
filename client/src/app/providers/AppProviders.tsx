import { QueryClientProvider } from "@tanstack/react-query";
import type { PropsWithChildren } from "react";
import { Toaster } from "react-hot-toast";
import { queryClient } from "@/services/queryClient";
import { useApplyTheme } from "@/shared/hooks/useApplyTheme";

function ThemeInitializer() {
  useApplyTheme();
  return null;
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeInitializer />
      {children}
      <Toaster position="top-right" toastOptions={{ duration: 3200 }} />
    </QueryClientProvider>
  );
}