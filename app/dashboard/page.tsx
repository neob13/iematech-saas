"use client"

import { useState, useEffect } from "react"
import { MapPin, Activity, TrendingUp, Droplets, Layers, ShieldAlert, ShieldCheck } from "lucide-react"

interface Sample {
  id: string
  tipo: string
  estacao: string
  lon: number
  lat: number
  pct_agua: number
  mndwi_medio: number
  split: string
  iou?: number
  dice?: number
}

export default function DashboardPage() {
  const [samples, setSamples] = useState<Sample[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/analyze?type=samples")
      .then((r) => r.json())
      .then((data) => {
        setSamples(data.samples || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Calcular estatísticas reais dos dados
  const stats = {
    totalAmostras: samples.length,
    totalROIs: new Set(samples.map((s) => s.id.replace("_chuva", "").replace("_seca", ""))).size,
    areaTotalAgua: samples
      .filter((s) => s.estacao === "chuva")
      .reduce((acc, s) => acc + s.pct_agua, 0)
      .toFixed(2),
    mediaAguaChuva: (
      samples.filter((s) => s.estacao === "chuva").reduce((acc, s) => acc + s.pct_agua, 0) /
      samples.filter((s) => s.estacao === "chuva").length
    ).toFixed(1),
    mediaAguaSeca: (
      samples.filter((s) => s.estacao === "seca").reduce((acc, s) => acc + s.pct_agua, 0) /
      samples.filter((s) => s.estacao === "seca").length
    ).toFixed(1),
    acuraciaModelo: 98.29,
    melhorDice: 0.9869,
    melhorIoU: 0.9743
  }

  const tipos = [...new Set(samples.map((s) => s.tipo))]

  if (loading) {
    return (
      <div className="p-6 md:p-10 flex flex-col items-center justify-center h-screen">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        <p className="mt-4 text-gray-600">Carregando dados do IEMATECH...</p>
      </div>
    )
  }

  return (
    <div className="flex">
      <div className="hidden md:block">
        <Sidebar />
      </div>
      <div className="flex-1 p-6 md:p-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Monitoramento de corpos d'água - Estado de Goiás
            </p>
          </div>
        </div>

        {/* Cards de métricas principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total de Amostras</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.totalAmostras}</h3>
              </div>
              <Droplets className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">ROIs Únicas</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.totalROIs}</h3>
              </div>
              <Layers className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Água Média (Chuva)</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.mediaAguaChuva}%</h3>
              </div>
              <Activity className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Água Média (Seca)</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.mediaAguaSeca}%</h3>
              </div>
              <Activity className="w-8 h-8 text-orange-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Dice (U-Net)</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.melhorDice}</h3>
              </div>
              <ShieldCheck className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">IoU (U-Net)</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.melhorIoU}</h3>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Mapa de Goiás */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-red-600" />
              Localizações de Amostras - Goiás
            </h2>
            <div className="relative h-80 w-full bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                {/* Contorno simplificado de Goiás */}
                <path
                  d="M20,30 Q40,20 60,30 Q80,40 75,60 Q70,80 50,90 Q30,80 25,60 Q20,40 20,30"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2"
                />
                {/* Pontos de amostras */}
                {samples.map((s, i) => {
                  const x = 30 + ((s.lon + 52) / 12) * 50
                  const y = 70 - ((s.lat + 19) / 12) * 50
                  const cor = s.estacao === "chuva" ? "#3b82f6" : "#f59e0b"
                  const tamanho = s.pct_agua > 10 ? 8 : 6
                  return (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r={tamanho}
                      fill={cor}
                      stroke="#ffffff"
                      strokeWidth={2}
                      className="transition-all hover:scale-125 cursor-pointer"
                      title={`${s.id} - ${s.pct_agua.toFixed(1)}% água`}
                    />
                  )
                })}
              </svg>
              <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur p-3 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 bg-blue-600 rounded-full" />
                  <span className="font-medium text-gray-900">Chuva</span>
                </div>
                <div className="flex items-center gap-2 text-sm mt-1">
                  <div className="w-3 h-3 bg-orange-500 rounded-full" />
                  <span className="font-medium text-gray-900">Seca</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tipos de corpos d'água */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Tipos de Corpos d'Água</h2>
            <div className="space-y-3">
              {tipos.map((tipo) => {
                const amostrasTipo = samples.filter((s) => s.tipo === tipo)
                const mediaAgua = (
                  amostrasTipo.reduce((acc, s) => acc + s.pct_agua, 0) / amostrasTipo.length
                ).toFixed(1)
                return (
                  <div key={tipo} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700">
                    <div>
                      <span className="font-medium text-gray-900 capitalize">{tipo.replace("_", " ")}</span>
                      <span className="text-xs text-gray-500 block">{amostrasTipo.length} amostras</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-gray-900">{mediaAgua}%</span>
                      <span className="text-xs text-gray-500">água média</span>
                    </div>
                  </div>
                ))}
              ))}
            </div>
          </div>

          {/* Comparativo sazonal */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Variação Sazonal</h2>
            <div className="flex items-end gap-2 h-48">
              {[stats.mediaAguaChuva, stats.mediaAguaSeca].map((val, i) => (
                <div key={i} className="flex flex-col items-center gap-1 w-24">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      i === 0 ? "bg-blue-500" : "bg-orange-500"
                    }`}
                    style={{ height: `${(parseFloat(val) / 100) * 100}%` }}
                  />
                  <span className="text-xs text-gray-500">{i === 0 ? "Chuva" : "Seca"}</span>
                  <span className="text-sm font-bold">{val}%</span>
                </div>
              ))}
            </div>
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <p className="text-sm text-gray-600">
                Redução média de {(
                  ((parseFloat(stats.mediaAguaChuva) - parseFloat(stats.mediaAguaSeca)) /
                    parseFloat(stats.mediaAguaChuva)) *
                  100
                ).toFixed(1)}% na cobertura hídrica na estação seca.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
