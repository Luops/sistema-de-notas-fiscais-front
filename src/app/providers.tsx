"use client";

import React from "react";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/auth-context";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <AuthProvider>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "var(--toast-bg, #fff)",
              border: "1px solid var(--toast-border, #e2e8f0)",
              color: "var(--toast-color, #0f172a)",
            },
          }}
          richColors
          closeButton
        />
      </AuthProvider>
    </ThemeProvider>
  );
}
