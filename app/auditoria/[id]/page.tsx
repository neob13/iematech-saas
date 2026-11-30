"use client"

import { useEffect, useState } from "react"
import { MapPin, Activity, TrendingUp, Droplets, ShieldCheck, Flame, Users, Target, ArrowRight, Clock, Calculator, FileText, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface AuditoriaPageProps {
  params: { id: string }
}

export default function AuditoriaPage({ params }: AuditoriaPageProps) {
  const [property, setProperty] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [auditoria, setAuditoria] = useState<any>(null)
  const [calcResult, setCalcResult] = useState<any>(null)

  // Inputs do usuário
  const [cabecas, setCabecas] = useState("500")
  const [litrosPorCabeca, setLitrosPorCabeca] = useState("50")

  useEffect(() => {
    fetch("/api/propriedades")
      .then((r) => r.json())
      .then((data) => {
        const prop = (data.properties || []).find((p: any) => p.id === params.id)
        setProperty(prop)
        setLoading(false)
        calcularAuditoria()
      })
      .catch(() => setLoading(false))
  }, [params.id, cabecas, litrosPorCabeca])

  function calcularAuditoria() {
    if (!property) return

    const numCabecas = parseInt(cabecas) || 0
    const litros = parseFloat(litrosPorCabeca) || 0
    const demandaLitrosDia = numCabecas * litros

    const aguaChuva = parseFloat(property.pct_agua?.toString() || "0")
    const aguaSeca = aguaChuva * 0.85
    const areaHa = property.area_ha || 100
    const indiceResiliencia = property.indice_resiliencia || 50

    // Capacidade estimada do reservatório (litros)
    // Simplificado: área * %água * fator de conversão
    const capacidadeLitros = aguaSeca * areaHa * 10000 * 0.3 // 30% de aproveitamento

    const indiceSatisfacao = capacidadeLitros > 0
      ? Math.min(100, (capacidadeLitros / demandaLitrosDia) * 100)
      : 0

    let classificacao = "verde"
    let recomendacao = ""

    if (indiceSatisfacao < 30 || property.classificacao_risco === "vermelho") {
      classificacao = "vermelho"
      recomendacao = "RISCO DE PASSIVO HÍDRICO: Não recomendado para este rebanho sem investimento em infraestrutura hídrica."
    } else if (indiceSatisfacao < 70 || property.classificacao_risco === "amarelo") {
      classificacao = "amarelo"
      recomendacao = "RISCO MODERADO: Considere suplementação de água na estação seca ou redução da lotação."
    } else {
      classificacao = "verde"
      recomendacao = "ÁGUA GARANTIDA: Propriedade adequada para o rebanho informado."
    }

    setCalcResult({
      numCabecas,
      litrosPorCabeca: litros,
      demandaLitrosDia,
      capacidadeLitros,
      indiceSatisfacao: indiceSatisfacao.toFixed(1),
      classificacao,
      recomendacao,
      aguaChuva: aguaChuva.toFixed(1),
      aguaSeca: aguaSeca.toFixed(1),
      indiceResiliencia: indiceResiliencia.toFixed(1),
      lotacaoMaxima: capacidadeLitros > 0 ? Math.floor(capacidadeLitros / litros) : 0,
    })
  }

  function baixarRelatorio() {
    if (!calcResult || !property) return

    const conteudo = `AUDITORIA HÍDRICA - IEMATECH
==========================
Propriedade: ${property.nome}
Localização: ${property.cidade}, ${property.estado}
Tipo: ${property.tipo.replace("_", " ")}
Área: ${property.area_ha} ha

DADOS HÍDRICOS:
- Água Chuva: ${calcResult.aguaChuva}%
- Água Seca: ${calcResult.aguaSeca}%
- Índice de Resiliência: ${calcResult.indiceResiliencia}/100
- Classificação de Risco: ${property.classificacao_risco}

DEMANDA DO REBANHO:
- Cabeças: ${calcResult.numCabecas}
- Litros por cabeça/dia: ${calcResult.litrosPorCabeca}
- Demanda total/dia: ${calcResult.demandaLitrosDia.toLocaleString("pt-BR")} litros

CAPACIDADE DA PROPRIEDADE:
- Capacidade estimada: ${calcResult.capacidadeLitros.toLocaleString("pt-BR")} litros
- Índice de satisfação: ${calcResult.indiceSatisfacao}%
- Lotação máxima sugerida: ${calcResult.lotacaoMaxima} cabeças

RESULTADO:
- Classificação: ${calcResult.classificacao}
- Recomendação: ${calcResult.recomendacao}

Gerado em: ${new Date().toLocaleString("pt-BR")}
`

    const blob = new Blob([conteudo], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `auditoria_${property.nome.replace(/\s+/g, "_")}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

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

  const riscoColor = property.classificacao_risco === "vermelho" ? "destructive" : property.classificacao_risco === "amarelo" ? "warning" : "default"

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <nav className="flex items-center gap-2 mb-6">
          <Button variant="ghost" size="sm" asChild>
            <a href="/mapa">
              <ArrowRight className="w-4 h-4 mr-2" /> Voltar ao mapa
            </a>
          </Button>
          <span className="text-xs text-muted-foreground">/ Auditoria: {property.nome}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Inputs */}
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-4 h-4" />
                  Parâmetros do Rebanho
                </CardTitle>
              </CardHeader>
              <CardContent className="py-0 space-y-5">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-foreground">
                    Número de cabeças de gado
                  </Label>
                  <Input
                    type="number"
                    value={cabecas}
                    onChange={(e) => setCabecas(e.target.value)}
                    placeholder="Ex: 500"
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">
                    Número total de animais no rebanho de corte.
                  </p>
                </div>
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-foreground">
                    Consumo de água por cabeça (litros/dia)
                  </Label>
                  <Input
                    type="number"
                    value={litrosPorCabeca}
                    onChange={(e) => setLitrosPorCabeca(e.target.value)}
                    placeholder="Ex: 50"
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">
                    Padrão bovino de corte: 50 litros/dia por cabeça.
                  </p>
                </div>
                <Button
                  onClick={calcularAuditoria}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Calcular compatibilidade
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Sobre a Propriedade
                </CardTitle>
              </CardHeader>
              <CardContent className="py-0 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Nome</span>
                    <span className="font-medium text-foreground">{property.nome}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Localização</span>
                    <span className="font-medium text-foreground">{property.cidade}, {property.estado}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tipo</span>
                    <span className="font-medium text-foreground">{property.tipo.replace("_", " ")}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Área</span>
                    <span className="font-medium text-foreground">{property.area_ha?.toLocaleString("pt-BR")} ha</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Água (chuva)</span>
                    <span className="font-medium text-foreground">{property.pct_agua?.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Água (seca)</span>
                    <span className="font-medium text-foreground">
                      {(parseFloat(property.pct_agua?.toString() || "0") * 0.85).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Results */}
          <div className="lg:col-span-8 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Resultado da Compatibilidade
                  </CardTitle>
                  <Badge variant={riscoColor}>
                    {calcResult?.classificacao === "vermelho" ? "Alto Risco" : calcResult?.classificacao === "amarelo" ? "Risco Médio" : "Baixo Risco"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="py-0 space-y-6">
                {calcResult && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Demanda/dia</div>
                      <div className="text-2xl font-bold text-foreground">{calcResult.demandaLitrosDia.toLocaleString("pt-BR")}</div>
                      <div className="text-xs text-muted-foreground">litros</div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Capacidade</div>
                      <div className="text-2xl font-bold text-foreground">{calcResult.capacidadeLitros.toLocaleString("pt-BR")}</div>
                      <div className="text-xs text-muted-foreground">litros</div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Satisfação</div>
                      <div className="text-2xl font-bold text-primary">{calcResult.indiceSatisfacao}%</div>
                      <div className="text-xs text-muted-foreground">índice</div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Lotação máx.</div>
                      <div className="text-2xl font-bold text-foreground">{calcResult.lotacaoMaxima}</div>
                      <div className="text-xs text-muted-foreground">cabeças</div>
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <p className="text-sm">
                  {calcResult?.recomendacao || "Preencha os parâmetros para calcular a compatibilidade."}
                </p>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Relatório de Auditoria Hídrica
                </CardTitle>
              </CardHeader>
              <CardContent className="py-0">
                <div className="space-y-4">
                  <div className="border-t border-border pt-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Propriedade</span>
                      <span className="font-medium text-foreground">{property.nome}</span>
                    </div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Índice de Resiliência</span>
                      <span className="font-medium text-foreground">{calcResult?.indiceResiliencia || property.indice_resiliencia?.toFixed(1)}/100</span>
                    </div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Classificação de Risco</span>
                      <span className="font-medium text-foreground">{property.classificacao_risco}</span>
                    </div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Demanda calculada</span>
                      <span className="font-medium text-foreground">
                        {calcResult?.demandaLitrosDia ? calcResult.demandaLitrosDia.toLocaleString("pt-BR") + " L/dia" : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Índice de satisfação</span>
                      <span className="font-medium text-foreground">
                        {calcResult?.indiceSatisfacao ? calcResult.indiceSatisfacao + "%" : "—"}
                      </span>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={baixarRelatorio}
                      className="w-full flex items-center justify-center"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Baixar Relatório (CSV)
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
