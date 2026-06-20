"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { empresaService } from "@/services/empresa.service";
import { Empresa } from "@/types";
import { formatCPFCNPJ } from "@/lib/utils";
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
  Building2,
  Upload,
  ShieldCheck,
  ShieldX,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { AuthProvider, useAuth } from "../../../contexts/auth-context";
import { usePathname } from "next/navigation";

const schema = z.object({
  razaoSocial: z.string().min(2, "Razão social obrigatória"),
  nomeFantasia: z.string().optional(),
  cnpj: z.string().min(14, "CNPJ inválido"),
  inscricaoEstadual: z.string().optional(),
  email: z.string().email("Email inválido"),
  enderecoCompleto: z.string().min(5, "Insira um endereço completo"),
  cidade: z.string().min(4, "Insira uma cidade."),
  estadoUF: z.string().min(2, "Insira a sigla do estado."),
  cep: z.string().min(6, "Insira o CEP."),
  telefone: z.string().min(9, "Insira um telefone."),
  logoUrl: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function EmpresasPage() {
  // Obter usuário logado do contexto
  const { user } = useAuth();

  // Verificar se o usuário é ADMIN
  const isAdmin = user?.empresas?.some((e) => e.perfil === "ADMIN") || false;

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  // certificate upload
  const [certDialogOpen, setCertDialogOpen] = useState(false);
  const [certEmpresaId, setCertEmpresaId] = useState<number | null>(null);
  const [certFile, setCertFile] = useState<File | null>(null);
  const [certSenha, setCertSenha] = useState("");
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  // Carregar empresas
  const loadEmpresas = useCallback(async () => {
    try {
      const data = await empresaService.findAll();
      setEmpresas(data);
    } catch (err: any) {
      if (err?.response?.status === 403) {
        toast.error("Sem permissão");
      } else {
        toast.error("Erro ao carregar empresas");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Carregar empresas ao montar o componente
  useEffect(() => {
    loadEmpresas();
  }, [loadEmpresas]);

  // Abrir dialog para criar
  const openCreate = () => {
    reset({});
    setEditId(null);
    setDialogOpen(true);
  };

  // Abrir dialog para editar
  const openEdit = (e: Empresa) => {
    reset({
      razaoSocial: e.razaoSocial,
      nomeFantasia: e.nomeFantasia || "",
      cnpj: e.cnpj,
      inscricaoEstadual: e.inscricaoEstadual || "",
      email: e.email,
      enderecoCompleto: e.enderecoCompleto,
      cidade: e.cidade,
      estadoUF: e.estadoUF,
      cep: e.cep,
      telefone: e.telefone,
      logoUrl: e.logoUrl || "",
    });
    setEditId(e.id);
    setDialogOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      const payload = {
        ...data,
      };
      if (editId) {
        await empresaService.update(editId, payload);
        toast.success("Empresa atualizada!");
      } else {
        const created = await empresaService.create(payload);
        setEmpresas((prev) => [...prev, created]);
        toast.success("Empresa criada!");
      }
      setDialogOpen(false);
      loadEmpresas();
    } catch {
      toast.error("Erro ao salvar empresa");
    } finally {
      setSaving(false);
    }
  };

  // Ativar ou desativar
  const handleToggle = async (e: Empresa) => {
    try {
      if (e.isAtivo) {
        // Desativar
        await empresaService.softDelete(e.id);
        toast.success("Empresa desativada com sucesso");
      } else {
        // Ativar
        await empresaService.activate(e.id);
        toast.success("Empresa ativada com sucesso");
      }
      loadEmpresas();
    } catch (err: any) {
      console.error("Erro ao alterar status:", err);

      if (err.status === 403) {
        toast.error("Você não tem permissão para esta ação");
      } else {
        toast.error(err.message || "Erro ao alterar status");
      }
    }
  };

  // Abrir dialog para enviar certificado
  const handleUploadCert = async () => {
    if (!certEmpresaId || !certFile || !certSenha) {
      toast.error("Selecione o arquivo e informe a senha");
      return;
    }
    setUploading(true);
    try {
      await empresaService.uploadCertificado(
        certEmpresaId,
        certFile,
        certSenha,
      );
      toast.success("Certificado enviado com sucesso!");
      setCertDialogOpen(false);
      setCertFile(null);
      setCertSenha("");
      loadEmpresas();
    } catch {
      toast.error("Erro ao enviar certificado");
    } finally {
      setUploading(false);
    }
  };

  // Excluir empresa
  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await empresaService.delete(deleteId);
      toast.success("Empresa excluída");
      setDeleteId(null);
      loadEmpresas();
    } catch {
      toast.error("Erro ao excluir");
    } finally {
      setDeleting(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="text-center py-12">
        <Building2 className="h-12 w-12 mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400">
          Acesso negado
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          Você não tem permissão para acessar esta página
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Empresas" description="Gerencie as empresas emissoras">
        <Button onClick={openCreate}>
          <Building2 className="h-4 w-4 mr-2" />
          Nova Empresa
        </Button>
      </PageHeader>

      <Card className="border-0 shadow-md">
        <CardContent className="p-6">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : empresas.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400">
                Nenhuma empresa cadastrada
              </h3>
              <p className="text-sm text-slate-400 mt-1 mb-4">
                Crie sua primeira empresa para começar a emitir notas
              </p>
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4 mr-2" />
                Criar Empresa
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Razão Social</TableHead>
                  <TableHead>CNPJ</TableHead>
                  <TableHead>Certificado</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[60px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {empresas.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>
                      <div>
                        <span className="font-medium">{e.razaoSocial}</span>
                        {e.nomeFantasia && (
                          <span className="block text-xs text-slate-400">
                            {e.nomeFantasia}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {formatCPFCNPJ(e.cnpj)}
                    </TableCell>
                    <TableCell>
                      {e.certificadoDigital ? (
                        <Badge
                          variant="success"
                          className="flex items-center gap-1 w-fit"
                        >
                          <ShieldCheck className="h-3 w-3" />
                          Válido
                        </Badge>
                      ) : (
                        <Badge
                          variant="destructive"
                          className="flex items-center gap-1 w-fit"
                        >
                          <ShieldX className="h-3 w-3" />
                          Sem certificado
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={e.isAtivo ? "success" : "destructive"}>
                        {e.isAtivo ? "Ativa" : "Inativa"}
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
                          <DropdownMenuItem onClick={() => openEdit(e)}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggle(e)}>
                            {e.isAtivo ? (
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
                            onClick={() => {
                              setCertEmpresaId(e.id);
                              setCertDialogOpen(true);
                            }}
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            Certificado
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-rose-600"
                            onClick={() => setDeleteId(e.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editId ? "Editar Empresa" : "Nova Empresa"}
            </DialogTitle>
            <DialogDescription>Preencha os dados da empresa</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Razão Social *</Label>
                <Input
                  {...register("razaoSocial")}
                  error={errors.razaoSocial?.message}
                />
              </div>
              <div className="space-y-2">
                <Label>Nome Fantasia</Label>
                <Input {...register("nomeFantasia")} />
              </div>
              <div className="space-y-2">
                <Label>CNPJ *</Label>
                <Input {...register("cnpj")} error={errors.cnpj?.message} />
              </div>
              <div className="space-y-2">
                <Label>Inscrição Estadual</Label>
                <Input {...register("inscricaoEstadual")} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input {...register("email")} type="email" />
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input {...register("telefone")} />
              </div>
              <div className="space-y-2">
                <Label>Cidade</Label>
                <Input {...register("cidade")} />
              </div>
              <div className="space-y-2">
                <Label>Estado (UF)</Label>
                <Input {...register("estadoUF")} maxLength={2} />
              </div>
              <div className="space-y-2">
                <Label>CEP</Label>
                <Input {...register("cep")} />
              </div>
              <div className="space-y-2">
                <Label>Endereço completo</Label>
                <Input {...register("enderecoCompleto")} />
              </div>
              <div className="space-y-2">
                <Label>Logo da empresa (link)</Label>
                <Input {...register("logoUrl")} />
              </div>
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

      {/* Certificate Upload Dialog */}
      <Dialog open={certDialogOpen} onOpenChange={setCertDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload de Certificado Digital</DialogTitle>
            <DialogDescription>
              Selecione o arquivo .pfx do certificado A1
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Arquivo (.pfx)</Label>
              <Input
                type="file"
                accept=".pfx,.p12"
                onChange={(e) => setCertFile(e.target.files?.[0] || null)}
              />
            </div>
            <div className="space-y-2">
              <Label>Senha do Certificado</Label>
              <Input
                type="password"
                value={certSenha}
                onChange={(e) => setCertSenha(e.target.value)}
                placeholder="Senha do certificado"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCertDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleUploadCert} disabled={uploading}>
              {uploading ? (
                "Enviando..."
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Enviar
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
        title="Excluir Empresa"
        description="Tem certeza?"
        confirmLabel="Excluir"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
