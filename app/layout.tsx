import type { Metadata } from "next"
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google"
import "./globals.css"

const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" })
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })

export const metadata: Metadata = {
  title: "IemaTech - Inteligência Geoespacial Hídrica",
  description: "SaaS de inteligência geoespacial para produtores rurais, investidores e compradores de terra. Auditoria hídrica, Índice de Resiliência Hídrica e ranking de propriedades com base na disponibilidade de água.",
  keywords: ["IemaTech", "monitoramento hídrico", "sensoriamento remoto", "U-Net", "Goiás", "agricultura", "pecuária", "água", "terra rural"]
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className={plusJakarta.className}>{children}</body>
    </html>
  )
}
