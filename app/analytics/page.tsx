"use client"

import { useState, useEffect } from "react"
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell
} from "recharts"
import { Clock, Activity, PieChart as PieIcon, BarChart3, TrendingUp, ShieldCheck } from "lucide-react"

interface HistoricoTreinamento {
  epoch: number
  lr: number
  train_loss: number
  train_dice: number
  val_loss: number
  val_iou: number
  val_dice: number
  val_mae: number
}

interface Calibracao {
  threshold: number
  iou: number
  dice: number
  precisao: number
  recall: number
  mae_ha: number
  fp_px: number
}

export default function AnalyticsPage() {
  const [historico, setHistorico] = useState<HistoricoTreinamento[]>([])
  const [calibracaoVal, setCalibracaoVal] = useState<Calibracao[]>([])
  const [calibracaoTest, setCalibracaoTest] = useState<Calibracao[]>([])
  const [splitSelecionado, setSplitSelecionado] = useState<"val" | "test">("val")

  useEffect(() => {
    fetch("/api/analyze?type=history")
      .then((r) => r.json())
      .then((data) => setHistorico(data.history || []))
      .catch(console.error)

    fetch("/api/analyze?type=calibration&split=val")
      .then((r) => r.json())
      .then((data) => setCalibracaoVal(data.data || []))
      .catch(console.error)

    fetch("/api/analyze?type=calibration&split=test")
      .then((r) => r.json())
      .then((data) => setCalibracaoTest(data.data || []))
      .catch(console.error)
  }, [])

  const cores = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"]

  const getMelhorCheckpoint = () => {
    if (historico.length === 0) return {
      epoch: 0, lr: 0, train_loss: 0, train_dice: 0, val_loss: 0, val_iou: 0, val_dice: 0, val_mae: 0
    }
    return historico.reduce((melhor, atual) =>
      atual.val_dice > melhor.val_dice ? atual : melhor
    )
  }

  const melhor = getMelhorCheckpoint()

  return (
    <div className="p-6 md:p-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Análise de Métricas</h1>

      {/* Métricas principais */}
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Curvas de treinamento */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Curvas de Convergência (U-Net Multiespectral)</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historico}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="epoch" label="Época" />
                <YAxis label="Valor" />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="val_dice"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={false}
                  name="Val Dice"
                />
                <Line
                  type="monotone"
                  dataKey="val_iou"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  name="Val IoU"
                />
                <Line
                  type="monotone"
                  dataKey="train_loss"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={false}
                  name="Train Loss"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Calibração de threshold */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Calibração de Threshold</h2>
            <div className="flex gap-4 mb-6">
              <button
                onClick={() => setSplitSelecionado("val")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  splitSelecionado === "val"
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Validação (Val)
              </button>
              <button
                onClick={() => setSplitSelecionado("test")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  splitSelecionado === "test"
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Teste (Test)
              </button>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={splitSelecionado === "val" ? calibracaoVal : calibracaoTest}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="threshold" label="Threshold (τ)" />
                  <YAxis label="Métrica" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="iou" stroke="#3b82f6" strokeWidth={2} dot={false} name="IoU" />
                  <Line type="monotone" dataKey="dice" stroke="#10b981" strokeWidth={2} dot={false} name="Dice" />
                  <Line type="monotone" dataKey="precisao" stroke="#f59e0b" strokeWidth={2} dot={false} name="Precisão" />
                  <Line type="monotone" dataKey="recall" stroke="#ef4444" strokeWidth={2} dot={false} name="Recall" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tabela de calibração */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Tabela de Calibração</h2>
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
                  {(splitSelecionado === "val" ? calibracaoVal : calibracaoTest).map((c) => (
                    <tr key={c.threshold} className={`${c.threshold === 0.40 ? "bg-blue-50" : ""}`}>
                      <td className="px-4 py-3 font-mono text-sm {c.threshold === 0.40 ? "font-bold text-blue-700" : "text-gray-600"}">
                        {c.threshold}
                      </td>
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
            <p className="mt-3 text-xs text-gray-500">
              Destaque: threshold τ = 0.40 (adotado no pipeline IEMATECH)
            </p>
          </div>
        </div>
      </div>

      {/* Comparativo de modelos */}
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
                <td className="px-4 py-3 text-gray-900">Dados de entrada</td>
                <td className="px-4 py-3 text-gray-600">Features categóricas</td>
                <td className="px-4 py-3 text-gray-600">Vetores numéricos</td>
                <td className="px-4 py-3 text-gray-900">Tensores 256×256×5</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-gray-900">Acurácia típica</td>
                <td className="px-4 py-3 text-gray-600">85%</td>
                <td className="px-4 py-3 text-gray-600">78%</td>
                <td className="px-4 py-3 font-bold text-blue-600">98.29%</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-gray-900">Contexto espacial</td>
                <td className="px-4 py-3 text-gray-600">Não considera</td>
                <td className="px-4 py-3 text-gray-600">Não considera</td>
                <td className="px-4 py-3 text-gray-900">Contexto multi-escala</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-gray-900">Uso ideal</td>
                <td className="px-4 py-3 text-gray-600">Textos, spam</td>
                <td className="px-4 py-3 text-gray-600">Dados não lineares</td>
                <td className="px-4 py-3 text-gray-900">Imagens de satélite</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
