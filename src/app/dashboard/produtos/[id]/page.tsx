"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { produtoService } from "@/services/produto.service";
import { tipoProdutoService } from "@/services/tipo-produto.service";
import { ProdutoCreateRequest, TipoProduto } from "@/types";
import { toast } from "sonner";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

const schema = z.object({
  // Campos obrigatórios
  codigoProduto: z.string().min(1, "Código do produto é obrigatório"),
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  unidade: z.string().min(1, "Unidade é obrigatória"),
  precoVenda: z.coerce.number().min(0.01, "Preço deve ser maior que zero"),
  cfopPadrao: z.string(),
  ncm: z.string(),
  aliquotaIcmsPadrao: z.coerce.number().min(0).max(100).optional(),
  aliquotaPisPadrao: z.coerce.number().min(0).max(100).optional(),
  aliquotaCofinsPadrao: z.coerce.number().min(0).max(100).optional(),
  tipoProduto: z.string().min(1, "Tipo de produto é obrigatório"),

  // Campos opcionais
  descricao: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function ProdutoFormPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id === "novo" ? null : Number(params.id);
  const isEdit = id !== null && !isNaN(id);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [tipos, setTipos] = useState<TipoProduto[]>([]);
  //const [selectedTipo, setSelectedTipo] = useState<string>("");

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      precoVenda: 0,
      aliquotaIcmsPadrao: 0,
      aliquotaPisPadrao: 0,
      aliquotaCofinsPadrao: 0,
    },
  });

  // Carregar tipos de produtos
  useEffect(() => {
    async function loadTipos() {
      try {
        const data = await tipoProdutoService.findAll();
        setTipos(data.filter((t) => t.isAtivo)); // Apenas ativos
      } catch (err) {
        console.error("Erro ao carregar tipos:", err);
        toast.error("Erro ao carregar tipos de produto");
      }
    }
    loadTipos();
  }, []);

  // Carregar produto para edição
  useEffect(() => {
    if (isEdit) {
      produtoService
        .findById(id)
        .then((p) => {
          const formData = {
            nome: p.nome,
            descricao: p.descricao || "",
            codigoProduto: p.codigoProduto || "",
            ncm: p.ncm || "",
            cfopPadrao: p.cfopPadrao || "",
            unidade: p.unidade || "",
            precoVenda: p.precoVenda,
            tipoProduto: p.tipoProduto ? String(p.tipoProduto.id) : "",
            aliquotaIcmsPadrao: p.aliquotaIcmsPadrao || 0,
            aliquotaPisPadrao: p.aliquotaPisPadrao || 0,
            aliquotaCofinsPadrao: p.aliquotaCofinsPadrao || 0,
          };
          console.log(formData)
          reset(formData);
        })
        .catch((err) => {
          console.error("Erro ao carregar produto:", err);
          toast.error("Erro ao carregar produto");
        })
        .finally(() => setFetching(false));
    }
  }, [id, isEdit, reset]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      // Montar payload corretamente
      const payload: any = {
        codigoProduto: data.codigoProduto,
        nome: data.nome,
        unidade: data.unidade,
        precoVenda: data.precoVenda,
        tipoProduto: Number(data.tipoProduto), // Backend espera "tipoProduto" (ID)
      };

      if (data.descricao) {
        payload.descricao = data.descricao;
      }

      if (data.ncm && data.ncm.trim() !== "") {
        payload.ncm = data.ncm;
      }

      if (data.cfopPadrao && data.cfopPadrao.trim() !== "") {
        payload.cfopPadrao = data.cfopPadrao;
      }

      if (data.aliquotaIcmsPadrao && data.aliquotaIcmsPadrao > 0) {
        payload.aliquotaIcmsPadrao = data.aliquotaIcmsPadrao;
      }

      if (data.aliquotaPisPadrao && data.aliquotaPisPadrao > 0) {
        payload.aliquotaPisPadrao = data.aliquotaPisPadrao;
      }

      if (data.aliquotaCofinsPadrao && data.aliquotaCofinsPadrao > 0) {
        payload.aliquotaCofinsPadrao = data.aliquotaCofinsPadrao;
      }

      console.log("📤 Enviando payload:", payload);

      if (isEdit) {
        await produtoService.update(id, payload);
        toast.success("Produto atualizado com sucesso!");
      } else {
        await produtoService.create(payload);
        toast.success("Produto criado com sucesso!");
      }

      router.push("/dashboard/produtos");
    } catch (err: any) {
      console.error("❌ Erro ao salvar produto:", err);

      if (err.status === 400) {
        toast.error(err.message || "Dados inválidos");
      } else if (err.status === 403) {
        toast.error("Você não tem permissão para esta ação");
      } else {
        toast.error(err.message || "Erro ao salvar produto");
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[400px] rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={isEdit ? "Editar Produto" : "Novo Produto"}
        description={isEdit ? "Atualize os dados do produto" : "Cadastre um novo produto"}
      >
        <Link href="/dashboard/produtos">
          <Button variant="outline"><ArrowLeft className="h-4 w-4 mr-2" />Voltar</Button>
        </Link>
      </PageHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="border-0 shadow-md">
          <CardHeader><CardTitle className="text-base">Dados do Produto</CardTitle></CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Nome *</Label>
                <Input {...register("nome")} error={errors.nome?.message} placeholder="Nome do produto" />
              </div>
              <div className="space-y-2">
                <Label>Código do Produto</Label>
                <Input {...register("codigoProduto")} placeholder="EAN/GTIN" />
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Input {...register("descricao")} placeholder="Descrição" />
              </div>
              <div className="space-y-2">
                <Label>Tipo de Produto</Label>
                <Controller
                  name="tipoProduto"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value?.toString()}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        {tipos.map((t) => (
                          <SelectItem key={t.id} value={String(t.id)}>
                            {t.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />

                {errors.tipoProduto && (
                  <p className="text-sm text-red-600">
                    {errors.tipoProduto.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>NCM</Label>
                <Input {...register("ncm")} placeholder="00000000" />
              </div>
              <div className="space-y-2">
                <Label>CFOP</Label>
                <Input {...register("cfopPadrao")} placeholder="5102" />
              </div>
              <div className="space-y-2">
                <Label>Unidade *</Label>
                <Controller
                  name="unidade"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a unidade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UN">Unidade (UN)</SelectItem>
                        <SelectItem value="PC">Peça (PC)</SelectItem>
                        <SelectItem value="KG">Quilograma (KG)</SelectItem>
                        <SelectItem value="L">Litro (L)</SelectItem>
                        <SelectItem value="mL">Mililitro (mL)</SelectItem>
                        <SelectItem value="M">Metro (M)</SelectItem>
                        <SelectItem value="CX">Caixa (CX)</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.unidade && (
                  <p className="text-sm text-red-600">
                    {errors.unidade.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Valor Venda *</Label>
                <Input {...register("precoVenda")} type="number" step="0.01" error={errors.precoVenda?.message} placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label>Aliquota ICMS *</Label>
                <Input {...register("aliquotaIcmsPadrao")} type="number" step="0.01" error={errors.aliquotaIcmsPadrao?.message} placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label>Aliquota PIS *</Label>
                <Input {...register("aliquotaPisPadrao")} type="number" step="0.01" error={errors.aliquotaPisPadrao?.message} placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label>Aliquota Cofins *</Label>
                <Input {...register("aliquotaCofinsPadrao")} type="number" step="0.01" error={errors.aliquotaCofinsPadrao?.message} placeholder="0.00" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={loading} className="min-w-[160px]">
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Salvando...
              </span>
            ) : (
              <><Save className="h-4 w-4 mr-2" />{isEdit ? "Atualizar" : "Salvar"}</>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
