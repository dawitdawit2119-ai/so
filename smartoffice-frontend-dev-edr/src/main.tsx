import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { AuthProvider } from "./shared/context/AuthContext.tsx";
import { BrowserRouter } from "react-router-dom";
import "./i18n";
import "./styles/globals.css";
import { UserProvider } from "./shared/context/UserContext.tsx";
import { TenantConfigProvider } from "./layout/components/TenantConfig";
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 5 minutes — no refetch on remount during
      // this window, so navigating between pages doesn't reshow the loader for
      // data the user just viewed.
      staleTime: 5 * 60 * 1000,
      // Keep inactive query data in memory for 30 minutes so coming back to a
      // page is instant.
      gcTime: 30 * 60 * 1000,
      // Don't re-fire queries just because the user alt-tabbed away.
      refetchOnWindowFocus: false,
      // Still refetch when the network reconnects after a drop.
      refetchOnReconnect: true,
      // Fail fast instead of retrying 3 times — makes real errors surface
      // sooner instead of stalling the loader.
      retry: 1,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <TenantConfigProvider>
          <AuthProvider>
            <UserProvider>
              <App />
            </UserProvider>
          </AuthProvider>
        </TenantConfigProvider>
      </BrowserRouter>
    </QueryClientProvider>
    <Toaster
      richColors
      theme="system"
      toastOptions={{
        classNames: {
          toast:
            "border border-gray-200 bg-white text-gray-900 shadow-xl dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100",
          title: "font-semibold text-gray-900 dark:text-gray-100",
          description: "text-sm text-gray-600 dark:text-gray-300",
          actionButton:
            "bg-primary text-primary-foreground hover:bg-primary/90 dark:bg-primary dark:text-primary-foreground",
          cancelButton:
            "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700",
          closeButton:
            "bg-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200",
          success:
            "border-primary-200 bg-primary-50 text-primary-800 dark:border-primary-500/30 dark:bg-primary-950/60 dark:text-primary-200",
          error:
            "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-200",
          warning:
            "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/60 dark:text-amber-200",
          info: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-500/30 dark:bg-sky-950/60 dark:text-sky-200",
        },
      }}
    />
  </StrictMode>
);
