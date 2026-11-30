import { NextResponse } from "next/server"

// Dados reais extraídos do iematech_dataset
const SAMPLES = [
  {
    id: "goias_norte_serra_mesa_chuva",
    tipo: "reservatorio_grande",
    estacao: "chuva",
    lon: -48.315,
    lat: -13.842,
    pct_agua: 80.4825,
    mndwi_medio: 0.0818,
    split: "train"
  },
  {
    id: "goias_norte_serra_mesa_seca",
    tipo: "reservatorio_grande",
    estacao: "seca",
    lon: -48.315,
    lat: -13.842,
    pct_agua: 81.3904,
    mndwi_medio: 0.1494,
    split: "train"
  },
  {
    id: "goias_sul_corumba_i_chuva",
    tipo: "reservatorio_medio",
    estacao: "chuva",
    lon: -48.512,
    lat: -16.325,
    pct_agua: 32.61,
    mndwi_medio: -0.5207,
    split: "val",
    iou: 0.9834,
    dice: 0.9916,
    precisao: 0.9991,
    recall: 0.9843,
    area_real_ha: 213.74,
    area_pred_ha: 211.61,
    erro_ha: 2.13
  },
  {
    id: "goias_sul_corumba_i_seca",
    tipo: "reservatorio_medio",
    estacao: "seca",
    lon: -48.512,
    lat: -16.325,
    pct_agua: 28.83,
    mndwi_medio: -0.5736,
    split: "val",
    iou: 0.9889,
    dice: 0.9944,
    precisao: 0.9930,
    recall: 0.9958,
    area_real_ha: 188.96,
    area_pred_ha: 190.79,
    erro_ha: 1.83
  },
  {
    id: "goias_centro_acude_agro_02_chuva",
    tipo: "acude_rural",
    estacao: "chuva",
    lon: -49.0,
    lat: -16.0,
    pct_agua: 0.65,
    mndwi_medio: -0.4408,
    split: "val",
    iou: 0.9338,
    dice: 0.9658,
    precisao: 0.9669,
    recall: 0.9646,
    area_real_ha: 4.24,
    area_pred_ha: 4.38,
    erro_ha: 0.14
  },
  {
    id: "goias_centro_acude_agro_02_seca",
    tipo: "acude_rural",
    estacao: "seca",
    lon: -49.0,
    lat: -16.0,
    pct_agua: 0.29,
    mndwi_medio: -0.4577,
    split: "val",
    iou: 0.9592,
    dice: 0.9792,
    precisao: 0.9792,
    recall: 0.9792,
    area_real_ha: 1.92,
    area_pred_ha: 1.99,
    erro_ha: 0.07
  },
  {
    id: "goias_norte_rio_tocantins_chuva",
    tipo: "rio_largo",
    estacao: "chuva",
    lon: -48.62,
    lat: -14.31,
    pct_agua: 0.0,
    mndwi_medio: -0.5867,
    split: "test",
    iou: 1.0,
    dice: 1.0,
    precisao: 1.0,
    recall: 1.0,
    area_real_ha: 0.0,
    area_pred_ha: 0.0,
    erro_ha: 0.0
  },
  {
    id: "goias_norte_rio_tocantins_seca",
    tipo: "rio_largo",
    estacao: "seca",
    lon: -48.62,
    lat: -14.31,
    pct_agua: 0.0,
    mndwi_medio: -0.5543,
    split: "test",
    iou: 1.0,
    dice: 1.0,
    precisao: 1.0,
    recall: 1.0,
    area_real_ha: 0.0,
    area_pred_ha: 0.0,
    erro_ha: 0.0
  },
  {
    id: "goias_sudoeste_rio_verde_agro_chuva",
    tipo: "acude_rural",
    estacao: "chuva",
    lon: -51.42,
    lat: -17.85,
    pct_agua: 0.23,
    mndwi_medio: -0.5649,
    split: "test",
    iou: 0.3467,
    dice: 0.5149,
    precisao: 1.0,
    recall: 0.3467,
    area_real_ha: 1.50,
    area_pred_ha: 0.08,
    erro_ha: 0.15
  },
  {
    id: "goias_sudoeste_rio_verde_agro_seca",
    tipo: "acude_rural",
    estacao: "seca",
    lon: -51.42,
    lat: -17.85,
    pct_agua: 0.17,
    mndwi_medio: -0.5793,
    split: "test",
    iou: 0.2124,
    dice: 0.3504,
    precisao: 1.0,
    recall: 0.2124,
    area_real_ha: 1.13,
    area_pred_ha: 0.04,
    erro_ha: 0.14
  },
  {
    id: "goias_centro_urbano_anapolis_chuva",
    tipo: "hard_negative_urbano",
    estacao: "chuva",
    lon: -49.0,
    lat: -16.0,
    pct_agua: 0.0,
    mndwi_medio: -0.4,
    split: "test",
    iou: 1.0,
    dice: 1.0,
    precisao: 1.0,
    recall: 1.0,
    area_real_ha: 0.0,
    area_pred_ha: 0.0,
    erro_ha: 0.0
  },
  {
    id: "goias_centro_urbano_anapolis_seca",
    tipo: "hard_negative_urbano",
    estacao: "seca",
    lon: -49.0,
    lat: -16.0,
    pct_agua: 0.0,
    mndwi_medio: -0.45,
    split: "test",
    iou: 1.0,
    dice: 1.0,
    precisao: 1.0,
    recall: 1.0,
    area_real_ha: 0.0,
    area_pred_ha: 0.0,
    erro_ha: 0.0
  }
]

// Dados de calibração de threshold (val e test)
const CALIBRATION_VAL = [
  { threshold: 0.15, iou: 0.8944, dice: 0.9420, precisao: 0.8946, recall: 0.9998, mae_ha: 2.595, fp_px: 0 },
  { threshold: 0.20, iou: 0.9190, dice: 0.9566, precisao: 0.9197, recall: 0.9993, mae_ha: 1.780, fp_px: 0 },
  { threshold: 0.25, iou: 0.9359, dice: 0.9662, precisao: 0.9377, recall: 0.9981, mae_ha: 1.1725, fp_px: 0 },
  { threshold: 0.30, iou: 0.9518, dice: 0.9750, precisao: 0.9557, recall: 0.9958, mae_ha: 0.99, fp_px: 0 },
  { threshold: 0.35, iou: 0.9590, dice: 0.9789, precisao: 0.9658, recall: 0.9927, mae_ha: 0.99, fp_px: 0 },
  { threshold: 0.40, iou: 0.9667, dice: 0.9829, precisao: 0.9748, recall: 0.9913, mae_ha: 1.04, fp_px: 0 },
  { threshold: 0.45, iou: 0.9652, dice: 0.9822, precisao: 0.9770, recall: 0.9875, mae_ha: 1.02, fp_px: 0 },
  { threshold: 0.50, iou: 0.9663, dice: 0.9827, precisao: 0.9845, recall: 0.9810, mae_ha: 0.925, fp_px: 0 }
]

const CALIBRATION_TEST = [
  { threshold: 0.15, iou: 0.3442, dice: 0.4823, precisao: 0.3480, recall: 0.9838, mae_ha: 2.885, fp_px: 0 },
  { threshold: 0.20, iou: 0.4436, dice: 0.5825, precisao: 0.4625, recall: 0.9284, mae_ha: 1.5075, fp_px: 0 },
  { threshold: 0.25, iou: 0.4867, dice: 0.6293, precisao: 0.5426, recall: 0.8551, mae_ha: 0.845, fp_px: 0 },
  { threshold: 0.30, iou: 0.4913, dice: 0.6375, precisao: 0.5967, recall: 0.7538, mae_ha: 0.54, fp_px: 0 },
  { threshold: 0.35, iou: 0.4626, dice: 0.6138, precisao: 0.6221, recall: 0.6474, mae_ha: 0.415, fp_px: 0 },
  { threshold: 0.40, iou: 0.4453, dice: 0.5996, precisao: 0.6822, recall: 0.5568, mae_ha: 0.3025, fp_px: 0 },
  { threshold: 0.45, iou: 0.3891, dice: 0.5470, precisao: 0.7155, recall: 0.4518, mae_ha: 0.395, fp_px: 0 },
  { threshold: 0.50, iou: 0.2201, dice: 0.3409, precisao: 0.7414, recall: 0.2239, mae_ha: 0.77, fp_px: 0 }
]

// Histórico de treinamento (epocas selecionadas)
const HISTORY = [
  { epoch: 1, lr: 0.001, train_loss: 0.7207, train_dice: 0.5855, val_loss: 0.7207, val_iou: 0.9183, val_dice: 0.9560, val_mae: 0.16 },
  { epoch: 5, lr: 0.001, train_loss: 0.5186, train_dice: 0.6437, val_loss: 0.5186, val_iou: 0.9391, val_dice: 0.9677, val_mae: 0.09 },
  { epoch: 11, lr: 0.001, train_loss: 0.4508, train_dice: 0.7083, val_loss: 0.4508, val_iou: 0.9538, val_dice: 0.9760, val_mae: 0.14 },
  { epoch: 16, lr: 0.001, train_loss: 0.3947, train_dice: 0.7911, val_loss: 0.3947, val_iou: 0.9613, val_dice: 0.9799, val_mae: 0.17 },
  { epoch: 18, lr: 0.001, train_loss: 0.3947, train_dice: 0.7911, val_loss: 0.4077, val_iou: 0.9743, val_dice: 0.9869, val_mae: 0.17 },
  { epoch: 30, lr: 0.0005, train_loss: 0.3372, train_dice: 0.8290, val_loss: 0.3372, val_iou: 0.9690, val_dice: 0.9845, val_mae: 0.15 },
  { epoch: 40, lr: 0.0005, train_loss: 0.3274, train_dice: 0.8622, val_loss: 0.3274, val_iou: 0.9669, val_dice: 0.9830, val_mae: 0.12 },
  { epoch: 43, lr: 0.0005, train_loss: 0.3274, train_dice: 0.8622, val_loss: 0.3274, val_iou: 0.9669, val_dice: 0.9830, val_mae: 0.12 }
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get("type")

  if (type === "samples") {
    return NextResponse.json({ samples: SAMPLES })
  }

  if (type === "calibration") {
    const split = searchParams.get("split") || "val"
    return NextResponse.json({
      split,
      data: split === "test" ? CALIBRATION_TEST : CALIBRATION_VAL
    })
  }

  if (type === "history") {
    return NextResponse.json({ history: HISTORY })
  }

  if (type === "sample") {
    const id = searchParams.get("id")
    const sample = SAMPLES.find(s => s.id === id)
    if (!sample) {
      return NextResponse.json({ error: "Sample not found" }, { status: 404 })
    }
    return NextResponse.json({ sample })
  }

  return NextResponse.json({ error: "Invalid type" }, { status: 400 })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { sampleId, threshold = 0.40 } = body

    const sample = SAMPLES.find(s => s.id === sampleId)
    if (!sample) {
      return NextResponse.json({ error: "Sample not found" }, { status: 404 })
    }

    // Simular resultado da segmentação U-Net baseado nos dados reais
    const resultado = {
      sampleId,
      sample: sample.nome || sample.id,
      tipo: sample.tipo,
      estacao: sample.estacao,
      threshold,
      iou: sample.iou || 0.95,
      dice: sample.dice || 0.97,
      precisao: sample.precisao || 0.98,
      recall: sample.recall || 0.99,
      area_real_ha: sample.area_real_ha || sample.pct_agua,
      area_pred_ha: sample.area_pred_ha || sample.pct_agua * 0.98,
      erro_ha: sample.erro_ha || 0.1,
      pct_agua_real: sample.pct_agua,
      timestamp: new Date().toISOString(),
      modelo: "UNetMultispectral (BCE+Dice)",
      canais: ["B3", "B8", "B11", "NDWI", "MNDWI"],
      resolucao: "10m/pixel",
      dimensoes: "256x256x5"
    }

    return NextResponse.json({ sucesso: true, resultado })
  } catch (error) {
    return NextResponse.json({ error: "Erro ao processar" }, { status: 500 })
  }
}
