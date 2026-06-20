"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { tipoProdutoService } from "@/services/tipo-produto.service";
import { TipoProduto } from "@/types";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  MoreHorizontal,
  Save,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { fi } from "zod/v4/locales";

const schema = z.object({
  nome: z.string().min(2, "Nome obrigatório"),
});

type FormData = z.infer<typeof schema>;

export default function TiposProdutoPage() {
  const [tipos, setTipos] = useState<TipoProduto[]>([]);
  const [filtered, setFiltered] = useState<TipoProduto[]>([]);
  console.log(filtered);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  // Carregar tipos
  const loadTipos = useCallback(async () => {
    try {
      setLoading(true);
      const data = await tipoProdutoService.findAll();
      setTipos(data);
      setFiltered(data);
    } catch (err: any) {
      console.error("Erro ao carregar tipos:", err);
      toast.error(err.message || "Erro ao carregar tipos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTipos();
  }, [loadTipos]);

  // Filtrar os tipos
  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(tipos.filter((t) => t.nome.toLowerCase().includes(q)));
  }, [search, tipos]);

  // Abrir dialog para criar
  const openCreate = () => {
    reset({ nome: "" });
    setEditId(null);
    setDialogOpen(true);
  };

  // Abrir dialog para editar
  const openEdit = (t: TipoProduto) => {
    reset({ nome: t.nome });
    setEditId(t.id);
    setDialogOpen(true);
  };

  // Criar ou atualizar tipo
  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      if (editId) {
        // Atualizar
        await tipoProdutoService.update(editId, data);
        toast.success("Tipo atualizado com sucesso!");
      } else {
        // Criar
        await tipoProdutoService.create(data);
        toast.success("Tipo criado com sucesso!");
      }
      setDialogOpen(false);
      loadTipos();
    } catch (err: any) {
      console.error("Erro ao salvar:", err);

      if (err.status === 401) {
        toast.error("Você precisa estar logado");
      } else if (err.status === 403) {
        toast.error("Você não tem permissão (apenas ADMIN ou VENDEDOR)");
      } else {
        toast.error(err.message || "Erro ao salvar tipo");
      }
    } finally {
      setSaving(false);
    }
  };

  // Ativar ou desativar
  const handleToggle = async (t: TipoProduto) => {
    try {
      if (t.isAtivo) {
        // Desativar
        await tipoProdutoService.softDelete(t.id);
        toast.success("Tipo desativado com sucesso");
      } else {
        // Ativar
        await tipoProdutoService.activate(t.id);
        toast.success("Tipo ativado com sucesso");
      }
      loadTipos();
    } catch (err: any) {
      console.error("Erro ao alterar status:", err);

      if (err.status === 403) {
        toast.error("Você não tem permissão para esta ação");
      } else {
        toast.error(err.message || "Erro ao alterar status");
      }
    }
  };

  // Excluir permanentemente
  const handleDelete = async () => {
    if (!deleteId) return;

    setDeleting(true);
    try {
      await tipoProdutoService.delete(deleteId);
      toast.success("Tipo excluído com sucesso");
      setDeleteId(null);
      loadTipos();
    } catch (err: any) {
      console.error("Erro ao excluir:", err);
      toast.error(err.message || "Erro ao excluir tipo");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Tipos de Produto"
        description="Categorize seus produtos"
      >
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Tipo
        </Button>
      </PageHeader>

      <Card className="border-0 shadow-md">
        <CardContent className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar tipos..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Badge variant="secondary">{filtered.length} resultados</Badge>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[60px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.nome}</TableCell>
                    <TableCell>
                      <Badge variant={t.isAtivo ? "success" : "destructive"}>
                        {t.isAtivo ? "Ativo" : "Inativo"}
                        {t.isAtivo}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEdit(t)}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggle(t)}>
                            {t.isAtivo ? (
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
                            onClick={() => setDeleteId(t.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-slate-400 py-12"
                    >
                      Nenhum tipo encontrado
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Dialog de Criar/Editar */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? "Editar Tipo" : "Novo Tipo"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome *</Label>
              <Input {...register("nome")} placeholder="Ex: Eletrônicos" />
              {errors.nome && (
                <p className="text-sm text-red-600">{errors.nome.message}</p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  "Salvando..."
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {editId ? "Atualizar" : "Criar"}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog de Confirmação de Exclusão */}
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
        title="Excluir Tipo"
        description="Tem certeza que deseja excluir permanentemente este tipo de produto? Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
