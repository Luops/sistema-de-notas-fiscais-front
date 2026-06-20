"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { AppShell } from "@/components/layout/app-shell";
import { toast } from "sonner";

// Rotas protegidas
const ROUTE_PERMISSIONS: Record<string, string[]> = {
  "/dashboard/empresas": ["ADMIN"], // Apenas ADMIN
  "/dashboard/usuarios": ["ADMIN", "VENDEDOR"], // ADMIN e VENDEDOR
  "/dashboard/empresa-usuario": ["ADMIN"], // Apenas ADMIN
  "/dashboard/tipos-produto": ["ADMIN", "VENDEDOR"], // ADMIN e VENDEDOR
  "/dashboard/produtos": ["ADMIN", "VENDEDOR"], // ADMIN e VENDEDOR
  "/dashboard/clientes": ["ADMIN", "VENDEDOR"], // ADMIN e VENDEDOR
  "/dashboard/notas": ["ADMIN", "VENDEDOR"], // ADMIN e VENDEDOR
  "/dashboard": ["ADMIN", "VENDEDOR", "VISUALIZADOR"], // Todos
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  // Verificar permissão de acesso à rota
  useEffect(() => {
    if (!isLoading && isAuthenticated && user && pathname) {
      // Obter perfis do usuário
      const userRoles = user.empresas?.map((e) => e.perfil) || [];

      // Verificar se a rota atual requer permissão específica
      const requiredRoles = ROUTE_PERMISSIONS[pathname];

      if (requiredRoles) {
        // Verificar se o usuário tem algum dos perfis necessários
        const hasPermission = userRoles.some((role) =>
          requiredRoles.includes(role),
        );

        if (!hasPermission) {
          toast.error("Você não tem permissão para acessar esta página");
          router.push("/dashboard");
          return;
        }
      }

      // Verificar rotas que começam com o padrão (ex: /dashboard/empresas/1)
      const routePattern = Object.keys(ROUTE_PERMISSIONS).find((pattern) =>
        pathname.startsWith(pattern),
      );

      if (routePattern && routePattern !== pathname) {
        const requiredRolesForPattern = ROUTE_PERMISSIONS[routePattern];

        const hasPermission = userRoles.some((role) =>
          requiredRolesForPattern.includes(role),
        );

        if (!hasPermission) {
          toast.error("Você não tem permissão para acessar esta página");
          router.push("/dashboard");
          return;
        }
      }
    }
  }, [isLoading, isAuthenticated, user, pathname, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="text-sm text-slate-500">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <AppShell>{children}</AppShell>;
}
