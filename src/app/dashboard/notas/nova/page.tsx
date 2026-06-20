"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { produtoService } from "@/services/produto.service";
import { clienteService } from "@/services/cliente.service";
import { notaService } from "@/services/nota.service";
import { ItemPDV, Produto, Cliente } from "@/types";
import { toast } from "sonner";
import {
  ShoppingCart,
  Search,
  Trash2,
  Plus,
  Minus,
  X,
  DollarSign,
  CheckCircle2,
  Barcode,
  User,
  Send,
  Save,
  ArrowLeft,
  FileSearch,
} from "lucide-react";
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
import { useAuth } from "@/contexts/auth-context";
import { Textarea } from "@/components/ui/textarea";

export default function PDVPage() {
  const { user } = useAuth();

  // Estados
  const [itens, setItens] = useState<ItemPDV[]>([]);
  const [codigoBusca, setCodigoBusca] = useState("");
  const [clienteSelecionado, setClienteSelecionado] = useState<Cliente | null>(
    null,
  );
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [buscandoProduto, setBuscandoProduto] = useState(false);

  // Dialogs
  const [dialogClienteOpen, setDialogClienteOpen] = useState(false);
  const [dialogBuscaProdutoOpen, setDialogBuscaProdutoOpen] = useState(false);
  const [dialogObservacaoOpen, setDialogObservacaoOpen] = useState(false);
  const [dialogFinalizarOpen, setDialogFinalizarOpen] = useState(false);

  // Busca por nome
  const [nomeBusca, setNomeBusca] = useState("");
  const [produtosFiltrados, setProdutosFiltrados] = useState<Produto[]>([]);
  const [buscandoNome, setBuscandoNome] = useState(false);

  const [observacoes, setObservacoes] = useState("");
  const [finalizando, setFinalizando] = useState(false);

  const inputCodigoRef = useRef<HTMLInputElement>(null);
  const inputNomeRef = useRef<HTMLInputElement>(null);

  // Carregar produtos e clientes
  useEffect(() => {
    loadProdutos();
    loadClientes();
  }, []);

  const loadProdutos = async () => {
    try {
      const data = await produtoService.findAll();
      setProdutos(data.filter((p) => p.isAtivo));
    } catch (err) {
      console.error("Erro ao carregar produtos:", err);
    }
  };

  const loadClientes = async () => {
    try {
      const data = await clienteService.findAll();
      setClientes(data.filter((c) => c.isAtivo));

      const consumidorPadrao =
        data.find((c) => c.nome.toLowerCase().includes("consumidor")) ||
        data[0];

      if (consumidorPadrao) {
        setClienteSelecionado(consumidorPadrao);
      }
    } catch (err) {
      console.error("Erro ao carregar clientes:", err);
    }
  };

  // Buscar produto por código
  const buscarProduto = async (codigo: string) => {
    if (!codigo.trim()) return;

    setBuscandoProduto(true);
    try {
      const produto = produtos.find(
        (p) => p.codigoProduto.toLowerCase() === codigo.toLowerCase(),
      );

      if (produto) {
        console.log("✅ Produto encontrado:", produto); // Debug
        adicionarItem(produto);
        setCodigoBusca("");
        inputCodigoRef.current?.focus();
      } else {
        toast.error("Produto não encontrado");
      }
    } catch (err: any) {
      toast.error(err.message || "Erro ao buscar produto");
    } finally {
      setBuscandoProduto(false);
    }
  };
  // Buscar produto por nome
  const buscarPorNome = async () => {
    if (!nomeBusca.trim()) {
      setProdutosFiltrados([]);
      return;
    }

    setBuscandoNome(true);
    try {
      // Filtrar localmente (mais rápido)
      const resultados = produtos.filter((p) =>
        p.nome.toLowerCase().includes(nomeBusca.toLowerCase()),
      );

      setProdutosFiltrados(resultados);

      if (resultados.length === 0) {
        toast.info("Nenhum produto encontrado");
      }
    } catch (err: any) {
      console.error("Erro ao buscar:", err);
      toast.error("Erro ao buscar produtos");
    } finally {
      setBuscandoNome(false);
    }
  };

  // Buscar ao digitar (debounce)
  useEffect(() => {
    if (!dialogBuscaProdutoOpen) return;

    const timer = setTimeout(() => {
      buscarPorNome();
    }, 300);

    return () => clearTimeout(timer);
  }, [nomeBusca, dialogBuscaProdutoOpen]);

  // Adicionar do dialog e fechar
  const adicionarEFechar = (produto: Produto) => {
    adicionarItem(produto);
    setDialogBuscaProdutoOpen(false);
    setNomeBusca("");
    setProdutosFiltrados([]);
  };

  // Adicionar item ao carrinho
  const adicionarItem = (produto: Produto, quantidade = 1) => {
    console.log("📦 Adicionando produto:", produto); // Debug

    const itemExistente = itens.find((i) => i.produtoId === produto.id);

    if (itemExistente) {
      setItens(
        itens.map((i) =>
          i.produtoId === produto.id
            ? { ...i, quantidade: i.quantidade + quantidade }
            : i,
        ),
      );
      toast.success(`Quantidade atualizada: ${produto.nome}`);
    } else {
      const novoItem: ItemPDV = {
        produtoId: produto.id,
        quantidade,
        valorUnitario: produto.precoVenda,
        aliquotaIcms: produto.aliquotaIcmsPadrao || 0,
        aliquotaPis: produto.aliquotaPisPadrao || 0,
        aliquotaCofins: produto.aliquotaCofinsPadrao || 0,
      };
      setItens([...itens, novoItem]);
      toast.success(`Adicionado: ${produto.nome}`);
    }
  };

  // Remover item
  const removerItem = (produtoId: number) => {
    setItens(itens.filter((i) => i.produtoId !== produtoId));
    toast.success("Item removido");
  };

  // Alterar quantidade
  const alterarQuantidade = (produtoId: number, novaQuantidade: number) => {
    if (novaQuantidade < 1) {
      removerItem(produtoId);
      return;
    }

    setItens(
      itens.map((i) =>
        i.produtoId === produtoId ? { ...i, quantidade: novaQuantidade } : i,
      ),
    );
  };

  // Calcular totais
  const calcularSubtotal = () => {
    return itens.reduce((acc, item) => {
      const produto = produtos.find((p) => p.id === item.produtoId);
      if (!produto) return acc;
      return acc + produto.precoVenda * item.quantidade;
    }, 0);
  };

  const subtotal = calcularSubtotal();

  // Limpar venda
  const limparVenda = () => {
    setItens([]);
    setObservacoes("");
    toast.success("Venda limpa");
  };

  // Abrir dialog de observação
  const abrirObservacao = () => {
    if (itens.length === 0) {
      toast.error("Adicione pelo menos um item");
      return;
    }
    if (!clienteSelecionado) {
      toast.error("Selecione um cliente");
      return;
    }
    setDialogObservacaoOpen(true);
  };

  // Ir para dialog de finalização
  const irParaFinalizacao = () => {
    setDialogObservacaoOpen(false);
    setDialogFinalizarOpen(true);
  };

  // Finalizar venda (rascunho ou emitir)
  const finalizarVenda = async (tipo: "rascunho" | "paga" | "emitir") => {
    setFinalizando(true);
    try {
      // Criar nota
      const notaData = {
        clienteId: clienteSelecionado!.id,
        usuarioId: user?.id!,
        frete: 0,
        observacoes: observacoes || undefined,
      };

      const notaCriada = await notaService.create(notaData);

      // Adicionar itens
      for (const item of itens) {
        await notaService.addItem(notaCriada.data.id, {
          produtoId: item.produtoId,
          quantidade: item.quantidade,
          valorUnitario: item.valorUnitario,
          aliquotaIcms: item.aliquotaIcms || 0,
          aliquotaPis: item.aliquotaPis || 0,
          aliquotaCofins: item.aliquotaCofins || 0,
        });
      }

      // Processar baseado no tipo
      if (tipo === "emitir") {
        try {
          await notaService.emitir(notaCriada.data.id);
          toast.success("Venda finalizada e NF-e emitida com sucesso!");
        } catch (err: any) {
          console.error("Erro ao emitir:", err);
          toast.warning(
            "Venda salva, mas houve erro na emissão da NF-e. Emita manualmente.",
          );
        }
      } else if (tipo === "paga") {
        // Marcar como paga sem nota
        try {
          await notaService.marcarComoPagaSemNota(notaCriada.data.id);
          toast.success("Venda finalizada sem emissão de NF-e!");
        } catch (err: any) {
          console.error("Erro ao marcar como paga:", err);
          toast.error("Erro ao finalizar venda");
        }
      } else {
        // Rascunho - não faz nada, já está como RASCUNHO
        toast.success("Venda salva como rascunho!");
      }

      // Limpar tudo
      limparVenda();
      setDialogFinalizarOpen(false);
    } catch (err: any) {
      console.error("Erro ao finalizar venda:", err);
      toast.error(err.message || "Erro ao finalizar venda");
    } finally {
      setFinalizando(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in pt-2">
      <div className="grid grid-cols-12 gap-4">
        {/* Coluna Esquerda - 9/12 */}
        <div className="col-span-9 space-y-2">
          {/* Busca */}
          <Card>
            <CardHeader className="flex flex-row justify-between pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Barcode className="h-5 w-5" />
                Buscar Produto
              </CardTitle>
              {/* Botão buscar por nome */}
              <Button
                variant="outline"
                onClick={() => setDialogBuscaProdutoOpen(true)}
              >
                <FileSearch className="h-5 w-5 mr-2" />
                Buscar por Nome
              </Button>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  ref={inputCodigoRef}
                  placeholder="Digite ou escaneie o código..."
                  value={codigoBusca}
                  onChange={(e) => setCodigoBusca(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") buscarProduto(codigoBusca);
                  }}
                  disabled={buscandoProduto}
                  className="text-lg"
                  autoFocus
                />
                <Button
                  onClick={() => buscarProduto(codigoBusca)}
                  disabled={buscandoProduto || !codigoBusca.trim()}
                >
                  <Search className="h-5 w-5" />
                </Button>
              </div>

              {/* Lista rápida */}
              {/*<div className="mt-1 h-24 overflow-y-auto grid grid-cols-4 gap-1 pr-2">
                {produtos.slice(0, 8).map((produto) => (
                  <Button
                    key={produto.id}
                    variant="outline"
                    onClick={() => adicionarItem(produto)}
                    className="h-auto p-2 flex flex-col items-start gap-0"
                  >
                    <span className="text-xs text-slate-500 truncate w-full">
                      {produto.codigoProduto}
                    </span>
                    <span className="font-medium text-sm truncate w-full text-left">
                      {produto.nome}
                    </span>
                    <span className="text-green-600 font-bold">
                      R$ {produto.precoVenda.toFixed(2)}
                    </span>
                  </Button>
                ))}
              </div>*/}
            </CardContent>
          </Card>

          {/* Itens da Venda */}
          <Card className="flex-1">
            <CardContent>
              {itens.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-20" />
                  <p className="text-lg">Nenhum item adicionado</p>
                  <p className="text-sm">Escaneie ou selecione produtos</p>
                </div>
              ) : (
                <div className="max-h-[450px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50%]">Produto</TableHead>
                        <TableHead className="text-center">Qtd</TableHead>
                        <TableHead className="text-right">Unit.</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="w-[60px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {itens.map((item) => {
                        const produto = produtos.find(
                          (p) => p.id === item.produtoId,
                        );
                        if (!produto) return null;

                        const totalItem = produto.precoVenda * item.quantidade;

                        return (
                          <TableRow key={item.produtoId}>
                            <TableCell>
                              <div>
                                <p className="font-medium text-xs line-clamp-2">
                                  {produto.nome}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  {produto.codigoProduto}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center justify-center gap-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 w-7 p-0"
                                  onClick={() =>
                                    alterarQuantidade(
                                      item.produtoId,
                                      item.quantidade - 1,
                                    )
                                  }
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                                <span className="w-12 text-center font-bold">
                                  {item.quantidade}
                                </span>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 w-7 p-0"
                                  onClick={() =>
                                    alterarQuantidade(
                                      item.produtoId,
                                      item.quantidade + 1,
                                    )
                                  }
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              R$ {produto.precoVenda.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right font-bold text-green-600">
                              R$ {totalItem.toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-red-600 h-7 w-7 p-0"
                                onClick={() => removerItem(item.produtoId)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="w-full flex justify-between">
            <Link href="/dashboard/notas">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <Button onClick={abrirObservacao} disabled={itens.length === 0}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Finalizar
            </Button>
          </div>
        </div>

        {/* Coluna Direita - 3/12 */}
        <div className="col-span-3 space-y-4">
          {/* Cliente */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <User className="h-4 w-4" />
                Cliente
              </CardTitle>
            </CardHeader>
            <CardContent>
              {clienteSelecionado ? (
                <div className="space-y-2">
                  <p className="font-medium text-sm">
                    {clienteSelecionado.nome}
                  </p>
                  <p className="text-xs text-slate-500">
                    {clienteSelecionado.cpfCnpj}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setDialogClienteOpen(true)}
                  >
                    Alterar
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setDialogClienteOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Selecionar
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Totais */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Resumo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Itens:</span>
                  <span>{itens.length}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-3">
                  <span>TOTAL:</span>
                  <span className="text-green-600">
                    R$ {subtotal.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-2">
            <Button variant="outline" onClick={limparVenda}>
              <X className="h-4 w-4 mr-2" />
              Limpar
            </Button>
          </div>
        </div>
      </div>

      {/* Dialog Busca por Nome */}
      <Dialog
        open={dialogBuscaProdutoOpen}
        onOpenChange={setDialogBuscaProdutoOpen}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Buscar Produto por Nome</DialogTitle>
            <DialogDescription>
              Digite o nome do produto para encontrar
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                ref={inputNomeRef}
                placeholder="Digite o nome do produto..."
                value={nomeBusca}
                onChange={(e) => setNomeBusca(e.target.value)}
                autoFocus
              />
              <Button onClick={buscarPorNome} disabled={buscandoNome}>
                <Search className="h-4 w-4" />
              </Button>
            </div>

            <div className="max-h-[400px] overflow-y-auto">
              {buscandoNome ? (
                <p className="text-center py-8 text-slate-400">Buscando...</p>
              ) : produtosFiltrados.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Código</TableHead>
                      <TableHead>Produto</TableHead>
                      <TableHead>Preço</TableHead>
                      <TableHead className="w-[100px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {produtosFiltrados.map((produto) => (
                      <TableRow key={produto.id}>
                        <TableCell className="font-mono text-xs">
                          {produto.codigoProduto}
                        </TableCell>
                        <TableCell>{produto.nome}</TableCell>
                        <TableCell className="font-bold text-green-600">
                          R$ {produto.precoVenda.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => adicionarEFechar(produto)}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Adicionar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : nomeBusca.trim() ? (
                <p className="text-center py-8 text-slate-400">
                  Nenhum produto encontrado
                </p>
              ) : (
                produtos.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm text-slate-500">
                      Dica: Você pode buscar por código na tela principal.
                    </p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Código</TableHead>
                          <TableHead>Produto</TableHead>
                          <TableHead>Preço</TableHead>
                          <TableHead className="w-[100px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {produtos.map((produto) => (
                          <TableRow key={produto.id}>
                            <TableCell className="font-mono text-xs">
                              {produto.codigoProduto}
                            </TableCell>
                            <TableCell>{produto.nome}</TableCell>
                            <TableCell className="font-bold text-green-600">
                              R$ {produto.precoVenda.toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                onClick={() => adicionarEFechar(produto)}
                              >
                                <Plus className="h-4 w-4 mr-2" />
                                Adicionar
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Cliente */}
      <Dialog open={dialogClienteOpen} onOpenChange={setDialogClienteOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Selecionar Cliente</DialogTitle>
          </DialogHeader>
          <div className="max-h-[400px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>CPF/CNPJ</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clientes.map((cliente) => (
                  <TableRow key={cliente.id}>
                    <TableCell>{cliente.nome}</TableCell>
                    <TableCell>{cliente.cpfCnpj}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        onClick={() => {
                          setClienteSelecionado(cliente);
                          setDialogClienteOpen(false);
                        }}
                      >
                        Selecionar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Observação */}
      <Dialog
        open={dialogObservacaoOpen}
        onOpenChange={setDialogObservacaoOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Observações da Venda</DialogTitle>
            <DialogDescription>
              Adicione informações adicionais (opcional)
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Textarea
              placeholder="Digite observações sobre a venda..."
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows={6}
              maxLength={500}
            />
            <p className="text-xs text-slate-400">
              {observacoes.length}/500 caracteres
            </p>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogObservacaoOpen(false)}
            >
              Voltar
            </Button>
            <Button onClick={irParaFinalizacao}>Continuar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Finalizar */}
      <Dialog open={dialogFinalizarOpen} onOpenChange={setDialogFinalizarOpen}>
        <DialogContent className="h-[95vh] max-w-[650px]">
          <DialogHeader>
            <DialogTitle>Finalizar Venda</DialogTitle>
            <DialogDescription>
              Escolha como deseja finalizar esta venda
            </DialogDescription>
          </DialogHeader>

          <div className="h-full border rounded-lg p-3 space-y-2 overflow-y-scroll">
            <div className="flex justify-between">
              <div className="flex gap-2">
                <span>Cliente:</span>
                <span className="font-medium">{clienteSelecionado?.nome}</span>
              </div>
              <div className="flex gap-2">
                <span>Itens:</span>
                <span className="font-medium">{itens.length}</span>
              </div>
            </div>
            {/* Container com altura máxima e scroll */}
            <div className="overflow-y-auto pr-2">
              <div className="space-y-2">
                {/* Header fixo */}
                <div className="sticky top-0 z-10 grid grid-cols-[1fr_120px_100px_100px_50px] gap-2 px-3 py-1 rounded-lg font-medium text-xs text-slate-300 shadow-sm">
                  <div>Produto</div>
                  <div className="text-center">Quantidade</div>
                  <div className="text-right">Preço unit.</div>
                  <div className="text-right">Preço qtd.</div>
                  <div></div>
                </div>

                {/* Itens com scroll */}
                {itens.map((item) => {
                  const produto = produtos.find((p) => p.id === item.produtoId);
                  if (!produto) return null;

                  const totalItem = produto.precoVenda * item.quantidade;

                  return (
                    <div
                      key={item.produtoId}
                      className="grid grid-cols-[1fr_120px_100px_100px_50px] gap-2 items-center p-3 border rounded-lg hover:bg-slate-50 hover:text-black transition-colors"
                    >
                      {/* Produto */}
                      <div>
                        <h3 className="font-medium text-xs line-clamp-2">
                          {produto.nome}
                        </h3>
                        <h3 className="text-[10px] text-slate-500">
                          {produto.codigoProduto}
                        </h3>
                      </div>

                      {/* Quantidade */}
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-6 w-6 p-0"
                          onClick={() =>
                            alterarQuantidade(
                              item.produtoId,
                              item.quantidade - 1,
                            )
                          }
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center font-bold text-sm">
                          {item.quantidade}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-6 w-6 p-0"
                          onClick={() =>
                            alterarQuantidade(
                              item.produtoId,
                              item.quantidade + 1,
                            )
                          }
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>

                      {/* Valor Unitário */}
                      <div className="text-right">
                        <h3 className="font-medium text-sm">
                          R$ {produto.precoVenda.toFixed(2)}
                        </h3>
                      </div>

                      {/* Total */}
                      <div className="text-right">
                        <h3 className="font-bold text-sm text-green-600">
                          R$ {totalItem.toFixed(2)}
                        </h3>
                      </div>

                      {/* Remover */}
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600 h-7 w-7 p-0"
                          onClick={() => removerItem(item.produtoId)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>SUBTOTAL:</span>
              <span className="text-green-600">R$ {subtotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Rascunho */}
            <Button
              variant="outline"
              onClick={() => finalizarVenda("rascunho")}
              disabled={finalizando}
              className="h-20 flex flex-col gap-2"
            >
              <Save className="h-6 w-6" />
              <div className="text-center">
                <p className="font-medium">Rascunho</p>
                <p className="text-xs text-slate-500">Salvar para depois</p>
              </div>
            </Button>

            {/* Paga sem Nota */}
            <Button
              onClick={() => finalizarVenda("paga")}
              disabled={finalizando}
              className="h-20 flex flex-col gap-2 bg-blue-600 hover:bg-blue-700"
            >
              <CheckCircle2 className="h-6 w-6" />
              <div className="text-center">
                <p className="font-medium">Finalizar</p>
                <p className="text-xs opacity-80">Sem NF-e</p>
              </div>
            </Button>

            {/* Emitir NF-e */}
            <Button
              onClick={() => finalizarVenda("emitir")}
              disabled={finalizando}
              className="h-20 flex flex-col gap-2 bg-green-600 hover:bg-green-700"
            >
              <Send className="h-6 w-6" />
              <div className="text-center">
                <p className="font-medium">Emitir NF-e</p>
                <p className="text-xs opacity-80">Enviar SEFAZ</p>
              </div>
            </Button>
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDialogFinalizarOpen(false)}
              disabled={finalizando}
            >
              Cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
