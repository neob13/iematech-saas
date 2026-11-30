"use client"

import { useEffect, useState } from "react"
import { LayoutDashboard, ShieldCheck } from "lucide-react"

export default function HomePage() {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) return null

  return (
    <div className="p-6 md:p-10">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="lg:w-1/2 space-y-6">
          <h1 className="text-4xl font-bold text-gray-900 leading-tight">
            Monitoramento Inteligente de Corpos d'Água
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Plataforma SaaS baseada em sensoriamento remoto e inteligência artificial para mapeamento e monitoramento de recursos hídricos em Goiás, utilizando imagens Sentinel-2 e arquitetura U-Net para segmentação semântica.
          </p>
          <div className="flex gap-4 mt-6">
            <button className="bg-primary text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
              Acessar Dashboard
            </button>
            <button className="bg-white border border-gray-200 text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-50 transition-all">
              Ver Relatório Técnico
            </button>
          </div>
        </div>

        <div className="lg:w-1/2 grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Sistema IEMATECH</h3>
                <p className="text-sm text-gray-500">{i === 1 ? "U-Net Multiespectral" : i === 2 ? "Análise Sazonal" : i === 3 ? "Auditoria Hídrica" : "IA + Satélite"}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 border-t border-gray-200 pt-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Sobre o Projeto</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-6 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 mb-2">{i === 1 ? "Coleta Sentinel-2" : i === 2 ? "Segmentação U-Net" : "Dashboard Interativo"}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {i === 1 ? "Imagens multiespectrais com 5 canais (B3, B8, B11, NDWI, MNDWI)" : i === 2 ? "Arquitetura encoder-decoder com 7,7M parâmetros" : "Visualização em tempo real de métricas hídricas"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
