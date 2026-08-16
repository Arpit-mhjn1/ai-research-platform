"use client";

import React, { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAppStore } from "@/lib/store";
import { authApi } from "@/lib/api";
import { HeartbeatLoader } from "@/components/ui/HeartbeatLoader";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const { token, setAuth } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (token) {
      authApi
        .getMe()
        .then((user) => setAuth(user, token))
        .catch(() => setAuth(null, null));
    }

    const savedTheme = localStorage.getItem("docly_theme") || "light";
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    const handleUnauthorized = () => {
      setAuth(null, null);
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/auth") && window.location.pathname !== "/") {
        window.location.href = "/auth/login";
      }
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [token, setAuth]);

  if (!mounted) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background text-foreground">
        <HeartbeatLoader size="lg" text="Initializing Docly..." />
      </div>
    );
  }

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
