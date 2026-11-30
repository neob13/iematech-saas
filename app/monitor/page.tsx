"use client"

import { useState } from "react"
import { FileImage, Image, ImageMinus, Play, Power } from "lucide-react"

export default function MonitorPage() {
  const [mode, setMode] = useState("single")
  const [processing, setProcessing] = useState(false)
  const [result, setResult] = useState<null | {
    agua: number
    seca: number
    variacao: number
  }>(null)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setProcessing(true)
    // Simular processamento
    await new Promise((resolve) => setTimeout(resolve, 2000))

    setResult({
      agua: 15.2,
      seca: 9.8,
      variacao: -35.5,
    })
    setProcessing(false)
  }

  return (
    <div className="p-6 md:p-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Monitor</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload de Imagem</h2>
          <p className="text-gray-600 mb-6 text-sm">
            Envie uma imagem multiespectral (.npy, .tif) para análise automática de corpos d'água.
          </p>

          <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-primary transition-colors">
            <FileImage className="mx-auto w-12 h-12 text-gray-400 mb-4" />
            <p className="text-sm text-gray-500 mb-4">Clique para selecionar ou arraste um arquivo</p>
            <input type="file" className="hidden" onChange={handleUpload} />
            <button
              onClick={() => {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement | null
  input?.click()
}}
              className="text-primary font-medium hover:underline"
            >
              Selecionar arquivo
            </button>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              disabled={processing || !result}
              onClick={() => {
                setProcessing(true)
                setTimeout(() => setProcessing(false), 1500)
              }}
              className="flex-1 py-3 px-6 bg-primary text-white rounded-xl font-medium disabled:opacity-50 hover:bg-blue-700 transition-all"
            >
              {processing ? (
                <>
                  <Play className="w-4 h-4 animate-spin mr-2" /> Processando...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" /> Analisar Imagem
                </>
              )}
            </button>
            <button
              disabled={processing}
              onClick={() => setResult(null)}
              className="py-3 px-6 border border-gray-300 rounded-xl font-medium text-gray-600 hover:bg-gray-100 transition-all"
            >
              <Power className="w-4 h-4 mr-2" /> Limpar
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Resultado da Análise</h2>
          {!result ? (
            <div className="h-64 flex flex-col items-center justify-center text-gray-400">
              <ImageMinus className="w-12 h-12 mb-3" />
              <p>Nenhuma imagem analisada ainda</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                {[result.agua, result.seca, Math.abs(result.variacao)].map((val, i) => (
                  <div key={i} className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <div className="text-xs font-medium text-blue-600 mb-1">
                      {["Área Chuva", "Área Seca", "Variação %"][i]}
                    </div>
                    <div className="text-2xl font-bold text-gray-900">
                      {val.toFixed(2)}{i === 2 ? "%" : " ha"}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div>
                  <span className="text-xs font-medium text-gray-500">Status</span>
                  <span className="font-medium text-gray-900">
                    {result.variacao < -30 ? "Alerta" : "Estável"}
                  </span>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${result.variacao < -30 ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}`}>
                  {result.variacao < -30 ? "⚠️ Perda significativa" : "✅ Dentro do normal"}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
