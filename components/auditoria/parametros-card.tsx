"use client"

import { Calculator, CheckCircle } from "lucide-react"

interface ParametrosCardProps {
  cabecas: string
  setCabecas: (v: string) => void
  litrosPorCabeca: string
  setLitrosPorCabeca: (v: string) => void
  saved: boolean
}

export function ParametrosCard({ cabecas, setCabecas, litrosPorCabeca, setLitrosPorCabeca, saved }: ParametrosCardProps) {
  return (
    <div className="border rounded-lg p-6 bg-card text-card-foreground shadow-sm space-y-6">
      <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
        <Calculator className="w-4 h-4" /> Parametros do Rebanho
      </h3>
      <div className="space-y-3">
        <label className="text-sm font-medium text-foreground block">Numero de cabecas de gado</label>
        <input type="number" value={cabecas} onChange={(e) => setCabecas(e.target.value)} placeholder="Ex: 500" className="w-full border rounded px-2 py-1" />
      </div>
      <div className="space-y-3">
        <label className="text-sm font-medium text-foreground block">Consumo de agua por cabeca (litros/dia)</label>
        <input type="number" value={litrosPorCabeca} onChange={(e) => setLitrosPorCabeca(e.target.value)} placeholder="Ex: 50" className="w-full border rounded px-2 py-1" />
      </div>
      {saved && (
        <div className="p-3 rounded-lg bg-green-50 border border-green-100 text-green-800 text-sm flex items-center gap-2 mt-4">
          <CheckCircle className="w-4 h-4" /><span>Salvo no banco de dados</span>
        </div>
      )}
    </div>
  )
}
