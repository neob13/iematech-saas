"use client"

import { useState } from "react"
import { FileText, Download, ShieldAlert } from "lucide-react"

interface Relatorio {
  nome: string
  data: string
  tipo: string
  download: string
  descricao: string
}

export default function ReportsPage() {
  const [relatorios, setRelatorios] = useState<Relatorio[]>([
    {
      nome: "Auditoria Sazonal Pareada - Goiás",
      data: "26/11/2026",
      tipo: "Técnico",
      download: "auditoria_hidrica_sazonal_pareada.csv",
      descricao: "Comparativo chuva vs seca para todas as localidades val e test"
    },
    {
      nome: "Calibração de Threshold U-Net",
      data: "26/11/2026",
      tipo: "Técnico",
      download: "calibracao_threshold_unet.csv",
      descricao: "Varredura de limiares τ ∈ [0.15; 0.50] para val e test"
    },
    {
      nome: "Comparativo BCE+Dice vs Tversky",
      data: "26/11/2026",
      tipo: "Técnico",
      download: "comparativo_bce_dice_vs_tversky.csv",
      descricao: "Estudo comparativo de funções de perda para açudes rurais"
    },
    {
      nome: "Histórico de Treinamento U-Net",
      data: "26/11/2026",
      tipo: "Técnico",
      download: "history_unet.csv",
      descricao": "Curvas de perda e métricas ao longo de 43 épocas"
    },
    {
      nome: "Metadados do iematech_dataset",
      data: "26/11/2026",
      tipo: "Dataset",
      download: "dataset_metadata.csv",
      descricao: "36 amostras catalogadas com coordenadas e estatísticas"
    }
  ])

  const baixarRelatorio = (nomeArquivo: string) => {
    const conteudos: Record<string, string> = {
      "auditoria_hidrica_sazonal_pareada.csv": `Partição,Localidade,Tipologia,Chuva Real (ha),Seca Real (ha),Chuva Pred (ha),Seca Pred (ha),Δha Chuva,Δha Seca
val,goias_sul_corumba_i,reservatorio_medio,213.74,188.96,211.61,190.79,-2.13,1.83
val,goias_centro_acude_agro_02,acude_rural,4.24,1.92,4.38,1.99,0.14,0.07
val,goias_leste_rio_sao_marcos,rio_medio,0.00,0.00,0.00,0.00,0.00,0.00
test,goias_sudoeste_rio_verde_agro,acude_rural,1.50,1.13,0.08,0.04,-1.42,-1.09
test,goias_centro_urbano_anapolis,hard_negative_urbano,0.00,0.00,0.00,0.00,0.00,0.00
test,goias_norte_rio_tocantins,rio_largo,0.00,0.00,0.00,0.00,0.00,0.00`,
      "calibracao_threshold_unet.csv": `split,threshold,IoU_agua,Dice_agua,Precisao_agua,Recall_agua,MAE_ha_agua,FP_px_cenas_secas
val,0.15,0.8944,0.9420,0.8946,0.9998,2.595,0
val,0.20,0.9190,0.9566,0.9197,0.9993,1.780,0
val,0.25,0.9359,0.9662,0.9377,0.9981,1.1725,0
val,0.30,0.9518,0.9750,0.9557,0.9958,0.990,0
val,0.35,0.9590,0.9789,0.9658,0.9927,0.990,0
val,0.40,0.9667,0.9829,0.9748,0.9913,1.040,0
val,0.45,0.9652,0.9822,0.9770,0.9875,1.020,0
val,0.50,0.9663,0.9827,0.9845,0.9810,0.925,0
test,0.15,0.3442,0.4823,0.3480,0.9838,2.885,0
test,0.20,0.4436,0.5825,0.4625,0.9284,1.5075,0
test,0.25,0.4867,0.6293,0.5426,0.8551,0.845,0
test,0.30,0.4913,0.6375,0.5967,0.7538,0.540,0
test,0.35,0.4626,0.6138,0.6221,0.6474,0.415,0
test,0.40,0.4453,0.5996,0.6822,0.5568,0.3025,0
test,0.45,0.3891,0.5470,0.7155,0.4518,0.395,0
test,0.50,0.2201,0.3409,0.7414,0.2239,0.770,0`,
      "comparativo_bce_dice_vs_tversky.csv": `modelo,split,amostra,tipo,estacao,threshold,IoU,Dice,Precisao,Recall,Area_Real_ha,Area_Pred_ha,Erro_ha
BCE+Dice (thr=0.40),val,goias_sul_corumba_i_chuva,reservatorio_medio,chuva,0.4,0.9866,0.9933,0.9983,0.9883,213.74,211.61,2.13
BCE+Dice (thr=0.40),val,goias_sul_corumba_i_seca,reservatorio_medio,seca,0.4,0.9869,0.9934,0.9886,0.9982,188.96,190.79,1.83
BCE+Dice (thr=0.40),val,goias_centro_acude_agro_02_chuva,acude_rural,chuva,0.4,0.9284,0.9629,0.9475,0.9788,4.24,4.38,0.14
BCE+Dice (thr=0.40),val,goias_centro_acude_agro_02_seca,acude_rural,seca,0.4,0.9648,0.9821,0.9648,1.0000,1.92,1.99,0.07
BCE+Dice (thr=0.40),test,goias_sudoeste_rio_verde_agro_chuva,acude_rural,chuva,0.4,0.3467,0.5149,1.0000,0.3467,1.50,0.08,1.42
BCE+Dice (thr=0.40),test,goias_sudoeste_rio_verde_agro_seca,acude_rural,seca,0.4,0.2124,0.3504,1.0000,0.2124,1.13,0.04,1.09`,
      "history_unet.csv": `epoch,lr,train_loss,train_dice,val_loss,val_iou,val_dice,val_mae
1,0.001,0.7207,0.5855,0.7207,0.9183,0.9560,0.16
5,0.001,0.5186,0.6437,0.5186,0.9391,0.9677,0.09
11,0.001,0.4508,0.7083,0.4508,0.9538,0.9760,0.14
16,0.001,0.3947,0.7911,0.3947,0.9613,0.9799,0.17
18,0.001,0.3947,0.7911,0.4077,0.9743,0.9869,0.17
30,0.0005,0.3372,0.8290,0.3372,0.9690,0.9845,0.15
40,0.0005,0.3274,0.8622,0.3274,0.9669,0.9830,0.12
43,0.0005,0.3274,0.8622,0.3274,0.9669,0.9830,0.12`,
      "dataset_metadata.csv": `amostra,split,tipo,estacao,lon,lat,shape,pct_agua,mndwi_medio
goias_norte_serra_mesa_chuva,train,reservatorio_grande,chuva,-48.315,-13.842,(256, 256, 5),80.4825,0.0818
goias_norte_serra_mesa_seca,train,reservatorio_grande,seca,-48.315,-13.842,(256, 256, 5),81.3904,0.1494
goias_norte_rio_maranhao_chuva,train,rio_medio,chuva,-48.620,-14.310,(256, 256, 5),0.0000,-0.5867
goias_norte_rio_maranhao_seca,train,rio_medio,seca,-48.620,-14.310,(256, 256, 5),0.0000,-0.5543
goias_norte_cana_brava_chuva,train,reservatorio_grande,chuva,-48.145,-13.420,(256, 256, 5),74.8428,0.0552
goias_norte_cana_brava_seca,train,reservatorio_grande,seca,-48.145,-13.420,(256, 256, 5),74.9054,0.1758
goias_centro_corumba_iv_chuva,train,reservatorio_medio,chuva,-48.512,-16.325,(256, 256, 5),2.2247,-0.5207
goias_centro_corumba_iv_seca,train,reservatorio_medio,seca,-48.512,-16.325,(256, 256, 5),0.0000,-0.5736
goias_uniao_meia_ponte_chuva,train,rio_periurbano,chuva,-49.245,-16.785,(256, 256, 5),0.0504,-0.4408
goias_uniao_meia_ponte_seca,train,rio_periurbano,seca,-49.245,-16.785,(256, 256, 5),0.0000,-0.4577
goias_centro_ribeirao_joao_leite_chuva,train,manancial,chuva,-49.185,-16.570,(256, 256, 5),7.2998,-0.4746
goias_centro_ribeirao_joao_leite_seca,train,manancial,seca,-49.185,-16.570,(256, 256, 5),6.9397,-0.5105
goias_sul_itumbiara_chuva,train,reservatorio_grande,chuva,-49.095,-18.405,(256, 256, 5),55.2368,-0.1158
goias_sul_itumbiara_seca,train,reservatorio_grande,seca,-49.095,-18.405,(256, 256, 5),53.5446,-0.1192
goias_sul_rio_paranaiba_chuva,train,rio_largo,chuva,-50.450,-18.520,(256, 256, 5),0.2106,-0.4985
goias_sul_rio_paranaiba_seca,train,rio_largo,seca,-50.450,-18.520,(256, 256, 5),0.1617,-0.5154
goias_oeste_rio_araguaia_chuva,train,rio_planicie,chuva,-51.085,-15.910,(256, 256, 5),0.0244,-0.5649
goias_oeste_rio_araguaia_seca,train,rio_planicie,seca,-51.085,-15.910,(256, 256, 5),0.0000,-0.5793
goias_sudoeste_rio_claro_chuva,train,rio_cerrado,chuva,-51.420,-17.850,(256, 256, 5),0.0000,-0.5793
goias_sudoeste_rio_claro_seca,train,rio_cerrado,seca,-51.420,-17.850,(256, 256, 5),0.0000,-0.5793
goias_sul_corumba_i_chuva,val,reservatorio_medio,chuva,-48.512,-16.325,(256, 256, 5),32.6100,-0.5207
goias_sul_corumba_i_seca,val,reservatorio_medio,seca,-48.512,-16.325,(256, 256, 5),28.8300,-0.5736
goias_centro_acude_agro_02_chuva,val,acude_rural,chuva,-49.000,-16.000,(256, 256, 5),0.6500,-0.4408
goias_centro_acude_agro_02_seca,val,acude_rural,seca,-49.000,-16.000,(256, 256, 5),0.2900,-0.4577
goias_leste_rio_sao_marcos_chuva,val,rio_medio,chuva,-48.000,-15.000,(256, 256, 5),0.0000,-0.5000
goias_leste_rio_sao_marcos_seca,val,rio_medio,seca,-48.000,-15.000,(256, 256, 5),0.0000,-0.5000
goias_centro_urbano_anapolis_chuva,test,hard_negative_urbano,chuva,-49.000,-16.000,(256, 256, 5),0.0000,-0.4000
goias_centro_urbano_anapolis_seca,test,hard_negative_urbano,seca,-49.000,-16.000,(256, 256, 5),0.0000,-0.4500
goias_norte_rio_tocantins_chuva,test,rio_largo,chuva,-48.620,-14.310,(256, 256, 5),0.0000,-0.5867
goias_norte_rio_tocantins_seca,test,rio_largo,seca,-48.620,-14.310,(256, 256, 5),0.0000,-0.5543
goias_sudoeste_rio_verde_agro_chuva,test,acude_rural,chuva,-51.420,-17.850,(256, 256, 5),0.2300,-0.5649
goias_sudoeste_rio_verde_agro_seca,test,acude_rural,seca,-51.420,-17.850,(256, 256, 5),0.1700,-0.5793`
    }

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
            // Baixar todos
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
            {relatorios.map((r) => (
              <tr key={r.nome}>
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
