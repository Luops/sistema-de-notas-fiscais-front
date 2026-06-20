"use client";

import React, { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText,
  Users,
  Package,
  TrendingUp,
  CheckCircle,
  XCircle,
  Activity,
  Calendar,
} from "lucide-react";
import { notaService } from "@/services/nota.service";
import { clienteService } from "@/services/cliente.service";
import { produtoService } from "@/services/produto.service";
import { nfeService } from "@/services/nfe.service";
import { NotaFiscal, NFeStatusServico, NotaListResponseDTO } from "@/types";
import {
  formatCurrency,
  formatDate,
  getStatusColor,
  getStatusLabel,
} from "@/lib/utils";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
  ComposedChart,
} from "recharts";
import {
  format,
  subDays,
  startOfDay,
  endOfDay,
  isWithinInterval,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
} from "date-fns";
import { ptBR } from "date-fns/locale";

type RangeType = "7days" | "15days" | "30days" | "90days" | "1year";
type StatusFilter =
  | "TODOS"
  | "RASCUNHO"
  | "EMITIDA"
  | "CANCELADA"
  | "REJEITADA"
  | "PAGA_SEM_NOTA"
  | "AGUARDANDO_EMISSAO"
  | "ERRO";
type DateType = "emissao" | "criacao" | "cancelada";
type GroupByType = "dia" | "semana" | "mes" | "ano";

interface ChartDataPoint {
  data: string;
  quantidade: number;
  valorTotal: number;
}

export default function DashboardPage() {
  const [notas, setNotas] = useState<NotaListResponseDTO[]>([]);
  const [totalClientes, setTotalClientes] = useState(0);
  const [totalProdutos, setTotalProdutos] = useState(0);
  const [sefazStatus, setSefazStatus] = useState<NFeStatusServico | null>(null);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [rangeType, setRangeType] = useState<RangeType>("30days");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("TODOS");
  const [dateType, setDateType] = useState<DateType>("criacao");
  const [groupBy, setGroupBy] = useState<GroupByType>("dia");

  useEffect(() => {
    async function loadData() {
      try {
        const [notasData, clientesData, produtosData] =
          await Promise.allSettled([
            notaService.findByFilters(rangeType, statusFilter, dateType),
            clienteService.findAll(),
            produtoService.findAll(),
          ]);

        if (notasData.status === "fulfilled")
          setNotas(notasData.value.data || []);
        if (clientesData.status === "fulfilled")
          setTotalClientes(clientesData.value.length);
        if (produtosData.status === "fulfilled")
          setTotalProdutos(produtosData.value.length);

        try {
          const status = await nfeService.statusServico();
          setSefazStatus(status);
        } catch {
          // SEFAZ may be unavailable
        }
      } catch {
        // Silently handle
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [rangeType, statusFilter, dateType]);

  function parseDate(date: string | null | undefined): Date | null {
    if (!date) return null;

    // formato: DD-MM-YYYY HH-mm-ss
    if (typeof date === "string" && date.includes("-") && date.includes(" ")) {
      const [dataPart, timePart] = date.split(" ");
      const [dia, mes, ano] = dataPart.split("-").map(Number);

      if (!timePart) return new Date(ano, mes - 1, dia);

      const [hora, min, seg] = timePart.split("-").map(Number);
      const d = new Date(ano, mes - 1, dia, hora || 0, min || 0, seg || 0);

      if (!isNaN(d.getTime())) return d;
    }

    // fallback padrão JS (ISO, etc)
    const parsed = new Date(date);
    if (!isNaN(parsed.getTime())) return parsed;

    return null;
  }

  //Função para agrupar por período
  const getGroupKey = (date: Date, groupBy: GroupByType): string => {
    switch (groupBy) {
      case "dia":
        return format(date, "dd/MM/yyyy");
      case "semana":
        const inicioSemana = startOfWeek(date, { locale: ptBR });
        const fimSemana = endOfWeek(date, { locale: ptBR });
        return `${format(inicioSemana, "dd/MM")} - ${format(fimSemana, "dd/MM/yyyy")}`;
      case "mes":
        return format(date, "MMM/yyyy", { locale: ptBR });
      case "ano":
        return format(date, "yyyy");
      default:
        return format(date, "dd/MM/yyyy");
    }
  };

  // Gráfico com agrupamento
  const chartData = useMemo(() => {
    if (!Array.isArray(notas) || notas.length === 0) return [];

    const dataMap = new Map<string, ChartDataPoint>();

    notas.forEach((nota) => {
      let dataReferencia: Date | null = null;

      if (dateType === "emissao") {
        dataReferencia = parseDate(nota.dataEmissao);
      }

      if (!dataReferencia && dateType === "criacao") {
        dataReferencia = parseDate(nota.createdAt);
      }

      if (!dataReferencia && dateType === "cancelada") {
        dataReferencia = parseDate((nota as any).dataCancelamento);
      }

      if (!dataReferencia) {
        dataReferencia =
          parseDate(nota.createdAt) || parseDate(nota.dataEmissao) || null;
      }

      if (!dataReferencia || isNaN(dataReferencia.getTime())) {
        return;
      }

      // Usar agrupamento selecionado
      const dataKey = getGroupKey(dataReferencia, groupBy);

      const existing = dataMap.get(dataKey) || {
        data: dataKey,
        quantidade: 0,
        valorTotal: 0,
      };

      dataMap.set(dataKey, {
        data: dataKey,
        quantidade: existing.quantidade + 1,
        valorTotal: existing.valorTotal + (nota.valorTotal || 0),
      });
    });

    // Ordenar baseado no tipo de agrupamento
    return Array.from(dataMap.values()).sort((a, b) => {
      if (groupBy === "dia") {
        const [diaA, mesA, anoA] = a.data.split("/").map(Number);
        const [diaB, mesB, anoB] = b.data.split("/").map(Number);
        return (
          new Date(anoA, mesA - 1, diaA).getTime() -
          new Date(anoB, mesB - 1, diaB).getTime()
        );
      } else if (groupBy === "semana") {
        // Ordenar por data inicial da semana
        const inicioA = a.data.split(" - ")[0];
        const inicioB = b.data.split(" - ")[0];
        const [diaA, mesA] = inicioA.split("/").map(Number);
        const [diaB, mesB] = inicioB.split("/").map(Number);
        return (
          new Date(2024, mesA - 1, diaA).getTime() -
          new Date(2024, mesB - 1, diaB).getTime()
        );
      } else if (groupBy === "mes") {
        // Ordenar por mês/ano
        const [mesA, anoA] = a.data.split("/");
        const [mesB, anoB] = b.data.split("/");
        const mesesPtBr = [
          "jan",
          "fev",
          "mar",
          "abr",
          "mai",
          "jun",
          "jul",
          "ago",
          "set",
          "out",
          "nov",
          "dez",
        ];
        const mesNumA = mesesPtBr.indexOf(mesA.toLowerCase()) + 1;
        const mesNumB = mesesPtBr.indexOf(mesB.toLowerCase()) + 1;
        return (
          new Date(Number(anoA), mesNumA - 1).getTime() -
          new Date(Number(anoB), mesNumB - 1).getTime()
        );
      } else {
        // Ordenar por ano
        return Number(a.data) - Number(b.data);
      }
    });
  }, [notas, dateType, groupBy]); // ✅ Adicionar groupBy

  const notasSafe = Array.isArray(notas) ? notas : [];
  const totalEmitidas = notasSafe.filter((n) => n.status === "EMITIDA").length;
  const totalRascunhos = notasSafe.filter(
    (n) => n.status === "RASCUNHO",
  ).length;
  const totalCanceladas = notasSafe.filter(
    (n) => n.status === "CANCELADA",
  ).length;
  const totalReceita = notasSafe.reduce(
    (acc, n) => acc + (n.valorTotal || 0),
    0,
  );

  const statCards = [
    {
      title: "Notas Emitidas",
      value: totalEmitidas,
      icon: FileText,
      color: "from-emerald-500 to-teal-600",
      change: "+12%",
    },
    {
      title: "Rascunhos",
      value: totalRascunhos,
      icon: Activity,
      color: "from-amber-500 to-orange-600",
      change: "pendentes",
    },
    {
      title: "Canceladas",
      value: totalCanceladas,
      icon: XCircle,
      color: "from-red-500 to-rose-600",
      change: "canceladas",
    },
    {
      title: "Clientes",
      value: totalClientes,
      icon: Users,
      color: "from-indigo-500 to-violet-600",
      change: "ativos",
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-[130px] rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6">
          <Skeleton className="h-[450px] rounded-xl" />
          <Skeleton className="h-[350px] rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* SEFAZ Status */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-500">Status SEFAZ:</span>
        {sefazStatus ? (
          <Badge variant="success" className="flex items-center gap-1">
            <CheckCircle className="h-3 w-3" />
            Online
          </Badge>
        ) : (
          <Badge variant="destructive" className="flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            Indisponível
          </Badge>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card
            key={stat.title}
            className="overflow-hidden border-0 shadow-md hover:shadow-lg transition-shadow"
          >
            <CardContent className="p-0">
              <div className="flex items-center gap-4 p-5">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-lg`}
                >
                  <stat.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {stat.title}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {stat.value}
                    </p>
                    <span className="text-xs text-slate-400">
                      {stat.change}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Card */}
      <Card className="border-0 shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/70">Receita Total (Emitidas)</p>
              <p className="text-3xl font-bold mt-1">
                {formatCurrency(totalReceita)}
              </p>
            </div>
            <TrendingUp className="h-10 w-10 text-white/30" />
          </div>
        </div>
      </Card>

      {/* Gráfico Principal com Filtros */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <div className="flex flex-col gap-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Análise de Notas Fiscais
            </CardTitle>

            <div className="space-y-3">
              {/* Período e Agrupamento */}
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600 font-medium">
                    Período:
                  </span>
                  <Select
                    value={rangeType}
                    onValueChange={(value) => setRangeType(value as RangeType)}
                  >
                    <SelectTrigger className="w-[160px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7days">Últimos 7 dias</SelectItem>
                      <SelectItem value="15days">Últimos 15 dias</SelectItem>
                      <SelectItem value="30days">Últimos 30 dias</SelectItem>
                      <SelectItem value="90days">Últimos 90 dias</SelectItem>
                      <SelectItem value="1year">Último ano</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600 font-medium">
                    Agrupar por:
                  </span>
                  <Select
                    value={groupBy}
                    onValueChange={(value) => setGroupBy(value as GroupByType)}
                  >
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dia">Dia</SelectItem>
                      <SelectItem value="semana">Semana</SelectItem>
                      <SelectItem value="mes">Mês</SelectItem>
                      <SelectItem value="ano">Ano</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Filtros de Status e Data */}
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600 font-medium">
                    Status:
                  </span>
                  <Select
                    value={statusFilter}
                    onValueChange={(value) =>
                      setStatusFilter(value as StatusFilter)
                    }
                  >
                    <SelectTrigger className="w-[160px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TODOS">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-slate-400"></div>
                          Todos
                        </div>
                      </SelectItem>
                      <SelectItem value="EMITIDA">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          Emitidas
                        </div>
                      </SelectItem>
                      <SelectItem value="PAGA_SEM_NOTA">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                          Pagas (sem NF-e)
                        </div>
                      </SelectItem>
                      <SelectItem value="RASCUNHO">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                          Rascunhos
                        </div>
                      </SelectItem>
                      <SelectItem value="CANCELADA">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-red-500"></div>
                          Canceladas
                        </div>
                      </SelectItem>
                      <SelectItem value="REJEITADA">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                          Rejeitadas
                        </div>
                      </SelectItem>
                      <SelectItem value="AGUARDANDO_EMISSAO">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                          Aguardando Emissão
                        </div>
                      </SelectItem>
                      <SelectItem value="ERRO">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-black"></div>
                          Erros
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600 font-medium">
                    Considerar data:
                  </span>
                  <Select
                    value={dateType}
                    onValueChange={(value) => setDateType(value as DateType)}
                  >
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="criacao">Criação</SelectItem>
                      <SelectItem value="emissao">Emissão</SelectItem>
                      <SelectItem value="cancelada">Cancelamento</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <>
              {/* Resumo do Período */}
              <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Total de Notas</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {notas.length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Valor Total</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(
                      notas.reduce((acc, n) => acc + (n.valorTotal || 0), 0),
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Ticket Médio</p>
                  <p className="text-2xl font-bold text-indigo-600">
                    {formatCurrency(
                      chartData.length > 0
                        ? notas.reduce(
                            (acc, n) => acc + (n.valorTotal || 0),
                            0,
                          ) / notas.length
                        : 0,
                    )}
                  </p>
                </div>
              </div>

              {/* Gráfico Combinado */}
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="data"
                      stroke="#94a3b8"
                      fontSize={11}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis
                      yAxisId="left"
                      stroke="#94a3b8"
                      fontSize={12}
                      label={{
                        value: "Quantidade",
                        angle: -90,
                        position: "insideLeft",
                        style: { fontSize: 12, fill: "#94a3b8" },
                      }}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke="#94a3b8"
                      fontSize={12}
                      tickFormatter={(value) =>
                        `R$ ${(value / 1000).toFixed(0)}k`
                      }
                      label={{
                        value: "Valor (R$)",
                        angle: 90,
                        position: "insideRight",
                        style: { fontSize: 12, fill: "#94a3b8" },
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                      formatter={(value: any, name: string) => {
                        if (name === "Valor Total") {
                          return [formatCurrency(value), name];
                        }
                        return [value, name];
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "12px", paddingTop: "20px" }}
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="quantidade"
                      fill="#6366f1"
                      name="Quantidade"
                      radius={[6, 6, 0, 0]}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="valorTotal"
                      stroke="#10b981"
                      strokeWidth={3}
                      name="Valor Total"
                      dot={{ fill: "#10b981", r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className="text-center py-20 text-slate-400">
              <Activity className="h-16 w-16 mx-auto mb-4 opacity-20" />
              <p>Nenhuma nota encontrada no período selecionado</p>
              <p className="text-sm mt-2">
                Tente alterar o período, tipo de data ou filtro de status
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Notes */}
      <Card className="border-0 shadow-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Últimas Notas</CardTitle>
          <Link
            href="/dashboard/notas"
            className="text-xs text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Ver todas →
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nº</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.isArray(notas) &&
                notas.slice(0, 5).map((nota) => (
                  <TableRow key={nota.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/dashboard/notas/${nota.id}`}
                        className="hover:text-indigo-600"
                      >
                        {nota.numero || `#${nota.id}`}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {formatDate(nota.data)}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(nota.status)}>
                        {getStatusLabel(nota.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(nota.valorTotal)}
                    </TableCell>
                  </TableRow>
                ))}
              {notas.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center text-slate-400 py-8"
                  >
                    Nenhuma nota encontrada
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
