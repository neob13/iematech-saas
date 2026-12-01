"use client"

export function ResultadoConteudo({ calcResult }: { calcResult: any }) {
  const badgeClass = calcResult.classificacao === "vermelho" ? "bg-red-100 text-red-700" : calcResult.classificacao === "amarelo" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"
  const badgeText = calcResult.classificacao === "vermelho" ? "Alto Risco" : calcResult.classificacao === "amarelo" ? "Risco Medio" : "Baixo Risco"

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-border bg-muted/50">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Demanda/dia</div>
          <div className="text-2xl font-bold text-foreground">{calcResult.demandaLitrosDia.toLocaleString("pt-BR")}</div>
          <div className="text-xs text-muted-foreground">litros</div>
        </div>
        <div className="p-4 rounded-xl border border-border bg-muted/50">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Capacidade</div>
          <div className="text-2xl font-bold text-foreground">{calcResult.capacidadeLitros.toLocaleString("pt-BR")}</div>
          <div className="text-xs text-muted-foreground">litros</div>
        </div>
        <div className="p-4 rounded-xl border border-border bg-muted/50">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Satisfacao</div>
          <div className="text-2xl font-bold text-primary">{calcResult.indiceSatisfacao}%</div>
          <div className="text-xs text-muted-foreground">indice</div>
        </div>
        <div className="p-4 rounded-xl border border-border bg-muted/50">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Lotacao max.</div>
          <div className="text-2xl font-bold text-foreground">{calcResult.lotacaoMaxima}</div>
          <div className="text-xs text-muted-foreground">cabecas</div>
        </div>
      </div>
      <div className="my-4 border-t border-border"></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-border bg-muted/50">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Meses de agua</div>
          <div className="text-2xl font-bold text-foreground">{calcResult.mesesAgua}</div>
          <div className="text-xs text-muted-foreground">estimados</div>
        </div>
        <div className="p-4 rounded-xl border border-border bg-muted/50">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Dias de agua</div>
          <div className="text-2xl font-bold text-foreground">{calcResult.diasAgua}</div>
          <div className="text-xs text-muted-foreground">estimados</div>
        </div>
        <div className="p-4 rounded-xl border border-border bg-muted/50">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Resiliencia</div>
          <div className="text-2xl font-bold text-foreground">{calcResult.indiceResiliencia}</div>
          <div className="text-xs text-muted-foreground">/100</div>
        </div>
        <div className="p-4 rounded-xl border border-border bg-muted/50">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Agua Seca</div>
          <div className="text-2xl font-bold text-foreground">{calcResult.aguaSeca}%</div>
          <div className="text-xs text-muted-foreground">cobertura</div>
        </div>
      </div>
      <div className="p-4 rounded-lg border border-border bg-muted/50">
        <div className="flex items-start gap-3">
          <div>
            <p className="font-medium text-foreground">{calcResult.recomendacao}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Lotacao atual: {calcResult.numCabecas} cabecas • Lotacao maxima sugerida: {calcResult.lotacaoMaxima} cabecas
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ResultadoCard({ calcResult }: { calcResult: any }) {
  const badgeClass = calcResult?.classificacao === "vermelho" ? "bg-red-100 text-red-700" : calcResult?.classificacao === "amarelo" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"
  const badgeText = calcResult?.classificacao === "vermelho" ? "Alto Risco" : calcResult?.classificacao === "amarelo" ? "Risco Medio" : "Baixo Risco"

  return (
    <div className="border rounded-lg p-6 bg-card text-card-foreground shadow-sm space-y-6">
      <div className="flex flex-row items-center justify-between mb-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <span className="w-4 h-4">&#9878;</span>
          Resultado da Compatibilidade Parametrica
        </h3>
        <span className={badgeClass} className="text-xs px-2 py-1 rounded-full">{badgeText}</span>
      </div>
      {calcResult ? <ResultadoConteudo calcResult={calcResult} /> : <div className="p-8 text-center"><p className="text-muted-foreground">Preencha os parametros a esquerda para calcular a compatibilidade.</p></div>}
    </div>
  )
}
