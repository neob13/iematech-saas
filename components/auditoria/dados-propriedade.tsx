"use client"

import { MapPin } from "lucide-react"

interface DadosPropriedadeProps {
  property: any
}

export function DadosPropriedade({ property }: DadosPropriedadeProps) {
  return (
    <div className="border rounded-xl p-6 bg-card text-card-foreground shadow-sm space-y-4">
      <h3 className="text-sm font-semibold flex items-center gap-2">
        <MapPin className="w-4 h-4" /> Dados da Propriedade
      </h3>
      <div className="space-y-2">
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Nome</span><span className="font-medium">{property.nome}</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Localizacao</span><span className="font-medium">{property.cidade}, {property.estado}</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Area</span><span className="font-medium">{property.area_ha?.toLocaleString("pt-BR")} ha</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Cobertura hidrica chuva</span><span className="font-medium">{property.pct_agua?.toFixed(1)}%</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Cobertura hidrica seca</span><span className="font-medium">{((parseFloat(property.pct_agua?.toString() || "0") * 0.85)).toFixed(1)}%</span></div>
      </div>
    </div>
  )
}
