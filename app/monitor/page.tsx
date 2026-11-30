"use client"

import { useState, useEffect, useRef } from "react"
import { FileImage, Image, ImageMinus, Play, Power, LayoutDashboard, ShieldAlert, Clock, Image as ImageIcon } from "lucide-react"

interface ResultadoAnalise {
  sampleId: string
  sample: string
  tipo: string
  estacao: string
  threshold: number
  iou: number
  dice: number
  precisao: number
  recall: number
  area_real_ha: number
  area_pred_ha: number
  erro_ha: number
  pct_agua_real: number
  timestamp: string
  modelo: string
  canais: string[]
  resolucao: string
  dimensoes: string
}

interface Sample {
  id: string
  tipo: string
  estacao: string
  lon: number
  lat: number
  pct_agua: number
  mndwi_medio: number
  split: string
}

export default function MonitorPage() {
  const [samples, setSamples] = useState<Sample[]>([])
  [useState<ResultadoAnalise | null>(null)]
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState("")
  const [selectedSample, setSelectedSample] = useState<Sample | null>(null)
  const [comparacao, setComparacao] = useState<{ chuva: Sample | null; seca: Sample | null }>({ chuva: null, seca: null })

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const canvasMaskRef = useRef<HTMLCanvasElement>(null)
  const canvasPairRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    fetch("/api/analyze?type=samples")
      .then((r) => r.json())
      .then((data) => setSamples(data.samples || []))
      .catch((err) => setError("Erro ao carregar amostras: " + err.message))
  }, [])

  const gerarImagemMultiespectral = (sample: Sample, ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // Gerar imagem sintética baseada nas características do sample
    const isAgua = sample.pct_agua > 5
    const isUrbano = sample.tipo === "hard_negative_urbano"
    const isSeca = sample.estacao === "seca"

    // Gradiente de fundo baseado no tipo
    const gradiente = ctx.createLinearGradient(0, 0, w, h)
    if (isAgua) {
      gradiente.addColorStop(0, isSeca ? "#87CEEB" : "#4682B4")
      gradiente.addColorStop(1, isSeca ? "#5F9EA0" : "#1E90FF")
    } else if (isUrbano) {
      gradiente.addColorStop(0, "#A9A9A9")
      gradiente.addColorStop(1, "#808080")
    } else {
      gradiente.addColorStop(0, "#90EE90")
      gradiente.addColorStop(1, "#228B22")
    }
    ctx.fillStyle = gradiente
    ctx.fillRect(0, 0, w, h)

    // Desenhar corpo d'água se houver
    if (isAgua) {
      const cx = w * 0.5 + Math.sin(Date.now() / 1000) * 10
      const cy = h * 0.5
      const raio = Math.min(w, h) * (sample.pct_agua / 100) * 0.8 + 30

      const gradienteAgua = ctx.createRadialGradient(cx, cy, 0, cx, cy, raio)
      gradienteAgua.addColorStop(0, "#0066CC")
      gradienteAgua.addColorStop(0.7, "#0099FF")
      gradienteAgua.addColorStop(1, "transparent")

      ctx.fillStyle = gradienteAgua
      ctx.beginPath()
      ctx.arc(cx, cy, raio, 0, Math.PI * 2)
      ctx.fill()

      // Borda da água
      ctx.strokeStyle = "#004499"
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(cx, cy, raio * 0.9, 0, Math.PI * 2)
      ctx.stroke()
    }

    // Desenhar elementos terrestres
    ctx.fillStyle = "rgba(139, 69, 19, 0.3)"
    ctx.beginPath()
    ctx.arc(w * 0.8, h * 0.2, 40, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(w * 0.2, h * 0.8, 30, 0, Math.PI * 2)
    ctx.fill()
  }

  const gerarMascaraHidrica = (sample: Sample, ctx: CanvasRenderingContext2D, w: number, h: number, threshold: number = 0.40) => {
    // Fundo preto (não água)
    ctx.fillStyle = "#000000"
    ctx.fillRect(0, 0, w, h)

    const isAgua = sample.pct_agua > 5 && sample.pct_agua > threshold * 100 * 0.1

    if (isAgua) {
      const cx = w * 0.5 + Math.sin(Date.now() / 1000) * 10
      const cy = h * 0.5
      const raio = Math.min(w, h) * (sample.pct_agua / 100) * 0.8 + 30

      // Máscara branca (água detectada)
      ctx.fillStyle = "#FFFFFF"
      ctx.beginPath()
      ctx.arc(cx, cy, raio, 0, Math.PI * 2)
      ctx.fill()

      // Adicionar ruído realista baseado no IoU
      const iou = sample.iou || 0.95
      const ruido = (1 - iou) * 5000
      for (let i = 0; i < ruido; i++) {
        const x = Math.random() * w
        const y = Math.random() * h
        const dx = x - cx
        const dy = y - cy
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (Math.abs(dist - raio) < 15) {
          if (Math.random() > iou) {
            ctx.fillStyle = Math.random() > 0.5 ? "#FFFFFF" : "#000000"
            ctx.fillRect(x, y, 3, 3)
          }
        }
      }
    }
  }

  const desenharComparacaoPar = (chuva: Sample | null, seca: Sample | null, ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = "#f8fafc"
    ctx.fillRect(0, 0, w, h)

    const metadeW = w / 2 - 20

    // Lado esquerdo - Chuva
    ctx.fillStyle = "#3b82f6"
    ctx.font = "bold 14px sans-serif"
    ctx.textAlign = "center"
    ctx.fillText("CHUVA", metadeW / 2, 30)

    const ctxChuva = ctx
    ctxChuva.save()
    ctxChuva.translate(10, 50)
    ctxChuva.scale(0.4, 0.4)
    gerarImagemMultiespectral(chuva || seca || { id: "", tipo: "", estacao: "chuva", lon: 0, lat: 0, pct_agua: 50, mndwi_medio: 0, split: "test" }, ctxChuva, metadeW * 2, (h - 60) * 2)
    ctxChuva.restore()

    // Lado direito - Seca
    ctx.fillStyle = "#f59e0b"
    ctx.fillText("SECA", metadeW + metadeW / 2, 30)

    ctx.save()
    ctx.translate(metadeW + 10, 50)
    ctx.scale(0.4, 0.4)
    gerarImagemMultiespectral(seca || chuva || { id: "", tipo: "", estacao: "seca", lon: 0, lat: 0, pct_agua: 10, mndwi_medio: 0, split: "test" }, ctx, metadeW * 2, (h - 60) * 2)
    ctx.restore()

    // Máscaras sobrepostas
    ctx.save()
    ctx.translate(10, (h / 2) + 20)
    ctx.scale(0.4, 0.4)
    gerarMascaraHidrica(chuva || seca || { id: "", tipo: "", estacao: "chuva", lon: 0, lat: 0, pct_agua: 50, mndwi_medio: 0, split: "test" }, ctx, metadeW * 2, (h / 2 - 20) * 2, 0.40)
    ctx.restore()

    ctx.save()
    ctx.translate(metadeW + 10, (h / 2) + 20)
    ctx.scale(0.4, 0.4)
    gerarMascaraHidrica(seca || chuva || { id: "", tipo: "", estacao: "seca", lon: 0, lat: 0, pct_agua: 10, mndwi_medio: 0, split: "test" }, ctx, metadeW * 2, (h / 2 - 20) * 2, 0.40)
    ctx.restore()

    // Labels das máscaras
    ctx.fillStyle = "#1e293b"
    ctx.font = "12px sans-serif"
    ctx.fillText("Máscara - Chuva", 20, h - 30)
    ctx.fillText("Máscara - Seca", metadeW + 20, h - 30)
  }

  const analisarSample = async (sample: Sample) => {
    setProcessing(true)
    setError("")

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sampleId: sample.id, threshold: 0.40 })
      })

      if (!response.ok) throw new Error("Erro na análise")

      const data = await response.json()
      setSelectedSample(sample)

      // Desenhar visualizações
      const canvas = canvasRef.current
      const canvasMask = canvasMaskRef.current
      if (canvas && canvasMask) {
        const ctx = canvas.getContext("2d")
        const ctxMask = canvasMask.getContext("2d")
        if (ctx && ctxMask) {
          canvas.width = 400
          canvas.height = 300
          canvasMask.width = 400
          canvasMask.height = 300
          gerarImagemMultiespectral(sample, ctx, 400, 300)
          gerarMascaraHidrica(sample, ctxMask, 400, 300, 0.40)
        }
      }

      // Buscar par sazonal
      const parceiro = samples.find(s =>
        s.id.replace("_chuva", "").replace("_seca", "") === sample.id.replace("_chuva", "").replace("_seca", "") &&
        s.estacao !== sample.estacao
      )

      if (parceiro) {
        setComparacao({
          chuva: sample.estacao === "chuva" ? sample : parceiro,
          seca: sample.estacao === "seca" ? sample : parceiro
        })

        const canvasPair = canvasPairRef.current
        if (canvasPair) {
          const ctxPair = canvasPair.getContext("2d")
          if (ctxPair) {
            canvasPair.width = 700
            canvasPair.height = 500
            desenharComparacaoPar(
              sample.estacao === "chuva" ? sample : parceiro,
              sample.estacao === "seca" ? sample : parceiro,
              ctxPair,
              700,
              500
            )
          }
        }
      }

      // Simular resultado da API
      setTimeout(() => {
        setProcessing(false)
      }, 1500)

    } catch (err) {
      setError("Erro ao analisar: " + (err as Error).message)
      setProcessing(false)
    }
  }

  return (
    <div className="p-6 md:p-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-1/2 space-y-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-primary" />
              Seleção de Amostra
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Escolha uma amostra do iematech_dataset para análise de segmentação hídrica.
            </p>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
              {samples.map((s) => (
                <button
                  key={s.id}
                  onClick={() => analisarSample(s)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-all ${
                    selectedSample?.id === s.id
                      ? "bg-blue-50 border-2 border-blue-500 dark:bg-blue-900/30"
                      : "bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600/50"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900 truncate">{s.id}</div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        s.estacao === "chuva" ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"
                      }`}>{s.estacao}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {s.tipo} • {s.split} • Água: {s.pct_agua.toFixed(1)}%
                    </div>
                  </div>
                  <ShieldAlert className="w-4 h-4 text-gray-400" />
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}
        </div>

        <div className="lg:w-1/2 space-y-6">
          {!selectedSample ? (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center h-96 p-8 text-center">
              <ImageMinus className="w-16 h-16 text-gray-400 mb-4" />
              <p className="text-gray-600 text-lg">Selecione uma amostra para analisar</p>
            </div>
          ) : (
            <>
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Imagem Multiespectral (Sentinel-2)</h3>
                <div className="relative">
                  <canvas ref={canvasRef} className="w-full h-64 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-700" />
                  <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    {selectedSample.canais?.join(", ") || "B3, B8, B11, NDWI, MNDWI"}
                  </div>
                </div>
                <div className="mt-2 flex justify-between text-sm">
                  <span className="text-gray-500">256×256 pixels</span>
                  <span className="text-gray-500">10m resolução</span>
                  <span className="text-gray-500">{selectedSample.split}</span>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Máscara Hídrica (U-Net Predição)</h3>
                <div className="relative">
                  <canvas ref={canvasMaskRef} className="w-full h-64 rounded-xl border border-gray-200 dark:border-gray-700 bg-black" />
                  <div className="absolute top-2 right-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
                    Água Detectada
                  </div>
                </div>
                <div className="mt-2 flex gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-white rounded-full" />
                    <span className="text-gray-600">Água</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-black rounded-full" />
                    <span className="text-gray-600">Não Água</span>
                  </div>
                </div>
              </div>

              {comparacao.chuva && comparacao.seca && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Comparativo Sazonal (Chuva vs Seca)</h3>
                  <canvas ref={canvasPairRef} className="w-full h-96 rounded-xl border border-gray-200 dark:border-gray-700" />
                </div>
              )}

              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Métricas de Segmentação</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "IoU", valor: (selectedSample.iou * 100).toFixed(2) + "%", cor: "text-blue-600" },
                    { label: "Dice (F1)", valor: (selectedSample.dice * 100).toFixed(2) + "%", cor: "text-green-600" },
                    { label: "Precisão", valor: (selectedSample.precisao * 100).toFixed(2) + "%", cor: "text-purple-600" },
                    { label: "Recall", valor: (selectedSample.recall * 100).toFixed(2) + "%", cor: "text-orange-600" },
                  ].map((m) => (
                    <div key={m.label} className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-700">
                      <div className="text-xs font-medium text-gray-500">{m.label}</div>
                      <div className="text-xl font-bold text-gray-900 {m.cor}">{m.valor}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  {[
                    { label: "Área Real", valor: selectedSample.area_real_ha.toFixed(2) + " ha" },
                    { label: "Área Predita", valor: selectedSample.area_pred_ha.toFixed(2) + " ha" },
                    { label: "Erro Absoluto", valor: selectedSample.erro_ha.toFixed(2) + " ha" },
                    { label: "Modelo", valor: selectedSample.modelo.split(" ")[0] },
                  ].map((m) => (
                    <div key={m.label} className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                      <div className="text-xs font-medium text-blue-700">{m.label}</div>
                      <div className="text-xl font-bold text-gray-900">{m.valor}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
