"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import * as maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  MapPin,
  Target,
  RotateCcw,
  ChevronRight,
  Filter,
  Layers,
  Satellite,
  Locate,
  Mountain,
  Compass,
  Search,
} from "lucide-react"

interface Property {
  id: string
  nome: string
  tipo: string
  estacao: string
  lat: number
  lon: number
  pct_agua: number
  mndwi_medio: number
  split: string
  indice_resiliencia?: number
  classificacao_risco?: string
  cidade?: string
  estado?: string
  area_ha?: number
  preco?: number
}

interface GeoMapProps {
  properties: Property[]
  onPropertySelect: (id: string) => void
  selectedId?: string | null
}

const RISCO_COLORS: Record<string, string> = {
  verde: "#16a34a",
  amarelo: "#ca8a04",
  vermelho: "#dc2626",
}

function terrainStyle(): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: {
      otopo: {
        type: "raster",
        tiles: [
          "https://a.tile.opentopomap.org/{z}/{x}/{y}.png",
          "https://b.tile.opentopomap.org/{z}/{x}/{y}.png",
          "https://c.tile.opentopomap.org/{z}/{x}/{y}.png",
        ],
        tileSize: 256,
        maxzoom: 17,
        attribution: "&copy; OpenTopoMap contributors",
      },
    },
    layers: [
      {
        id: "terreno",
        type: "raster",
        source: "otopo",
      },
    ],
  } as maplibregl.StyleSpecification
}

export function GeoMap({ properties, onPropertySelect, selectedId }: GeoMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const markers = useRef<maplibregl.Marker[]>([])
  const router = useRouter()
  const [isLoaded, setIsLoaded] = useState(false)
  const [mapStyle, setMapStyle] = useState<"streets" | "satellite" | "terreno">("streets")
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null)
  const [userTracking, setUserTracking] = useState(false)
  const [address, setAddress] = useState<{ street?: string; house?: string; city?: string; state?: string; display?: string } | null>(null)

  const styleUrl: string | maplibregl.StyleSpecification =
    mapStyle === "streets"
      ? "https://demotiles.maplibre.org/style.json"
      : mapStyle === "satellite"
      ? "https://api.maptiler.com/maps/satellite/style.json?key=get_your_own_key"
      : terrainStyle()

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return

    try {
      map.current = new maplibregl.Map({
        container: mapContainer.current,
        style: styleUrl,
        center: userLocation ? [userLocation.lon, userLocation.lat] : [-49.5, -15.5],
        zoom: userLocation ? 15 : 6,
        attributionControl: true,
        renderWorldCopies: true,
        maxZoom: 18,
        minZoom: 3,
      })

      map.current.addControl(new maplibregl.NavigationControl(), "top-right")
      map.current.addControl(new maplibregl.ScaleControl(), "bottom-left")

      map.current.on("load", () => {
        setIsLoaded(true)
      })

      map.current.on("error", (e) => {
        console.error("Map error:", e)
      })
    } catch (e) {
      console.error("Error initializing map:", e)
      setIsLoaded(true)
    }

    return () => {
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [styleUrl, userLocation])

  // Reverse geocode GPS coordinates to street/house names
  const reverseGeocode = useCallback(async (lat: number, lon: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=18&accept-language=pt-BR`,
        { headers: { "User-Agent": "iematech-saas/1.0" } }
      )
      if (!res.ok) return
      const data = await res.json()
      const addr = data.address || {}
      setAddress({
        street: addr.road || addr.street,
        house: addr.house_number || addr.house,
        city: addr.city || addr.town || addr.village || addr.municipality,
        state: addr.state,
        display: data.display_name,
      })
    } catch (e) {
      console.error("Reverse geocode error:", e)
    }
  }, [])

  // Update markers when properties change
  useEffect(() => {
    if (!map.current || !isLoaded) return

    markers.current.forEach((m) => m.remove())
    markers.current = []

    properties.forEach((prop) => {
      const color = RISCO_COLORS[prop.classificacao_risco || "verde"] || "#3b82f6"
      const el = document.createElement("div")
      el.className = "map-marker"
      el.style.cssText = `
        width: 24px; height: 24px; border-radius: 50%;
        background: ${color}; border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        cursor: pointer; display: flex; align-items: center; justify-content: center;
        font-size: 12px; color: white; font-weight: bold;
      `
      el.textContent = "💧"
      el.setAttribute("role", "button")
      el.setAttribute("aria-label", `${prop.nome} - ${prop.classificacao_risco}`)
      el.setAttribute("tabindex", "0")

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([prop.lon, prop.lat])
        .addTo(map.current!)

      const popup = new maplibregl.Popup({ offset: 25, maxWidth: "280px" })
        .setHTML(`
          <div style="font-family:system-ui,sans-serif;padding:4px;">
            <h3 style="font-size:14px;font-weight:600;margin:0 0 4px;color:#111827">${prop.nome}</h3>
            <p style="font-size:12px;color:#6b7280;margin:0 0 6px;">${prop.tipo.replace("_", " ")} • ${prop.cidade || "GO"}, ${prop.estado || "GO"}</p>
            <div style="display:flex;gap:8px;font-size:11px;margin-bottom:6px;">
              <span style="color:${color};font-weight:600;text-transform:capitalize;">${prop.classificacao_risco || "—"}</span>
              <span style="color:#6b7280">Resiliência: ${prop.indice_resiliencia?.toFixed(1) || "N/A"}</span>
            </div>
            <div style="font-size:12px;color:#6b7280;">Água: ${prop.pct_agua.toFixed(1)}% (chuva)</div>
            <button onclick="window.location.href='/auditoria/${prop.id}'" style="margin-top:8px;width:100%;padding:6px;border:none;border-radius:6px;background:#3b82f6;color:white;font-size:12px;cursor:pointer;font-weight:500;">
              Ver detalhes
            </button>
          </div>
        `)

      marker.setPopup(popup)

      el.addEventListener("click", () => {
        onPropertySelect(prop.id)
        marker.togglePopup()
      })

      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onPropertySelect(prop.id)
          marker.togglePopup()
        }
      })

      markers.current.push(marker)
    })

    if (properties.length > 0) {
      const bounds = new maplibregl.LngLatBounds()
      properties.forEach((p) => bounds.extend([p.lon, p.lat]))
      map.current.fitBounds(bounds, { padding: 60, maxZoom: 12, duration: 1000 })
    }
  }, [properties, isLoaded, onPropertySelect])

  // Center on selected property
  useEffect(() => {
    if (!map.current || !selectedId) return
    const prop = properties.find((p) => p.id === selectedId)
    if (prop) {
      map.current.flyTo({ center: [prop.lon, prop.lat], zoom: 13, duration: 1000 })
    }
  }, [selectedId, properties])

  // GPS / Localização with reverse geocoding
  const handleLocate = async () => {
    if (!map.current) return
    if (userTracking) {
      setUserTracking(false)
      setAddress(null)
      return
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const crd = pos.coords
          setUserLocation({ lat: crd.latitude, lon: crd.longitude })
          setUserTracking(true)
          if (map.current) {
            map.current.setCenter([crd.longitude, crd.latitude])
            map.current.setZoom(15)
          }
          await reverseGeocode(crd.latitude, crd.longitude)
        },
        (err) => {
          console.error("Geolocation error:", err)
          setUserLocation({ lat: -16.6847, lon: -49.2725 })
          setUserTracking(true)
          if (map.current) {
            map.current.setCenter([-49.2725, -16.6847])
            map.current.setZoom(7)
          }
        },
        { enableHighAccuracy: true, timeout: 10000 }
      )
    } else {
      setUserLocation({ lat: -16.6847, lon: -49.2725 })
      setUserTracking(true)
      if (map.current) {
        map.current.setCenter([-49.2725, -16.6847])
        map.current.setZoom(7)
      }
    }
  }

  // Fit bounds handler
  const fitBounds = useCallback(() => {
    if (!map.current || properties.length === 0) return
    const bounds = new maplibregl.LngLatBounds()
    properties.forEach((p) => bounds.extend([p.lon, p.lat]))
    map.current.fitBounds(bounds, { padding: 60, maxZoom: 12, duration: 500 })
  }, [properties])

  return (
    <div className="relative w-full h-full min-h-[400px] bg-muted/30 rounded-lg overflow-hidden">
      <div ref={mapContainer} className="absolute inset-0 w-full h-full" />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/50 z-10">
          <div className="flex flex-col items-center gap-2">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
            <p className="text-sm text-muted-foreground">Carregando mapa...</p>
          </div>
        </div>
      )}
      {/* Address / GPS info card */}
      {address && userTracking && (
        <div className="absolute bottom-6 left-4 z-20 bg-white/90 backdrop-blur border border-border rounded-lg shadow-lg p-3 max-w-sm text-xs">
          <div className="flex items-start gap-2">
            <Search className="w-4 h-4 text-primary mt-0.5" />
            <div>
              <p className="font-medium text-foreground">{address.display || address.city}</p>
              {address.street && (
                <p className="text-muted-foreground">{address.street}{address.house ? `, ${address.house}` : ""}</p>
              )}
              {address.city && address.state && (
                <p className="text-muted-foreground">{address.city}, {address.state}</p>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <button
          onClick={fitBounds}
          className="bg-white/90 backdrop-blur border border-border rounded-lg shadow-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-2"
          aria-label="Ajustar mapa aos marcadores"
        >
          <RotateCcw className="w-4 h-4" />
          Ajustar
        </button>
        <button
          onClick={handleLocate}
          className="bg-white/90 backdrop-blur border border-border rounded-lg shadow-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-2"
          aria-label={userTracking ? "Desativar rastreamento GPS" : "Localizar via GPS"}
        >
          {userTracking ? (
            <>
              <Locate className="w-4 h-4 text-red-500" />
              GPS ativo
            </>
          ) : (
            <>
              <Target className="w-4 h-4" />
              Localizar GPS
            </>
          )}
        </button>
      </div>
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button
          onClick={() => setMapStyle((s) => (s === "streets" ? "satellite" : s === "satellite" ? "terreno" : "streets"))}
          className="bg-white/90 backdrop-blur border border-border rounded-lg shadow-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-2"
          aria-label="Alternar estilo do mapa"
        >
          <Layers className="w-4 h-4" />
          {mapStyle === "streets" ? "Satélite" : mapStyle === "satellite" ? "Terreno" : "Mapa"}
        </button>
      </div>
    </div>
  )
}

interface PropertyCardProps {
  property: Property
  isSelected: boolean
  onSelect: () => void
}

export function PropertyCard({ property, isSelected, onSelect }: PropertyCardProps) {
  const router = useRouter()
  const handleCardClick = () => {
    router.push(`/auditoria/${property.id}`)
  }

  const riscoColor =
    property.classificacao_risco === "vermelho"
      ? "bg-red-100 text-red-700 border-red-200"
      : property.classificacao_risco === "amarelo"
      ? "bg-yellow-100 text-yellow-700 border-yellow-200"
      : "bg-green-100 text-green-700 border-green-200"
  const resiliencia = property.indice_resiliencia?.toFixed(1) || "N/A"
  const agua = property.pct_agua.toFixed(1)

  return (
    <Card
      className={`border transition-all duration-200 hover:shadow-md cursor-pointer ${isSelected ? "border-primary ring-2 ring-primary/20 shadow-md" : "border-border"}`}
      onClick={handleCardClick}
      role="article"
      aria-label={`${property.nome} - ${property.classificacao_risco`}`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium truncate">{property.nome}</CardTitle>
        <Badge variant={property.classificacao_risco === "vermelho" ? "destructive" : property.classificacao_risco === "amarelo" ? "warning" : "default"} className={riscoColor}>
          {property.classificacao_risco || "—"}
        </Badge>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
          <div className="flex items-center gap-1">
            <span className="text-muted-foreground">Água:</span>
            <span className="font-medium">{agua}%</span>
          </div>
          <div className="flex items-center gap-1 justify-end">
            <span className="font-semibold">{resiliencia}</span>
            <span className="text-muted-foreground">/100</span>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground uppercase tracking-wider">
            {property.tipo.replace("_", " ")}
          </span>
          <span className="text-muted-foreground">{property.cidade || "GO"}, {property.estado || "GO"}</span>
        </div>
      </CardContent>
      <CardFooter className="pt-2">
        <Button size="sm" onClick={(e) => { e.stopPropagation(); handleCardClick() }} className="w-full text-xs" aria-label={`Ver detalhes de ${property.nome}`}>
          Ver detalhes <ChevronRight className="w-3 h-3 ml-1" />
        </Button>
      </CardFooter>
    </Card>
  )
}

export interface GeoMapPageProps {
  properties: Property[]
  selectedProperty?: Property | null
  onPropertySelect: (id: string) => void
}

export function GeoMapPage({ properties, selectedProperty, onPropertySelect }: GeoMapPageProps) {
  const [filterRisco, setFilterRisco] = useState<string | null>(null)

  const filteredProperties = filterRisco
    ? properties.filter((p) => p.classificacao_risco === filterRisco)
    : properties

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden bg-background rounded-lg border border-border">
      <div className="flex-1 h-full relative min-h-[300px]">
        <GeoMap properties={filteredProperties} onPropertySelect={onPropertySelect} selectedId={selectedProperty?.id ?? null} />
      </div>
      <div className="w-full lg:w-80 h-full bg-background border-t lg:border-t-0 lg:border-l border-border p-4 overflow-y-auto min-h-[300px]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Propriedades</h2>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 px-2 text-xs">
                <Filter className="w-3 h-3 mr-1" />
                Filtrar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => setFilterRisco(null)} className={filterRisco === null ? "bg-primary/10 text-primary" : ""}>
                Todas
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setFilterRisco("verde")} className={filterRisco === "verde" ? "bg-primary/10 text-primary" : ""}>
                Baixo Risco
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setFilterRisco("amarelo")} className={filterRisco === "amarelo" ? "bg-primary/10 text-primary" : ""}>
                Risco Médio
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setFilterRisco("vermelho")} className={filterRisco === "vermelho" ? "bg-primary/10 text-primary" : ""}>
                Alto Risco
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="space-y-3">
          {filteredProperties.map((prop) => (
            <PropertyCard key={prop.id} property={prop} isSelected={selectedProperty?.id === prop.id} onSelect={() => onPropertySelect(prop.id)} />
          ))}
          {filteredProperties.length === 0 && (
            <div className="p-4 text-center text-muted-foreground text-sm">
              {filterRisco ? `Nenhuma propriedade com risco ${filterRisco}.` : "Nenhuma propriedade encontrada."}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
