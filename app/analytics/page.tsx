"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"

export default function AnalyticsPage() {
  const data = [
    { nome: "Naive Bayes", acuracia: 85, precisao: 80, recall: 90 },
    { nome: "SVM", acuracia: 78, precisao: 85, recall: 75 },
    { nome: "U-Net (BCE+Dice)", acuracia: 98, precisao: 97, recall: 99 },
    { nome: "U-Net (Tversky)", acuracia: 96, precisao: 95, recall: 98 },
  ]

  return (
    <div className="p-6 md:p-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Análise de Métricas</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Comparativo de Algoritmos</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="nome" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="acuracia" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="precisao" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="recall" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Métricas do U-Net (BCE+Dice)</h2>
          <div className="space-y-4">
            {[
              { nome: "Dice (Val)", valor: "0.9869", desc: "Sobreposição espacial" },
              { nome: "IoU (Val)", valor: "0.9743", desc: "Intersection over Union" },
              { nome: "MAE Água", valor: "0.17 ha", desc: "Erro médio absoluto" },
              { nome: "Threshold", valor: "0.40", desc: "Limiar de binarização" },
            ].map((m) => (
              <div key={m.nome} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                <div>
                  <span className="text-sm font-medium text-gray-900">{m.nome}</span>
                  <span className="text-xs text-gray-500 block">{m.desc}</span>
                </div>
                <span className="text-lg font-bold text-primary">{m.valor}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Naive Bayes vs. SVM</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="pb-3 text-left text-sm font-semibold text-gray-500">Critério</th>
                <th className="pb-3 text-left text-sm font-semibold text-gray-500">Naive Bayes</th>
                <th className="pb-3 text-left text-sm font-semibold text-gray-500">SVM</th>
                <th className="pb-3 text-left text-sm font-semibold text-gray-500">Vencedor</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <td className="py-4 text-sm text-gray-900">Velocidade de treino</td>
                <td className="py-4 text-sm text-gray-900">Muito rápida</td>
                <td className="py-4 text-sm text-gray-900">Lenta</td>
                <td className="py-4 text-sm font-medium text-green-600">Naive Bayes</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <td className="py-4 text-sm text-gray-900">Dados de texto</td>
                <td className="py-4 text-sm text-gray-900">Excelente</td>
                <td className="py-4 text-sm text-gray-900">Bom</td>
                <td className="py-4 text-sm font-medium text-green-600">Naive Bayes</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <td className="py-4 text-sm text-gray-900">Não linear</td>
                <td className="py-4 text-sm text-gray-900">Difícil</td>
                <td className="py-4 text-sm text-gray-900">Excelente (kernel)</td>
                <td className="py-4 text-sm font-medium text-green-600">SVM</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <td className="py-4 text-sm text-gray-900">Interpretabilidade</td>
                <td className="py-4 text-sm text-gray-900">Alta</td>
                <td className="py-4 text-sm text-gray-900">Baixa</td>
                <td className="py-4 text-sm font-medium text-green-600">Naive Bayes</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
