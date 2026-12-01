"use client"

import { Cow } from "lucide-react"

interface ParametrosZootecnicosProps {
  tipoAnimal: string
  setTipoAnimal: (v: string) => void
  cabecas: string
  setCabecas: (v: string) => void
  litrosOverride: string
  setLitrosOverride: (v: string) => void
  saved: boolean
}

const CONSUMO_POR_ANIMAL: Record<string, { litros: string; desc: string }> = {
  vaca_leiteira: { litros: "100", desc: "Vaca leiteira em lactacao" },
  vaca_seca: { litros: "50", desc: "Vaca no periodo seco" },
  boi_de_corte: { litros: "45", desc: "Boi de corte em terminacao" },
  novilho: { litros: "35", desc: "Novilho em crescimento" },
  bezerro: { litros: "15", desc: "Bezerro ate desmame" },
  touro: { litros: "60", desc: "Touro para reproducao" },
}

export function ParametrosZootecnicos({ tipoAnimal, setTipoAnimal, cabecas, setCabecas, litrosOverride, setLitrosOverride, saved }: ParametrosZootecnicosProps) {
  const consumoInfo = CONSUMO_POR_ANIMAL[tipoAnimal]

  return (
    <div className="border rounded-xl p-6 bg-card text-card-foreground shadow-sm space-y-6">
      <h3 className="text-sm font-semibold flex items-center gap-2">
        <Cow className="w-4 h-4" /> Tipo de Animal e Consumo
      </h3>
      <div className="space-y-3">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Categoria zootecnica</label>
        <select
          value={tipoAnimal}
          onChange={(e) => setTipoAnimal(e.target.value)}
          className="w-full border rounded px-3 py-2 text-sm bg-input focus:ring-2 focus:ring-primary"
        >
          {Object.entries(CONSUMO_POR_ANIMAL).map(([key, info]) => (
            <option key={key} value={key}>
              {info.desc} ({info.litros} L/dia)
            </option>
          ))}
        </select>
        <p className="text-xs text-muted-foreground">{consumoInfo.desc}</p>
      </div>
      <div className="space-y-3">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Numero de cabecas</label>
        <input type="number" value={cabecas} onChange={(e) => setCabecas(e.target.value)} placeholder="Ex: 500" className="w-full border rounded px-3 py-2 text-sm bg-input focus:ring-2 focus:ring-primary" />
      </div>
      <div className="space-y-3">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Consumo agua (L/cabeca/dia)</label>
        <input type="number" value={litrosOverride} onChange={(e) => setLitrosOverride(e.target.value)} placeholder="Personalizado" className="w-full border rounded px-3 py-2 text-sm bg-input focus:ring-2 focus:ring-primary" />
        <p className="text-xs text-muted-foreground">Padrao: {consumoInfo.litros} L/dia para {tipoAnimal}</p>
      </div>
      {saved && (
        <div className="p-3 rounded-lg bg-green-50 border border-green-100 text-green-800 text-sm flex items-center gap-2">
          <span className="text-xs font-medium">Salvo no banco de dados</span>
        </div>
      )}
    </div>
  )
}
