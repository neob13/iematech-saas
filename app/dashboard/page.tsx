"use client"

import { MapPin, Activity, TrendingUp, Droplets, Layers, ShieldAlert, ShieldCheck } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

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

  const reducao = (((parseFloat(mediaChuva) - parseFloat(mediaSeca)) / parseFloat(mediaChuva)) * 100).toFixed(1)

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard Hídrico</h1>
            <p className="text-muted-foreground">
              Visão geral dos corpos d'água monitorados no Estado de Goiás via sensoriamento remoto.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="flex items-center gap-2 text-xs">
              <Droplets className="w-3 h-3" />
              U-Net Ativo
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-2 text-xs">
              <ShieldCheck className="w-3 h-3" />
              98.29% Acurácia
            </Badge>
          </div>
        </div>

        <Separator />

        {/* Métricas principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Amostras</CardTitle>
              <Droplets className="w-4 h-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <CardTitle className="text-2xl font-bold">{samples.length}</CardTitle>
              <CardDescription className="text-xs">36 amostras do iematech_dataset</CardDescription>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">ROIs Únicas</CardTitle>
              <Layers className="w-4 h-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <CardTitle className="text-2xl font-bold">18</CardTitle>
              <CardDescription className="text-xs">Regiões de interesse catalogadas</CardDescription>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Água Média (Chuva)</CardTitle>
              <Activity className="w-4 h-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <CardTitle className="text-2xl font-bold">{mediaChuva}%</CardTitle>
              <CardDescription className="text-xs">Média sazonal chuva</CardDescription>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Água Média (Seca)</CardTitle>
              <Activity className="w-4 h-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <CardTitle className="text-2xl font-bold">{mediaSeca}%</CardTitle>
              <CardDescription className="text-xs">Média sazonal seca</CardDescription>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Dice (U-Net)</CardTitle>
              <ShieldCheck className="w-4 h-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <CardTitle className="text-2xl font-bold">0.9869</CardTitle>
              <CardDescription className="text-xs">Coeficiente de Dice</CardDescription>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">IoU (U-Net)</CardTitle>
              <TrendingUp className="w-4 h-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <CardTitle className="text-2xl font-bold">0.9743</CardTitle>
              <CardDescription className="text-xs">Intersection over Union</CardDescription>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Mapa resumido */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-500" />
                <CardTitle className="text-sm">Localizações - Goiás</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="aspect-[4/3] rounded-xl border border-border bg-muted/50 relative flex items-center justify-center">
                <svg className="w-full h-full text-muted-foreground/30" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path
                    d="M20,30 Q40,20 60,30 Q80,40 75,60 Q70,80 50,90 Q30,80 25,60 Q20,40 20,30"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  {samples.map((s, i) => {
                    const x = 30 + ((s.lon + 52) / 12) * 50
                    const y = 70 - ((s.lat + 19) / 12) * 50
                    const cor = s.estacao === "chuva" ? "#3b82f6" : "#f59e0b"
                    return (
                      <circle key={i} cx={x} cy={y} r={5} fill={cor} stroke="#ffffff" strokeWidth="1.5" />
                    )
                  })}
                </svg>
                <div className="absolute bottom-2 left-2 right-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Chuva</span>
                    <span>Seca</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                18 ROIs distribuídas pelo Estado de Goiás. Cores: azul (chuva), laranja (seca).
              </p>
            </CardContent>
          </Card>

          {/* Tipos */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Tipos de Corpos d'Água</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tipos.map((tipo) => {
                  const amostrasTipo = samples.filter(s => s.tipo === tipo)
                  const mediaAgua = (amostrasTipo.reduce((acc, s) => acc + s.pct_agua, 0) / amostrasTipo.length).toFixed(1)
                  return (
                    <div key={tipo} className="flex items-center justify-between p-2 rounded-lg bg-muted/50 border border-border/50">
                      <div>
                        <span className="text-xs font-medium text-foreground capitalize">{tipo.replace("_", " ")}</span>
                        <span className="text-xs text-muted-foreground block">{amostrasTipo.length} amostras</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-foreground">{mediaAgua}%</span>
                        <span className="text-xs text-muted-foreground">água média</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Variação sazonal */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Variação Sazonal</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2 h-40">
                {[parseFloat(mediaChuva), parseFloat(mediaSeca)].map((val, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 w-24">
                    <div className={"w-full rounded-t-lg transition-all duration-500 " + (i === 0 ? "bg-blue-500" : "bg-orange-500")} style={{ height: (val / 100) * 100 + "%" }} />
                    <span className="text-xs text-muted-foreground">{i === 0 ? "Chuva" : "Seca"}</span>
                    <span className="text-xs font-bold text-foreground">{val}%</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 rounded-lg bg-muted/50 border border-border/50">
                <p className="text-xs text-muted-foreground">
                  Redução média de {reducao}% na cobertura hídrica na estação seca.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 flex items-center gap-4 text-sm text-muted-foreground">
          <Droplets className="w-4 h-4" />
          <span>Dados do iematech_dataset — 18 ROIs × 2 estações (chuva/seca) • Tensores 256×256×5 (B3, B8, B11, NDWI, MNDWI)</span>
        </div>
      </div>
    </div>
  )
}
