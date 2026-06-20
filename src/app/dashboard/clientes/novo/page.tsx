"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { clienteService } from "@/services/cliente.service";
import { toast } from "sonner";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { ClienteCreateRequest } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const schema = z.object({
  nome: z.string().min(3, "Nome deve ter ao menos 3 caracteres"),
  tipoPessoa: z.enum(["F", "J", "CF", "CNI"]),
  cpfCnpj: z.string().min(11, "CPF/CNPJ inválido"),
  inscricaoEstadual: z.string().optional(),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  telefone: z
    .string()
    .min(10, "Telefone inválido")
    .optional()
    .or(z.literal("")),
  enderecoCompleto: z
    .string()
    .min(10, "Endereço deve ter ao menos 10 caracteres"),
  numeroEndereco: z.string().min(1, "Número do endereço é obrigatório"),
  bairro: z.string().min(3, "Bairro deve ter ao menos 3 caracteres"),
  cidade: z.string().min(3, "Cidade deve ter ao menos 3 caracteres"),
  estadoUF: z
    .string()
    .min(2, "UF deve ter 2 caracteres")
    .max(2, "UF deve ter 2 caracteres"),
  cep: z.string().min(8, "CEP deve ter ao menos 8 caracteres"),
});

type FormData = z.infer<typeof schema>;

// Funções de máscara
const maskCPF = (value: string): string => {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})/, "$1-$2")
    .replace(/(-\d{2})\d+?$/, "$1");
};

const maskCNPJ = (value: string): string => {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2")
    .replace(/(-\d{2})\d+?$/, "$1");
};

const maskCPFCNPJ = (value: string): string => {
  const numbers = value.replace(/\D/g, "");

  if (numbers.length <= 11) {
    return maskCPF(numbers);
  } else {
    return maskCNPJ(numbers);
  }
};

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

export default function NovoClientePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [tipoPessoa, setTipoPessoa] = useState<string>("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  // Criar cliente
  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      // Remover máscaras antes de enviar
      const payload = {
        ...data,
        cpfCnpj: removeMask(data.cpfCnpj),
        telefone: removeMask(data.telefone || ""),
        cep: removeMask(data.cep),
        numeroEndereco: removeMask(data.numeroEndereco),
        tipoPessoa: tipoPessoa as any,
      };

      console.log("📤 Enviando payload:", payload);

      await clienteService.create(payload as ClienteCreateRequest);
      toast.success("Cliente criado com sucesso!");
      router.push("/dashboard/clientes");
    } catch (err: any) {
      console.error("❌ Erro ao criar cliente:", err);
      toast.error(err.message || "Erro ao criar cliente");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Novo Cliente" description="Cadastre um novo cliente">
        <Link href="/dashboard/clientes">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </Link>
      </PageHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="text-base">Dados Pessoais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Nome *</Label>
                <Input
                  {...register("nome")}
                  error={errors.nome?.message}
                  placeholder="Nome completo"
                />
              </div>
              <div className="space-y-2">
                <Label>Tipo de Pessoa *</Label>
                <Select
                  value={tipoPessoa}
                  onValueChange={(value) => {
                    setTipoPessoa(value);
                    setValue("tipoPessoa", value as any);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="F">Pessoa Física</SelectItem>
                    <SelectItem value="J">Pessoa Jurídica</SelectItem>
                    <SelectItem value="CF">Consumidor Final</SelectItem>
                    <SelectItem value="CNI">
                      Consumidor Não Identificado
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.tipoPessoa && (
                  <p className="text-sm text-red-600">
                    {errors.tipoPessoa.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>CPF/CNPJ *</Label>
                <Input
                  {...register("cpfCnpj")}
                  placeholder={
                    tipoPessoa === "JURIDICA"
                      ? "00.000.000/0000-00"
                      : "000.000.000-00"
                  }
                  onChange={(e) => {
                    const masked = maskCPFCNPJ(e.target.value);
                    e.target.value = masked;
                    setValue("cpfCnpj", masked);
                  }}
                  maxLength={18}
                />
              </div>
              <div className="space-y-2">
                <Label>Inscrição Estadual</Label>
                <Input
                  {...register("inscricaoEstadual")}
                  placeholder="Inscrição Estadual"
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  {...register("email")}
                  type="email"
                  error={errors.email?.message}
                  placeholder="email@exemplo.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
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
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="text-base">Endereço</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label>Rua / Endereço</Label>
                  <Input
                    {...register("enderecoCompleto")}
                    placeholder="Rua, Avenida..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Número</Label>
                  <Input
                    {...register("numeroEndereco")}
                    placeholder="Nº"
                    onChange={(e) => {
                      e.target.value = removeMask(e.target.value);
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Bairro</Label>
                <Input {...register("bairro")} placeholder="Bairro" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Cidade</Label>
                  <Input {...register("cidade")} placeholder="Cidade" />
                </div>
                <div className="space-y-2">
                  <Label>UF</Label>
                  <Input
                    {...register("estadoUF")}
                    placeholder="SP"
                    maxLength={2}
                    onChange={(e) => {
                      e.target.value = e.target.value.toUpperCase();
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>CEP</Label>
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
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={loading} className="min-w-[160px]">
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Salvando...
              </span>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Salvar Cliente
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
