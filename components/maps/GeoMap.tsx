"use client"

import { useEffect, useState, useCallback } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import L from "leaflet"
import { useMapEvents } from "react-leaflet"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const MARKER_ICONS: Record<string, L.Icon> = {
  reservatorio_grande: L.divIcon({
    className: "custom-div-icon",
    html: `<div style="background:#3b82f6;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-size:12px;color:white;font-weight:bold;">💧</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  }),
  reservatorio_medio: L.divIcon({
    className: "custom-div-icon",
    html: `<div style="background:#f59e0b;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-size:10px;color:white;font-weight:bold;">💧</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  }),
  acude_rural: L.divIcon({
    className: "custom-div-icon",
    html: `<div style="background:#10b981;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-size:10px;color:white;font-weight:bold;">💧</div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11],
  }),
  rio_largo: L.divIcon({
    className: "custom-div-icon",
    html: `<div style="background:#8b5cf6;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-size:12px;color:white;font-weight:bold;">💧</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13],
  }),
  hard_negative_urbano: L.divIcon({
    className: "custom-div-icon",
    html: `<div style="background:#ef4444;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-size:10px;color:white;font-weight:bold;">✖</div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -10],
  }),
  rio_medio: L.divIcon({
    className: "custom-div-icon",
    html: `<div style="background:#6366f1;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-size:10px;color:white;font-weight:bold;">💧</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  }),
  rio_periurbano: L.divIcon({
    className: "custom-div-icon",
    html: `<div style="background:#ec4899;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-size:10px;color:white;font-weight:bold;">💧</div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11],
  }),
  manancial: L.divIcon({
    className: "custom-div-icon",
    html: `<div style="background:#14b8a6;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-size:10px;color:white;font-weight:bold;">💧</div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11],
  }),
  rio_planicie: L.divIcon({
    className: "custom-div-icon",
    html: `<div style="background:#a855f7;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-size:10px;color:white;font-weight:bold;">💧</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  }),
  rio_cerrado: L.divIcon({
    className: "custom-div-icon",
    html: `<div style="background:#059669;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-size:10px;color:white;font-weight:bold;">💧</div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11],
  }),
}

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

export function GeoMap({ properties, onPropertySelect, selectedId }: GeoMapProps) {
  const [map, setMap] = useState<L.Map | null>(null)

  useEffect(() => {
    if (map && properties.length > 0) {
      // Limpar camadas existentes (exceto tilelayer)
      map.eachLayer((layer) => {
        if (layer instanceof L.Marker || layer instanceof L.CircleMarker || layer instanceof L.Polygon) {
          map.removeLayer(layer)
        }
      })

      // Adicionar marcadores
      properties.forEach((prop) => {
        const icon = MARKER_ICONS[prop.tipo] || MARKER_ICONS.reservatorio_medio
        const marker = L.marker([prop.lat, prop.lon], { icon })
        marker.addTo(map)

        const riscoColor = prop.classificacao_risco === "vermelho" ? "text-red-600" : prop.classificacao_risco === "amarelo" ? "text-yellow-600" : "text-green-600"
        const resiliencia = prop.indice_resiliencia?.toFixed(1) || "N/A"

        marker.bindPopup(
          `
          <div style="min-width:200px;font-family:system-ui,sans-serif;">
            <h3 style="font-size:14px;font-weight:600;margin-bottom:4px;color:#111827">${prop.nome}</h3>
            <p style="font-size:12px;color:#6b7280;margin-bottom:6px">${prop.tipo.replace("_", " ")} • ${prop.cidade || "GO"}, ${prop.estado || "GO"}</p>
            <div style="display:flex;gap:8px;font-size:11px;margin-bottom:6px;">
              <span style="color:${riscoColor};font-weight:600">${prop.classificacao_risco || "—"}</span>
              <span style="color:#6b7280">Resiliência: ${resiliencia}</span>
            </div>
            <div style="font-size:12px;color:#6b7280">Água: ${prop.pct_agua.toFixed(1)}% (chuva)</div>
          </div>
          `,
          { className: "custom-popup" }
        )

        if (selectedId === prop.id) {
          marker.openPopup()
          map.setView([prop.lat, prop.lon], 14, { animate: true, duration: 1 })
        }
      })

      // Ajustar bounds para mostrar todos os marcadores
      if (properties.length > 0) {
        const group = L.featureGroup(
          properties.map((p) => L.marker([p.lat, p.lon]))
        )
        map.fitBounds(group.getBounds().pad(0.1))
      }
    }
  }, [map, properties, selectedId])

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={[-15.5, -49.5]}
        zoom={7}
        zoomControl={false}
        onMapSet={(m) => setMap(m)}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapEvents onClick={() => {} } />
      </MapContainer>
      <ZoomControl position="topright" />
    </div>
  )
}

function MapEvents({ onClick }: { onClick: () => void }) {
  useMapEvents({
    click: onClick,
  })
  return null
}

function ZoomControl({ position }: { position: string }) {
  const map = useMap()
  useEffect(() => {
    L.control.zoom({ position: position as any }).addTo(map)
  }, [map, position])
  return null
}

interface PropertyCardProps {
  property: Property
  isSelected: boolean
  onSelect: () => void
}

export function PropertyCard({ property, isSelected, onSelect }: PropertyCardProps) {
  const riscoColor = property.classificacao_risco === "vermelho" ? "bg-red-100 text-red-700 border-red-200" : property.classificacao_risco === "amarelo" ? "bg-yellow-100 text-yellow-700 border-yellow-200" : "bg-green-100 text-green-700 border-green-200"
  const resiliencia = property.indice_resiliencia?.toFixed(1) || "N/A"
  const agua = property.pct_agua.toFixed(1)

  return (
    <Card
      className={`border ${isSelected ? "border-primary ring-1 ring-primary shadow-sm" : "border-border hover:shadow-md transition-shadow cursor-pointer"}`}
      onClick={onSelect}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{property.nome}</CardTitle>
        <Badge variant={property.classificacao_risco === "vermelho" ? "destructive" : property.classificacao_risco === "amarelo" ? "warning" : "default"} className={riscoColor}>
          {property.classificacao_risco || "—"}
        </Badge>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
          <div className="flex items-center gap-1">
            <DropletsIcon className="w-3 h-3 text-blue-500" />
            <span className="text-muted-foreground">{agua}%</span>
          </div>
          <div className="flex items-center gap-1 justify-end text-right">
            <span className="font-semibold">{resiliencia}</span>
            <span className="text-muted-foreground">/100</span>
          </div>
        </div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {property.tipo.replace("_", " ")}
          </span>
          <span className="text-xs font-medium">{property.cidade || "GO"}, {property.estado || "GO"}</span>
        </div>
      </CardContent>
      <CardFooter>
        <Button size="sm" onClick={(e) => { e.stopPropagation(); onSelect() }} className="w-full">
          Ver detalhes
        </Button>
      </CardFooter>
    </Card>
  )
}

function DropletsIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )
}

export interface GeoMapPageProps {
  properties: Property[]
  selectedProperty?: Property | null
  onPropertySelect: (id: string) => void
}

export function GeoMapPage({ properties, selectedProperty, onPropertySelect }: GeoMapPageProps) {
  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)] overflow-hidden">
      <div className="flex-1 h-full relative">
        <GeoMap properties={properties} onPropertySelect={onPropertySelect} selectedId={selectedProperty?.id ?? null} />
      </div>
      <div className="w-full lg:w-1/3 h-full bg-background border-l border-border p-4 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Propriedades</h2>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 px-2">
                Filtrar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Todas</DropdownMenuItem>
              <DropdownMenuItem>Baixo Risco</DropdownMenuItem>
              <DropdownMenuItem>Risco Médio</DropdownMenuItem>
              <DropdownMenuItem>Alto Risco</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="space-y-3">
          {properties.map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              isSelected={selectedProperty?.id === prop.id}
              onSelect={() => onPropertySelect(prop.id)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
