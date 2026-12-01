"use client"

import { useEffect, useState } from "react"
import { SwipeDeck } from "@/components/swipe/SwipeDeck"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Droplets, Heart, MapPin } from "lucide-react"

interface Property {
  id: string
  nome: string
  tipo: string
  cidade?: string
  estado?: string
  area_ha?: number
  preco?: number
  indice_resiliencia?: number
  classificacao_risco?: string
  pct_agua?: number
}

export default function MatchPage() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [matches, setMatches] = useState<Property[]>([])

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/propriedades/`)
      .then((r) => r.json())
      .then((data) => {
        setProperties(data.properties || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const handleMatch = (property: Property) => {
    setMatches((prev) => [...prev, property])
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Match de Propriedades</h1>
          <p className="text-muted-foreground">
            Deslize para a direita para curtir uma propriedade, para a esquerda para pular.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SwipeDeck properties={properties} onMatch={handleMatch} />
          </div>
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-red-500" />
                  Matches ({matches.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {matches.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhum match ainda. Continue deslizando!</p>
                ) : (
                  <div className="space-y-2">
                    {matches.map((m) => (
                      <div key={m.id} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50">
                        <MapPin className="w-4 h-4 text-primary" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{m.nome}</p>
                          <p className="text-xs text-muted-foreground">{m.cidade}, {m.estado}</p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {m.classificacao_risco}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
