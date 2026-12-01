"use client"

import { useState } from "react"
import { motion, useMotionValue, useTransform } from "framer-motion"
import { X, Check, FileBarChart2, AlertTriangle, Droplets } from "lucide-react"

interface FazendaProps {
  fazenda: {
    id: string
    nome: string
    municipio: string
    uf: string
    area_hectares: number
    indice_resiliencia: number
    capacidade_rebanho_seca: number
    alerta_risco: string | null
  }
  onSwipe: (id: string, direcao: "match" | "descarte") => void
  onAbrirAuditoria: (id: string) => void
}

export function SwipeCard({ fazenda, onSwipe, onAbrirAuditoria }: FazendaProps) {
  const [modoVisao, setModoVisao] = useState<"seca" | "chuva">("seca")
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-15, 15])
  const opacityMatch = useTransform(x, [20, 120], [0, 1])
  const opacityDescarte = useTransform(x, [-120, -20], [1, 0])

  const handleDragEnd = (_: any, info: { offset: { x: number } }) => {
    if (info.offset.x > 110) onSwipe(fazenda.id, "match")
    else if (info.offset.x < -110) onSwipe(fazenda.id, "descarte")
  }

  const temRisco = fazenda.indice_resiliencia < 60 || fazenda.alerta_risco

  return (
    <motion.div
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      className="relative w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden cursor-grab active:cursor-grabbing select-none"
    >
      <motion.div style={{ opacity: opacityMatch }} className="absolute top-16 left-6 z-20 border-4 border-emerald-500 text-emerald-500 font-bold text-2xl px-4 py-1 rounded-xl -rotate-12">
        MATCH HÍDRICO
      </motion.div>
      <motion.div style={{ opacity: opacityDescarte }} className="absolute top-16 right-6 z-20 border-4 border-red-500 text-red-500 font-bold text-2xl px-4 py-1 rounded-xl rotate-12">
        DESCARTAR
      </motion.div>

      <div className="relative h-80 bg-slate-900 flex items-center justify-center">
        <div className="text-center p-4">
          <Droplets className={`w-12 h-12 mx-auto mb-2 ${modoVisao === "seca" ? "text-sky-400" : "text-blue-400"}`} />
          <p className="text-slate-300 font-mono text-xs">
            [Camada MapLibre: Polígono {modoVisao === "seca" ? "Estiagem Crítica (Set)" : "Cheia (Mar)"}]
          </p>
        </div>

        <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full backdrop-blur-md font-mono text-xs font-bold flex items-center gap-1.5 ${
          temRisco ? "bg-red-950/85 text-red-300 border border-red-500/40" : "bg-slate-900/85 text-emerald-400 border border-emerald-500/40"
        }`}>
          <span>💧 {fazenda.indice_resiliencia}/100</span>
          <span>• {temRisco ? "Risco Hídrico" : "Água Perene"}</span>
        </div>

        <div className="absolute top-4 right-4 bg-slate-900/85 backdrop-blur-md p-1 rounded-full flex text-xs font-medium">
          <button
            onClick={() => setModoVisao("seca")}
            className={`px-2.5 py-1 rounded-full transition ${modoVisao === "seca" ? "bg-sky-500 text-white" : "text-slate-300"}`}
          >
            Seca
          </button>
          <button
            onClick={() => setModoVisao("chuva")}
            className={`px-2.5 py-1 rounded-full transition ${modoVisao === "chuva" ? "bg-sky-500 text-white" : "text-slate-300"}`}
          >
            Chuva
          </button>
        </div>
      </div>

      <div className="p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {fazenda.municipio} • {fazenda.uf}
        </p>
        <div className="flex justify-between items-baseline mt-1 mb-3">
          <h2 className="text-xl font-bold text-slate-900">{fazenda.nome}</h2>
          <span className="font-mono font-bold text-slate-700">{fazenda.area_hectares} ha</span>
        </div>

        {fazenda.alerta_risco && (
          <div className="mb-4 p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-amber-900 text-xs font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>{fazenda.alerta_risco}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6 font-mono text-xs">
          <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 font-semibold">
            🐂 Suporta {fazenda.capacidade_rebanho_seca} cab. na seca
          </span>
        </div>

        <div className="flex items-center justify-center gap-5">
          <button
            onClick={() => onSwipe(fazenda.id, "descarte")}
            className="w-16 h-16 rounded-full border border-slate-200 flex items-center justify-center text-red-500 hover:bg-red-50 transition shadow-sm"
            aria-label="Descartar propriedade"
          >
            <X className="w-7 h-7" />
          </button>

          <button
            onClick={() => onAbrirAuditoria(fazenda.id)}
            className="w-12 h-12 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center hover:bg-sky-200 transition"
            aria-label="Ver Auditoria Hídrica"
          >
            <FileBarChart2 className="w-5 h-5" />
          </button>

          <button
            onClick={() => onSwipe(fazenda.id, "match")}
            className="w-16 h-16 rounded-full bg-gradient-to-tr from-emerald-600 to-emerald-500 text-white flex items-center justify-center hover:scale-105 transition shadow-lg shadow-emerald-500/30"
            aria-label="Dar Match"
          >
            <Check className="w-8 h-8" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}
EOF
echo "Done"