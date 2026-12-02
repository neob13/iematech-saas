import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase"

const PROPERTIES_HARDCODED = [
  { id: "prop-1", nome: "Fazenda Santa Luzia", tipo: "reservatorio_grande", estacao: "chuva", lat: -13.842, lon: -48.315, pct_agua: 80.4825, mndwi_medio: 0.0818, split: "train", cidade: "Serra Mesa", estado: "GO", area_ha: 450, preco: 2800000, indice_resiliencia: 85.5, classificacao_risco: "verde" },
  { id: "prop-2", nome: "Fazenda Santa Luzia Seca", tipo: "reservatorio_grande", estacao: "seca", lat: -13.842, lon: -48.315, pct_agua: 81.3904, mndwi_medio: 0.1494, split: "train", cidade: "Serra Mesa", estado: "GO", area_ha: 450, preco: 2800000, indice_resiliencia: 85.5, classificacao_risco: "verde" },
  { id: "prop-3", nome: "Fazenda Corumba I", tipo: "reservatorio_medio", estacao: "chuva", lat: -16.325, lon: -48.512, pct_agua: 32.61, mndwi_medio: -0.5207, split: "val", cidade: "Corumbá", estado: "GO", area_ha: 320, preco: 1850000, indice_resiliencia: 62.3, classificacao_risco: "amarelo" },
  { id: "prop-4", nome: "Fazenda Corumba I Seca", tipo: "reservatorio_medio", estacao: "seca", lat: -16.325, lon: -48.512, pct_agua: 28.83, mndwi_medio: -0.5736, split: "val", cidade: "Corumbá", estado: "GO", area_ha: 320, preco: 1850000, indice_resiliencia: 62.3, classificacao_risco: "amarelo" },
  { id: "prop-5", nome: "Açude Agro 02 Chuva", tipo: "acude_rural", estacao: "chuva", lat: -16.0, lon: -49.0, pct_agua: 0.65, mndwi_medio: -0.4408, split: "val", cidade: "Anápolis", estado: "GO", area_ha: 80, preco: 650000, indice_resiliencia: 45.2, classificacao_risco: "vermelho" },
  { id: "prop-6", nome: "Açude Agro 02 Seca", tipo: "acude_rural", estacao: "seca", lat: -16.0, lon: -49.0, pct_agua: 0.29, mndwi_medio: -0.4577, split: "val", cidade: "Anápolis", estado: "GO", area_ha: 80, preco: 650000, indice_resiliencia: 45.2, classificacao_risco: "vermelho" },
  { id: "prop-7", nome: "Rio Tocantins Chuva", tipo: "rio_largo", estacao: "chuva", lat: -14.31, lon: -48.62, pct_agua: 0.0, mndwi_medio: -0.5867, split: "test", cidade: "Tocantins", estado: "GO", area_ha: 200, preco: 3200000, indice_resiliencia: 95.0, classificacao_risco: "verde" },
  { id: "prop-8", nome: "Rio Tocantins Seca", tipo: "rio_largo", estacao: "seca", lat: -14.31, lon: -48.62, pct_agua: 0.0, mndwi_medio: -0.5543, split: "test", cidade: "Tocantins", estado: "GO", area_ha: 200, preco: 3200000, indice_resiliencia: 95.0, classificacao_risco: "verde" },
  { id: "prop-9", nome: "Rio Verde Agro Chuva", tipo: "acude_rural", estacao: "chuva", lat: -17.85, lon: -51.42, pct_agua: 0.23, mndwi_medio: -0.5649, split: "test", cidade: "Rio Verde", estado: "GO", area_ha: 120, preco: 950000, indice_resiliencia: 38.7, classificacao_risco: "vermelho" },
  { id: "prop-10", nome: "Rio Verde Agro Seca", tipo: "acude_rural", estacao: "seca", lat: -17.85, lon: -51.42, pct_agua: 0.17, mndwi_medio: -0.5793, split: "test", cidade: "Rio Verde", estado: "GO", area_ha: 120, preco: 950000, indice_resiliencia: 38.7, classificacao_risco: "vermelho" },
  { id: "prop-11", nome: "Urbano Anápolis Chuva", tipo: "hard_negative_urbano", estacao: "chuva", lat: -16.0, lon: -49.0, pct_agua: 0.0, mndwi_medio: -0.4, split: "test", cidade: "Anápolis", estado: "GO", area_ha: 50, preco: 1200000, indice_resiliencia: 0.0, classificacao_risco: "vermelho" },
  { id: "prop-12", nome: "Urbano Anápolis Seca", tipo: "hard_negative_urbano", estacao: "seca", lat: -16.0, lon: -49.0, pct_agua: 0.0, mndwi_medio: -0.45, split: "test", cidade: "Anápolis", estado: "GO", area_ha: 50, preco: 1200000, indice_resiliencia: 0.0, classificacao_risco: "vermelho" },
]

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const SUPABASE_READY = Boolean(supabaseUrl && supabaseAnonKey)

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tipo = searchParams.get("tipo")
  const estado = searchParams.get("estado")
  const risco = searchParams.get("risco")
  const municipio = searchParams.get("municipio")
  const limit = parseInt(searchParams.get("limit") || "50")

  // Se Supabase estiver configurado, usar dados em tempo real
  if (SUPABASE_READY) {
    try {
      const supabase = createClient()
      let query = supabase.from("propriedades").select("*")

      if (tipo) query = query.eq("tipo_propriedade", tipo)
      if (estado) query = query.eq("estado", estado)
      if (risco) query = query.eq("classificacao_risco", risco)
      if (municipio) query = query.ilike("cidade", `%${municipio}%`)

      query = query.limit(limit)

      const { data, error } = await query

      if (error) throw error

      const properties = data?.map((p: any) => ({
        id: p.id,
        nome: p.nome,
        tipo: p.tipo_propriedade,
        estacao: p.pct_agua_seca !== null && p.pct_agua_seca < p.pct_agua_chuva ? "seca" : "chuva",
        lat: p.latitude,
        lon: p.longitude,
        pct_agua: p.pct_agua_chuva || 0,
        mndwi_medio: p.mndwi_medio || 0,
        split: "train",
        cidade: p.cidade,
        estado: p.estado,
        area_ha: p.area_ha,
        preco: p.preco,
        indice_resiliencia: p.indice_resiliencia_hidrica,
        classificacao_risco: p.classificacao_risco,
      })) || []

      // Se o Supabase estiver configurado mas não retornar linhas (ex: RLS do anon),
      // faz fallback para os dados hardcoded de Goiás para o mapa não ficar vazio
      if (!properties || properties.length === 0) {
        let filtered = PROPERTIES_HARDCODED
        if (tipo) filtered = filtered.filter((p) => p.tipo === tipo)
        if (estado) filtered = filtered.filter((p) => p.estado === estado)
        if (risco) filtered = filtered.filter((p) => p.classificacao_risco === risco)
        if (municipio) filtered = filtered.filter((p) => p.cidade?.toLowerCase().includes(municipio.toLowerCase()))
        return NextResponse.json({ properties: filtered.slice(0, limit), total: filtered.length, source: "hardcoded" })
      }

      return NextResponse.json({ properties, total: properties.length })
    } catch {
      // Fallback para dados hardcoded em caso de erro
    }
  }

  // Fallback: dados hardcoded
  let filtered = PROPERTIES_HARDCODED

  if (tipo) filtered = filtered.filter((p) => p.tipo === tipo)
  if (estado) filtered = filtered.filter((p) => p.estado === estado)
  if (risco) filtered = filtered.filter((p) => p.classificacao_risco === risco)
  if (municipio) filtered = filtered.filter((p) => p.cidade?.toLowerCase().includes(municipio.toLowerCase()))

  return NextResponse.json({ properties: filtered.slice(0, limit), total: filtered.length })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (SUPABASE_READY) {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("propriedades")
        .insert([body])
        .select()
        .single()

      if (error) throw error

      return NextResponse.json({ success: true, property: data }, { status: 201 })
    }

    const newProperty = { id: `prop-${Date.now()}`, ...body }
    PROPERTIES_HARDCODED.push(newProperty)
    return NextResponse.json({ success: true, property: newProperty }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Erro ao criar propriedade" }, { status: 400 })
  }
}
