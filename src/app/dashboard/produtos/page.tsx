"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { produtoService } from "@/services/produto.service";
import { Produto } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import {
  Plus, Search, MoreHorizontal, Pencil, Trash2, ToggleLeft, ToggleRight,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

export default function ProdutosPage() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [filtered, setFiltered] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProdutos = useCallback(async () => {
    try {
      const data = await produtoService.findAll();
      setProdutos(data);
      setFiltered(data);
    } catch {
      toast.error("Erro ao carregar produtos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProdutos(); }, [loadProdutos]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      produtos.filter(
        (p) =>
          p.nome.toLowerCase().includes(q) ||
          p.ncm?.includes(q) ||
          p.codigoProduto?.includes(q)
      )
    );
  }, [search, produtos]);

  const handleToggleActive = async (produto: Produto) => {
    console.log(produto)
    try {
      if (produto.isAtivo) {
        await produtoService.softDelete(produto.id);
        toast.success("Produto desativado");
      } else {
        await produtoService.activate(produto.id);
        toast.success("Produto ativado");
      }
      loadProdutos();
    } catch {
      toast.error("Erro ao alterar status");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await produtoService.delete(deleteId);
      toast.success("Produto excluído");
      setDeleteId(null);
      loadProdutos();
    } catch {
      toast.error("Erro ao excluir produto");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Produtos" description="Gerencie seus produtos">
        <Link href="/dashboard/produtos/novo">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Novo Produto
          </Button>
        </Link>
      </PageHeader>

      <Card className="border-0 shadow-md">
        <CardContent className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input placeholder="Buscar por nome, NCM..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <Badge variant="secondary">{filtered.length} resultados</Badge>
          </div>

          {loading ? (
            <div className="space-y-3">{[1, 2, 3, 4, 5].map((i) => (<Skeleton key={i} className="h-14 w-full rounded-lg" />))}</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Unidade</TableHead>
                  <TableHead>Valor Unit.</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[60px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.nome}</TableCell>
                    <TableCell>{p.unidade || "UN"}</TableCell>
                    <TableCell>{formatCurrency(p.precoVenda)}</TableCell>
                    <TableCell>
                      <Badge variant={p.isAtivo ? "success" : "destructive"}>
                        {p.isAtivo ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <Link href={`/dashboard/produtos/${p.id}`}>
                            <DropdownMenuItem><Pencil className="h-4 w-4 mr-2" />Editar</DropdownMenuItem>
                          </Link>
                          <DropdownMenuItem onClick={() => handleToggleActive(p)}>
                            {p.isAtivo ? (<><ToggleLeft className="h-4 w-4 mr-2" />Desativar</>) : (<><ToggleRight className="h-4 w-4 mr-2" />Ativar</>)}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-rose-600" onClick={() => setDeleteId(p.id)}>
                            <Trash2 className="h-4 w-4 mr-2" />Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow><TableCell colSpan={6} className="text-center text-slate-400 py-12">Nenhum produto encontrado.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)} title="Excluir Produto" description="Tem certeza que deseja excluir este produto?" confirmLabel="Excluir" onConfirm={handleDelete} loading={deleting} />
    </div>
  );
}
