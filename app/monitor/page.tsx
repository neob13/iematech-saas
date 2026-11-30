"use client"
import { FileImage, ImageMinus, Play, Power } from "lucide-react"

export default function MonitorPage() {
  const samples = [
    { id: "goias_norte_serra_mesa_chuva", tipo: "reservatorio_grande", estacao: "chuva", lon: -48.315, lat: -13.842, pct_agua: 80.4825, mndwi_medio: 0.0818, split: "train" },
    { id: "goias_norte_serra_mesa_seca", tipo: "reservatorio_grande", estacao: "seca", lon: -48.315, lat: -13.842, pct_agua: 81.3904, mndwi_medio: 0.1494, split: "train" },
    { id: "goias_sul_corumba_i_chuva", tipo: "reservatorio_medio", estacao: "chuva", lon: -48.512, lat: -16.325, pct_agua: 32.61, mndwi_medio: -0.5207, split: "val" },
    { id: "goias_sul_corumba_i_seca", tipo: "reservatorio_medio", estacao: "seca", lon: -48.512, lat: -16.325, pct_agua: 28.83, mndwi_medio: -0.5736, split: "val" },
    { id: "goias_centro_acude_agro_02_chuva", tipo: "acude_rural", estacao: "chuva", lon: -49.0, lat: -16.0, pct_agua: 0.65, mndwi_medio: -0.4408, split: "val" },
    { id: "goias_centro_acude_agro_02_seca", tipo: "acude_rural", estacao: "seca", lon: -49.0, lat: -16.0, pct_agua: 0.29, mndwi_medio: -0.4577, split: "val" },
    { id: "goias_norte_rio_tocantins_chuva", tipo: "rio_largo", estacao: "chuva", lon: -48.62, lat: -14.31, pct_agua: 0.0, mndwi_medio: -0.5867, split: "test" },
    { id: "goias_norte_rio_tocantins_seca", tipo: "rio_largo", estacao: "seca", lon: -48.62, lat: -14.31, pct_agua: 0.0, mndwi_medio: -0.5543, split: "test" },
    { id: "goias_sudoeste_rio_verde_agro_chuva", tipo: "acude_rural", estacao: "chuva", lon: -51.42, lat: -17.85, pct_agua: 0.23, mndwi_medio: -0.5649, split: "test" },
    { id: "goias_sudoeste_rio_verde_agro_seca", tipo: "acude_rural", estacao: "seca", lon: -51.42, lat: -17.85, pct_agua: 0.17, mndwi_medio: -0.5793, split: "test" },
    { id: "goias_centro_urbano_anapolis_chuva", tipo: "hard_negative_urbano", estacao: "chuva", lon: -49.0, lat: -16.0, pct_agua: 0.0, mndwi_medio: -0.4, split: "test" },
    { id: "goias_centro_urbano_anapolis_seca", tipo: "hard_negative_urbano", estacao: "seca", lon: -49.0, lat: -16.0, pct_agua: 0.0, mndwi_medio: -0.45, split: "test" },
  ]

  return (
    <div className="p-6 md:p-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Monitor</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Seleção de Amostra</h2>
          <p className="text-sm text-gray-600 mb-4">
            Escolha uma amostra do iematech_dataset para análise de segmentação hídrica.
          </p>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {samples.map((s, i) => {
              let estacaoColor = "bg-blue-100 text-blue-700"
              if (s.estacao === "seca") {
                estacaoColor = "bg-orange-100 text-orange-700"
              }
              return (
                <button
                  key={i}
                  onClick={() => { }}
                  className="w-full flex items-center justify-between p-3 rounded-lg text-left transition-all bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600/50"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900 truncate">{s.id}</span>
                      <span className={"text-xs px-2 py-0.5 rounded-full " + estacaoColor}>
                        {s.estacao}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {s.tipo} • {s.split} • Água: {s.pct_agua.toFixed(1)}%
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Resultado da Análise</h2>
          <div className="h-64 flex flex-col items-center justify-center text-gray-400">
            <ImageMinus className="w-12 h-12 mb-3" />
            <p>Selecione uma amostra para analisar</p>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
              <div className="text-xs font-medium text-blue-600 mb-1">IoU</div>
              <div className="text-2xl font-bold text-gray-900">0.9743</div>
            </div>
            <div className="p-4 bg-green-50 rounded-xl border border-green-100">
              <div className="text-xs font-medium text-green-600 mb-1">Dice</div>
              <div className="text-2xl font-bold text-gray-900">0.9869</div>
            </div>
            <div className="p-4 bg-purple-50 rounded-xl border border-purple-100">
              <div className="text-xs font-medium text-purple-600 mb-1">Acurácia</div>
              <div className="text-2xl font-bold text-gray-900">98.29%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
