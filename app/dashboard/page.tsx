import Sidebar from "../../components/Sidebar"
import Link from "next/link"

export default function DashboardPage() {
  const stats = [
    { title: "Área Total Monitorada", value: "18.742 ha", icon: "💧", change: "+12.4%" },
    { title: "Corpos d'Água", value: "36 amostras", icon: "📊", change: "18 ROIs" },
    { title: "Acurácia do Modelo", value: "98.29%", icon: "🎯", change: "Dice" },
    { title: "Última Atualização", value: "26/11/2026", icon: "📅", change: "Hoje" },
  ]

  return (
    <div className="flex">
      <div className="hidden md:block">
        <Sidebar />
      </div>
      <div className="flex-1 p-6 md:p-10">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Monitoramento de corpos d'água no estado de Goiás
            </p>
          </div>
          <Link href="/monitor" className="bg-primary text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-all">
            Novo Monitoramento
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div key={stat.title} className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-lg text-gray-400">{stat.icon}</span>
                  <h3 className="text-sm font-semibold text-gray-500 mt-2">{stat.title}</h3>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <span className="text-green-600 text-sm font-medium">{stat.change}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Variação Sazonal (Chuva vs Seca)</h3>
            <div className="flex justify-center items-center h-64">
              <div className="flex items-end gap-2 h-full w-full max-w-full">
                {["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto"].map((mes, i) => (
                  <div key={mes} className="flex flex-col items-center gap-1">
                    <div className={`w-full rounded-t-lg transition-all duration-500 h-[calc(100%*${(i % 3 + 1) / 4})] ${i % 2 === 0 ? "bg-blue-500" : "bg-indigo-500"}`}></div>
                    <span className="text-xs text-gray-500">{mes}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Status por Localidade</h3>
            <div className="space-y-3">
              {[
                { nome: "Corumbá I", tipo: "Reservatório", status: "Normal", pct: 80.48 },
                { nome: "Serra da Mesa", tipo: "Reservatório", status: "Normal", pct: 81.39 },
                { nome: "Rio Verde", tipo: "Açude", status: "Baixo", pct: 4.24 },
                { nome: "Meia Ponte", tipo: "Rio", status: "Estável", pct: 0.05 },
              ].map((item) => (
                <div key={item.nome} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                  <div>
                    <span className="font-medium text-gray-900">{item.nome}</span>
                    <span className="text-xs text-gray-500 block">{item.tipo}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-medium text-gray-900">{item.pct}%</span>
                    <span className={`text-xs font-medium ${item.status === "Normal" ? "text-green-600" : item.status === "Baixo" ? "text-orange-600" : "text-blue-600"}`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
