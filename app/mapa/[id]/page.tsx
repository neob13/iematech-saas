"use client"

import { useEffect, useState } from "react"
import { MapPin, Activity, TrendingUp, Droplets, ShieldCheck, Flame, Users, Target, ArrowRight, Clock, Thermometer, Wind } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface PropertyDetailProps {
  params: { id: string }
}

export default function PropertyDetailPage({ params }: PropertyDetailProps) {
  const [property, setProperty] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/propriedades/`)
      .then((r) => r.json())
      .then((data) => {
        const prop = (data.properties || []).find((p: any) => p.id === params.id)
        setProperty(prop)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [params.id])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)]">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-4" />
        <p className="text-muted-foreground">Carregando propriedade...</p>
      </div>
    )
  }

  if (!property) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] text-center p-6">
        <MapPin className="w-12 h-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold text-foreground mb-2">Propriedade não encontrada</h2>
        <Button asChild>
          <a href="/mapa">Voltar ao mapa</a>
        </Button>
      </div>
    )
  }

  const riscoColor = property.classificacao_risco === "vermelho" ? "bg-red-500" : property.classificacao_risco === "amarelo" ? "bg-yellow-500" : "bg-green-500"
  const resiliencia = property.indice_resiliencia?.toFixed(1) || "N/A"
  const aguaChuva = property.pct_agua?.toFixed(1) || "0"
  const aguaSeca = (parseFloat(aguaChuva) * 0.85).toFixed(1)
  const lotacao = property.lotacao_sugerida_cabecas || Math.floor(parseFloat(aguaChuva) * 2)

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <nav className="flex items-center gap-2 mb-6">
          <Button variant="ghost" size="sm" asChild>
            <a href="/mapa">
              <ArrowRight className="w-4 h-4 mr-2" /> Voltar ao mapa
            </a>
          </Button>
          <span className="text-xs text-muted-foreground">/ {property.nome}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Column - Map */}
          <div className="lg:col-span-2">
            <div className="aspect-[4/3] rounded-2xl border border-border bg-muted/50 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-900/10 to-zinc-900/10 flex items-center justify-center">
                <MapPin className="w-32 h-32 text-primary/20" />
              </div>
              <div className="absolute bottom-4 left-4 right-4 bg-background/90 backdrop-blur p-4 rounded-xl border border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${riscoColor}`} />
                    <span className="text-sm font-medium text-foreground">{property.nome}</span>
                  </div>
                  <Badge variant={property.classificacao_risco === "vermelho" ? "destructive" : property.classificacao_risco === "amarelo" ? "warning" : "default"}>
                    {property.classificacao_risco || "—"}
                  </Badge>
                </div>
                <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{property.cidade}, {property.estado}</span>
                  <span>{property.tipo.replace("_", " ")}</span>
                  <span>{property.area_ha?.toLocaleString("pt-BR")} ha</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">{property.nome}</CardTitle>
                    <CardDescription>
                      {property.cidade}, {property.estado} • {property.tipo.replace("_", " ")}
                    </CardDescription>
                  </div>
                  <Badge variant={property.classificacao_risco === "vermelho" ? "destructive" : property.classificacao_risco === "amarelo" ? "warning" : "default"}>
                    {property.classificacao_risco || "—"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="py-0">
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="p-4 rounded-xl border border-border bg-muted/50">
                    <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Água Chuva</div>
                    <div className="text-2xl font-bold text-foreground">{aguaChuva}%</div>
                  </div>
                  <div className="p-4 rounded-xl border border-border bg-muted/50">
                    <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Água Seca</div>
                    <div className="text-2xl font-bold text-foreground">{aguaSeca}%</div>
                  </div>
                  <div className="p-4 rounded-xl border border-border bg-muted/50">
                    <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Resiliência</div>
                    <div className="text-2xl font-bold text-primary">{resiliencia}/100</div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/50">
                    <div className="flex items-center gap-3">
                      <Flame className="w-4 h-4 text-orange-500" />
                      <span className="text-sm font-medium text-foreground">Lotação sugerida</span>
                    </div>
                    <span className="text-lg font-bold text-foreground">{lotacao} cabeças</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/50">
                    <div className="flex items-center gap-3">
                      <Thermometer className="w-4 h-4 text-red-500" />
                      <span className="text-sm font-medium text-foreground">Índice de estresse</span>
                    </div>
                    <span className="text-lg font-bold text-foreground">
                      {property.classificacao_risco === "vermelho" ? "Alto" : property.classificacao_risco === "amarelo" ? "Médio" : "Baixo"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/50">
                    <div className="flex items-center gap-3">
                      <Wind className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-medium text-foreground">Estação atual</span>
                    </div>
                    <span className="text-lg font-bold text-foreground">{property.estacao}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  onClick={() => {
                    window.location.href = `/auditoria/${property.id}`
                  }}
                  className="w-full"
                >
                  Gerar Auditoria Hídrica <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardFooter>
            </Card>

            {/* Interpretacao */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  Interpretação do Índice de Resiliência
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {property.classificacao_risco === "verde" && (
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50 border border-green-100">
                      <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold mt-0.5">
                        ✓
                      </div>
                      <div>
                        <p className="text-sm text-green-900 font-medium">Água garantida o ano todo</p>
                        <p className="text-sm text-green-600">
                          Esta propriedade mantém lâmina d'água estável mesmo na estação seca. Baixo risco de passivo hídrico.
                        </p>
                      </div>
                    </div>
                  )}
                  {property.classificacao_risco === "amarelo" && (
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-yellow-50 border border-yellow-100">
                      <div className="w-6 h-6 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-700 text-xs font-bold mt-0.5">
                        !
                      </div>
                      <div>
                        <p className="text-sm text-yellow-900 font-medium">Retração sazonal detectada</p>
                        <p className="text-sm text-yellow-600">
                          O corpo d'água reduz volume na seca. Avalie a necessidade de barramento ou suplementação.
                        </p>
                      </div>
                    </div>
                  )}
                  {property.classificacao_risco === "vermelho" && (
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-red-50 border border-red-100">
                      <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-700 text-xs font-bold mt-0.5">
                        ⚠
                      </div>
                      <div>
                        <p className="text-sm text-red-900 font-medium">Alto risco de passivo hídrico</p>
                        <p className="text-sm text-red-600">
                          Tendência de secagem prolongada. Não recomendado para lotação sem investimento em infraestrutura hídrica.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
