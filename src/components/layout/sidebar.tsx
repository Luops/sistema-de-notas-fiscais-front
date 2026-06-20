"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Package,
  Tags,
  Building2,
  FileText,
  Send,
  UserCog,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["ADMIN", "VENDEDOR"],
  },
  {
    label: "Notas Fiscais",
    href: "/dashboard/notas",
    icon: FileText,
    roles: ["ADMIN", "VENDEDOR"],
  },
  {
    label: "NF-e / SEFAZ",
    href: "/dashboard/nfe",
    icon: Send,
    roles: ["ADMIN", "VENDEDOR"],
  },
  {
    label: "Clientes",
    href: "/dashboard/clientes",
    icon: Users,
    roles: ["ADMIN", "VENDEDOR"],
  },
  {
    label: "Produtos",
    href: "/dashboard/produtos",
    icon: Package,
    roles: ["ADMIN", "VENDEDOR"],
  },
  {
    label: "Tipos de Produto",
    href: "/dashboard/tipos-produto",
    icon: Tags,
    roles: ["ADMIN", "VENDEDOR"],
  },
  {
    label: "Usuários",
    href: "/dashboard/usuarios",
    icon: UserCog,
    roles: ["ADMIN", "VENDEDOR"],
  },
  {
    label: "Empresas",
    href: "/dashboard/empresas",
    icon: Building2,
    roles: ["ADMIN"], // Somente usuários com perfil "admin" podem ver este item
  },
];

export function Sidebar({
  collapsed,
  setCollapsed,
}: {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}) {
  const pathname = usePathname();
  const { user } = useAuth();

  // Obter perfis do usuário logado
  const userRoles = user?.empresas?.map((e) => e.perfil) || [];

  // Filtrar itens de navegação baseado nas permissões do usuário
  const filteredNavItems = navItems.filter((item) => {
    // Se o item não tem roles definidas, mostrar para todos
    if (!item.roles || item.roles.length === 0) {
      return true;
    }

    // Verificar se o usuário tem algum dos perfis necessários
    return userRoles.some((role) => item.roles?.includes(role));
  });

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-50 flex h-screen flex-col border-r overflow-hidden border-slate-200 bg-white/80 backdrop-blur-xl transition-all duration-300 dark:border-slate-800 dark:bg-slate-950/80",
        collapsed ? "w-[68px]" : "w-[260px]", 
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-800 overflow-hidden">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-sm">
          NF
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Sistema NF-e
            </span>
            <span className="text-[10px] text-slate-500">
              Notas Fiscais Eletrônicas
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {/* Usar filteredNavItems em vez de navItems */}
        {filteredNavItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white",
                isActive
                  ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white"
                  : "text-slate-600 dark:text-slate-300",
              )}
            >
              <item.icon className="h-5 w-5" />
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      {/* Collapse button */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex w-full items-center justify-center rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <ChevronLeft className="h-5 w-5" />
          )}
        </button>
      </div>
    </aside>
  );
}
