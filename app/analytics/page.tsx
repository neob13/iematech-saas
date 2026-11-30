"use client"

import { Clock, Activity, TrendingUp, ShieldCheck } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function AnalyticsPage() {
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

        <Separator />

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
              <div className="aspect-[16/9] rounded-xl border border-border bg-muted/50 flex items-center justify-center p-4">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto mb-3">
                    <Activity className="w-8 h-8" />
                  </div>
                  <p className="text-sm font-medium text-foreground mb-1">Gráfico de Convergência</p>
                  <p className="text-xs text-muted-foreground">
                    Val Dice: {melhor.val_dice.toFixed(4)} • Val IoU: {melhor.val_iou.toFixed(4)} • Train Loss: {melhor.train_loss.toFixed(4)}
                  </p>
                </div>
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

        {/* Comparativo */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Comparativo: Naive Bayes vs SVM vs U-Net</CardTitle>
            <CardDescription>Estudo comparativo de algoritmos para segmentação de corpos d'água</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Critério</TableHead>
                  <TableHead>Naive Bayes</TableHead>
                  <TableHead>SVM</TableHead>
                  <TableHead>U-Net (IEMATECH)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium text-foreground">Tipo de tarefa</TableCell>
                  <TableCell className="text-sm text-muted-foreground">Classificação</TableCell>
                  <TableCell className="text-sm text-muted-foreground">Classificação</TableCell>
                  <TableCell className="text-sm font-medium text-primary">Segmentação semântica</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-foreground">Dados de entrada</TableCell>
                  <TableCell className="text-sm text-muted-foreground">Features categóricas</TableCell>
                  <TableCell className="text-sm text-muted-foreground">Vetores numéricos</TableCell>
                  <TableCell className="text-sm font-medium text-primary">Tensores 256×256×5</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-foreground">Acurácia típica</TableCell>
                  <TableCell className="text-sm text-muted-foreground">85%</TableCell>
                  <TableCell className="text-sm text-muted-foreground">78%</TableCell>
                  <TableCell className="text-sm font-bold text-primary">98.29%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-foreground">Contexto espacial</TableCell>
                  <TableCell className="text-sm text-muted-foreground">Não considera</TableCell>
                  <TableCell className="text-sm text-muted-foreground">Não considera</TableCell>
                  <TableCell className="text-sm font-medium text-primary">Contexto multi-escala</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-foreground">Uso ideal</TableCell>
                  <TableCell className="text-sm text-muted-foreground">Textos, spam</TableCell>
                  <TableCell className="text-sm text-muted-foreground">Dados não lineares</TableCell>
                  <TableCell className="text-sm font-medium text-primary">Imagens de satélite</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
