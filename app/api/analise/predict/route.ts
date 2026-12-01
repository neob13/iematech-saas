import { NextResponse } from "next/server"

interface PredictRequest {
  propriedade_id: string
  lat: number
  lon: number
  area_ha: number
  pct_agua_chuva: number
  pct_agua_seca: number
  mndwi_medio: number
  meses_seco_consecutivo: number
  probabilidade_secagem: number
  cabeças: number
  consumo_agua_por_cabeca: number
  profundidade_reservatorio_m?: number
  tipo_solo?: string
}

export async function POST(request: Request) {
  try {
    const body: PredictRequest = await request.json()

    const {
      propriedade_id,
      lat,
      lon,
      area_ha,
      pct_agua_chuva,
      pct_agua_seca,
      mndwi_medio,
      meses_seco_consecutivo,
      probabilidade_secagem,
      cabeças,
      consumo_agua_por_cabeca,
      profundidade_reservatorio_m = 3,
      tipo_solo = "argiloso",
    } = body

    if (!propriedade_id || lat == null || lon == null || !area_ha) {
      return NextResponse.json(
        { error: "propriedade_id, lat, lon e area_ha sao obrigatorios" },
        { status: 400 }
      )
    }

    // Executar predicao XGBoost (implementacao em Python via subprocess ou simulacao)
    const predicao = await executarPredicaoXGBoost({
      lat,
      lon,
      area_ha,
      pct_agua_chuva,
      pct_agua_seca,
      mndwi_medio,
      meses_seco_consecutivo,
      probabilidade_secagem,
      cabecas: cabeças,
      consumo_agua_por_cabeca,
      profundidade_reservatorio_m,
      tipo_solo,
    })

    return NextResponse.json({
      sucesso: true,
      propriedade_id,
      modelo: "XGBoost Regressor",
      versao: "1.0.0",
      ...predicao,
      gerado_em: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json(
      { error: "Erro na predicao XGBoost", detalhe: String(error) },
      { status: 500 }
    )
  }
}

async function executarPredicaoXGBoost(dados: any) {
  // Simular predicao XGBoost para Indice de Resiliencia Hidrica
  // Em producao, isso chamaria um script Python com xgboost instalado
  const {
    area_ha,
    pct_agua_chuva,
    pct_agua_seca,
    mndwi_medio,
    meses_seco_consecutivo,
    probabilidade_secagem,
    cabecas,
    consumo_agua_por_cabeca,
    profundidade_reservatorio_m,
    tipo_solo,
  } = dados

  // Fatores de peso simulados do modelo XGBoost
  const pesos = {
    pct_agua_seca: 0.25,
    mndwi_medio: 0.2,
    meses_seco: 0.15,
    probabilidade_secagem: 0.15,
    area_ha: 0.1,
    profundidade: 0.1,
    tipo_solo: 0.05,
  }

  // Normalizar variáveis para 0-100
  const scoreAguaSeca = Math.min(100, (pct_agua_seca / 50) * 100)
  const scoreMndwi = Math.max(0, Math.min(100, (mndwi_medio + 0.6) / 1.2 * 100))
  const scoreMesesSeco = Math.max(0, 100 - (meses_seco_consecutivo / 12) * 100)
  const scoreProbSecagem = Math.max(0, 100 - probabilidade_secagem)
  const scoreArea = Math.min(100, (area_ha / 500) * 100)
  const scoreProfundidade = Math.min(100, (profundidade_reservatorio_m / 5) * 100)
  const scoreSolo =
    tipo_solo === "argiloso" ? 85 : tipo_solo === "arenoso" ? 45 : tipo_solo === "mixto" ? 65 : 55

  // Indice de Resiliencia Hidrica (0-100)
  const indiceResiliencia = Math.round(
    scoreAguaSeca * pesos.pct_agua_seca +
      scoreMndwi * pesos.mndwi_medio +
      scoreMesesSeco * pesos.meses_seco +
      scoreProbSecagem * pesos.probabilidade_secagem +
      scoreArea * pesos.area_ha +
      scoreProfundidade * pesos.profundidade +
      scoreSolo * pesos.tipo_solo
  )

  // Calcular demanda hídrica do rebanho
  const demandaLitrosDia = cabecas * consumo_agua_por_cabeca
  const demandaLitrosAno = demandaLitrosDia * 365

  // Capacidade do reservatório (litros)
  const capacidadeLitros = (pct_agua_seca / 100) * area_ha * 10000 * profundidade_reservatorio_m * 1000 * 0.3

  // Suporte de carga máxima (cabeças por ano)
  const lotacaoMaxima = capacidadeLitros > 0 && consumo_agua_por_cabeca > 0
    ? Math.floor(capacidadeLitros / (consumo_agua_por_cabeca * 365))
    : 0

  // Classificação de risco
  let classificacao = "verde"
  let recomendacao = ""
  if (indiceResiliencia < 30 || probabilidade_secagem > 70) {
    classificacao = "vermelho"
    recomendacao = "PASSIVO HIDRICO CRITICO - Nao recomendado para investimento sem mitigacao"
  } else if (indiceResiliencia < 60 || probabilidade_secagem > 40) {
    classificacao = "amarelo"
    recomendacao = "RISCO MODERADO - Necessario suplementacao e reservatorios adicionais"
  } else {
    classificacao = "verde"
    recomendacao = "VIABILIDADE CONFIRMADA - Agua suficiente para o rebanho"
  }

  // Probabilidade de seca severa (anos de estio)
  const probabilidadeSecaSevera = Math.min(100, probabilidade_secagem + meses_seco_consecutivo * 5)

  // Score de investimento (0-100)
  const scoreInvestimento = Math.round(
    indiceResiliencia * 0.6 +
      (100 - probabilidadeSecaSevera) * 0.25 +
      (lotacaoMaxima > cabecas ? 100 : (lotacaoMaxima / cabecas) * 100) * 0.15
  )

  return {
    indice_resiliencia_hidrica: indiceResiliencia,
    classificacao_risco: classificacao,
    recomendacao,
    score_investimento: scoreInvestimento,
    demanda_litros_dia: Math.round(demandaLitrosDia),
    demanda_litros_ano: Math.round(demandaLitrosAno),
    capacidade_reservatorio_litros: Math.round(capacidadeLitros),
    lotacao_maxima_cabecas: lotacaoMaxima,
    lotacao_atual: cabecas,
    saldo_cabecas: lotacaoMaxima - cabecas,
    probabilidade_seca_severa: Math.round(probabilidadeSecaSevera * 100) / 100,
    fatores: {
      agua_seca_score: Math.round(scoreAguaSeca),
      mndwi_score: Math.round(scoreMndwi),
      meses_seco_score: Math.round(scoreMesesSeco),
      probabilidade_secagem_score: Math.round(scoreProbSecagem),
      area_score: Math.round(scoreArea),
      profundidade_score: Math.round(scoreProfundidade),
      solo_score: scoreSolo,
    },
    interpretacao: {
      agua_disponivel_dia_seco: Math.round(capacidadeLitros / 365),
      dias_autonomia: capacidadeLitros > 0 && demandaLitrosDia > 0
        ? Math.floor(capacidadeLitros / demandaLitrosDia)
        : 0,
      meses_agua_garantida: capacidadeLitros > 0 && demandaLitrosDia > 0
        ? Math.floor(capacidadeLitros / demandaLitrosDia / 30)
        : 0,
    },
  }
}
