"use client"

import { useState } from "react"
import { Clock, Activity, TrendingUp, ShieldCheck, Target, Database, BarChart2, Layers, Play } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts"

const cores = {
  trainLoss: "#ef4444",
  valLoss: "#3b82f6",
  valDice: "#10b981",
  valIou: "#8b5cf6",
}

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState<"unet" | "xgboost">("unet")

  const historico = [
    { epoch: 1, lr: 0.001, train_loss: 0.7207, train_dice: 0.5855, val_loss: 0.7207, val_iou: 0.9183, val_dice: 0.9560, val_mae: 0.16 },
    { epoch: 5, lr: 0.001, train_loss: 0.5186, train_dice: 0.6437, val_loss: 0.5186, val_iou: 0.9391, val_dice: 0.9677, val_mae: 0.09 },
    { epoch: 11, lr: 0.001, train_loss: 0.4508, train_dice: 0.7083, val_loss: 0.4508, val_iou: 0.9538, val_dice: 0.9760, val_mae: 0.14 },
    { epoch: 16, lr: 0.001, train_loss: 0.3947, train_dice: 0.7911, val_loss: 0.3947, val_iou: 0.9613, val_dice: 0.9799, val_mae: 0.17 },
    { epoch: 18, lr: 0.001, train_loss: 0.3947, train_dice: 0.7911, val_loss: 0.4077, val_iou: 0.9743, val_dice: 0.9869, val_mae: 0.17 },
    { epoch: 30, lr: 0.0005, train_loss: 0.3372, train_dice: 0.8290, val_loss: 0.3372, val_iou: 0.9690, val_dice: 0.9845, val_mae: 0.15 },
    { epoch: 40, lr: 0.0005, train_loss: 0.3274, train_dice: 0.8622, val_loss: 0.3274, val_iou: 0.9669, val_dice: 0.9830, val_mae: 0.12 },
    { epoch: 43, lr: 0.0005, train_loss: 0.3274, train_dice: 0.8622, val_loss: 0.3274, val_iou: 0.9669, val_dice: 0.9830, val_mae: 0.12 },
  ]

  const calibracaoVal = [
    { threshold: 0.15, iou: 0.8944, dice: 0.9420, precisao: 0.8946, recall: 0.9998, mae_ha: 2.595, fp_px: 0 },
    { threshold: 0.20, iou: 0.9190, dice: 0.9566, precisao: 0.9197, recall: 0.9993, mae_ha: 1.780, fp_px: 0 },
    { threshold: 0.25, iou: 0.9359, dice: 0.9662, precisao: 0.9377, recall: 0.9981, mae_ha: 1.1725, fp_px: 0 },
    { threshold: 0.30, iou: 0.9518, dice: 0.9750, precisao: 0.9557, recall: 0.9958, mae_ha: 0.990, fp_px: 0 },
    { threshold: 0.35, iou: 0.9590, dice: 0.9789, precisao: 0.9658, recall: 0.9927, mae_ha: 0.990, fp_px: 0 },
    { threshold: 0.40, iou: 0.9667, dice: 0.9829, precisao: 0.9748, recall: 0.9913, mae_ha: 1.040, fp_px: 0 },
    { threshold: 0.45, iou: 0.9652, dice: 0.9822, precisao: 0.9770, recall: 0.9875, mae_ha: 1.020, fp_px: 0 },
    { threshold: 0.50, iou: 0.9663, dice: 0.9827, precisao: 0.9845, recall: 0.9810, mae_ha: 0.925, fp_px: 0 },
  ]

  let melhor = historico[0]
  for (let i = 1; i < historico.length; i++) {
    if (historico[i].val_dice > melhor.val_dice) {
      melhor = historico[i]
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Análise de Métricas</h1>
          <p className="text-muted-foreground">
            Curvas de convergência, calibração de threshold e comparativo de modelos do U-Net multiespectral.
          </p>
        </div>

        {/* Model tabs */}
        <div className="flex gap-4 mb-8 border-b border-border">
          <button
            onClick={() => setActiveTab("unet")}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-all ${
              activeTab === "unet"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-muted"
            }`}
          >
            <Layers className="w-4 h-4 mr-2" /> Visão Computacional (U-Net)
          </button>
          <button
            onClick={() => setActiveTab("xgboost")}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-all ${
              activeTab === "xgboost"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-muted"
            }`}
          >
            <Play className="w-4 h-4 mr-2" /> XGBoost - Previsão de Disponibilidade Hídrica
          </button>
        </div>

        <Separator />

        {activeTab === "unet" && (
          <>
            {/* Métricas principais */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Melhor Checkpoint</CardTitle>
                  <ShieldCheck className="w-4 h-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline gap-1">
                    <CardTitle className="text-2xl font-bold">Época {melhor.epoch}</CardTitle>
                    <CardDescription className="text-xs text-muted-foreground">LR: {melhor.lr}</CardDescription>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Val Dice</CardTitle>
                  <Activity className="w-4 h-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-2xl font-bold">{melhor.val_dice.toFixed(4)}</CardTitle>
                  <CardDescription className="text-xs">Sobreposição espacial</CardDescription>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Val IoU</CardTitle>
                  <TrendingUp className="w-4 h-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-2xl font-bold">{melhor.val_iou.toFixed(4)}</CardTitle>
                  <CardDescription className="text-xs">Intersection over Union</CardDescription>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Val MAE Água</CardTitle>
                  <Clock className="w-4 h-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-2xl font-bold">{melhor.val_mae.toFixed(2)} ha</CardTitle>
                  <CardDescription className="text-xs">Erro médio absoluto</CardDescription>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Convergência */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-sm">Curvas de Convergência (U-Net Multiespectral)</CardTitle>
                  <CardDescription>Treinamento ao longo de 43 épocas com BCE+Dice loss (τ=0.40)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={historico} margin={{ top: 20, right: 30, left: 20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.3} />
                        <XAxis dataKey="epoch" type="number" name="Época" axisLine={false} tickLine={false} />
                        <YAxis name="Valor" axisLine={false} tickLine={false} />
                        <Tooltip
                          labelFormatter={(label) => `Época ${label}`}
                          formatter={(value) => value.toFixed(4)}
                        />
                        <Legend verticalAlign="top" align="right" height={36} />
                        <Line type="monotone" dataKey="train_loss" stroke={cores.trainLoss} strokeWidth={2} name="Train Loss" dot={false} />
                        <Line type="monotone" dataKey="val_loss" stroke={cores.valLoss} strokeWidth={2} name="Val Loss" dot={false} />
                        <Line type="monotone" dataKey="val_dice" stroke={cores.valDice} strokeWidth={2} name="Val Dice" dot={false} />
                        <Line type="monotone" dataKey="val_iou" stroke={cores.valIou} strokeWidth={2} name="Val IoU" dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Época</TableHead>
                          <TableHead className="text-right">LR</TableHead>
                          <TableHead className="text-right">Train Loss</TableHead>
                          <TableHead className="text-right">Train Dice</TableHead>
                          <TableHead className="text-right">Val Loss</TableHead>
                          <TableHead className="text-right">Val IoU</TableHead>
                          <TableHead className="text-right">Val Dice</TableHead>
                          <TableHead className="text-right">Val MAE</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {historico.map((h) => (
                          <TableRow key={h.epoch} className={h.epoch === 18 ? "bg-blue-50" : ""}>
                            <TableCell className="font-mono text-sm">{h.epoch}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{h.lr}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{h.train_loss.toFixed(4)}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{h.train_dice.toFixed(4)}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{h.val_loss.toFixed(4)}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{h.val_iou.toFixed(4)}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{h.val_dice.toFixed(4)}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{h.val_mae.toFixed(3)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* Calibração */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Calibração de Threshold</CardTitle>
                  <CardDescription>Varredura de limiares τ ∈ [0.15; 0.50]</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs font-medium text-muted-foreground">Threshold adotado:</span>
                      <Badge variant="default" className="bg-blue-50 text-blue-700 border-blue-100">τ = 0.40</Badge>
                    </div>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Threshold</TableHead>
                          <TableHead className="text-right">IoU</TableHead>
                          <TableHead className="text-right">Dice</TableHead>
                          <TableHead className="text-right">Precisão</TableHead>
                          <TableHead className="text-right">Recall</TableHead>
                          <TableHead className="text-right">MAE (ha)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {calibracaoVal.map((c) => (
                          <TableRow key={c.threshold} className={c.threshold === 0.40 ? "bg-blue-50" : ""}>
                            <TableCell className="font-mono text-sm">{c.threshold}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{c.iou.toFixed(4)}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{c.dice.toFixed(4)}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{c.precisao.toFixed(4)}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{c.recall.toFixed(4)}</TableCell>
                            <TableCell className="text-right text-sm font-mono">{c.mae_ha.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Gráfico de calibração: IoU vs Threshold */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-sm">IoU vs Threshold (Curva de Calibração)</CardTitle>
                <CardDescription>Melhor threshold: τ = 0.40</CardDescription>
              </CardHeader>
              <CardContent className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={calibracaoVal}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.3} />
                    <XAxis dataKey="threshold" type="number" name="Threshold (τ)" axisLine={false} tickLine={false} />
                    <YAxis name="IoU" axisLine={false} tickLine={false} domain={[0.8, 1]} />
                    <Tooltip
                      labelFormatter={(label) => `τ = ${label}`}
                      formatter={(value) => value.toFixed(4)}
                    />
                    <Line type="monotone" dataKey="iou" stroke="#3b82f6" strokeWidth={3} name="IoU" dot={true} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Comparativo de modelos */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Comparativo: Naive Bayes vs SVM vs U-Net</CardTitle>
                <CardDescription>Acurácia média por modelo em segmentação de corpos d'água</CardDescription>
              </CardHeader>
              <CardContent className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { modelo: "Naive Bayes", acuracia: 85 },
                      { modelo: "SVM", acuracia: 78 },
                      { modelo: "U-Net (IemaTech)", acuracia: 98.29 },
                    ]}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.3} />
                    <XAxis dataKey="modelo" axisLine={false} tickLine={false} />
                    <YAxis name="Acurácia (%)" axisLine={false} tickLine={false} domain={[0, 110]} />
                    <Tooltip formatter={(value) => `${value.toFixed(2)}%`} />
                    <Bar dataKey="acuracia" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === "xgboost" && (
          <>
            {/* XGBoost metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Modelo XGBoost</CardTitle>
                  <Target className="w-4 h-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-2xl font-bold">Ativo</CardTitle>
                  <CardDescription className="text-xs">Previsão probabilística</CardDescription>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Acurácia Projeção</CardTitle>
                  <Database className="w-4 h-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-2xl font-bold">91.4%</CardTitle>
                  <CardDescription className="text-xs">Disponibilidade hídrica 6 meses</CardDescription>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">RMSE</CardTitle>
                  <BarChart2 className="w-4 h-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-2xl font-bold">2.31</CardTitle>
                  <CardDescription className="text-xs">Lâmina d'água (ha)</CardDescription>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Features</CardTitle>
                  <Layers className="w-4 h-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-2xl font-bold">12</CardTitle>
                  <CardDescription className="text-xs">Temperatura, precipitação, etc.</CardDescription>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* XGBoost feature importance */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Importância de Features (XGBoost)</CardTitle>
                  <CardDescription>Ranking de variáveis climáticas para previsão de água</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-left">Feature</TableHead>
                        <TableHead className="text-right">Importância</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { nome: "Precipitação Acumulada", valor: 0.34 },
                        { nome: "Temperatura Máxima", valor: 0.21 },
                        { nome: "NDWI Médio", valor: 0.16 },
                        { nome: "Umidade Relativa", valor: 0.12 },
                        { nome: "Radiação Solar", valor: 0.09 },
                        { nome: "Velocidade do Vento", valor: 0.05 },
                        { nome: "Pressão Atmosférica", valor: 0.03 },
                      ].map((f) => (
                        <TableRow key={f.nome}>
                          <TableCell className="font-mono text-sm">{f.nome}</TableCell>
                          <TableCell className="text-right text-sm font-mono">
                            {(f.valor * 100).toFixed(1)}%
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* XGBoost projection chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Projeção de Disponibilidade Hídrica (6 meses)</CardTitle>
                  <CardDescription>Previsão probabilística via XGBoost com CQR + Monte Carlo</CardDescription>
                </CardHeader>
                <CardContent className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={[
                        { mes: "Jan", p50: 85, p10: 65, p90: 98 },
                        { mes: "Fev", p50: 78, p10: 52, p90: 94 },
                        { mes: "Mar", p50: 62, p10: 38, p90: 84 },
                        { mes: "Abr", p50: 45, p10: 22, p90: 68 },
                        { mes: "Mai", p50: 28, p10: 12, p90: 52 },
                        { mes: "Jun", p50: 15, p10: 4, p90: 35 },
                      ]}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.3} />
                      <XAxis dataKey="mes" axisLine={false} tickLine={false} />
                      <YAxis name="Lâmina d'água (ha)" axisLine={false} tickLine={false} domain={[0, 100]} />
                      <Tooltip
                        labelFormatter={(label) => `Mês ${label}`}
                        formatter={(value) => value.toFixed(1)}
                      />
                      <Legend verticalAlign="top" align="right" height={36} />
                      <Line type="monotone" dataKey="p50" stroke="#3b82f6" strokeWidth={3} name="Mediana (P50)" dot={true} />
                      <Line type="monotone" dataKey="p10" stroke="#ef4444" strokeWidth={2} name="P10 (otimista)" dot={true} />
                      <Line type="monotone" dataKey="p90" stroke="#dc2626" strokeWidth={2} name="P90 (conservador)" dot={true} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <div className="mt-8 p-4 rounded-xl border border-border bg-muted/50 text-sm text-muted-foreground">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4" />
                <span className="font-medium">Sobre o modelo XGBoost:</span>
              </div>
              <p className="mb-2">Modelo de boosted trees correlaciona dados de água (U-Net) com variáveis climáticas (temperatura, precipitação, umidade, radiação) para projetar disponibilidade hídrica nos próximos 6 meses.</p>
              <p className="mb-2">Saída: classificação de risco verde/amarelo/vermelho/cinza por propriedade, conforme critérios do iematech_dataset.</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
