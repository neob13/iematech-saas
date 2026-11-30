"use client"
import { Clock, Activity, TrendingUp, ShieldCheck } from "lucide-react"

export default function AnalyticsPage() {
  const historico = [
    { epoch: 1, val_dice: 0.9560, val_iou: 0.9183, val_mae: 0.16 },
    { epoch: 18, val_dice: 0.9869, val_iou: 0.9743, val_mae: 0.17 },
  ]

  let melhor = historico[0]
  for (let i = 1; i < historico.length; i++) {
    if (historico[i].val_dice > melhor.val_dice) {
      melhor = historico[i]
    }
  }

  return (
    <div className="p-6 md:p-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Análise de Métricas</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-gray-500">Melhor Checkpoint</span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-gray-900">Época {melhor.epoch}</div>
            <div className="text-xs text-gray-500">LR: {melhor.lr}</div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-gray-500">Val Dice</span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-gray-900">{melhor.val_dice.toFixed(4)}</div>
            <div className="text-xs text-gray-500">Sobreposição espacial</div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-gray-500">Val IoU</span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-gray-900">{melhor.val_iou.toFixed(4)}</div>
            <div className="text-xs text-gray-500">Intersection over Union</div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-orange-600" />
            <span className="text-sm font-medium text-gray-500">Val MAE Água</span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-gray-900">{melhor.val_mae.toFixed(2)} ha</div>
            <div className="text-xs text-gray-500">Erro médio absoluto</div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Curvas de Convergência (U-Net Multiespectral)</h2>
        <div className="h-80 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-center">
          <span className="text-gray-400 text-sm">Gráfico de convergência (recharts) - carregado no cliente</span>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Calibração de Threshold</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                <th className="px-4 py-3 font-medium text-gray-900">Threshold</th>
                <th className="px-4 py-3 font-medium text-gray-900">IoU</th>
                <th className="px-4 py-3 font-medium text-gray-900">Dice</th>
                <th className="px-4 py-3 font-medium text-gray-900">Precisão</th>
                <th className="px-4 py-3 font-medium text-gray-900">Recall</th>
                <th className="px-4 py-3 font-medium text-gray-900">MAE (ha)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {[
                { threshold: 0.15, iou: 0.8944, dice: 0.9420, precisao: 0.8946, recall: 0.9998, mae_ha: 2.595 },
                { threshold: 0.40, iou: 0.9667, dice: 0.9829, precisao: 0.9748, recall: 0.9913, mae_ha: 1.040 },
              ].map((c) => (
                <tr key={c.threshold} className={c.threshold === 0.40 ? "bg-blue-50" : ""}>
                  <td className="px-4 py-3 font-mono text-sm">{c.threshold}</td>
                  <td className="px-4 py-3 text-gray-900">{c.iou.toFixed(4)}</td>
                  <td className="px-4 py-3 text-gray-900">{c.dice.toFixed(4)}</td>
                  <td className="px-4 py-3 text-gray-900">{c.precisao.toFixed(4)}</td>
                  <td className="px-4 py-3 text-gray-900">{c.recall.toFixed(4)}</td>
                  <td className="px-4 py-3 text-gray-900">{c.mae_ha.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Comparativo: Naive Bayes vs SVM vs U-Net</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                <th className="px-4 py-3 font-medium text-gray-900">Critério</th>
                <th className="px-4 py-3 font-medium text-gray-900">Naive Bayes</th>
                <th className="px-4 py-3 font-medium text-gray-900">SVM</th>
                <th className="px-4 py-3 font-medium text-gray-900">U-Net (IEMATECH)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              <tr>
                <td className="px-4 py-3 text-gray-900">Tipo de tarefa</td>
                <td className="px-4 py-3 text-gray-600">Classificação</td>
                <td className="px-4 py-3 text-gray-600">Classificação</td>
                <td className="px-4 py-3 text-gray-900">Segmentação semântica</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-gray-900">Acurácia típica</td>
                <td className="px-4 py-3 text-gray-600">85%</td>
                <td className="px-4 py-3 text-gray-600">78%</td>
                <td className="px-4 py-3 font-bold text-blue-600">98.29%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
