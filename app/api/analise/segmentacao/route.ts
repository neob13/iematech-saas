import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { sampleId, threshold = 0.40 } = body

    // Simulação de resultado de segmentação U-Net
    const resultado = {
      sampleId,
      modelo: "UNetMultispectral (BCE+Dice)",
      threshold,
      canais: ["B3", "B8", "B11", "NDWI", "MNDWI"],
      resolucao: "10m/pixel",
      dimensoes: "256x256x5",
      iou: 0.9743,
      dice: 0.9869,
      precisao: 0.9910,
      recall: 0.9840,
      area_agua_ha: 213.74,
      area_pred_ha: 211.61,
      erro_absoluto_ha: 2.13,
      timestamp: new Date().toISOString(),
      status: "sucesso"
    }

    return NextResponse.json({ sucesso: true, resultado })
  } catch {
    return NextResponse.json({ error: "Erro ao processar segmentação" }, { status: 500 })
  }
}
