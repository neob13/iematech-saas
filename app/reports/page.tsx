import Link from "next/link"

export default function ReportsPage() {
  const reports = [
    {
      nome: "Auditoria Sazonal - Corumbá I",
      data: "26/11/2026",
      tipo: "Reservatório",
      download: "auditoria_corumba_i.csv",
    },
    {
      nome: "Auditoria Sazonal - Rio Verde",
      data: "26/11/2026",
      tipo: "Açude Agropecuário",
      download: "auditoria_rio_verde.csv",
    },
    {
      nome: "Calibração de Threshold",
      data: "26/11/2026",
      tipo: "Técnico",
      download: "calibracao_threshold.csv",
    },
    {
      nome: "Comparativo BCE+Dice vs Tversky",
      data: "26/11/2026",
      tipo: "Técnico",
      download: "comparativo_loss.csv",
    },
  ]

  return (
    <div className="p-6 md:p-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600 mt-1">
            Baixe relatórios técnicos e auditorias hídricas
          </p>
        </div>
        <Link href="#" className="bg-primary text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-all">
          Exportar Tudo
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
              <th className="px-6 py-4 text-sm font-semibold text-gray-900">Relatório</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-900">Data</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-900">Tipo</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-900">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {reports.map((r) => (
              <tr key={r.nome}>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{r.nome}</div>
                  <div className="text-sm text-gray-500">{r.tipo}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{r.data}</td>
                <td className="px-6 py-4">
                  <Link
                    href={`/downloads/${r.download}`}
                    className="text-primary font-medium hover:underline flex items-center gap-1"
                  >
                    📥 Baixar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
