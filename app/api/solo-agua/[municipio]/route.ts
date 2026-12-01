import { NextResponse } from "next/server"

interface SoloInfo {
  tipo: string
  textura: string
  drenagem: string
  fertilidade: string
  profundidade: string
  descricao: string
}

interface AguaInfo {
  distancia_rio_km: number
  tem_rio_proximo: boolean
  disponibilidade: string
  sazonalidade: string
  descricao: string
}

interface MunicipioInfo {
  id: string
  nome: string
  estado: string
  regiao: string
  codigo_ibge: string
}

const SOLO_POR_REGIAO: Record<string, SoloInfo> = {
  "Centro-Oeste": {
    tipo: "Latossolo Vermelho",
    textura: "Argilosa",
    drenagem: "Boa",
    fertilidade: "Media",
    profundidade: "100-150 cm",
    descricao: "Solo típico do Cerrado, de boa fertilidade natural e estrutura estável, adequado para agricultura e pecuária.",
  },
  "Sudeste": {
    tipo: "Latossolo Roxo",
    textura: "Argilosa",
    drenagem: "Boa",
    fertilidade: "Alta",
    profundidade: "150-200 cm",
    descricao: "Solo de alta fertilidade, típico da região Sudeste, muito produtivo para culturas agrícolas.",
  },
  "Nordeste": {
    tipo: "Neossolo Regolítico",
    textura: "Arenosa",
    drenagem: "Rápida",
    fertilidade: "Baixa",
    profundidade: "20-50 cm",
    descricao: "Solo raso de baixa fertilidade, típico do semiárido nordestino, requer cuidado no manejo.",
  },
  "Sul": {
    tipo: "Nitossolo Vermelho",
    textura: "Argilosa",
    drenagem: "Boa",
    fertilidade: "Alta",
    profundidade: "150-200 cm",
    descricao: "Solo de alta fertilidade típico do Sul do Brasil, excelente para agricultura e pecuária.",
  },
  "Norte": {
    tipo: "Latossolo Amarelo",
    textura: "Argilosa",
    drenagem: "Moderada",
    fertilidade: "Media",
    profundidade: "100-150 cm",
    descricao: "Solo típico da Amazônia, de fertilidade média e drenagem moderada.",
  },
}

const AGUA_POR_MUNICIPIO: Record<string, AguaInfo> = {
  "luziânia": { distancia_rio_km: 15, tem_rio_proximo: true, disponibilidade: "Média", sazonalidade: "Perene", descricao: "Município com presença de recursos hídricos superficiais moderados, próximo ao rio São Marcos." },
  "porangatu": { distancia_rio_km: 8, tem_rio_proximo: true, disponibilidade: "Alta", sazonalidade: "Perene", descricao: "Município com bons recursos hídricos, cortado por cursos d'água perenes da bacia do Tocantins." },
  "goiânia": { distancia_rio_km: 25, tem_rio_proximo: false, disponibilidade: "Baixa", sazonalidade: "Intermitente", descricao: "Município com disponibilidade limitada de água superficial, dependente de aquíferos subterrâneos." },
  "anoz": { distancia_rio_km: 30, tem_rio_proximo: false, disponibilidade: "Baixa", sazonalidade: "Intermitente", descricao: "Região com escassez de água superficial, necessidade de reservatórios." },
  "formosa": { distancia_rio_km: 12, tem_rio_proximo: true, disponibilidade: "Média", sazonalidade: "Perene", descricao: "Presença de cursos d'água e recursos hídricos superficiais moderados." },
  "catalão": { distancia_rio_km: 10, tem_rio_proximo: true, disponibilidade: "Alta", sazonalidade: "Perene", descricao: "Bons recursos hídricos, próximo ao rio Paranaíba." },
}

let cachedGoiás: MunicipioInfo[] | null = null

async function fetchGoiásMunicipios(): Promise<MunicipioInfo[]> {
  if (cachedGoiás) return cachedGoiás
  try {
    const response = await fetch("https://servicodados.ibge.gov.br/api/v1/localidades/estados/GO/municipios")
    if (!response.ok) return []
    const data = await response.json()
    cachedGoiás = (data || []).map((m: any) => ({
      id: m.id.toString(),
      nome: m.nome,
      estado: m.microrregiao?.mesorregiao?.UF?.sigla || "GO",
      regiao: m.microrregiao?.mesorregiao?.UF?.regiao?.nome || "Centro-Oeste",
      codigo_ibge: m.id.toString(),
    }))
    return cachedGoiás
  } catch {
    return []
  }
}

function normalize(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u3699]/g, "").toLowerCase()
}

function findMunicipio(municipio: string, municipios: MunicipioInfo[]): MunicipioInfo | null {
  const q = normalize(municipio)
  const exact = municipios.find((m) => normalize(m.nome) === q)
  if (exact) return exact
  const contains = municipios.find((m) => normalize(m.nome).includes(q))
  if (contains) return contains
  return null
}

export async function GET(
  request: Request,
  { params }: { params: { municipio: string } }
) {
  const municipio = params.municipio?.replace(/-/g, " ").toLowerCase() || ""

  // Fetch Goiás municipalities once (IBGE GO endpoint - all 246 cities, all Centro-Oeste)
  const municipios = await fetchGoiásMunicipios()

  const municipioInfo = findMunicipio(municipio, municipios) || {
    nome: municipio,
    estado: "",
    regiao: "Centro-Oeste",
    codigo_ibge: "",
  }

  const regiao = municipioInfo.regiao || "Centro-Oeste"

  const aguaKey = Object.keys(AGUA_POR_MUNICIPIO).find((k) => municipio.includes(k) || k.includes(municipio))
  const agua = aguaKey ? AGUA_POR_MUNICIPIO[aguaKey] : {
    distancia_rio_km: 20,
    tem_rio_proximo: false,
    disponibilidade: "Baixa",
    sazonalidade: "Intermitente",
    descricao: "Sem dados específicos disponíveis para este município. Recomenda-se consulta técnica local.",
  }

  return NextResponse.json({
    municipio: municipioInfo,
    solo: SOLO_POR_REGIAO[regiao] || SOLO_POR_REGIAO["Centro-Oeste"],
    agua,
    fonte: "IBGE + estimativa técnica",
    atualizado_em: new Date().toISOString(),
  })
}