"use client"

import { useState, useCallback } from "react"
import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, Droplets, TrendingUp, X, Heart, Info } from "lucide-react"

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

interface SwipeCardProps {
  property: Property
  onSwipe: (direction: "left" | "right", property: Property) => void
  isTop: boolean
}

export function SwipeCard({ property, onSwipe, isTop }: SwipeCardProps) {
  const [exitDirection, setExitDirection] = useState<"left" | "right" | null>(null)
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-25, 25])
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0])
  const likeOpacity = useTransform(x, [0, 100], [0, 1])
  const nopeOpacity = useTransform(x, [-100, 0], [1, 0])

  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const threshold = 100
      if (info.offset.x > threshold) {
        setExitDirection("right")
        onSwipe("right", property)
      } else if (info.offset.x < -threshold) {
        setExitDirection("left")
        onSwipe("left", property)
      }
    },
    [onSwipe, property]
  )

  const riscoColor = property.classificacao_risco === "vermelho" ? "bg-red-100 text-red-700" : property.classificacao_risco === "amarelo" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"

  return (
    <motion.div
      className="absolute inset-0"
      style={{ x, rotate, opacity }}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      animate={exitDirection ? { x: exitDirection === "right" ? 300 : -300, opacity: 0 } : {}}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <Card className="h-full w-full max-w-sm mx-auto shadow-xl border-2 overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{property.nome}</CardTitle>
            <Badge className={riscoColor}>{property.classificacao_risco || "—"}</Badge>
          </div>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {property.cidade || "GO"}, {property.estado || "GO"}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="aspect-video bg-gradient-to-br from-blue-100 to-green-100 rounded-lg flex items-center justify-center">
            <Droplets className="w-16 h-16 text-blue-400" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-muted/50 rounded-lg">
              <div className="text-xs text-muted-foreground">Área</div>
              <div className="font-bold">{property.area_ha?.toLocaleString("pt-BR") || "—"} ha</div>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg">
              <div className="text-xs text-muted-foreground">Resiliência</div>
              <div className="font-bold flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-green-500" />
                {property.indice_resiliencia?.toFixed(1) || "N/A"}/100
              </div>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg">
              <div className="text-xs text-muted-foreground">Água (chuva)</div>
              <div className="font-bold">{property.pct_agua?.toFixed(1) || "—"}%</div>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg">
              <div className="text-xs text-muted-foreground">Preço</div>
              <div className="font-bold">
                {property.preco ? `R$ ${(property.preco / 1000000).toFixed(1)}M` : "—"}
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-center gap-4 pt-2">
          <motion.div style={{ opacity: nopeOpacity }} className="absolute top-4 left-4">
            <Badge variant="destructive" className="text-lg px-4 py-2">NÃO</Badge>
          </motion.div>
          <motion.div style={{ opacity: likeOpacity }} className="absolute top-4 right-4">
            <Badge className="text-lg px-4 py-2 bg-green-500">SIM</Badge>
          </motion.div>
        </CardFooter>
      </Card>
    </motion.div>
  )
}

interface SwipeDeckProps {
  properties: Property[]
  onMatch: (property: Property) => void
}

export function SwipeDeck({ properties, onMatch }: SwipeDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [matches, setMatches] = useState<Property[]>([])

  const handleSwipe = useCallback(
    (direction: "left" | "right", property: Property) => {
      if (direction === "right") {
        setMatches((prev) => [...prev, property])
        onMatch(property)
      }
      setCurrentIndex((prev) => prev + 1)
    },
    [onMatch]
  )

  const remaining = properties.slice(currentIndex)

  if (remaining.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Heart className="w-16 h-16 text-muted-foreground" />
        <h3 className="text-xl font-semibold">Sem mais propriedades</h3>
        <p className="text-muted-foreground">
          Você curtiu {matches.length} propriedade{matches.length !== 1 ? "s" : ""}.
        </p>
        <Button onClick={() => setCurrentIndex(0)}>Recomeçar</Button>
      </div>
    )
  }

  return (
    <div className="relative h-[600px] w-full max-w-md mx-auto">
      {remaining.slice(0, 3).map((prop, i) => (
        <SwipeCard
          key={prop.id}
          property={prop}
          onSwipe={handleSwipe}
          isTop={i === 0}
        />
      ))}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-6">
        <Button
          variant="outline"
          size="lg"
          className="rounded-full w-14 h-14 p-0"
          onClick={() => handleSwipe("left", remaining[0])}
          aria-label="Rejeitar propriedade"
        >
          <X className="w-6 h-6 text-red-500" />
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="rounded-full w-14 h-14 p-0"
          onClick={() => handleSwipe("right", remaining[0])}
          aria-label="Curtir propriedade"
        >
          <Heart className="w-6 h-6 text-green-500" />
        </Button>
      </div>
    </div>
  )
}
