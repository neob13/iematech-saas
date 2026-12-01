"use client"

import { useEffect, useRef, useState } from "react"
import * as maplibregl from "maplibre-gl"
// import "maplibre-gl/dist/maplibre-gl.css"

interface MiniMapProps {
  lat: number
  lon: number
  geojsonLimite?: any
  geojsonAgua?: any
  className?: string
}

export function MiniMap({ lat, lon, geojsonLimite, geojsonAgua, className }: MiniMapProps) {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!container.current || map.current) return

    try {
      map.current = new maplibregl.Map({
        container: container.current,
        style: "https://demotiles.maplibre.org/style.json",
        center: [lon, lat],
        zoom: 13,
        interactive: false,
        attributionControl: false,
      })

      map.current.on("load", () => {
        setLoaded(true)

        // Add farm boundary
        if (geojsonLimite) {
          map.current!.addSource("fazenda", {
            type: "geojson",
            data: { type: "Feature", geometry: geojsonLimite, properties: {} },
          })
          map.current!.addLayer({
            id: "fazenda-fill",
            type: "fill",
            source: "fazenda",
            paint: { "fill-color": "#ffffff", "fill-opacity": 0.1 },
          })
          map.current!.addLayer({
            id: "fazenda-line",
            type: "line",
            source: "fazenda",
            paint: { "line-color": "#ffffff", "line-width": 2 },
          })
        }

        // Add water body
        if (geojsonAgua) {
          map.current!.addSource("agua", {
            type: "geojson",
            data: { type: "Feature", geometry: geojsonAgua, properties: {} },
          })
          map.current!.addLayer({
            id: "agua-fill",
            type: "fill",
            source: "agua",
            paint: { "fill-color": "#00ffff", "fill-opacity": 0.5 },
          })
          map.current!.addLayer({
            id: "agua-line",
            type: "line",
            source: "agua",
            paint: { "line-color": "#00ffff", "line-width": 2 },
          })
        }
      })
    } catch (e) {
      console.error("MiniMap error:", e)
    }

    return () => {
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [lat, lon, geojsonLimite, geojsonAgua])

  return (
    <div className={`relative ${className || "w-full h-full"}`}>
      <div ref={container} className="absolute inset-0" />
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
          <div className="animate-spin h-6 w-6 border-3 border-primary border-t-transparent rounded-full" />
        </div>
      )}
    </div>
  )
}
EOF
echo "Done"