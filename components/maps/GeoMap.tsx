"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import * as maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { useRouter } from "next/navigation"

// Configure MapLibre worker URL (self-hosted to avoid MIME/404 issues in Next.js)
if (typeof window !== "undefined") {
  maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs")
}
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
  onFlyTo?: (lon: number, lat: number, zoom?: number) => void
  cityMarker?: { nome: string; lat: number; lon: number }
}

const RISCO_COLORS: Record<string, string> = {
  verde: "#16a34a",
  amarelo: "#ca8a04",
  vermelho: "#dc2626",
}

// Base style: lightweight raster OSM for fast load
function baseStyle(): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: {
      osm: {
        type: "raster",
        tiles: ["https://a.tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        attribution: "&copy; OpenStreetMap contributors",
        maxzoom: 19,
      },
    },
    layers: [
      {
        id: "osm",
        type: "raster",
        source: "osm",
      },
    ],
  }
}

// 3D terrain style: OSM base + hillshade + DEM terrain
function terrain3DStyle(): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: {
      osm: {
        type: "raster",
        tiles: ["https://a.tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        attribution: "&copy; OpenStreetMap contributors",
        maxzoom: 19,
      },
      terrainSource: {
        type: "raster-dem",
        url: "https://tiles.mapterhorn.com/tilejson.json",
      },
      hillshadeSource: {
        type: "raster-dem",
        url: "https://tiles.mapterhorn.com/tilejson.json",
      },
    },
    layers: [
      {
        id: "osm",
        type: "raster",
        source: "osm",
      },
      {
        id: "hills",
        type: "hillshade",
        source: "hillshadeSource",
        layout: { visibility: "visible" },
        paint: { "hillshade-shadow-color": "#473B24" },
      },
    ],
    terrain: {
      source: "terrainSource",
      exaggeration: 1.5,
    },
    sky: {},
  }
}

export function GeoMap({ properties, onPropertySelect, selectedId, onFlyTo, cityMarker }: GeoMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const markers = useRef<maplibregl.Marker[]>([])
  const router = useRouter()
  const [isLoaded, setIsLoaded] = useState(false)
  const [mapStyle, setMapStyle] = useState<"streets" | "satellite" | "terreno">("streets")
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null)
  const [userTracking, setUserTracking] = useState(false)
  const [address, setAddress] = useState<{ street?: string; house?: string; city?: string; state?: string; display?: string } | null>(null)

  // Initialize map with the appropriate style
  useEffect(() => {
    if (!mapContainer.current || map.current) return

    try {
      const style = mapStyle === "terreno" ? terrain3DStyle() : baseStyle()
      map.current = new maplibregl.Map({
        container: mapContainer.current,
        style: style,
        center: userLocation ? [userLocation.lon, userLocation.lat] : [-49.5, -15.5],
        zoom: mapStyle === "terreno" ? 10 : (userLocation ? 15 : 5),
        pitch: mapStyle === "terreno" ? 60 : 0,
        bearing: 0,
        attributionControl: true,
        renderWorldCopies: false,
        maxZoom: 18,
        maxPitch: 85,
        minZoom: 3,
      })

      map.current.addControl(
        new maplibregl.NavigationControl({
          visualizePitch: true,
          showZoom: true,
          showCompass: true,
        }),
        "top-right"
      )
      map.current.addControl(new maplibregl.ScaleControl(), "bottom-left")

      if (mapStyle === "terreno") {
        map.current.addControl(
          new maplibregl.TerrainControl({
            source: "terrainSource",
            exaggeration: 1.5,
          })
        )
      }

      map.current.on("load", () => {
        setIsLoaded(true)
      })

      map.current.on("error", (e) => {
        console.error("Map error:", e)
        setIsLoaded(true)
      })
    } catch (e) {
      console.error("Failed to initialize map:", e)
      setIsLoaded(true)
    }
  }, [mapStyle, userLocation])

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

      const popup = new maplibregl.Popup({ offset: 15, maxWidth: "180px" })
        .setHTML(`
          <div style="font-family:system-ui,sans-serif;padding:4px;">
            <h3 style="font-size:12px;font-weight:600;margin:0 0 4px;color:#111827">${prop.nome}</h3>
            <p style="font-size:11px;color:#6b7280;margin:0 0 4px;">${prop.classificacao_risco || "—"} • ${Math.round(prop.pct_agua)}% água</p>
            <button onclick="window.location.href='/auditoria/${prop.id}'" style="margin-top:6px;width:100%;padding:4px;border:none;border-radius:6px;background:${color};color:white;font-size:11px;cursor:pointer;font-weight:500;">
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
        map.current.fitBounds(bounds, { padding: 40, maxZoom: 12, duration: 800 })
      }

      // Render city marker (searched municipality)
      if (cityMarker) {
        const cityEl = document.createElement("div")
        cityEl.className = "city-marker"
        cityEl.style.cssText = `
          width: 20px; height: 20px; border-radius: 50%; background: #dc2626;
          border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.35);
          position: relative;
        `
        cityEl.textContent = "🏙️"
        const cityMarkerEl = new maplibregl.Marker({ element: cityEl, color: "#dc2626" })
          .setLngLat([cityMarker.lon, cityMarker.lat])
          .setPopup(new maplibregl.Popup({ offset: 20, maxWidth: "200px" }).setHTML(`
            <div style="font-family:system-ui,sans-serif;padding:4px;">
              <div style="font-weight:600;font-size:12px;color:#111827">${cityMarker.nome}</div>
              <div style="font-size:11px;color:#6b7280;">Município selecionado</div>
            </div>
          `))
          .addTo(map.current!)
        markers.current.push(cityMarkerEl)
      }
    }, [properties, isLoaded, onPropertySelect, cityMarker])

  // Center on selected property
  useEffect(() => {
    if (!map.current || !selectedId) return
    const prop = properties.find((p) => p.id === selectedId)
    if (prop) {
      map.current.flyTo({ center: [prop.lon, prop.lat], zoom: 12, duration: 800 })
    }
  }, [selectedId, properties])

  // GPS / Localização
  const handleLocate = () => {
    if (!map.current) return
    if (userTracking) {
      setUserTracking(false)
      setAddress(null)
      return
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const crd = pos.coords
          setUserLocation({ lat: crd.latitude, lon: crd.longitude })
          setUserTracking(true)
          if (map.current) {
            map.current.setCenter([crd.longitude, crd.latitude])
            map.current.setZoom(15)
          }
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
        { enableHighAccuracy: true, timeout: 8000 }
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
    map.current.fitBounds(bounds, { padding: 40, maxZoom: 12, duration: 500 })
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
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <button
          onClick={fitBounds}
          className="bg-white/90 backdrop-blur border border-border rounded-lg shadow-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-2"
          aria-label="Ajustar mapa aos marcadores"
        >
          <RotateCcw className="w-4 h-4" />
          Ajustar
        </button>
        {userTracking ? (
          <button
            onClick={handleLocate}
            className="bg-white/90 backdrop-blur border border-border rounded-lg shadow-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-2"
            aria-label="Desativar rastreamento"
          >
            <Locate className="w-4 h-4" />
            Minha localização
          </button>
        ) : (
          <button
            onClick={handleLocate}
            className="bg-white/90 backdrop-blur border border-border rounded-lg shadow-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-2"
            aria-label="Localizar minha posição"
          >
            <Target className="w-4 h-4" />
            Localizar
          </button>
        )}
      </div>
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button
          onClick={() => setMapStyle((s) => (s === "streets" ? "satellite" : s === "satellite" ? "terreno" : "streets"))}
          className="bg-white/90 backdrop-blur border border-border rounded-lg shadow-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-2"
          aria-label="Alternar estilo do mapa"
        >
          <Satellite className="w-4 h-4" />
          {mapStyle === "streets" ? "Satélite" : mapStyle === "satellite" ? "Terreno 3D" : "Mapa"}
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
      aria-label={`${property.nome} - ${property.classificacao_risco}`}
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
  onFlyTo?: (lon: number, lat: number, zoom?: number) => void
  cityMarker?: { nome: string; lat: number; lon: number }
}

export function GeoMapPage({ properties, selectedProperty, onPropertySelect, onFlyTo, cityMarker }: GeoMapPageProps) {
  const [filterRisco, setFilterRisco] = useState<string | null>(null)

  const filteredProperties = filterRisco
    ? properties.filter((p) => p.classificacao_risco === filterRisco)
    : properties

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden bg-background rounded-lg border border-border">
      <div className="flex-1 h-full relative min-h-[300px]">
        <GeoMap properties={filteredProperties} onPropertySelect={onPropertySelect} selectedId={selectedProperty?.id ?? null} onFlyTo={onFlyTo} cityMarker={cityMarker} />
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