"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { clienteService } from "@/services/cliente.service";
import { Cliente, ClienteList } from "@/types";
import { toast } from "sonner";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Eye,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";

export default function ClientesPage() {
  // Obter usuário logado do contexto
  const { user } = useAuth();

  // Verificar se o usuário é ADMIN
  const isAdmin = user?.empresas?.some((e) => e.perfil === "ADMIN") || false;

  const [clientes, setClientes] = useState<ClienteList[]>([]);
  const [filtered, setFiltered] = useState<ClienteList[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Senha para exclusão (apenas para ADMIN)
  const [deletePassword, setDeletePassword] = useState("");

  // Carrega clientes
  const loadClientes = useCallback(async () => {
    try {
      const data = await clienteService.findAll();
      setClientes(data);
      setFiltered(data);
    } catch {
      toast.error("Erro ao carregar clientes");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    loadClientes();
  }, [loadClientes]);

  // Filtra clientes
  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      clientes.filter(
        (c) =>
          c.nome.toLowerCase().includes(q) ||
          c.telefone.toLowerCase().includes(q) ||
          c.enderecoCompleto.toLowerCase().includes(q),
      ),
    );
  }, [search, clientes]);

  // Ativa ou desativa cliente
  const handleToggleActive = async (cliente: Cliente) => {
    try {
      if (cliente.isAtivo) {
        await clienteService.softDelete(cliente.id);
        toast.success("Cliente desativado");
      } else {
        await clienteService.activate(cliente.id);
        toast.success("Cliente ativado");
      }
      loadClientes();
    } catch {
      toast.error("Erro ao alterar status");
    }
  };

  // Exclui cliente
  const handleDelete = async () => {
    if (!deleteId) return;
    if (!isAdmin) {
      toast.error("Apenas administradores podem excluir clientes");
      return;
    }
    setDeleting(true);
    try {
      if (!deletePassword) {
        toast.error("Digite a senha para confirmar");
        return;
      }
      await clienteService.delete(deleteId);
      toast.success("Cliente excluído");
      setDeleteId(null);
      loadClientes();
    } catch (err: any) {
      // Trazer mensagem de erro do backend se possível
      toast.error(err.message || "Erro ao excluir cliente");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Clientes" description="Gerencie seus clientes">
        <Link href="/dashboard/clientes/novo">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Novo Cliente
          </Button>
        </Link>
      </PageHeader>

      <Card className="border-0 shadow-md">
        <CardContent className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar por nome, CPF/CNPJ ou email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Badge variant="secondary">{filtered.length} resultados</Badge>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Telefone</TableHead>
                  <TableHead>Endereço</TableHead>
                  <TableHead>N°</TableHead>
                  <TableHead>Cidade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[60px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.nome}</TableCell>
                    <TableCell className="font-medium">{c.telefone}</TableCell>
                    <TableCell>{c.enderecoCompleto}</TableCell>
                    <TableCell>{c.numeroEndereco}</TableCell>
                    <TableCell>{c.cidade}</TableCell>
                    <TableCell>
                      <Badge variant={c.isAtivo ? "success" : "destructive"}>
                        {c.isAtivo ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    <div className="flex flex-col">
                      <TableCell className="!h-[40px] !w-[40px]">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <Link
                              href={`/dashboard/clientes/visualizar/${c.id}`}
                            >
                              <DropdownMenuItem>
                                <Eye className="h-4 w-4 mr-2" />
                                Visualizar cliente
                              </DropdownMenuItem>
                            </Link>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                      <TableCell className="">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <Link href={`/dashboard/clientes/${c.id}`}>
                              <DropdownMenuItem>
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                            </Link>
                            <DropdownMenuItem
                              onClick={() => handleToggleActive(c)}
                            >
                              {c.isAtivo ? (
                                <>
                                  <ToggleLeft className="h-4 w-4 mr-2" />
                                  Desativar
                                </>
                              ) : (
                                <>
                                  <ToggleRight className="h-4 w-4 mr-2" />
                                  Ativar
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-rose-600"
                              onClick={() => setDeleteId(c.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </div>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center text-slate-400 py-12"
                    >
                      Nenhum cliente encontrado
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {isAdmin && (
        <ConfirmDialog
          open={deleteId !== null}
          onOpenChange={() => setDeleteId(null)}
          title="Excluir Cliente"
          description="Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita."
          confirmLabel="Excluir"
          onConfirm={handleDelete}
          loading={deleting}
          deletePassword={deletePassword}
          setDeletePassword={setDeletePassword}
        />
      )}
    </div>
  );
}
