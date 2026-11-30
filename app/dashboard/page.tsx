"use client"
import Sidebar from "../../components/Sidebar"
import { MapPin, Activity, TrendingUp, Droplets, Layers, ShieldAlert, ShieldCheck } from "lucide-react"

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

export default function DashboardPage() {
  const chuvaSamples = samples.filter(s => s.estacao === "chuva")
  const secaSamples = samples.filter(s => s.estacao === "seca")
  const tipos = [...new Set(samples.map(s => s.tipo))]

  const mediaChuva = chuvaSamples.length > 0
    ? (chuvaSamples.reduce((acc, s) => acc + s.pct_agua, 0) / chuvaSamples.length).toFixed(1)
    : "0.0"
  const mediaSeca = secaSamples.length > 0
    ? (secaSamples.reduce((acc, s) => acc + s.pct_agua, 0) / secaSamples.length).toFixed(1)
    : "0.0"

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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total de Amostras</p>
                <h3 className="text-2xl font-bold text-gray-900">{samples.length}</h3>
              </div>
              <Droplets className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">ROIs Únicas</p>
                <h3 className="text-2xl font-bold text-gray-900">18</h3>
              </div>
              <Layers className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Água Média (Chuva)</p>
                <h3 className="text-2xl font-bold text-gray-900">{mediaChuva}%</h3>
              </div>
              <Activity className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Água Média (Seca)</p>
                <h3 className="text-2xl font-bold text-gray-900">{mediaSeca}%</h3>
              </div>
              <Activity className="w-8 h-8 text-orange-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Dice (U-Net)</p>
                <h3 className="text-2xl font-bold text-gray-900">0.9869</h3>
              </div>
              <ShieldCheck className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">IoU (U-Net)</p>
                <h3 className="text-2xl font-bold text-gray-900">0.9743</h3>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-red-600" />
              Localizações de Amostras - Goiás
            </h2>
            <div className="relative h-80 w-full bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M20,30 Q40,20 60,30 Q80,40 75,60 Q70,80 50,90 Q30,80 25,60 Q20,40 20,30" fill="none" stroke="#3b82f6" strokeWidth="2" />
                {samples.map((s, i) => {
                  const x = 30 + ((s.lon + 52) / 12) * 50
                  const y = 70 - ((s.lat + 19) / 12) * 50
                  const cor = s.estacao === "chuva" ? "#3b82f6" : "#f59e0b"
                  const tamanho = s.pct_agua > 10 ? 8 : 6
                  return (
                    <circle key={i} cx={x} cy={y} r={tamanho} fill={cor} stroke="#ffffff" strokeWidth="2" className="transition-all hover:scale-125 cursor-pointer" title={s.id + " - " + s.pct_agua.toFixed(1) + "% água"} />
                  )
                })}
              </svg>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Tipos de Corpos d'Água</h2>
            <div className="space-y-3">
              {tipos.map((tipo) => {
                const amostrasTipo = samples.filter(s => s.tipo === tipo)
                const mediaAgua = (amostrasTipo.reduce((acc, s) => acc + s.pct_agua, 0) / amostrasTipo.length).toFixed(1)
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
                )
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Variação Sazonal</h2>
            <div className="flex items-end gap-2 h-48">
              {[parseFloat(mediaChuva), parseFloat(mediaSeca)].map((val, i) => (
                <div key={i} className="flex flex-col items-center gap-1 w-24">
                  <div className={"w-full rounded-t-lg transition-all duration-500 " + (i === 0 ? "bg-blue-500" : "bg-orange-500")} style={{ height: (val / 100) * 100 + "%" }} />
                  <span className="text-xs text-gray-500">{i === 0 ? "Chuva" : "Seca"}</span>
                  <span className="text-sm font-bold">{val}%</span>
                </div>
              ))}
            </div>
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <p className="text-sm text-gray-600">
                Redução média de {(((parseFloat(mediaChuva) - parseFloat(mediaSeca)) / parseFloat(mediaChuva)) * 100).toFixed(1)}% na cobertura hídrica na estação seca.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
