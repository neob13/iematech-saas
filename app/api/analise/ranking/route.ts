import { NextResponse } from "next/server"

interface RankingRequest {
  cabecas: number
  consumo_por_cabeca: number
  regiao?: string
  tipo_risco_maximo?: string
  preco_maximo?: number
  area_minima?: number
}

interface PropriedadeRanking {
  id: string
  nome: string
  tipo: string
  cidade: string
  estado: string
  lat: number
  lon: number
  area_ha: number
  preco: number
  pct_agua_chuva: number
  pct_agua_seca: number
  mndwi_medio: number
  indice_resiliencia: number
  classificacao_risco: string
  score_compatibilidade: number
  demanda_litros_dia: number
  capacidade_litros: number
  lotacao_maxima: number
  saldo_cabecas: number
  meses_agua: number
  alerta_passivo: boolean
  preco_por_hectare: number
  recomendacao: string
}

export async function POST(request: Request) {
  try {
    const body: RankingRequest = await request.json()
    const { cabecas, consumo_por_cabeca, regiao, tipo_risco_maximo, preco_maximo, area_minima } = body

    if (!cabecas || !consumo_por_cabeca) {
      return NextResponse.json(
        { error: "cabecas e consumo_por_cabeca sao obrigatorios" },
        { status: 400 }
      )
    }

    // Buscar propriedades
    const resposta = await fetch(`${process.env.NEXT_PUBLIC_URL || "http://localhost:3000"}/api/propriedades`)
    const dados = await resposta.json()
    const propriedades = dados.properties || []

    const demandaLitrosDia = cabecas * consumo_por_cabeca
    const demandaLitrosAno = demandaLitrosDia * 365

    const ranking: PropriedadeRanking[] = propriedades.map((p: any) => {
      const profundidade = 3
      const coeficiente = 0.3
      const capacidadeLitros = (p.pct_agua_seca || 0) / 100 * p.area_ha * 10000 * profundidade * 1000 * coeficiente
      const lotacaoMaxima = capacidadeLitros > 0 && consumo_por_cabeca > 0
        ? Math.floor(capacidadeLitros / (consumo_por_cabeca * 365))
        : 0
      const saldoCabecas = lotacaoMaxima - cabecas
      const mesesAgua = capacidadeLitros > 0 && demandaLitrosDia > 0
        ? Math.floor(capacidadeLitros / demandaLitrosDia / 30)
        : 0

      // Score de compatibilidade (0-100)
      const scoreAgua = Math.min(100, (p.indice_resiliencia || 50))
      const scoreLotacao = saldoCabecas >= 0 ? 100 : Math.max(0, (lotacaoMaxima / cabecas) * 100)
      const scorePreco = preco_maximo && p.preco
        ? Math.max(0, 100 - ((p.preco - preco_maximo) / preco_maximo) * 100)
        : 100
      const scoreArea = area_minima && p.area_ha
        ? Math.min(100, (p.area_ha / area_minima) * 100)
        : 100

      const scoreCompatibilidade = Math.round(
        scoreAgua * 0.4 +
        scoreLotacao * 0.35 +
        scorePreco * 0.15 +
        scoreArea * 0.1
      )

      const alertaPassivo = (p.classificacao_risco === "vermelho") || (p.indice_resiliencia || 100) < 30 || saldoCabecas < -50

      let recomendacao = ""
      if (alertaPassivo) {
        recomendacao = "ALERTA: Risco de passivo hidrico - Nao recomendado"
      } else if (scoreCompatibilidade >= 80) {
        recomendacao = "EXCELENTE - Alta viabilidade para o rebanho especificado"
      } else if (scoreCompatibilidade >= 60) {
        recomendacao = "BOM - Viabilidade adequada com pequenas melhorias"
      } else if (scoreCompatibilidade >= 40) {
        recomendacao = "REGULAR - Necessario investimento em infraestrutura hidrica"
      } else {
        recomendacao = "BAIXA - Nao recomendado para o rebanho especificado"
      }

      return {
        id: p.id,
        nome: p.nome,
        tipo: p.tipo,
        cidade: p.cidade,
        estado: p.estado,
        lat: p.lat,
        lon: p.lon,
        area_ha: p.area_ha,
        preco: p.preco,
        pct_agua_chuva: p.pct_agua,
        pct_agua_seca: p.pct_agua * 0.85,
        mndwi_medio: p.mndwi_medio,
        indice_resiliencia: p.indice_resiliencia || 50,
        classificacao_risco: p.classificacao_risco,
        score_compatibilidade: scoreCompatibilidade,
        demanda_litros_dia: Math.round(demandaLitrosDia),
        capacidade_litros: Math.round(capacidadeLitros),
        lotacao_maxima: lotacaoMaxima,
        saldo_cabecas: saldoCabecas,
        meses_agua: mesesAgua,
        alerta_passivo: alertaPassivo,
        preco_por_hectare: p.area_ha ? Math.round(p.preco / p.area_ha) : 0,
        recomendacao,
      }
    })

    // Aplicar filtros
    let filtrado = ranking
    if (regiao) {
      filtrado = filtrado.filter((p) => p.estado?.toLowerCase().includes(regiao.toLowerCase()) || p.cidade?.toLowerCase().includes(regiao.toLowerCase()))
    }
    if (tipo_risco_maximo) {
      const ordemRisco = { verde: 0, amarelo: 1, vermelho: 2 }
      const limite = ordemRisco[tipo_risco_maximo as keyof typeof ordemRisco] || 2
      filtrado = filtrado.filter((p) => (ordemRisco[p.classificacao_risco as keyof typeof ordemRisco] || 2) <= limite)
    }
    if (preco_maximo) {
      filtrado = filtrado.filter((p) => p.preco <= preco_maximo)
    }
    if (area_minima) {
      filtrado = filtrado.filter((p) => p.area_ha >= area_minima)
    }

    // Ordenar por score de compatibilidade (melhores primeiro)
    filtrado.sort((a, b) => b.score_compatibilidade - a.score_compatibilidade)

    return NextResponse.json({
      sucesso: true,
      demanda_litros_dia: Math.round(demandaLitrosDia),
      demanda_litros_ano: Math.round(demandaLitrosAno),
      total_propriedades: filtrado.length,
      propriedades: filtrado,
      gerado_em: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao gerar ranking", detalhe: String(error) },
      { status: 500 }
    )
  }
}
