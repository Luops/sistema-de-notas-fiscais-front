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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { notaService } from "@/services/nota.service";
import { nfeService } from "@/services/nfe.service";
import { NotaFiscal, NotaListResponseDTO } from "@/types";
import {
  formatCurrency,
  formatDateTime,
  getStatusColor,
  getStatusLabel,
} from "@/lib/utils";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Send,
  X,
  FileDown,
  MoreHorizontal,
  FileText,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";

export default function NotasPage() {
  // Obter usuário logado do contexto
  const { user } = useAuth();

  // Verificar se o usuário é ADMIN
  const isAdmin = user?.empresas?.some((e) => e.perfil === "ADMIN") || false;

  const [notas, setNotas] = useState<NotaListResponseDTO[]>([]);
  const [filtered, setFiltered] = useState<NotaListResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Emitir dialog
  const [emitDialogOpen, setEmitDialogOpen] = useState(false);
  const [emitNotaId, setEmitNotaId] = useState<number | null>(null);
  const [emitting, setEmitting] = useState(false);
  const [emitResult, setEmitResult] = useState<{
    chaveAcesso?: string;
    protocolo?: string;
    error?: string;
  } | null>(null);

  // Cancelar dialog
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelNotaId, setCancelNotaId] = useState<number | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [justificativa, setJustificativa] = useState("");

  const loadNotas = useCallback(async () => {
    try {
      const data = await notaService.findAll();
      setNotas(data);
      setFiltered(data);
    } catch {
      toast.error("Erro ao carregar notas");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotas();
  }, [loadNotas]);

  useEffect(() => {
    let result = notas;
    if (statusFilter !== "ALL")
      result = result.filter((n) => n.status === statusFilter);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (n) =>
          n.numero?.toLowerCase().includes(q) ||
          n.clienteNome?.toLowerCase().includes(q) ||
          n.status.toLowerCase().includes(q) ||
          String(n.id).includes(q),
      );
    }
    setFiltered(result);
  }, [search, statusFilter, notas]);

  const handleEmit = async () => {
    if (!emitNotaId) return;
    setEmitting(true);
    setEmitResult(null);
    try {
      const result = await nfeService.emitir(emitNotaId);
      setEmitResult({
        chaveAcesso: result.chaveAcesso,
        protocolo: result.protocolo,
      });
      toast.success("NF-e emitida com sucesso!");
      loadNotas();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao emitir NF-e";
      setEmitResult({ error: msg });
      toast.error(msg);
    } finally {
      setEmitting(false);
    }
  };

  const handleCancel = async () => {
    if (!cancelNotaId || !justificativa) {
      toast.error("Informe a justificativa");
      return;
    }
    if (justificativa.length < 15) {
      toast.error("Justificativa deve ter ao menos 15 caracteres");
      return;
    }
    setCancelling(true);
    try {
      await nfeService.cancelar(cancelNotaId, justificativa);
      toast.success("Nota cancelada!");
      setCancelDialogOpen(false);
      setJustificativa("");
      loadNotas();
    } catch {
      toast.error("Erro ao cancelar");
    } finally {
      setCancelling(false);
    }
  };

  const handleDownloadDanfe = (notaId: number) => {
    const url = nfeService.getDanfeUrl(notaId);
    const token = localStorage.getItem("token");
    // Open in new tab with auth
    window.open(`${url}?token=${token}`, "_blank");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Notas Fiscais"
        description="Gerencie suas notas fiscais eletrônicas"
      >
        <Link href="/dashboard/notas/nova">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nova Nota
          </Button>
        </Link>
      </PageHeader>

      <Card className="border-0 shadow-md">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar por número, cliente..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos</SelectItem>
                <SelectItem value="RASCUNHO">Rascunho</SelectItem>
                <SelectItem value="EMITIDA">Emitida</SelectItem>
                <SelectItem value="CANCELADA">Cancelada</SelectItem>
                <SelectItem value="ERRO">Erro</SelectItem>
                <SelectItem value="PAGA_SEM_NOTA">
                  Paga mas não emitida
                </SelectItem>
                <SelectItem value="AGUARDANDO_EMISSAO">
                  Aguardando Emissão
                </SelectItem>
              </SelectContent>
            </Select>
            <Badge variant="secondary">{filtered.length} notas</Badge>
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
                  <TableHead>Nº</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Cliente & Tipo</TableHead>
                  <TableHead>Valor Total</TableHead>
                  <TableHead>Data Emissão</TableHead>
                  <TableHead>Data Cancelamento</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[60px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((n) => (
                  <TableRow key={n.id}>
                    <TableCell className="font-medium font-mono">
                      {n.numero}
                    </TableCell>
                    <TableCell>{n.tipo}</TableCell>
                    <TableCell className="text-sm">
                      {n.clienteNome} / ({n.tipoCliente})
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(n.valorTotal)}
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {n.dataEmissao ? formatDateTime(n.dataEmissao) : "-"}
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {n.dataCancelamento
                        ? formatDateTime(n.dataCancelamento)
                        : "-"}
                    </TableCell>
                    <TableCell className="!p-0">
                      <Badge
                        className={getStatusColor(n.status)}
                        variant="outline"
                      >
                        {getStatusLabel(n.status)}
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
                          <Link href={`/dashboard/notas/${n.id}`}>
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              Visualizar
                            </DropdownMenuItem>
                          </Link>
                          {n.status === "RASCUNHO" && (
                            <>
                              <Link href={`/dashboard/notas/${n.id}`}>
                                <DropdownMenuItem>
                                  <Pencil className="h-4 w-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                              </Link>
                              <DropdownMenuItem
                                onClick={() => {
                                  setEmitNotaId(n.id);
                                  setEmitResult(null);
                                  setEmitDialogOpen(true);
                                }}
                              >
                                <Send className="h-4 w-4 mr-2" />
                                Emitir NF-e
                              </DropdownMenuItem>
                            </>
                          )}
                          {n.status === "PAGA_SEM_NOTA" && (
                            <>
                              <Link href={`/dashboard/notas/${n.id}`}>
                                <DropdownMenuItem>
                                  <Pencil className="h-4 w-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                              </Link>
                              <DropdownMenuItem
                                onClick={() => {
                                  setEmitNotaId(n.id);
                                  setEmitResult(null);
                                  setEmitDialogOpen(true);
                                }}
                              >
                                <Send className="h-4 w-4 mr-2" />
                                Emitir NF-e
                              </DropdownMenuItem>
                            </>
                          )}
                          {n.status === "EMITIDA" && (
                            <>
                              <DropdownMenuItem
                                onClick={() => handleDownloadDanfe(n.id)}
                              >
                                <FileDown className="h-4 w-4 mr-2" />
                                Baixar DANFE
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-rose-600"
                                onClick={() => {
                                  setCancelNotaId(n.id);
                                  setJustificativa("");
                                  setCancelDialogOpen(true);
                                }}
                              >
                                <X className="h-4 w-4 mr-2" />
                                Cancelar
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      <FileText className="h-12 w-12 mx-auto text-slate-300 mb-4" />
                      <p className="text-slate-500">Nenhuma nota encontrada</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Emit Dialog */}
      <Dialog
        open={emitDialogOpen}
        onOpenChange={(open) => {
          if (!emitting) setEmitDialogOpen(open);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Emitir NF-e</DialogTitle>
            <DialogDescription>
              Confirme a emissão desta nota fiscal ao SEFAZ
            </DialogDescription>
          </DialogHeader>
          {emitResult ? (
            emitResult.error ? (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 p-4 space-y-2">
                <p className="font-medium text-rose-700 dark:text-rose-400">
                  Erro na emissão
                </p>
                <p className="text-sm text-rose-600 dark:text-rose-300">
                  {emitResult.error}
                </p>
              </div>
            ) : (
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-4 space-y-3">
                <p className="font-medium text-emerald-700 dark:text-emerald-400">
                  ✓ NF-e emitida com sucesso!
                </p>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="text-slate-500">Chave de Acesso:</span>{" "}
                    <span className="font-mono text-xs break-all">
                      {emitResult.chaveAcesso}
                    </span>
                  </p>
                  <p>
                    <span className="text-slate-500">Protocolo:</span>{" "}
                    <span className="font-mono">{emitResult.protocolo}</span>
                  </p>
                </div>
              </div>
            )
          ) : (
            <p className="text-sm text-slate-500">
              A nota será enviada ao SEFAZ para autorização. Confirme para
              continuar.
            </p>
          )}
          <DialogFooter>
            {emitResult ? (
              <Button onClick={() => setEmitDialogOpen(false)}>Fechar</Button>
            ) : (
              <>
                {/* Cancelar so se o usuário for administrador */}
                {isAdmin && (
                  <Button
                    variant="outline"
                    onClick={() => setEmitDialogOpen(false)}
                    disabled={emitting}
                  >
                    Cancelar
                  </Button>
                )}
                <Button onClick={handleEmit} disabled={emitting}>
                  {emitting ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Emitindo...
                    </span>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Confirmar Emissão
                    </>
                  )}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancelar NF-e</DialogTitle>
            <DialogDescription>
              Informe a justificativa para o cancelamento (mínimo 15 caracteres)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Justificativa *</Label>
            <Textarea
              value={justificativa}
              onChange={(e) => setJustificativa(e.target.value)}
              placeholder="Motivo do cancelamento..."
              rows={4}
            />
            <p className="text-xs text-slate-400">
              {justificativa.length}/15 caracteres mínimos
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCancelDialogOpen(false)}
              disabled={cancelling}
            >
              Voltar
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={cancelling || justificativa.length < 15}
            >
              {cancelling ? (
                "Cancelando..."
              ) : (
                <>
                  <X className="h-4 w-4 mr-2" />
                  Confirmar Cancelamento
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
