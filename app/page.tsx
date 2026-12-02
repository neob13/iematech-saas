"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Activity, TrendingUp, Droplets, ShieldCheck, Flame, Users, Target, Menu, X, FileText, Search } from "lucide-react"

const stats = [
  { label: "Precisão de Mapeamento", value: "97.4%", icon: "Target", desc: "Validado com imagens de alta resolução" },
  { label: "Análise Chuva vs. Seca", value: "36 ROIs", icon: "Activity", desc: "Comparativo histórico das 2 estações críticas" },
  { label: "Score de Segurança Hídrica", value: "98.3%", icon: "Droplets", desc: "Índice proprietário de estabilidade da água" },
  { label: "Propriedades Mapeadas", value: "18+", icon: "MapPin", desc: "Regiões de interesse catalogadas" },
]

const IconMap: Record<string, any> = {
  MapPin, Activity, TrendingUp, Droplets, ShieldCheck, Flame, Users, Target, FileText, Search,
}

const pillars = [
  {
    title: "Mapeamento Hídrico Completo",
    desc: "Identificamos automaticamente todos os açudes, nascentes, cursos d'água e corpos hídricos da fazenda via satélite — sem precisar percorrer a propriedade a pé.",
    icon: "ShieldCheck"
  },
  {
    title: "Teste de Resistência à Seca",
    desc: "Mostramos como os açudes da fazenda se comportaram nos últimos anos no pico da seca (agosto/setembro), revelando se o abastecimento resiste a períodos críticos.",
    icon: "Activity"
  },
  {
    title: "Potencial para Novos Açudes",
    desc: "Mapeamos feições naturais do terreno onde é mais viável e econômico construir novos barramentos e reservatórios para ampliar a reserva hídrica da propriedade.",
    icon: "Flame"
  },
  {
    title: "Capacidade de Suporte do Rebanho",
    desc: "Cruzamos o volume de água da fazenda com o tamanho do seu rebanho para determinar exatamente quantas cabeças de gado a propriedade suporta com segurança.",
    icon: "Target"
  },
]

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)

  useEffect(() => {
    const user = document.cookie
      .split("; ")
      .find((row) => row.startsWith("auth_user="))
    setIsAuthenticated(Boolean(user))
  }, [])

  const protectedLinks = (
    <>
      <a href="/mapa" className="text-sm font-medium hover:text-primary transition-colors">
        Mapa de Propriedades
      </a>
      <a href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
        Dashboard
      </a>
      <a href="/analytics" className="text-sm font-medium hover:text-primary transition-colors">
        Analytics
      </a>
    </>
  )

  const protectedLinksMobile = (
    <>
      <a href="/mapa" className="block px-3 py-2 text-sm font-medium rounded-lg hover:bg-primary/10 hover:text-primary transition-colors w-full text-center">
        Mapa de Propriedades
      </a>
      <a href="/dashboard" className="block px-3 py-2 text-sm font-medium rounded-lg hover:bg-primary/10 hover:text-primary transition-colors w-full text-center">
        Dashboard
      </a>
      <a href="/analytics" className="block px-3 py-2 text-sm font-medium rounded-lg hover:bg-primary/10 hover:text-primary transition-colors w-full text-center">
        Analytics
      </a>
    </>
  )

  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="fixed top-0 w-full z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                I
              </div>
              <span className="font-bold text-xl tracking-tight">IemaTech</span>
            </div>

            <div className="hidden md:flex items-center gap-6">
              {isAuthenticated ? protectedLinks : null}
              {isAuthenticated ? (
                <Button variant="outline" size="sm" asChild>
                  <a href="/dashboard">Dashboard</a>
                </Button>
              ) : (
                <Button variant="outline" size="sm" asChild>
                  <a href="/login">Entrar</a>
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2 md:hidden">
              <Button variant="ghost" size="sm" onClick={() => setMenuOpen(!menuOpen)}>
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        </div>

        {menuOpen && (
          <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex flex-col items-center justify-center gap-4 md:hidden p-6">
            {isAuthenticated ? protectedLinksMobile : null}
            {isAuthenticated ? (
              <a href="/dashboard" className="block px-3 py-2 text-sm font-medium rounded-lg hover:bg-primary/10 hover:text-primary transition-colors w-full text-center border border-primary text-primary">
                Dashboard
              </a>
            ) : (
              <a href="/login" className="block px-3 py-2 text-sm font-medium rounded-lg hover:bg-primary/10 hover:text-primary transition-colors w-full text-center border border-primary text-primary">
                Entrar
              </a>
            )}
            <Button variant="outline" className="w-full mt-4" onClick={() => setMenuOpen(false)}>
              Fechar
            </Button>
          </div>
        )}
      </nav>

      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <Badge className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-medium uppercase tracking-wider">
              <Droplets className="w-3 h-3" />
              Water Intelligence for Rural Businesses
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight mb-6 leading-tight">
              Buy and sell farms with a <span className="text-primary">guaranteed year-round water supply</span>.
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
              IemaTech analyzes a property's satellite history to reveal its actual water availability — both during the rainy season and at the peak of the dry season. Avoid massive financial losses from land that dries up during droughts, and close deals with technical certainty.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button size="lg" className="px-8 py-3 text-lg bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors" asChild>
                <a href="/mapa">
                  <Search className="w-5 h-5 mr-2" />
                  Check a Property
                </a>
              </Button>
              <Button size="lg" variant="outline" className="px-8 py-3 text-lg" asChild>
                <a href="/mapa">
                  <FileText className="w-5 h-5 mr-2" />
                  View Sample Report
                </a>
              </Button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              {pillars.map((pillar) => {
                const Icon = IconMap[pillar.icon]
                return (
                  <div key={pillar.title} className="flex items-center gap-3 p-4 rounded-xl border border-border bg-muted/50 cursor-pointer hover:border-primary/30 transition-colors">
                    <Icon className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium text-foreground">{pillar.title}</p>
                      <p className="text-sm text-muted-foreground">{pillar.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="relative">
              <div className="relative rounded-2xl border border-border overflow-hidden shadow-lg aspect-[4/3]">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-zinc-900/40 flex items-center justify-center">
                  <MapPin className="w-24 h-24 text-primary/30" />
                </div>
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="bg-background/90 backdrop-blur p-4 rounded-xl border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-sm font-medium text-foreground">🟢 Selo "Água Garantida" (Baixo Risco)</span>
                      </div>
                      <Badge variant="default" className="bg-green-100 text-green-700">
                        Baixo Risco
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-foreground">Fazenda Santa Luzia - GO</h3>
                    <p className="text-sm text-muted-foreground mb-3">Durante a chuva: 85% cobertura hídrica ativa | No pico da seca: 72% retenção (Alta estabilidade)</p>
                    <p className="text-sm text-foreground font-medium">Capacidade estimada: Suporta até 1.200 cabeças de gado sem risco de escassez hídrica</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {stats.map((stat) => {
              const Icon = IconMap[stat.icon]
              return (
                <Card key={stat.label} className="text-center border-border cursor-pointer hover:shadow-md transition-shadow hover:border-primary/30" onClick={() => window.location.href = "/mapa"}>
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-center gap-2 mb-3">
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                    </div>
                    <div className="text-xl sm:text-2xl font-bold text-foreground">{stat.value}</div>
                    <CardDescription className="text-sm text-muted-foreground">{stat.desc}</CardDescription>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Como o IemaTech funciona</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Da coleta de imagens de satélite ao relatório de auditoria hídrica final, tudo em uma plataforma integrada.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {pillars.map((pillar) => {
              const Icon = IconMap[pillar.icon]
              return (
                <Card key={pillar.title} className="border-border hover:border-primary/30 transition-colors cursor-pointer hover:shadow-md transition-shadow" onClick={() => window.location.href = "/mapa"}>
                  <CardContent className="p-4 sm:p-6">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4 sm:mb-6">
                      <Icon />
                    </div>
                    <CardTitle className="font-semibold">{pillar.title}</CardTitle>
                    <CardDescription className="text-sm text-muted-foreground leading-relaxed">
                      {pillar.desc}
                    </CardDescription>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Card className="border-border rounded-3xl p-8 sm:p-12 text-center">
            <CardHeader className="pb-6">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                Pronto para investir com segurança hídrica?
              </h2>
              <p className="text-muted-foreground text-lg">
                Explore propriedades mapeadas, analise o índice de resiliência e gere seu relatório de auditoria.
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="px-8 py-3 text-lg bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors" asChild>
                  <a href="/mapa">
                    <Search className="w-5 h-5 mr-2" />
                    Ver Mapa de Propriedades
                  </a>
                </Button>
                <Button size="lg" variant="outline" className="px-8 py-3 text-lg" asChild>
                  <a href="/login">Entrar na Plataforma</a>
                </Button>
              </div>
            </CardContent>
            <CardFooter className="pt-6 border-t border-border">
            </CardFooter>
          </Card>
        </div>
      </section>
    </div>
  )
}