// src/types/index.ts

// ============================================================
// AUTHENTICATION
// ============================================================
export interface LoginRequest {
  email: string;
  senha: string;
}

export interface EmpresaUsuarioSimple {
  id: number;
  nomeFantasia: string;
  perfil: PerfilUsuario;
}

export interface LoginResponseData {
  token: string;
  tipo: string;
  usuarioId: number;
  nome: string;
  email: string;
  isAtivo: boolean;
  empresas: EmpresaUsuarioSimple[]; // Corrigido
}

export interface LoginResponse {
  status: number;
  message: string;
  timestamp: string;
  data: LoginResponseData;
}

// ============================================================
// USUARIO
// ============================================================
export interface Usuario {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  cidade: string;
  endereco: string;
  cep: string;
  numeroEndereco: string;
  perfil: PerfilUsuario;
  isAtivo: boolean;
  empresas?: EmpresaUsuarioSimple[];
  createdAt?: string;
  updatedAt?: string;
}

export interface UsuarioCreateRequest {
  nome: string;
  email: string;
  senha: string;
  telefone: string;
  cidade: string;
  endereco: string;
  cep: string;
  numeroEndereco: string;
  empresaId: number;
  perfil: string; // ADMIN, VENDEDOR, VISUALIZADOR
}

export interface UsuarioUpdateRequest {
  nome?: string;
  email?: string;
  senha?: string;
  isAtivo?: boolean; // Adicionado
}

// ============================================================
// CLIENTE
// ============================================================
export type TipoPessoa =
  | "FISICA"
  | "JURIDICA"
  | "CONSUMIDOR_FINAL"
  | "CONSUMIDOR_NAO_IDENTIFICADO";

export interface Cliente {
  id: number;
  nome: string;
  cpfCnpj: string;
  inscricaoEstadual?: string;
  email: string;
  telefone: string;
  enderecoCompleto: string;
  numeroEndereco: string;
  bairro: string;
  cidade: string;
  estadoUF: string;
  cep: string;
  tipoPessoa?: TipoPessoa;
  isAtivo: boolean;
  empresaId: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ClienteCreateRequest {
  nome: string;
  tipoPessoa?: TipoPessoa;
  cpfCnpj: string;
  inscricaoEstadual?: string;
  email: string;
  telefone: string;
  enderecoCompleto: string;
  numeroEndereco: string;
  bairro: string;
  cidade: string;
  estadoUF: string;
  cep: string;
}

export interface ClienteList {
  id: number;
  nome: string;
  telefone: string;
  enderecoCompleto: string;
  numeroEndereco: string;
  cidade: string;
  isAtivo: boolean;
}

// ============================================================
// EMPRESA
// ============================================================
export interface Empresa {
  id: number;
  razaoSocial: string;
  nomeFantasia: string; // Obrigatório
  cnpj: string;
  inscricaoEstadual?: string;
  email?: string;
  telefone?: string;
  enderecoCompleto?: string; // Corrigido
  cidade?: string; // Corrigido
  estadoUF?: string; // Corrigido (uf → estado)
  cep?: string;
  logoUrl?: string; // Adicionado

  // Certificado Digital
  certificadoDigital?: string; // Base64 do certificado
  certificadoSenhaCriptografada?: string; // Senha AES
  certificadoTipo?: "A1" | "A3"; // Adicionado
  certificadoValidade?: string; // LocalDate
  certificadoAtivo?: boolean; // Adicionado
  certificadoUploadDate?: string; // Adicionado

  isAtivo: boolean; // Corrigido (ativo → isAtivo)
  createdAt?: string;
  updatedAt?: string;
}

export interface EmpresaCreateRequest {
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  inscricaoEstadual?: string;
  email?: string;
  telefone?: string;
  enderecoCompleto?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  logoUrl?: string;
}

// ============================================================
// EMPRESA-USUARIO
// ============================================================
export type PerfilUsuario = "ADMIN" | "VENDEDOR" | "VISUALIZADOR";

export interface EmpresaUsuario {
  id: number;
  empresaId: number;
  usuarioId: number;
  perfil: PerfilUsuario;
  empresa?: Empresa;
  usuario?: Usuario;
}

export interface EmpresaUsuarioAssociarRequest {
  empresaId: number;
  usuarioId: number;
  perfil: PerfilUsuario;
}

// ============================================================
// TIPO PRODUTO
// ============================================================
export interface TipoProduto {
  id: number;
  nome: string;
  isAtivo: boolean; // Corrigido (ativo → isAtivo)
  createdAt?: string;
  updatedAt?: string;
}

export interface TipoProdutoCreateRequest {
  nome: string;
}

// ============================================================
// PRODUTO
// ============================================================
export interface Produto {
  id: number;
  codigoProduto: string; // Adicionado (código único)
  nome: string;
  descricao?: string; // Corrigido (descricaoProduto → descricao)
  ncm?: string;
  cfopPadrao?: string; // Corrigido (cfop → cfopPadrao)
  unidade: string; // Obrigatório
  precoVenda: number; // Corrigido (valorUnitario → precoVenda)

  // Alíquotas padrão
  aliquotaIcmsPadrao?: number; // Adicionado
  aliquotaPisPadrao?: number; // Adicionado
  aliquotaCofinsPadrao?: number; // Adicionado

  tipoProdutoId: number; // Obrigatório
  tipoProduto?: TipoProduto;

  empresaId: number; // Adicionado (multi-tenant)
  isAtivo: boolean; // Corrigido (ativo → isAtivo)
  createdAt?: string;
  updatedAt?: string;
}

export interface ProdutoCreateRequest {
  codigoProduto: string;
  nome: string;
  descricao?: string;
  ncm?: string;
  cfopPadrao?: string;
  unidade: string;
  precoVenda: number;
  aliquotaIcmsPadrao?: number;
  aliquotaPisPadrao?: number;
  aliquotaCofinsPadrao?: number;
  tipoProduto: number; // ID do tipo
}

// ============================================================
// NOTA FISCAL
// ============================================================
export type StatusNota =
  | "RASCUNHO"
  | "PAGA_SEM_NOTA"
  | "AGUARDANDO_EMISSAO"
  | "EMITIDA"
  | "CANCELADA"
  | "ERRO";

export interface ItemPDV {
  produtoId: number;
  quantidade: number;
  valorUnitario?: number; // numero de casas decimais
  aliquotaIcms?: number;
  aliquotaPis?: number;
  aliquotaCofins?: number;
}

export interface VendaPDV {
  clienteId?: number;
  clienteNome?: string;
  itens: ItemPDV[];
  subtotal: number;
  desconto: number;
  total: number;
  status: StatusNota;
  emitirNota: boolean;
}

export interface NotaFiscal {
  id: number;
  numero: number; // Long
  serie: string;
  tipo: string;
  chaveAcesso?: string;
  protocoloAutorizacao?: string;
  protocoloCancelamento?: string;
  justificativaCancelamento?: string;
  frete?: number;
  observacao?: string;

  // Relacionamentos
  empresaId: number;
  /*
  empresa?: {
    id: number;
    nomeFantasia: string;
    cnpj: string;
  };*/

  clienteId: number;
  /*
  cliente?: {
    id: number;
    nome: string;
    cpfCnpj: string;
  };*/

  createdBy: number; // ID do usuário que criou a nota
  /*
  usuario?: {
    id: number;
    nome: string;
  };*/

  // Status e datas
  status: StatusNota;
  dataEmissao?: string; // LocalDateTime → ISO string
  dataCancelamento?: string;
  //motivoCancelamento?: string;

  // Valores totais
  valorTotal: number;
  valorImpostosTotal?: number;
  valorProdutos: number;
  //baseCalculoIcms?: number;
  valorIcms?: number;
  //baseCalculoPis?: number;
  valorPis?: number;
  //baseCalculoCofins?: number;
  valorCofins?: number;

  xmlNfe?: string; // Adicionado (XML completo da NF-e, para download ou consulta)

  // Itens
  itens: ItemNota[];

  // Auditoria
  createdAt?: string;
  updatedAt?: string;
}

export interface NotaListResponseDTO {
  id: number;
  numero: string;
  tipo: string;
  status: string;
  clienteNome: string;
  tipoCliente: string;
  valorTotal: number;
  dataEmissao?: string;
  dataCancelamento?: string;
  createdAt?: string;
}

export interface NotaFiscalCreateRequest {
  empresaId?: number; // pego do usuário logado
  clienteId?: number;
  usuarioId: number;
  frete?: number;
  observacoes?: string;
}

export interface ItemNota {
  id: number;
  notaId: number;
  produtoId: number;
  /*produto?: {
    id: number;
    nome: string;
    codigoProduto: string;
  };*/

  // Dados do item
  quantidade: number;
  codigoProduto: string;
  descricaoProduto: string;
  valorUnitario: number;
  //valorTotal: number;

  // Tributos
  ncm?: string;
  cfop?: string;
  unidade?: string;

  // ICMS
  aliquotaIcms?: number;
  valorIcms?: number;
  //baseCalculoIcms?: number;

  // PIS
  aliquotaPis?: number;
  valorPis?: number;
  //baseCalculoPis?: number;

  // COFINS
  aliquotaCofins?: number;
  valorCofins?: number;
  //baseCalculoCofins?: number;

  // Auditoria
  createdAt?: string;
  updatedAt?: string;
}

export interface ItemNotaCreateRequest {
  produtoId: number;
  quantidade: number;
  valorUnitario?: number;
  aliquotaIcms?: number;
  aliquotaPis?: number;
  aliquotaCofins?: number;
}

export interface ItemNotaUpdateRequest {
  quantidade?: number;
  valorUnitario?: number;
  descricao?: string;
}

// ============================================================
// NF-e
// ============================================================
export interface NFeStatusServico {
  status: string;
  motivo: string;
  ambiente: string;
  uf?: string; // Adicionado
  dataHora?: string; // Adicionado
}

export interface NFeEmissaoResponse {
  chaveAcesso: string;
  protocolo: string;
  status: string;
  motivo: string;
  dataHoraAutorizacao?: string; // Corrigido
}

export interface NFeCancelamentoRequest {
  justificativa: string; // Mínimo 15 caracteres
}

export interface NFeCancelamentoResponse {
  status: string;
  motivo: string;
  protocolo: string;
  dataHora?: string; // Adicionado
}

// ============================================================
// NCM
// ============================================================
export interface NCMInfo {
  codigo: string;
  descricao: string;
  aliquotaIcms?: number;
  aliquotaPis?: number;
  aliquotaCofins?: number;
}

// ============================================================
// PAGINATION
// ============================================================
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean; // Adicionado
}

export interface PageRequest {
  page?: number; // Default: 0
  size?: number; // Default: 20
  sort?: string; // Ex: "nome,asc"
}

// ============================================================
// API RESPONSE
// ============================================================
export interface SuccessResponse<T = any> {
  status: number;
  message: string;
  timestamp: string;
  data: T;
}

export interface ErrorResponse {
  error: string;
  message: string;
  path: string;
  status: number;
  timestamp: string;
  errors?: Record<string, string>; // Validação de campos
}
