"use client";

import React, { useState, useCallback } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { LoginRequest, Usuario } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { AlertCircle, FileText, Lock, Mail } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError("");

      try {
        const loginData: LoginRequest = { email, senha };
        const response = await authService.login(loginData);

        // Salvar token
        authService.setToken(response.data.token);

        // Montar e salvar usuário
        const usuario: Usuario = {
          id: response.data.usuarioId,
          nome: response.data.nome,
          email: response.data.email,
          isAtivo: true,
          empresas: response.data.empresas,
        };
        authService.setUser(usuario);

        // Redirecionar para dashboard
        window.location.replace("/dashboard");
      } catch (err: any) {
        console.error("Erro no login:", err);

        //  Usar a mensagem customizada do interceptor
        if (err.isNetworkError) {
          // Servidor offline
          setError("Servidor offline. Verifique sua conexão ou tente novamente mais tarde.");
        } else if (err.status === 400) {
          // Bad Request - Credenciais inválidas
          setError(err.message || "Email ou senha inválidos");
        } else if (err.status === 401) {
          // Não autorizado
          setError(err.message || "Acesso não autorizado");
        } else if (err.status === 403) {
          // Usuário inativo
          setError(err.message || "Usuário inativo. Entre em contato com o administrador.");
        } else if (err.status >= 500) {
          // Erro no servidor
          setError("Erro no servidor. Tente novamente mais tarde.");
        } else {
          // Outros erros
          setError(err.message || "Erro ao fazer login. Tente novamente.");
        }
      } finally {
        setLoading(false);
      }
    },
    [email, senha, router]
  );

  return (
    <div className="flex min-h-screen">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE4YzMuMzE0IDAgNiAyLjY4NiA2IDZzLTIuNjg2IDYtNiA2LTYtMi42ODYtNi02IDIuNjg2LTYgNi02Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        <div className="relative z-10 flex flex-col items-center justify-center w-full p-12 text-white">
          <div className="flex items-center gap-4 mb-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
              <FileText className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Sistema NF-e</h1>
              <p className="text-white/70 text-sm">Nota Fiscal Eletrônica</p>
            </div>
          </div>

          <div className="max-w-md text-center space-y-6">
            <h2 className="text-2xl font-semibold">
              Emissão de Notas Fiscais simplificada
            </h2>
            <p className="text-white/60 leading-relaxed">
              Gerencie clientes, produtos e notas fiscais eletrônicas com
              integração direta ao SEFAZ. Emita, cancele e baixe DANFEs com
              facilidade.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-6 text-center">
            {[
              { label: "Emissão Rápida", value: "NF-e" },
              { label: "SEFAZ Integrado", value: "API" },
              { label: "DANFE em PDF", value: "PDF" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 p-4"
              >
                <p className="text-2xl font-bold">{item.value}</p>
                <p className="text-xs text-white/60 mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8 bg-white dark:bg-slate-950">
        <div className="w-full max-w-[400px] space-y-8">
          <div className="text-center lg:text-left">
            <div className="flex items-center gap-3 lg:hidden justify-center mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                <FileText className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold text-slate-900 dark:text-white">
                Sistema NF-e
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Entrar na sua conta
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Digite suas credenciais para acessar o sistema
            </p>
          </div>

          {/* Mensagem de Erro */}
          {error && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800 dark:text-red-200">
                  Erro ao fazer login
                </p>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                  {error}
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="senha">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="senha"
                  type="password"
                  placeholder="••••••••"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-11 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-lg shadow-indigo-500/25"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Entrando...
                </span>
              ) : (
                "Entrar"
              )}
            </Button>
          </form>

          <p className="text-center text-xs text-slate-400">
            Sistema de Notas Fiscais Eletrônicas © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}
