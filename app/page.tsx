"use client"

import { useEffect, useState } from "react"
import { MapPin, Activity, TrendingUp, Droplets, ShieldCheck, Flame, Users, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function HomePage() {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) return null

  const stats = [
    { label: "Propriedades mapeadas", value: "18", icon: MapPin },
    { label: "Índice de Resiliência Hídrica", value: "98.29%", icon: Droplets },
    { label: "Precisão U-Net (IoU)", value: "0.9743", icon: Target },
    { label: "ROIs analisadas", value: "36", icon: Users },
  ]

  const features = [
    {
      title: "Auditoria Hídrica Automática",
      description: "Análise de lâminas d'água, açudes e canais via sensoriamento remoto (Sentinel-2) com arquitetura U-Net.",
      icon: ShieldCheck,
    },
    {
      title: "Índice de Resiliência Hídrica",
      description: "Previsão do comportamento hídrico ao longo do ano com séries temporais e XGBoost. Identifique riscos de seca severa.",
      icon: Activity,
    },
    {
      title: "Clusterização OPTICS",
      description: "Agrupamento de estruturas hídricas na paisagem para identificar depressões viáveis para barramentos.",
      icon: Flame,
    },
    {
      title: "Ranking de Compra de Terras",
      description: "Motor de compatibilização paramétrica que ranqueia propriedades com base na demanda de água do seu rebanho.",
      icon: Target,
    },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                I
              </div>
              <span className="font-bold text-xl tracking-tight">IEMATECH</span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <a href="/mapa" className="text-sm font-medium hover:text-primary transition-colors">
                Mapa de Propriedades
              </a>
              <a href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                Dashboard
              </a>
              <a href="/analytics" className="text-sm font-medium hover:text-primary transition-colors">
                Analytics
              </a>
              <Button variant="outline" size="sm" asChild>
                <a href="/login">Entrar</a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <Badge className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-medium uppercase tracking-wider">
              <Droplets className="w-3 h-3" />
              SaaS de Inteligência Geoespacial Hídrica
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-none">
              Compre terras com<span className="text-primary"> água garantida.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              O IEMATECH automatiza a prospecção, mapeamento e recomendação de propriedades rurais com base na disponibilidade real e prevista de corpos d'água. Elimine o risco de adquirir uma terra com passivo hídrico.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div className="flex items-center gap-3 p-4 rounded-xl border border-border bg-muted/50">
                <MapPin className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Índice de Resiliência Hídrica</p>
                  <p className="text-sm text-muted-foreground">Score de 0 a 100 que indica a probabilidade de o corpo d'água manter volume durante a seca.</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl border border-border bg-muted/50">
                <Target className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Motor de Compatibilização Paramétrica</p>
                  <p className="text-sm text-muted-foreground">Cruza a demanda de litros/dia do seu rebanho com a capacidade hídrica da propriedade.</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl border border-border bg-muted/50">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">U-Net + Sentinel-2</p>
                  <p className="text-sm text-muted-foreground">Segmentação semântica de lâminas d'água com precisão de 97.43% (IoU).</p>
                </div>
              </div>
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

          <div className="mt-16 flex justify-center gap-4">
            <Button className="px-10 py-4 text-lg" asChild>
              <a href="/mapa">Explorar Propriedades</a>
            </Button>
            <Button variant="outline" className="px-10 py-4 text-lg" asChild>
              <a href="/login">Acessar Dashboard</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <Card key={stat.label} className="text-center border-border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <CardDescription className="text-sm text-muted-foreground">{stat.label}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Como o IEMATECH funciona</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Da coleta de imagens de satélite ao relatório de auditoria hídrica final, tudo em uma plataforma integrada.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="border-border hover:border-primary/30 transition-colors">
                <CardContent className="p-6">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="font-semibold">{feature.title}</CardTitle>
                  <CardDescription className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <Card className="border-border rounded-3xl p-8 md:p-12 text-center">
            <CardHeader className="pb-6">
              <h2 className="text-3xl font-bold tracking-tight mb-4">
                Pronto para investir com segurança hídrica?
              </h2>
              <p className="text-muted-foreground text-lg">
                Explore propriedades mapeadas, analise o índice de resiliência e gere seu relatório de auditoria.
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button className="px-10 py-4 text-lg" asChild>
                  <a href="/mapa">Ver Mapa de Propriedades</a>
                </Button>
                <Button variant="outline" className="px-10 py-4 text-lg" asChild>
                  <a href="/login">Entrar na Plataforma</a>
                </Button>
              </div>
            </CardContent>
            <CardFooter className="pt-6 border-t border-border">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                Credenciais: aluno / aluno  ou  admin / #admin
              </p>
            </CardFooter>
          </Card>
        </div>
      </section>
    </div>
  )
}
