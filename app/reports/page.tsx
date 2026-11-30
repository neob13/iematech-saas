"use client"
import { FileText, Download, ShieldAlert } from "lucide-react"

export default function ReportsPage() {
  const relatorios = [
    { nome: "Auditoria Sazonal Pareada - Goiás", data: "26/11/2026", tipo: "Técnico", download: "auditoria_hidrica_sazonal_pareada.csv", descricao: "Comparativo chuva vs seca para todas as localidades val e test" },
    { nome: "Calibração de Threshold U-Net", data: "26/11/2026", tipo: "Técnico", download: "calibracao_threshold_unet.csv", descricao: "Varredura de limiares τ ∈ [0.15; 0.50] para val e test" },
    { nome: "Comparativo BCE+Dice vs Tversky", data: "26/11/2026", tipo: "Técnico", download: "comparativo_bce_dice_vs_tversky.csv", descricao: "Estudo comparativo de funções de perda para açudes rurais" },
    { nome: "Histórico de Treinamento U-Net", data: "26/11/2026", tipo: "Técnico", download: "history_unet.csv", descricao: "Curvas de perda e métricas ao longo de 43 épocas" },
    { nome: "Metadados do iematech_dataset", data: "26/11/2026", tipo: "Dataset", download: "dataset_metadata.csv", descricao: "36 amostras catalogadas com coordenadas e estatísticas" },
  ]

  const conteudos = {
    "auditoria_hidrica_sazonal_pareada.csv": "Partição,Localidade,Tipologia,Chuva Real (ha),Seca Real (ha),Chuva Pred (ha),Seca Pred (ha),Δha Chuva,Δha Seca\nval,goias_sul_corumba_i,reservatorio_medio,213.74,188.96,211.61,190.79,-2.13,1.83",
    "calibracao_threshold_unet.csv": "split,threshold,IoU_agua,Dice_agua,Precisao_agua,Recall_agua,MAE_ha_agua,FP_px_cenas_secas\nval,0.40,0.9667,0.9829,0.9748,0.9913,1.040,0",
    "comparativo_bce_dice_vs_tversky.csv": "modelo,split,amostra,tipo,estacao,threshold,IoU,Dice\nBCE+Dice (thr=0.40),val,goias_sul_corumba_i_chuva,reservatorio_medio,chuva,0.4,0.9866,0.9933",
    "history_unet.csv": "epoch,lr,train_loss,train_dice,val_loss,val_iou,val_dice,val_mae\n1,0.001,0.7207,0.5855,0.7207,0.9183,0.9560,0.16",
    "dataset_metadata.csv": "amostra,split,tipo,estacao,lon,lat,shape,pct_agua,mndwi_medio\ngoias_norte_serra_mesa_chuva,train,reservatorio_grande,chuva,-48.315,-13.842,(256, 256, 5),80.4825,0.0818",
  }

  const baixarRelatorio = (nomeArquivo) => {
    const conteudo = conteudos[nomeArquivo]
    if (conteudo) {
      const blob = new Blob([conteudo], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = nomeArquivo
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  return (
    <div className="p-6 md:p-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600 mt-1">
            Baixe relatórios técnicos e dados do iematech_dataset
          </p>
        </div>
        <button
          onClick={() => {
            relatorios.forEach((r) => baixarRelatorio(r.download))
          }}
          className="bg-primary text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-all flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Exportar Todos
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
              <th className="px-6 py-4 text-sm font-semibold text-gray-900">Relatório</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-900">Descrição</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-900">Tipo</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-900">Data</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-900">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {relatorios.map((r, i) => (
              <tr key={i}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <ShieldAlert className="w-4 h-4 text-gray-400" />
                    <div>
                      <div className="font-medium text-gray-900">{r.nome}</div>
                      <div className="text-xs text-gray-500">{r.descricao}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{r.descricao}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{r.tipo}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{r.data}</td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => baixarRelatorio(r.download)}
                    className="text-primary font-medium hover:underline flex items-center gap-1"
                  >
                    <Download className="w-4 h-4" />
                    Baixar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800 p-6">
        <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">Sobre os Dados</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div>
            <p className="font-medium text-gray-900 dark:text-gray-100">36 amostras</p>
            <p className="text-gray-600 dark:text-gray-400">18 ROIs × 2 estações (chuva/seca)</p>
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-gray-100">256×256×5</p>
            <p className="text-gray-600 dark:text-gray-400">B3, B8, B11, NDWI, MNDWI</p>
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-gray-100">τ = 0.40</p>
            <p className="text-gray-600 dark:text-gray-400">Threshold ótimo BCE+Dice</p>
          </div>
        </div>
      </div>
    </div>
  )
}
