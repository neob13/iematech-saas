"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Activity, TrendingUp, Droplets, ShieldCheck, Flame, Users, Target, Menu, X } from "lucide-react"

const stats = [
  { label: "Propriedades mapeadas", value: "18", icon: "MapPin", desc: "Regiões de interesse catalogadas" },
  { label: "Índice de Resiliência Hídrica", value: "98.29%", icon: "Droplets", desc: "Score de disponibilidade de água" },
  { label: "Precisão U-Net (IoU)", value: "0.9743", icon: "Target", desc: "Intersection over Union" },
  { label: "ROIs analisadas", value: "36", icon: "Users", desc: "18 ROIs × 2 estações" },
]

const IconMap: Record<string, any> = {
  MapPin, Activity, TrendingUp, Droplets, ShieldCheck, Flame, Users, Target,
}

const features = [
  { title: "Auditoria Hídrica Automática", desc: "Análise de lâminas d'água, açudes e canais via sensoriamento remoto (Sentinel-2) com arquitetura U-Net.", icon: "ShieldCheck" },
  { title: "Índice de Resiliência Hídrica", desc: "Previsão do comportamento hídrico ao longo do ano com séries temporais e XGBoost. Identifique riscos de seca severa.", icon: "Activity" },
  { title: "Clusterização OPTICS", desc: "Agrupamento de estruturas hídricas na paisagem para identificar depressões viáveis para barramentos.", icon: "Flame" },
  { title: "Ranking de Compra de Terras", desc: "Motor de compatibilização paramétrica que ranqueia propriedades com base na demanda de água do seu rebanho.", icon: "Target" },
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
              SaaS de Inteligência Geoespacial Hídrica
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight mb-6 leading-tight">
              Compre terras com<span className="text-primary"> água garantida.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              O IemaTech automatiza a prospecção, mapeamento e recomendação de propriedades rurais com base na disponibilidade real e prevista de corpos d'água. Elimine o risco de adquirir uma terra com passivo hídrico.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              {features.map((feature) => {
                const Icon = IconMap[feature.icon]
                return (
                  <div key={feature.title} className="flex items-center gap-3 p-4 rounded-xl border border-border bg-muted/50 cursor-pointer hover:border-primary/30 transition-colors">
                    <Icon className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium text-foreground">{feature.title}</p>
                      <p className="text-sm text-muted-foreground">{feature.desc}</p>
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
                        <span className="text-sm font-medium text-foreground">Propriedade Ativa</span>
                      </div>
                      <Badge variant="default" className="bg-green-100 text-green-700">
                        Baixo Risco
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-foreground">Fazenda Santa Luzia - GO</h3>
                    <p className="text-sm text-muted-foreground">85% cobertura hídrica (chuva) | 72% (seca)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-16 flex flex-col sm:flex-row justify-center gap-4">
            <a href="/mapa" className="px-8 py-3 text-lg bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
              Explorar Propriedades
            </a>
            <Button variant="outline" className="px-8 py-3 text-lg" asChild>
              <a href="/login">Acessar Dashboard</a>
            </Button>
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
            {features.map((feature) => {
              const Icon = IconMap[feature.icon]
              return (
                <Card key={feature.title} className="border-border hover:border-primary/30 transition-colors cursor-pointer hover:shadow-md transition-shadow" onClick={() => window.location.href = "/mapa"}>
                  <CardContent className="p-4 sm:p-6">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4 sm:mb-6">
                      <Icon />
                    </div>
                    <CardTitle className="font-semibold">{feature.title}</CardTitle>
                    <CardDescription className="text-sm text-muted-foreground leading-relaxed">
                      {feature.desc}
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
                <a href="/mapa" className="px-8 py-3 text-lg bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                  Ver Mapa de Propriedades
                </a>
                <Button variant="outline" className="px-8 py-3 text-lg" asChild>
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
