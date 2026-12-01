"use client"

import { useEffect, useRef } from "react"
import * as maplibregl from "maplibre-gl"

interface MapaHidricoProps {
  limiteGeoJson: any
  aguaSecaGeoJson: any
  aguaChuvaGeoJson: any
  modoVisao: "seca" | "chuva"
}

export function MapaHidrico({ limiteGeoJson, aguaSecaGeoJson, aguaChuvaGeoJson, modoVisao }: MapaHidricoProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)

  useEffect(() => {
    if (!mapContainer.current || map.current) return

    const coords = limiteGeoJson?.coordinates?.[0]?.[0]?.[0] || [-49.5, -15.5]

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          satelite: {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256,
          },
        },
        layers: [{ id: "satelite-layer", type: "raster", source: "satelite" }],
      },
      center: [coords[0], coords[1]],
      zoom: 13.5,
      interactive: false,
    })

    map.current.on("load", () => {
      if (!map.current) return

      map.current.addSource("limite-fazenda", { type: "geojson", data: limiteGeoJson })
      map.current.addLayer({
        id: "limite-fazenda-line",
        type: "line",
        source: "limite-fazenda",
        paint: { "line-color": "#FFFFFF", "line-width": 2.5 },
      })

      map.current.addSource("lamina-agua", {
        type: "geojson",
        data: modoVisao === "seca" ? aguaSecaGeoJson : aguaChuvaGeoJson,
      })
      map.current.addLayer({
        id: "lamina-agua-fill",
        type: "fill",
        source: "lamina-agua",
        paint: { "fill-color": "#38BDF8", "fill-opacity": 0.75 },
      })
    })

    return () => {
      map.current?.remove()
      map.current = null
    }
  }, [])

  useEffect(() => {
    if (!map.current || !map.current.isStyleLoaded()) return
    const source = map.current.getSource("lamina-agua") as maplibregl.GeoJSONSource
    if (source) {
      source.setData(modoVisao === "seca" ? aguaSecaGeoJson : aguaChuvaGeoJson)
    }
  }, [modoVisao, aguaSecaGeoJson, aguaChuvaGeoJson])

  return <div ref={mapContainer} className="w-full h-full" />
}
EOF
echo "Done"