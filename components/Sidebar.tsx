"use client"

import { useState, useEffect } from "react"
import { LayoutDashboard, Map, BarChart2, FileText, LogOut, ShieldAlert, ShieldCheck, Users } from "lucide-react"
import Link from "next/link"

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Monitor", href: "/monitor", icon: Map },
  { name: "Análise de Métricas", href: "/analytics", icon: BarChart2 },
  { name: "Relatórios", href: "/reports", icon: FileText },
]

export default function Sidebar() {
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const cookie = document.cookie.split("; ").find((row) => row.startsWith("auth_user="))
    const authUser = cookie?.split("=")[1]
    setIsAdmin(authUser === "admin")
  }, [])

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 dark:bg-gray-900 dark:border-gray-800 flex flex-col">
      <div className="p-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg text-primary">IemaTech</span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.name}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-primary transition-all"
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          )
        })}

        {isAdmin && (
          <Link
            href="/admin"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-primary transition-all bg-purple-50 border border-purple-200"
          >
            <ShieldCheck className="w-5 h-5 text-purple-600" />
            <span className="font-medium text-purple-700">Painel Admin</span>
          </Link>
        )}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <button
          onClick={() => window.location.href="/api/auth/signout"}
          className="w-full flex items-center gap-3 px-4 py-3 text-left rounded-lg text-red-600 hover:bg-red-50 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  )
}
