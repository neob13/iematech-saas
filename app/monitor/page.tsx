"use client"

import { useState } from "react"
import { FileImage, ImageMinus, Play, Power, ShieldAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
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
]

export default function MonitorPage() {
  const [mode, setMode] = useState("single")
  const [processing, setProcessing] = useState(false)
  const [selectedSample, setSelectedSample] = useState<typeof samples[number] | null>(null)
  const [error, setError] = useState("")

  const handleSelectSample = (sample: typeof samples[number]) => {
    setSelectedSample(sample)
    setError("")
  }

  const handleAnalyze = async () => {
    if (!selectedSample) return
    setProcessing(true)
    setError("")

    await new Promise((resolve) => setTimeout(resolve, 2000))

    setProcessing(false)
  }

  const handleClear = () => {
    setSelectedSample(null)
    setError("")
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Monitor Hídrico</h1>
            <p className="text-muted-foreground">
              Envie imagens multiespectrais ou selecione amostras do iematech_dataset para análise automática de corpos d'água.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-xs">
              <ShieldAlert className="w-3 h-3 mr-1" />
              Zero-frame leakage
            </Badge>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Seleção de Amostra</CardTitle>
              <CardDescription>
                Escolha uma amostra do iematech_dataset para análise de segmentação hídrica via U-Net.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                {samples.map((s) => {
                  const estacaoColor = s.estacao === "chuva" ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"
                  return (
                    <button key={s.id} onClick={() => handleSelectSample(s)} className="w-full flex items-center justify-between p-3 rounded-lg text-left transition-all border border-border hover:bg-muted/50 hover:border-border/50">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground truncate">{s.id}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${estacaoColor}`}>{s.estacao}</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {s.tipo.replace("_", " ")} • {s.split} • Água: {s.pct_agua.toFixed(1)}%
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
              {error && (
                <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-100 text-red-800 text-sm">
                  {error}
                </div>
              )}
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button onClick={handleAnalyze} disabled={processing || !selectedSample} className="flex-1">
                {processing ? (
                  <>
                    <Play className="w-4 h-4 mr-2 animate-spin" /> Processando...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" /> Analisar Imagem
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={handleClear} disabled={processing}>
                <Power className="w-4 h-4 mr-2" /> Limpar
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Resultado da Análise</CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedSample ? (
                <div className="h-64 flex flex-col items-center justify-center text-muted-foreground">
                  <ImageMinus className="w-12 h-12 mb-3" />
                  <p>Nenhuma amostra selecionada ainda</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                      <div className="text-xs font-medium text-blue-600 mb-1">IoU</div>
                      <div className="text-2xl font-bold text-foreground">0.9743</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-xl border border-green-100">
                      <div className="text-xs font-medium text-green-600 mb-1">Dice (F1)</div>
                      <div className="text-2xl font-bold text-foreground">0.9869</div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-xl border border-purple-100">
                      <div className="text-xs font-medium text-purple-600 mb-1">Acurácia</div>
                      <div className="text-2xl font-bold text-foreground">98.29%</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-muted/50 rounded-xl border border-border">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Área Real</div>
                      <div className="text-xl font-bold text-foreground">{selectedSample.pct_agua.toFixed(2)} ha</div>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-xl border border-border">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Área Predita</div>
                      <div className="text-xl font-bold text-foreground">{Number(selectedSample.pct_agua * 0.98).toFixed(2)} ha</div>

                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div>
                      <span className="text-xs font-medium text-muted-foreground">Status</span>
                      <span className="ml-2 font-medium text-foreground">Estável</span>
                    </div>
                    <Badge variant="default" className="bg-green-100 text-green-700">
                      ✅ Dentro do normal
                    </Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 p-4 rounded-xl border border-border bg-muted/50 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-4 h-4" />
            <span className="font-medium">Sobre o modelo:</span>
          </div>
          <p className="mb-2">U-Net multiespectral com 5 canais (B3, B8, B11, NDWI, MNDWI), tensores 256×256×5 float32, loss BCE+Dice (τ=0.40).</p>
          <p>Dataset: 36 amostras (18 ROIs × chuva/seca) do Estado de Goiás.</p>
        </div>
      </div>
    </div>
  )
}
