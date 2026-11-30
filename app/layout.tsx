import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import "leaflet/dist/leaflet.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "IEMATECH - Inteligência Geoespacial Hídrica",
  description: "SaaS de inteligência geoespacial para produtores rurais, investidores e compradores de terra. Auditoria hídrica, Índice de Resiliência Hídrica e ranking de propriedades com base na disponibilidade de água.",
  keywords: ["IEMATECH", "monitoramento hídrico", "sensoriamento remoto", "U-Net", "Goiás", "agricultura", "pecuária", "água", "terra rural"]
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
