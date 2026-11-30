"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { MapPin, Activity, TrendingUp, Droplets, ShieldCheck, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import type { Property } from "@/components/maps/GeoMap"

const GeoMapPage = dynamic(
  () => import("@/components/maps/GeoMap").then((mod) => mod.GeoMapPage),
  { ssr: false, loading: () => <p className="text-muted-foreground">Carregando mapa...</p> }
)

export default function MapaPage() {
  const [properties, setProperties] = useState<Property[]>([])
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRisco, setFilterRisco] = useState<string>("")

  useEffect(() => {
    fetch("/api/propriedades")
      .then((r) => r.json())
      .then((data) => {
        setProperties(data.properties || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filteredProperties = properties.filter((p) => {
    const matchesSearch = p.nome.toLowerCase().includes(searchTerm.toLowerCase()) || p.cidade?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRisco = !filterRisco || p.classificacao_risco === filterRisco
    return matchesSearch && matchesRisco
  })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)]">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-4" />
        <p className="text-muted-foreground">Carregando propriedades...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Mapa de Propriedades</h1>
            <p className="text-muted-foreground">
              Explore propriedades rurais com dados hídricos em tempo real. Filtre por risco e localização.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Input
              placeholder="Buscar propriedade ou cidade..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
              left={<Search className="h-4 w-4 text-muted-foreground" />}
            />
            <Button variant="outline" onClick={() => setFilterRisco("")}>
              Limpar filtros
            </Button>
          </div>
        </div>

        {/* Estatísticas rápidas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">{filteredProperties.length}</CardTitle>
              <CardDescription>Propriedades listadas</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                {filteredProperties.filter((p) => p.classificacao_risco === "verde").length}
              </CardTitle>
              <CardDescription className="text-green-600">Baixo risco</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                {filteredProperties.filter((p) => p.classificacao_risco === "amarelo").length}
              </CardTitle>
              <CardDescription className="text-yellow-600">Risco médio</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                {filteredProperties.filter((p) => p.classificacao_risco === "vermelho").length}
              </CardTitle>
              <CardDescription className="text-red-600">Alto risco</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <GeoMapPage
          properties={filteredProperties}
          selectedProperty={selectedProperty}
          onPropertySelect={(id) => {
            const prop = filteredProperties.find((p) => p.id === id)
            setSelectedProperty(prop || null)
          }}
        />
      </div>
    </div>
  )
}
