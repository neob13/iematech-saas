"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import dynamic from "next/dynamic"
import { MapPin, Activity, TrendingUp, Droplets, ShieldCheck, Search, Mountain, RefreshCw } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import type { Property } from "@/components/maps/GeoMap"

const GeoMapPage = dynamic(
  () => import("@/components/maps/GeoMap").then((mod) => mod.GeoMapPage),
  { ssr: false, loading: () => <p className="text-muted-foreground">Carregando mapa...</p> }
)

interface SoloAguaData {
  municipio: { nome: string; estado: string; regiao: string; regiaoSub?: string; codigo_ibge: string; lat: number; lon: number }
  solo: {
    tipo: string
    textura: string
    drenagem: string
    fertilidade: string
    profundidade: string
    descricao: string
  }
  agua: {
    distancia_rio_km: number
    tem_rio_proximo: boolean
    disponibilidade: string
    sazonalidade: string
    descricao: string
  }
  fonte: string
  atualizado_em: string
}

function MapaPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const municipioQuery = searchParams.get("municipio") || ""

  const [properties, setProperties] = useState<Property[]>([])
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRisco, setFilterRisco] = useState<string>("")
  const [soloAgua, setSoloAgua] = useState<SoloAguaData | null>(null)
  const [soloAguaLoading, setSoloAguaLoading] = useState(false)
  const [municipioInput, setMunicipioInput] = useState("")
  const [buscaMunicipio, setBuscaMunicipio] = useState("")
  const [cityFocus, setCityFocus] = useState<{ nome: string; lat: number; lon: number } | null>(null)

  useEffect(() => {
    fetch("/api/propriedades/")
      .then((r) => r.json())
      .then((data) => {
        setProperties(data.properties || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Deep linking: auto-search municipality from URL query param
  useEffect(() => {
    if (!municipioQuery || buscaMunicipio) return
    setMunicipioInput(municipioQuery)
    buscarSoloAgua(municipioQuery)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [municipioQuery, buscaMunicipio])

  const filteredProperties = properties.filter((p) => {
    const matchesSearch = p.nome.toLowerCase().includes(searchTerm.toLowerCase()) || p.cidade?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRisco = !filterRisco || p.classificacao_risco === filterRisco
    const matchesMunicipio = !buscaMunicipio || p.cidade?.toLowerCase().includes(buscaMunicipio.toLowerCase())
    return matchesSearch && matchesRisco && matchesMunicipio
  })

  async function buscarSoloAgua(municipio: string) {
    if (!municipio.trim()) return
    setSoloAguaLoading(true)
    try {
      // Fetch solo-agua + cidade info (with lat/lon)
      const response = await fetch(`/api/solo-agua/${encodeURIComponent(municipio)}`)
      const data = await response.json()
      setSoloAgua(data)

      // Update city focus with coordinates from API
      if (data.municipio?.lat && data.municipio?.lon) {
        setCityFocus({
          nome: data.municipio.nome,
          lat: data.municipio.lat,
          lon: data.municipio.lon,
        })
      }

      // Fetch properties for that municipality (potential properties within radius)
      const propsResponse = await fetch(`/api/propriedades?municipio=${encodeURIComponent(municipio)}`)
      const propsData = await propsResponse.json()
      if (propsData.properties) {
        setProperties(propsData.properties)
        setBuscaMunicipio("") // Clear buscaMunicipio since we're filtering server-side
      }
    } catch {
      setSoloAgua(null)
    } finally {
      setSoloAguaLoading(false)
    }
  }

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
              Explore propriedades rurais com dados hídricos em tempo real. Filtre por risco, localização ou município.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Input
              placeholder="Buscar propriedade ou cidade..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-72"
              left={<Search className="h-4 w-4 text-muted-foreground" />}
            />
            <Button variant="outline" onClick={() => { setFilterRisco(""); setBuscaMunicipio(""); setSoloAgua(null); setSearchTerm(""); setMunicipioInput("") }}>
              Limpar filtros
            </Button>
          </div>
        </div>

        {/* Busca de Solo e Água por município */}
        <div className="flex items-center gap-3 mb-6">
          <Input
            placeholder="Digite município (ex: Luziânia, Porangatu)..."
            value={municipioInput}
            onChange={(e) => setMunicipioInput(e.target.value)}
            className="w-80"
          />
          <Button
            onClick={() => buscarSoloAgua(municipioInput)}
            className="flex items-center gap-2"
          >
            <Droplets className="w-4 h-4" />
            Buscar Solo/Água
          </Button>
          {soloAguaLoading && (
            <button disabled className="flex items-center gap-2 opacity-50">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Buscando...
            </button>
          )}
        </div>

        {/* Dados de Solo e Água */}
        {soloAgua && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Mountain className="w-4 h-4" />
                  <CardTitle className="text-sm">Solo: {soloAgua.municipio.nome}</CardTitle>
                </div>
              </CardHeader>
              <CardDescription>{soloAgua.municipio.estado} • Região: {soloAgua.municipio.regiaoSub || soloAgua.municipio.regiao}</CardDescription>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4" />
                  <CardTitle className="text-sm">Disponibilidade de Água</CardTitle>
                </div>
              </CardHeader>
              <Badge variant={soloAgua.agua.disponibilidade === "Alta" ? "default" : soloAgua.agua.disponibilidade === "Média" ? "warning" : "destructive"}>
                {soloAgua.agua.disponibilidade}
              </Badge>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Rio próximo</span>
                  <span className="font-medium">{soloAgua.agua.tem_rio_proximo ? "Sim" : "Não"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Distância ao rio</span>
                  <span className="font-medium">{soloAgua.agua.distancia_rio_km} km</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Sazonalidade</span>
                  <span className="font-medium">{soloAgua.agua.sazonalidade}</span>
                </div>
                <div className="pt-3 border-t border-border text-xs text-muted-foreground">
                  {soloAgua.agua.descricao}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  <CardTitle className="text-sm">Fonte dos Dados</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Fonte</span>
                  <span className="font-medium text-foreground">{soloAgua.fonte}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Atualizado</span>
                  <span className="font-medium text-foreground">{new Date(soloAgua.atualizado_em).toLocaleDateString("pt-BR")}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">IBGE Município</span>
                  <span className="font-medium text-foreground">{soloAgua.municipio.codigo_ibge}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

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

        <div className="h-[500px] md:h-[600px] w-full rounded-xl overflow-hidden border border-border shadow-sm">
<GeoMapPage
              properties={filteredProperties}
              selectedProperty={selectedProperty}
              onPropertySelect={(id) => {
                const prop = filteredProperties.find((p) => p.id === id)
                setSelectedProperty(prop || null)
              }}
              cityMarker={cityFocus}
            />
        </div>
      </div>
    </div>
  )
}

export default function MapaPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center p-4">Carregando mapa...</div>}>
      <MapaPageContent />
    </Suspense>
  )
}