"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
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
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { notaService } from "@/services/nota.service";
import { nfeService } from "@/services/nfe.service";
import { NotaFiscal } from "@/types";
import {
  formatCurrency,
  formatDateTime,
  getStatusColor,
  getStatusLabel,
} from "@/lib/utils";
import { toast } from "sonner";
import { ArrowLeft, Send, FileDown, Copy } from "lucide-react";

export default function NotaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const [nota, setNota] = useState<NotaFiscal | null>(null);
  const [loading, setLoading] = useState(true);

  // Busca a nota fiscal ao carregar a página
  useEffect(() => {
    notaService
      .findById(id)
      .then(setNota)
      .catch(() => toast.error("Erro ao carregar nota"))
      .finally(() => setLoading(false));
  }, [id]);
  console.log("Nota:", nota);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[200px] rounded-xl" />
        <Skeleton className="h-[300px] rounded-xl" />
      </div>
    );
  }

  if (!nota) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500">Nota não encontrada</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/dashboard/notas")}
        >
          Voltar
        </Button>
      </div>
    );
  }

  /*const totalImpostos = (nota.itens || []).reduce(
    (acc, i) =>
      acc + (i.valorCofins || 0) + (i.valorPis || 0) + (i.valorIcms || 0),
    0,
  );*/

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`Nota ${nota.numero || `#${nota.id}`}`}
        description={`Detalhes da nota fiscal`}
      >
        <div className="flex gap-2">
          {nota.status === "EMITIDA" && (
            <Button
              variant="outline"
              onClick={() =>
                window.open(nfeService.getVisualizarDanfeUrl(nota.id), "_blank")
              }
            >
              <FileDown className="h-4 w-4 mr-2" />
              DANFE
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/notas")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </div>
      </PageHeader>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-0 shadow-md">
          <CardContent className="p-5">
            <p className="text-xs text-slate-400 uppercase font-medium mb-2">
              Status
            </p>
            <Badge
              className={`${getStatusColor(nota.status)} text-sm px-3 py-1`}
              variant="outline"
            >
              {getStatusLabel(nota.status)}
            </Badge>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="p-5">
            <p className="text-xs text-slate-400 uppercase font-medium mb-2">
              Valor Total
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(nota.valorTotal)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="p-5">
            <p className="text-xs text-slate-400 uppercase font-medium mb-2">
              Data
            </p>
            <p className="text-lg font-medium">
              {nota.dataEmissao
                ? formatDateTime(nota.dataEmissao)
                : nota.dataEmissao
                  ? formatDateTime(nota.dataEmissao)
                  : "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Chave de Acesso */}
      {nota.chaveAcesso && (
        <Card className="border-0 shadow-md bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 uppercase font-medium mb-1">
                  Chave de Acesso
                </p>
                <p className="font-mono text-xs break-all">
                  {nota.chaveAcesso}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  navigator.clipboard.writeText(nota.chaveAcesso!);
                  toast.success("Copiado!");
                }}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            {nota.protocoloAutorizacao && (
              <div className="mt-3">
                <p className="text-xs text-slate-400 uppercase font-medium mb-1">
                  Protocolo
                </p>
                <p className="font-mono text-sm">{nota.protocoloAutorizacao}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Client & Company */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-base">Empresa</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{nota.empresa?.nomeFantasia}</p>
            {nota.empresa?.cnpj && (
              <p className="text-sm text-slate-500 mt-1">
                CNPJ: {nota.empresa.cnpj}
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-base">Cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">
              {nota.cliente?.nome || `ID: ${nota.clienteId}`}
            </p>
            {nota.cliente?.cpfCnpj && (
              <p className="text-sm text-slate-500 mt-1">
                CPF/CNPJ: {nota.cliente.cpfCnpj}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Items */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-base">
            Itens ({nota.itens?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>Qtd.</TableHead>
                  <TableHead>Valor Unit.</TableHead>
                  <TableHead>Valor com impostos</TableHead>
                  <TableHead>ICMS</TableHead>
                  <TableHead>PIS</TableHead>
                  <TableHead>COFINS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(nota.itens || []).map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium min-w-[300px]">
                      <div className="max-w-[300px]">
                        <p
                          className="truncate"
                          title={
                            item.produto?.nome ||
                            item.descricaoProduto ||
                            `Produto #${item.produtoId}`
                          }
                        >
                          {item.produto?.nome ||
                            item.descricaoProduto ||
                            `Produto #${item.produtoId}`}
                        </p>
                        {item.codigoProduto && (
                          <p className="text-xs text-slate-500">
                            Cód: {item.codigoProduto}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{item.quantidade}</TableCell>
                    <TableCell>{formatCurrency(item.precoUnitario)}</TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(item.valorTotalItem)}
                    </TableCell>
                    <TableCell className="text-xs">
                      {item.aliquotaIcms ? `${item.aliquotaIcms}%` : "—"}(
                      {formatCurrency(item.valorIcms)})
                    </TableCell>
                    <TableCell className="text-xs">
                      {item.aliquotaPis ? `${item.aliquotaPis}%` : "—"}(
                      {formatCurrency(item.valorPis)})
                    </TableCell>
                    <TableCell className="text-xs">
                      {item.aliquotaCofins ? `${item.aliquotaCofins}%` : "—"}(
                      {formatCurrency(item.valorCofins)})
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 flex justify-end gap-6 text-sm">
            <div>
              <span className="text-slate-500">Impostos: </span>
              <span className="font-medium">
                {formatCurrency(nota.valorImpostosTotal || 0)}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Total: </span>
              <span className="text-lg font-bold text-indigo-600">
                {formatCurrency(nota.valorTotal)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
