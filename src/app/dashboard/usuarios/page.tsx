"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/auth-context";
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
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { usuarioService } from "@/services/usuario.service";
import { Usuario, Empresa } from "@/types";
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
  UserPlus,
  Eye,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { empresaService } from "@/services/empresa.service";

const schema = z.object({
  nome: z
    .string()
    .min(3, "Nome deve ter entre 3 e 100 caracteres")
    .max(100, "Nome deve ter entre 3 e 100 caracteres"),
  email: z.string().email("Email inválido"),
  // Senha deve conter pelo menos: 1 maiúscula, 1 minúscula e 1 número
  senha: z
    .string()
    .min(8, "Senha deve ter pelo menos 8 caracteres")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
      "Senha deve conter letras maiúsculas, minúsculas e números",
    ),
  // Telefone deve conter apenas números e ter entre 10 e 16 dígitos
  telefone: z
    .string()
    .min(10, "Telefone deve ter entre 10 e 16 dígitos")
    .max(16, "Telefone deve ter entre 10 e 16 dígitos"),
  cidade: z.string().min(5, "Cidade obrigatória"),
  endereco: z.string().min(5, "Endereço obrigatório"),
  // CEP deve conter apenas números e ter 8 dígitos
  cep: z.string().min(8, "CEP deve ter 8 dígitos"),
  numeroEndereco: z.string().min(1, "Número do endereço obrigatório"),
  empresaId: z.number().min(1, "Empresa obrigatória"),
  perfil: z.string().min(4, "Perfil obrigatório"),
});

const updateSchema = z.object({
  nome: z
    .string()
    .min(3, "Nome deve ter entre 3 e 100 caracteres")
    .max(100, "Nome deve ter entre 3 e 100 caracteres"),
  email: z.string().email("Email inválido"),
  // Senha deve conter pelo menos: 1 maiúscula, 1 minúscula e 1 número
  senha: z
    .union([
      z.string().length(0), // Aceita string vazia
      z
        .string()
        .min(8, "Senha deve ter pelo menos 8 caracteres")
        .regex(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
          "Senha deve conter letras maiúsculas, minúsculas e números",
        ),
    ])
    .optional(), // Campo opcional
  // Telefone deve conter apenas números e ter entre 10 e 16 dígitos
  telefone: z
    .string()
    .min(10, "Telefone deve ter entre 10 e 16 dígitos")
    .max(16, "Telefone deve ter entre 10 e 16 dígitos"),
  cidade: z.string().min(5, "Cidade obrigatória"),
  endereco: z.string().min(5, "Endereço obrigatório"),
  // CEP deve conter apenas números e ter 8 dígitos
  cep: z.string().min(8, "CEP deve ter 8 dígitos"),
  numeroEndereco: z.string().min(1, "Número do endereço obrigatório"),
  empresaId: z.number().min(1, "Empresa obrigatória"),
  perfil: z.string().min(4, "Perfil obrigatório"),
});

type CreateData = z.infer<typeof schema>;
type UpdateData = z.infer<typeof updateSchema>;

// Funções de máscara
const maskPhone = (value: string): string => {
  const numbers = value.replace(/\D/g, "");

  if (numbers.length <= 10) {
    // (00) 0000-0000
    return numbers
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2")
      .replace(/(-\d{4})\d+?$/, "$1");
  } else {
    // (00) 00000-0000
    return numbers
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2")
      .replace(/(-\d{4})\d+?$/, "$1");
  }
};

const maskCEP = (value: string): string => {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{5})(\d)/, "$1-$2")
    .replace(/(-\d{3})\d+?$/, "$1");
};

// Remover máscara (para enviar ao backend)
const removeMask = (value: string): string => {
  return value.replace(/\D/g, "");
};

export default function UsuariosPage() {
  // Obter usuário logado do contexto
  const { user } = useAuth();

  // Verificar se o usuário é ADMIN
  const isAdmin = user?.empresas?.some((e) => e.perfil === "ADMIN") || false;

  // Senha para exclusão (apenas para ADMIN)
  const [deletePassword, setDeletePassword] = useState("");

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [filtered, setFiltered] = useState<Usuario[]>([]);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<CreateData>({
    resolver: zodResolver(editId ? updateSchema : schema),
  });

  // Carregar usuários
  const loadUsuarios = useCallback(async () => {
    try {
      const data = await usuarioService.findAll();
      setUsuarios(data);
      setFiltered(data);
    } catch {
      toast.error("Erro ao carregar usuários");
    } finally {
      setLoading(false);
    }
  }, []);

  // Carregar usuários
  useEffect(() => {
    loadUsuarios();
  }, [loadUsuarios]);

  // Carregar empresas
  const loadEmpresas = useCallback(async () => {
    if (isAdmin) {
      try {
        const data = await empresaService.findAll();
        setEmpresas(data);
      } catch (err) {
        console.error("Erro ao carregar empresas:", err);
        toast.error("Erro ao carregar empresas");
      }
    }
  }, []);
  useEffect(() => {
    loadEmpresas();
  }, [loadEmpresas]);

  // Filtrar usuários
  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      usuarios.filter(
        (u) =>
          u.nome.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
      ),
    );
  }, [search, usuarios]);

  // Abrir dialog de criação (apenas ADMIN)
  const openCreate = () => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem criar usuários");
      return;
    }

    reset({
      nome: "",
      email: "",
      senha: "",
      telefone: "",
      cidade: "",
      endereco: "",
      cep: "",
      numeroEndereco: "",
      empresaId: undefined,
      perfil: "",
    });
    setEditId(null);
    setDialogOpen(true);
  };

  // Abrir dialog de edição (apenas ADMIN)
  const openEdit = (u: Usuario) => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem editar usuários");
      return;
    }

    reset({
      nome: u.nome,
      email: u.email,
      senha: "",
      telefone: maskPhone(u.telefone || ""),
      cidade: u.cidade || "",
      endereco: u.endereco || "",
      cep: maskCEP(u.cep || ""),
      numeroEndereco: u.numeroEndereco || "",
      empresaId: u.empresas?.[0]?.id ?? undefined,
      perfil: u.empresas?.[0]?.perfil || "",
    });
    console.log("Editando usuário:", u);
    setEditId(u.id);
    setDialogOpen(true);
  };

  // Enviar formulário
  const onSubmit = async (data: CreateData | UpdateData) => {
    //  Verificação adicional de segurança
    if (!isAdmin) {
      toast.error("Você não tem permissão para esta ação");
      return;
    }

    setSaving(true);
    try {
      if (editId) {
        const updateData: any = {
          nome: data.nome,
          email: data.email,
          telefone: removeMask(data.telefone),
          cidade: data.cidade,
          endereco: data.endereco,
          cep: removeMask(data.cep),
          numeroEndereco: removeMask(data.numeroEndereco),
          empresaId: data.empresaId,
          perfil: data.perfil,
        };

        if (data.senha && data.senha.trim() !== "") {
          updateData.senha = data.senha;
        }

        await usuarioService.update(editId, updateData);
        toast.success("Usuário atualizado com sucesso!");
      } else {
        await usuarioService.create(data as CreateData);
        toast.success("Usuário criado com sucesso!");
      }
      setDialogOpen(false);
      loadUsuarios();
    } catch (err: any) {
      console.error("Erro ao salvar:", err);
      toast.error(err.message || "Erro ao salvar usuário");
    } finally {
      setSaving(false);
    }
  };

  // Alterar status
  const handleToggle = async (u: Usuario) => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem alterar status");
      return;
    }
    try {
      if (u.isAtivo) {
        await usuarioService.softDelete(u.id);
        toast.success("Desativado");
      } else {
        await usuarioService.activate(u.id);
        toast.success("Ativado");
      }
      loadUsuarios();
    } catch (err: any) {
      console.error("Erro ao alterar status:", err);
      toast.error(err.message || "Erro ao alterar status");
    }
  };

  // Excluir usuário
  const handleDelete = async () => {
    if (!deleteId) return;
    if (!isAdmin) {
      toast.error("Apenas administradores podem excluir usuários");
      return;
    }
    setDeleting(true);
    try {
      if (!deletePassword) {
        toast.error("Digite a senha para confirmar");
        return;
      }
      await usuarioService.delete(deleteId, deletePassword);
      toast.success("Usuário excluído");
      setDeleteId(null);
      setDeletePassword("");
      loadUsuarios();
    } catch (err: any) {
      // Trazer mensagem de erro do backend se possível
      toast.error(err.message || "Erro ao excluir usuário");
    } finally {
      setDeleting(false);
    }
  };

  // Permitir apenas números no campo de telefone, CEP e número do endereço
  const onlyNumbers = (value: string) => value.replace(/\D/g, "");

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Usuários"
        description="Gerencie os usuários do sistema"
      >
        {/* Mostrar botão apenas para ADMIN */}
        {isAdmin && (
          <Button onClick={openCreate}>
            <UserPlus className="h-4 w-4 mr-2" />
            Novo Usuário
          </Button>
        )}
      </PageHeader>

      <Card className="border-0 shadow-md">
        <CardContent className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar por nome ou email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Badge variant="secondary">{filtered.length} resultados</Badge>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  {/* Mostrar coluna de ações apenas para ADMIN */}
                  {isAdmin && <TableHead className="w-[60px]" />}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.nome}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Badge variant={u.isAtivo ? "success" : "destructive"}>
                        {u.isAtivo ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    {/* Mostrar ações apenas para ADMIN */}
                    {isAdmin && (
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
                                href={`/dashboard/usuarios/visualizar/${u.id}`}
                              >
                                <DropdownMenuItem>
                                  <Eye className="h-4 w-4 mr-2" />
                                  Visualizar usuário
                                </DropdownMenuItem>
                              </Link>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEdit(u)}>
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleToggle(u)}>
                                {u.isAtivo ? (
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
                                onClick={() => setDeleteId(u.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </div>
                    )}
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={isAdmin ? 4 : 3}
                      className="text-center text-slate-400 py-12"
                    >
                      Nenhum usuário encontrado
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Dialog só renderiza se for ADMIN */}
      {isAdmin && (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editId ? "Editar Usuário" : "Novo Usuário"}
              </DialogTitle>
              <DialogDescription>
                {editId
                  ? "Atualize os dados do usuário"
                  : "Preencha os dados para criar um novo usuário"}
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4 max-h-[60vh] overflow-y-auto pr-2"
            >
              <div className="grid grid-cols-2 gap-4">
                {/* Nome */}
                <div className="space-y-2">
                  <Label>Nome *</Label>
                  <Input {...register("nome")} />
                  {errors.nome && (
                    <p className="text-sm text-red-600">
                      {errors.nome.message}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input {...register("email")} type="email" />
                  {errors.email && (
                    <p className="text-sm text-red-600">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Senha */}
                <div className="space-y-2 col-span-2">
                  <Label>{editId ? "Nova Senha (opcional)" : "Senha *"}</Label>
                  <Input
                    {...register("senha")}
                    type="password"
                    placeholder={
                      editId
                        ? "Deixe em branco para manter a senha atual"
                        : "Senha deve ter pelo menos 8 caracteres"
                    }
                  />
                  {errors.senha && (
                    <p className="text-sm text-red-600">
                      {errors.senha.message}
                    </p>
                  )}
                </div>

                {/* Telefone */}
                <div className="space-y-2">
                  <Label>Telefone *</Label>
                  <Input
                    {...register("telefone")}
                    placeholder="(00) 00000-0000"
                    onChange={(e) => {
                      const masked = maskPhone(e.target.value);
                      e.target.value = masked;
                      setValue("telefone", masked);
                    }}
                    maxLength={15}
                  />
                  {errors.telefone && (
                    <p className="text-sm text-red-600">
                      {errors.telefone.message}
                    </p>
                  )}
                </div>

                {/* CEP */}
                <div className="space-y-2">
                  <Label>CEP *</Label>
                  <Input
                    {...register("cep")}
                    placeholder="00000-000"
                    onChange={(e) => {
                      const masked = maskCEP(e.target.value);
                      e.target.value = masked;
                      setValue("cep", masked);
                    }}
                    maxLength={9}
                  />
                  {errors.cep && (
                    <p className="text-sm text-red-600">{errors.cep.message}</p>
                  )}
                </div>

                {/* Endereço */}
                <div className="space-y-2">
                  <Label>Rua / Endereço *</Label>
                  <Input {...register("endereco")} />
                  {errors.endereco && (
                    <p className="text-sm text-red-600">
                      {errors.endereco.message}
                    </p>
                  )}
                </div>

                {/* Número */}
                <div className="space-y-2">
                  <Label>Número *</Label>
                  <Input
                    {...register("numeroEndereco")}
                    placeholder="Nº"
                    onChange={(e) => {
                      e.target.value = removeMask(e.target.value);
                    }}
                  />
                  {errors.numeroEndereco && (
                    <p className="text-sm text-red-600">
                      {errors.numeroEndereco.message}
                    </p>
                  )}
                </div>

                {/* Cidade */}
                <div className="space-y-2 col-span-2">
                  <Label>Cidade *</Label>
                  <Input {...register("cidade")} />
                  {errors.cidade && (
                    <p className="text-sm text-red-600">
                      {errors.cidade.message}
                    </p>
                  )}
                </div>

                {/* Empresa */}
                <div className="space-y-2">
                  <Label>Empresa *</Label>
                  <Controller
                    name="empresaId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value ? String(field.value) : undefined}
                        onValueChange={(value) => field.onChange(Number(value))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma empresa" />
                        </SelectTrigger>
                        <SelectContent>
                          {empresas.map((e) => (
                            <SelectItem key={e.id} value={String(e.id)}>
                              {e.nomeFantasia || e.razaoSocial}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.empresaId && (
                    <p className="text-sm text-red-600">
                      {errors.empresaId.message}
                    </p>
                  )}
                </div>

                {/* Perfil */}
                <div className="space-y-2">
                  <Label>Perfil *</Label>
                  <Controller
                    name="perfil"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um perfil" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ADMIN">Administrador</SelectItem>
                          <SelectItem value="VENDEDOR">Vendedor</SelectItem>
                          <SelectItem value="VISUALIZADOR">
                            Visualizador
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.perfil && (
                    <p className="text-sm text-red-600">
                      {errors.perfil.message}
                    </p>
                  )}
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
      )}

      {/* Dialog de confirmação só renderiza se for ADMIN */}
      {isAdmin && (
        <ConfirmDialog
          open={deleteId !== null}
          onOpenChange={() => setDeleteId(null)}
          title="Excluir Usuário"
          description="Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita."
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
