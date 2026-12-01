"use client"

import { Droplets } from "lucide-react"

const QUALIDADE_AGUA: Record<string, { p: string; ideal: string; limite: string; impacto: string }> = {
  ph: { p: "pH", ideal: "6,0 - 8,5", limite: "5,0 - 9,0", impacto: "Afeta palatabilidade e digestao" },
  turbidez: { p: "Turbidez", ideal: "< 5 NTU", limite: "50 NTU", impacto: "Reduz consumo; indica contaminação" },
  coliformes: { p: "Coliformes fecais", ideal: "0 UFC/100ml", limite: "1000 UFC/100ml", impacto: "Risco de doenças zoonóticas" },
  nitrato: { p: "Nitrato (NO3)", ideal: "< 100 mg/L", limite: "400 mg/L", impacto: "Intoxicacao; aborto em gestantes" },
  salinidade: { p: "Salinidade (TDS)", ideal: "< 1000 mg/L", limite: "5000 mg/L", impacto: "Reduz ganho de peso; rejeicao" },
  sulfato: { p: "Sulfato (SO4)", ideal: "< 250 mg/L", limite: "1000 mg/L", impacto: "Efeito laxante; diarreia" },
}

export function TabelaQualidadeAgua() {
  return (
    <div className="border rounded-xl p-6 bg-card text-card-foreground shadow-sm">
      <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
        <Droplets className="w-4 h-4" /> Parametros de Qualidade da Agua (Normas Zootecnicas)
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-border text-left">
              {Object.keys(QUALIDADE_AGUA).map((key) => (
                <th key={key} className="py-2 pr-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{QUALIDADE_AGUA[key].p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/50">
              {Object.keys(QUALIDADE_AGUA).map((key) => (
                <td key={key} className="py-3 pr-4">
                  <span className="text-xs font-medium text-foreground">{QUALIDADE_AGUA[key].ideal}</span><br />
                  <span className="text-[10px] text-muted-foreground">Limite: {QUALIDADE_AGUA[key].limite}</span>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-4 space-y-2">
        {Object.entries(QUALIDADE_AGUA).map(([key, info]) => (
          <div key={key} className="flex justify-between items-center p-2 rounded bg-muted/50 text-xs">
            <span className="font-medium">{info.p}</span>
            <span className="text-muted-foreground">{info.impacto}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
