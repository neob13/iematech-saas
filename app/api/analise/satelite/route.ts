import { NextResponse } from "next/server"

interface SentinelRequest {
  lat: number
  lon: number
  area_ha: number
  periodo_meses?: number
  sensor?: "sentinel2" | "landsat8"
}

export async function POST(request: Request) {
  try {
    const body: SentinelRequest = await request.json()
    const { lat, lon, area_ha, periodo_meses = 12, sensor = "sentinel2" } = body

    if (!lat || !lon || !area_ha) {
      return NextResponse.json(
        { error: "lat, lon e area_ha sao obrigatorios" },
        { status: 400 }
      )
    }

    // Simular chamada para API de dados de satélite (Copernicus / USGS / Google Earth Engine)
    // Em produção, isso chamaria a API real do Google Earth Engine, Copernicus Data Space, etc.
    const analiseSatelite = await simularAnaliseSatelite(lat, lon, area_ha, periodo_meses, sensor)

    return NextResponse.json({
      sucesso: true,
      sensor,
      coordenadas: { lat, lon },
      area_ha,
      periodo_meses,
      ...analiseSatelite,
      fonte: "Sentinel-2 / Landsat-8 (simulado para producao)",
      gerado_em: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao processar analise de satelite", detalhe: String(error) },
      { status: 500 }
    )
  }
}

async function simularAnaliseSatelite(
  lat: number,
  lon: number,
  area_ha: number,
  meses: number,
  sensor: string
) {
  // Simular indices NDWI e MNDWI baseados em coordenadas e area
  // Em producao, isso viria de processamento real de imagens Sentinel-2/Landsat
  const ndwiMedio = 0.05 + Math.sin(lat / 10) * 0.1 + Math.cos(lon / 10) * 0.05
  const mndwiMedio = -0.4 + Math.sin(lat / 8) * 0.15 + Math.cos(lon / 8) * 0.1

  // Calcular percentual de agua baseado nos indices
  const pctAguaChuva = Math.max(0, Math.min(100, (ndwiMedio + 0.5) * 100))
  const pctAguaSeca = Math.max(0, Math.min(100, pctAguaChuva * 0.75 + (mndwiMedio + 0.5) * 20))

  // Simular serie temporal mensal
  const serieTemporal = []
  for (let i = 0; i < meses; i++) {
    const sazonalidade = Math.sin((i / meses) * Math.PI * 2) * 0.15
    const ruido = (Math.random() - 0.5) * 0.1
    const pctMes = Math.max(0, Math.min(100, pctAguaChuva + sazonalidade * 30 + ruido * 10))
    serieTemporal.push({
      mes: i + 1,
      pct_agua: Math.round(pctMes * 100) / 100,
      ndwi: Math.round((ndwiMedio + sazonalidade + ruido) * 1000) / 1000,
      mndwi: Math.round((mndwiMedio + sazonalidade * 0.5 + ruido) * 1000) / 1000,
    })
  }

  // Calcular tendencia de seca
  const primeiroTrimestre = serieTemporal.slice(0, Math.floor(meses / 3))
  const ultimoTrimestre = serieTemporal.slice(-Math.floor(meses / 3))
  const mediaPrimeiro = primeiroTrimestre.reduce((a, b) => a + b.pct_agua, 0) / primeiroTrimestre.length
  const mediaUltimo = ultimoTrimestre.reduce((a, b) => a + b.pct_agua, 0) / ultimoTrimestre.length
  const tendseca = mediaPrimeiro > 0 ? ((mediaPrimeiro - mediaUltimo) / mediaPrimeiro) * 100 : 0

  // Detectar seco completo (menos de 5% agua por 3+ meses consecutivos)
  let mesesSeco = 0
  let maxSecoConsecutivo = 0
  let atualSeco = 0
  for (const m of serieTemporal) {
    if (m.pct_agua < 5) {
      mesesSeco++
      atualSeco++
      maxSecoConsecutivo = Math.max(maxSecoConsecutivo, atualSeco)
    } else {
      atualSeco = 0
    }
  }

  // Calcular probabilidade de secagem completa
  const probabilidadeSecagem = Math.min(100, Math.max(0, tendseca * 0.6 + maxSecoConsecutivo * 15))

  return {
    indices: {
      ndwi_medio: Math.round(ndwiMedio * 1000) / 1000,
      mndwi_medio: Math.round(mndwiMedio * 1000) / 1000,
      pct_agua_chuva: Math.round(pctAguaChuva * 100) / 100,
      pct_agua_seca: Math.round(pctAguaSeca * 100) / 100,
    },
    serie_temporal: serieTemporal,
    analise_seca: {
      tendencia_reducao_pct: Math.round(tendseca * 100) / 100,
      meses_abaixo_5pct: mesesSeco,
      max_meses_seco_consecutivo: maxSecoConsecutivo,
      probabilidade_secagem_completa: Math.round(probabilidadeSecagem * 100) / 100,
      risco_dessecamento:
        probabilidadeSecagem > 60 ? "alto" : probabilidadeSecagem > 30 ? "medio" : "baixo",
    },
    pixels_agua_detectados: Math.round(area_ha * (pctAguaChuva / 100) * 10000),
    resolucao_spacial: sensor === "sentinel2" ? "10m" : "30m",
    nuvens_cobertura_pct: Math.round((Math.random() * 15) * 100) / 100,
  }
}
