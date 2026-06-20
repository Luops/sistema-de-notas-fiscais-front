"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { clienteService } from "@/services/cliente.service";
import { toast } from "sonner";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { Cliente } from "@/types";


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


export default function ViewClientePage() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const [fetching, setFetching] = useState(true);
  const [cliente, setCliente] = useState<Cliente | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await clienteService.findById(id);
        setCliente({
          ...data,
          cpfCnpj: maskCPFCNPJ(data.cpfCnpj),
          telefone: maskPhone(data.telefone || 0),
          inscricaoEstadual:
            data.inscricaoEstadual || "Sem inscrição ou não informada",
          numeroEndereco: data.numeroEndereco || 0,
          enderecoCompleto: data.enderecoCompleto || "",
          bairro: data.bairro || "",
          cidade: data.cidade || "",
          estadoUF: data.estadoUF || "",
          cep: data.cep || "",
        });

        console.log(data);
        setFetching(false);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Erro ao carregar cliente");
        router.push("/dashboard/clientes");
      } finally {
        setFetching(false);
      }
    }
    load();
  }, [id]);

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
        title="Visualizar o Cliente"
        description="Visualize os dados do cliente"
      >
        <Link href="/dashboard/clientes">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-base">Dados Pessoais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                {cliente?.nome}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Tipo de Pessoa</Label>
              <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                {cliente?.tipoPessoa}
              </p>
            </div>
            <div className="space-y-2">
              <Label>CPF/CNPJ</Label>
              <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                {maskCPFCNPJ(cliente?.cpfCnpj || "")}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Inscrição Estadual</Label>
              <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                {cliente?.inscricaoEstadual}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                {cliente?.email}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Telefone</Label>
              <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                {maskPhone(cliente?.telefone || "")}
              </p>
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
                <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                  {cliente?.enderecoCompleto}
                </p>
              </div>
              <div className="space-y-2">
                <Label>Número</Label>
                <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                  {cliente?.numeroEndereco}
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Bairro</Label>
              <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                {cliente?.bairro}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cidade</Label>
                <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                  {cliente?.cidade}
                </p>
              </div>
              <div className="space-y-2">
                <Label>UF</Label>
                <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                  {cliente?.estadoUF}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>CEP</Label>
                <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                  {maskCEP(cliente?.cep || "")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex justify-end">
        <Link href={`/dashboard/clientes/${id}`}>
          <Button>
            <Save className="h-4 w-4 mr-2" />
            Editar
          </Button>
        </Link>
      </div>
    </div>
  );
}
