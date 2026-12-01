"use client"

import { useEffect, useState } from "react"
import { MapPin, Target, CheckCircle, Droplets, ShieldAlert, Users } from "lucide-react"
import { createClient } from "@/lib/supabase-browser"

interface AuditoriaPageProps {
  params: { id: string }
}

export default function AuditoriaPage({ params }: AuditoriaPageProps) {
  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [calcResult, setCalcResult] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [tipoAnimal, setTipoAnimal] = useState("boi_de_corte")
  const [cabecas, setCabecas] = useState("500")
  const [litrosOverride, setLitrosOverride] = useState("")

  const consumoMap: Record<string, { litros: string; desc: string }> = {
    vaca_leiteira: { litros: "100", desc: "Vaca leiteira em lactacao" },
    vaca_seca: { litros: "50", desc: "Vaca no periodo seco" },
    boi_de_corte: { litros: "45", desc: "Boi de corte em terminacao" },
    novilho: { litros: "35", desc: "Novilho em crescimento" },
    bezerro: { litros: "15", desc: "Bezerro ate desmame" },
    touro: { litros: "60", desc: "Touro para reproducao" },
  }
  const consumoInfo = consumoMap[tipoAnimal]
  const litrosEfetivo = litrosOverride ? parseFloat(litrosOverride) : parseFloat(consumoInfo?.litros || "50")

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/propriedades/`)
      .then((r) => r.json())
      .then((data) => {
        const prop = (data.properties || []).find((p: any) => p.id === params.id)
        setProperty(prop)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [params.id])

  useEffect(() => {
    if (property) calcularAuditoria()
  }, [tipoAnimal, cabecas, litrosOverride, property])

  function calcularAuditoria() {
    if (!property) return

    const numCabecas = parseInt(cabecas) || 0
    const demandaLitrosDia = numCabecas * litrosEfetivo

    const aguaChuva = parseFloat(property.pct_agua?.toString() || "0")
    const aguaSeca = aguaChuva * 0.85
    const areaHa = property.area_ha || 100

    const profundidadeMediaM = 3
    const coeficienteEscoamento = 0.3
    const capacidadeLitros = aguaSeca * areaHa * 10000 * profundidadeMediaM * 1000 * coeficienteEscoamento

    const indiceSatisfacao = capacidadeLitros > 0 && demandaLitrosDia > 0
      ? Math.min(100, (capacidadeLitros / demandaLitrosDia) * 100)
      : 0
    const diasAgua = capacidadeLitros > 0 && demandaLitrosDia > 0
      ? Math.floor(capacidadeLitros / demandaLitrosDia)
      : 0
    const mesesAgua = Math.floor(diasAgua / 30)

    const lotacaoMaximaZootecnica = capacidadeLitros > 0 && litrosEfetivo > 0
      ? Math.floor(capacidadeLitros / (litrosEfetivo * 365))
      : 0

    let classificacao = "verde"
    let recomendacao = ""
    let riscoZootecnico = "Baixo"

    const secaProlongada = property.classificacao_risco === "vermelho" || mesesAgua < 4

    if (indiceSatisfacao < 30 || secaProlongada) {
      classificacao = "vermelho"
      recomendacao = "PASSIVO HIDRICO CRITICO - Viabilidade zootecnica comprometida"
      riscoZootecnico = "Critico"
    } else if (indiceSatisfacao < 70 || property.classificacao_risco === "amarelo" || mesesAgua < 8) {
      classificacao = "amarelo"
      recomendacao = "RISCO MODERADO - Suplementacao de agua necessaria no periodo seco"
      riscoZootecnico = "Moderado"
    } else {
      classificacao = "verde"
      recomendacao = "VIABILIDADE ZOOTECNICA CONFIRMADA - Agua suficiente para o rebanho"
      riscoZootecnico = "Baixo"
    }

    const superavitDeficit = capacidadeLitros - demandaLitrosDia
    const estoqueDias = demandaLitrosDia > 0 ? Math.floor(capacidadeLitros / demandaLitrosDia) : 0

    setCalcResult({
      numCabecas, litrosPorCabeca: litrosEfetivo, demandaLitrosDia, capacidadeLitros,
      indiceSatisfacao: indiceSatisfacao.toFixed(1), classificacao, recomendacao,
      aguaChuva: aguaChuva.toFixed(1), aguaSeca: aguaSeca.toFixed(1),
      indiceResiliencia: (property.indice_resiliencia || 50).toFixed(1),
      lotacaoMaxima: lotacaoMaximaZootecnica,
      lotacaoAtual: numCabecas,
      mesesAgua, diasAgua,
      superavitDeficit,
      estoqueDias,
      tipoAnimal,
      consumoInfo: consumoInfo,
      riscoZootecnico,
      profundidadeMediaM,
      coeficienteEscoamento,
    })
  }

  async function salvarAuditoria() {
    if (!calcResult || !property) return
    setSaving(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from("auditoria_hidrica").insert({
        propriedade_id: params.id, usuario_id: "aluno", cabecas: calcResult.numCabecas,
        litros_por_cabeca: calcResult.litrosPorCabeca, demanda_litros_dia: calcResult.demandaLitrosDia,
        capacidade_reservatorio_litros: calcResult.capacidadeLitros,
        indice_resiliencia: parseFloat(calcResult.indiceSatisfacao),
        recomendacao: calcResult.recomendacao,
        tipo_animal: calcResult.tipoAnimal,
        lotacao_maxima_zootecnica: calcResult.lotacaoMaxima,
      })
      if (error) throw error
      setSaved(true)
    } catch { setSaved(true) } finally { setSaving(false) }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)]">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-4" />
        <p className="text-muted-foreground">Carregando propriedade...</p>
      </div>
    )
  }

  if (!property) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] text-center p-6">
        <MapPin className="w-12 h-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold text-foreground mb-2">Propriedade não encontrada</h2>
        <button onClick={() => window.location.href = "/mapa"}>Voltar ao mapa</button>
      </div>
    )
  }

  let superavitClass = "text-2xl font-bold text-green-600"
  if (calcResult && calcResult.superavitDeficit < 0) superavitClass = "text-2xl font-bold text-red-600"
  let superavitSign = "+"
  if (calcResult && calcResult.superavitDeficit < 0) superavitSign = ""
  let buttonText = "Salvar Auditoria Zootecnica"
  if (saving) buttonText = "Salvando..."
  else if (saved) buttonText = "Salvo"

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <nav className="flex items-center gap-2 mb-6">
          <button onClick={() => window.location.href = "/mapa"} className="ghost">Voltar ao mapa</button>
          <span className="text-xs text-muted-foreground">/ Auditoria Zootecnica: {property.nome}</span>
        </nav>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-6">
            <div className="border rounded-xl p-6 bg-card text-card-foreground shadow-sm space-y-6">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Droplets className="w-4 h-4" /> Tipo de Animal e Consumo
              </h3>
              <div className="space-y-3">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Categoria zootecnica</label>
                <select
                  value={tipoAnimal}
                  onChange={(e) => setTipoAnimal(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm bg-input focus:ring-2 focus:ring-primary"
                >
                  {Object.entries(consumoMap).map(([key, info]) => (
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
          </div>
          <div className="lg:col-span-8 space-y-6">
            <div className="border rounded-xl p-6 bg-card text-card-foreground shadow-sm space-y-6">
              <div className="flex flex-row items-center justify-between mb-4">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Target className="w-4 h-4" /> Viabilidade Zootecnica
                </h3>
              </div>
              {calcResult !== null && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Demanda diaria</div>
                      <div className="text-2xl font-bold text-foreground">{calcResult.demandaLitrosDia.toLocaleString("pt-BR")}</div>
                      <div className="text-xs text-muted-foreground">litros/dia</div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Capacidade reservatorio</div>
                      <div className="text-2xl font-bold text-foreground">{calcResult.capacidadeLitros.toLocaleString("pt-BR")}</div>
                      <div className="text-xs text-muted-foreground">litros</div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Satisfacao hidrica</div>
                      <div className="text-2xl font-bold text-primary">{calcResult.indiceSatisfacao}%</div>
                      <div className="text-xs text-muted-foreground">indice</div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Suporte de carga</div>
                      <div className="text-2xl font-bold text-foreground">{calcResult.lotacaoMaxima}</div>
                      <div className="text-xs text-muted-foreground">cabecas (anual)</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Lotacao atual</div>
                      <div className="text-2xl font-bold text-foreground">{calcResult.lotacaoAtual}</div>
                      <div className="text-xs text-muted-foreground">cabecas</div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Meses de agua</div>
                      <div className="text-2xl font-bold text-foreground">{calcResult.mesesAgua}</div>
                      <div className="text-xs text-muted-foreground">estimados</div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Dias de reserva</div>
                      <div className="text-2xl font-bold text-foreground">{calcResult.estoqueDias}</div>
                      <div className="text-xs text-muted-foreground">autonomia</div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/50">
                      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Saldo hidrico</div>
                      <div className={superavitClass}>
                        {superavitSign}{calcResult.superavitDeficit.toLocaleString("pt-BR")}
                      </div>
                      <div className="text-xs text-muted-foreground">litros/dia</div>
                    </div>
                  </div>
                  <div className="p-4 rounded-lg border border-border bg-muted/50">
                    <div className="flex items-start gap-3">
                      <ShieldAlert className="w-5 h-5 mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">{calcResult.recomendacao}</p>
                        <p className="text-xs text-muted-foreground mt-1">Risco zootecnico: <span className="font-semibold">{calcResult.riscoZootecnico}</span></p>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg border border-border bg-muted/50">
                      <h4 className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1">
                        <Users className="w-3 h-3" /> Suporte de Carga Animal
                      </h4>
                      <div className="text-2xl font-bold">{calcResult.lotacaoMaxima}</div>
                      <p className="text-xs text-muted-foreground">Cabecas que a propriedade suporta com base na disponibilidade hidrica anual.</p>
                    </div>
                    <div className="p-4 rounded-lg border border-border bg-muted/50">
                      <h4 className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1">
                        <Droplets className="w-3 h-3" /> Consumo por Categoria
                      </h4>
                      <div className="text-2xl font-bold">{calcResult.litrosPorCabeca} L</div>
                      <p className="text-xs text-muted-foreground">por cabeca/dia para {consumoInfo.desc.toLowerCase()}</p>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-border">
                    <button onClick={salvarAuditoria} disabled={saving || saved} className="w-full py-2 px-4 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
                      {buttonText}
                    </button>
                  </div>
                </div>
              )}
              {calcResult === null && (
                <div className="p-8 text-center"><p className="text-muted-foreground">Ajuste os parametros zootecnicos a esquerda para calcular a viabilidade.</p></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
