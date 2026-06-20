import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatCPFCNPJ(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 11) {
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  }
  return digits.replace(
    /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
    "$1.$2.$3/$4-$5",
  );
}

export function formatDate(date: string | Date): string {
  const parsed = parseBackendDate(date);
  if (!parsed) return "—";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsed);
}

export function formatDateTime(date: string | Date): string {
  const parsed = parseBackendDate(date);
  if (!parsed) return "—";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function parseBackendDate(date: string | Date): Date | null {
  if (!date) return null;

  if (date instanceof Date) return date;

  if (typeof date === "string") {
    // formato: DD-MM-YYYY HH:mm:ss
    if (date.includes("-") && date.includes(" ")) {
      const [dataPart, timePart] = date.split(" ");

      const [dia, mes, ano] = dataPart.split("-").map(Number);
      const [hora, min, seg] = timePart.split(":").map(Number);

      const d = new Date(ano, mes - 1, dia, hora || 0, min || 0, seg || 0);

      if (!isNaN(d.getTime())) return d;
    }
  }

  return null;
}

export const getStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    RASCUNHO: "Rascunho",
    EMITIDA: "Emitida",
    CANCELADA: "Cancelada",
    REJEITADA: "Rejeitada",
    PAGA_SEM_NOTA: "Paga sem NF-e",
    AGUARDANDO_EMISSAO: "Aguardando Emissão",
    ERRO: "Erro",
  };
  return labels[status] || status;
};

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    RASCUNHO: "bg-amber-500 !text-white border-amber-300",
    EMITIDA: "bg-green-500 !text-white border-green-300",
    CANCELADA: "bg-red-500 !text-white border-red-300",
    REJEITADA: "bg-orange-500 !text-white border-orange-300",
    PAGA_SEM_NOTA: "bg-blue-500 !text-white border-blue-300",
    AGUARDANDO_EMISSAO: "bg-yellow-500 !text-white border-yellow-300",
    ERRO: "bg-black !text-white border-gray-300",
  };
  return colors[status] || "bg-slate-100 text-slate-700 border-slate-300";
};
