"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { nfeService } from "@/services/nfe.service";
import { NFeStatusServico } from "@/types";
import {
  Wifi, WifiOff, RefreshCw, Server, Shield, Clock,
} from "lucide-react";

export default function NFePage() {
  const [status, setStatus] = useState<NFeStatusServico | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStatus = async () => {
    try {
      const data = await nfeService.statusServico();
      setStatus(data);
    } catch {
      setStatus(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadStatus(); }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadStatus();
  };

  const isOnline = !!status;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="NF-e / SEFAZ" description="Status do serviço de autorização de NF-e">
        <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
          Atualizar
        </Button>
      </PageHeader>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-[200px] rounded-xl" />
          <Skeleton className="h-[200px] rounded-xl" />
        </div>
      ) : (
        <>
          {/* Status Card */}
          <Card className={`border-0 shadow-md overflow-hidden ${isOnline ? "bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30" : "bg-gradient-to-br from-rose-50 to-red-50 dark:from-rose-950/30 dark:to-red-950/30"}`}>
            <CardContent className="p-8">
              <div className="flex items-center gap-6">
                <div className={`flex h-20 w-20 items-center justify-center rounded-2xl ${isOnline ? "bg-emerald-500" : "bg-rose-500"} text-white shadow-lg`}>
                  {isOnline ? <Wifi className="h-10 w-10" /> : <WifiOff className="h-10 w-10" />}
                </div>
                <div>
                  <h2 className={`text-2xl font-bold ${isOnline ? "text-emerald-800 dark:text-emerald-300" : "text-rose-800 dark:text-rose-300"}`}>
                    {isOnline ? "SEFAZ Online" : "SEFAZ Indisponível"}
                  </h2>
                  <p className={`text-sm mt-1 ${isOnline ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                    {isOnline
                      ? "O serviço de autorização está funcionando normalmente"
                      : "O serviço de autorização está temporariamente indisponível"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Details */}
          {status && (
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="border-0 shadow-md">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600">
                    <Server className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase font-medium">Status</p>
                    <p className="font-medium text-slate-900 dark:text-white">{status.status}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-md">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-900/30 text-amber-600">
                    <Shield className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase font-medium">Ambiente</p>
                    <p className="font-medium text-slate-900 dark:text-white">{status.ambiente}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-md">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 dark:bg-violet-900/30 text-violet-600">
                    <Clock className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase font-medium">Motivo</p>
                    <p className="font-medium text-slate-900 dark:text-white text-sm">{status.motivo}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Info */}
          <Card className="border-0 shadow-md">
            <CardHeader><CardTitle className="text-base">Informações</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <p>• A emissão de NF-e depende do serviço SEFAZ estar online.</p>
              <p>• Notas salvas como rascunho podem ser emitidas posteriormente.</p>
              <p>• O cancelamento de uma NF-e deve ser feito em até 24 horas.</p>
              <p>• O DANFE pode ser baixado após a emissão da nota.</p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
