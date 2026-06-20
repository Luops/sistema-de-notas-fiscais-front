"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { usuarioService } from "@/services/usuario.service";
import { toast } from "sonner";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { Usuario } from "@/types";
import { set } from "zod";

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

export default function ViewUsuarioPage() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const [fetching, setFetching] = useState(true);
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await usuarioService.findById(id);
        setUsuario({
          ...data,
          nome: data.nome || "Sem nome",
          email: data.email || "Sem email",
          telefone: maskPhone(data.telefone || 0),
          cidade: data.cidade || "Sem cidade",
          endereco: data.endereco || "Sem endereço",
          cep: data.cep || "Sem CEP",
          numeroEndereco: data.numeroEndereco || 0,
          perfil: data.empresas?.[0]?.perfil || "Sem perfil",
          empresas: data.empresas || [],
        });

        console.log(data);
        setFetching(false);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Erro ao carregar usuário");
        router.push("/dashboard/usuarios");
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
        title="Visualizar o Usuário"
        description="Visualize os dados do usuário"
      >
        <Link href="/dashboard/usuarios">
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
                {usuario?.nome}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                {usuario?.email}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Telefone</Label>
              <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                {maskPhone(usuario?.telefone || "")}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Perfil</Label>
              <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                {usuario?.perfil}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Empresa</Label>
              <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                {usuario?.empresas?.[0]?.nomeFantasia || undefined}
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
                  {usuario?.endereco}
                </p>
              </div>
              <div className="col-span-1 space-y-2 gap-4">
                <div className="space-y-2">
                  <Label>CEP</Label>
                  <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                    {maskCEP(usuario?.cep || "")}
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Número</Label>
                <p className="border-[1px] rounded-md px-4 py-1 border-slate-500">
                  {usuario?.numeroEndereco}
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
