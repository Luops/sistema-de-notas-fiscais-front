"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { clienteService } from "@/services/cliente.service";
import { toast } from "sonner";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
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

export default function EditClientePage() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    async function load() {
      try {
        const { data } = await clienteService.findById(id);
        const mapTipoPessoa = (tipo: string) => {
          switch (tipo) {
            case "Pessoa Física":
              return "F";
            case "Pessoa Jurídica":
              return "J";
            case "Consumidor Final":
              return "CF";
            case "Consumidor Não Identificado":
              return "CNI";
            default:
              return tipo;
          }
        };
        reset({
          nome: data.nome,
          cpfCnpj: maskCPFCNPJ(data.cpfCnpj),
          inscricaoEstadual: data.inscricaoEstadual || "",
          email: data.email || "",
          telefone: maskPhone(data.telefone || ""),
          enderecoCompleto: data.enderecoCompleto,
          numeroEndereco: data.numeroEndereco,
          bairro: data.bairro,
          cidade: data.cidade,
          estadoUF: data.estadoUF,
          cep: maskCEP(data.cep),
          tipoPessoa: mapTipoPessoa(data.tipoPessoa) as any,
        });
        console.log(data.tipoPessoa);
        setFetching(false);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Erro ao carregar cliente");
        router.push("/dashboard/clientes");
      } finally {
        setFetching(false);
      }
    }
    load();
  }, [id, reset]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await clienteService.update(id, {
        ...data,
        cpfCnpj: removeMask(data.cpfCnpj),
        telefone: removeMask(data.telefone || ""),
        cep: removeMask(data.cep),
        numeroEndereco: removeMask(data.numeroEndereco),
        tipoPessoa: data.tipoPessoa as any,
      });
      toast.success("Cliente atualizado com sucesso!");
      router.push("/dashboard/clientes");
    } catch {
      toast.error("Erro ao atualizar cliente");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-[400px] rounded-xl" />
          <Skeleton className="h-[400px] rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Editar Cliente"
        description="Atualize os dados do cliente"
      >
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
                <Input {...register("nome")} error={errors.nome?.message} />
              </div>
              <div className="space-y-2">
                <Label>Tipo de Pessoa *</Label>
                <Controller
                  name="tipoPessoa"
                  control={control}
                  render={({ field }) => (
                    <Select
                      onValueChange={(value) => field.onChange(value)}
                      value={field.value}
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
                  )}
                />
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
                  error={errors.cpfCnpj?.message}
                />
              </div>
              <div className="space-y-2">
                <Label>Inscrição Estadual</Label>
                <Input {...register("inscricaoEstadual")} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  {...register("email")}
                  type="email"
                  error={errors.email?.message}
                />
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input {...register("telefone")} />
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
                  <Label>Endereço / Rua</Label>
                  <Input {...register("enderecoCompleto")} />
                </div>
                <div className="space-y-2">
                  <Label>Número</Label>
                  <Input {...register("numeroEndereco")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Bairro</Label>
                <Input {...register("bairro")} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Cidade</Label>
                  <Input {...register("cidade")} />
                </div>
                <div className="space-y-2">
                  <Label>UF</Label>
                  <Input {...register("estadoUF")} maxLength={2} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>CEP</Label>
                  <Input {...register("cep")} />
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
                Atualizar Cliente
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
