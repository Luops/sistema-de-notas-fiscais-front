"use client";

import React from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = React.useState(false);
  return (
    <div className={`w-full min-h-screen bg-slate-50 dark:bg-slate-950`}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div
        className={`w-full transition-all duration-300 flex-1 ${collapsed ? "pl-[68px]" : "pl-[260px]"}`}
      >
        <Header />
        <main className="p-6 pt-0">{children}</main>
      </div>
    </div>
  );
}
