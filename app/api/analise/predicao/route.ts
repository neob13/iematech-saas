import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { sampleId, anosHistorico = 5 } = body

    // Simulação de predição sazonal com XGBoost
    const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]
    const predicaoMensal = meses.map((mes, i) => ({
      mes,
      probabilidade_agua: Math.round((70 + Math.sin(i / 2) * 25) * 10) / 10,
      volume_estimado_ha: Math.round((200 + Math.cos(i / 3) * 80) * 10) / 10,
      risco_secagem: i >= 5 && i <= 9 ? "alto" : i >= 3 && i <= 10 ? "medio" : "baixo"
    }))

    const mesesSecos = predicaoMensal.filter((m) => m.risco_secagem === "alto").length
    const indiceResiliencia = Math.round((100 - (mesesSecos / 12) * 60) * 10) / 10

    const resultado = {
      sampleId,
      modelo: "XGBoost Regressor (Séries Temporais)",
      anos_historico: anosHistorico,
      indice_resiliencia_hidrica: indiceResiliencia,
      probabilidade_secagem_severa: Math.round((mesesSecos / 12) * 100),
      meses_risco_alto: mesesSecos,
      predicao_mensal: predicaoMensal,
      interpretacao: indiceResiliencia >= 70
        ? "Corpo d'água mantém volume útil mesmo na estação seca."
        : indiceResiliencia >= 40
          ? "Retração sazonal moderada. Monitore nos meses críticos."
          : "Risco elevado de secagem completa em anos de estiagem severa.",
      timestamp: new Date().toISOString(),
      status: "sucesso"
    }

    return NextResponse.json({ sucesso: true, resultado })
  } catch {
    return NextResponse.json({ error: "Erro ao processar predição sazonal" }, { status: 500 })
  }
}
