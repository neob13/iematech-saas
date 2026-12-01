"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Lock, AlertCircle } from "lucide-react"

interface RequireAuthProps {
  children: React.ReactNode
}

export function RequireAuth({ children }: RequireAuthProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)

  useEffect(() => {
    checkAuth()
  }, [pathname])

  function checkAuth() {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("auth_token="))
    const user = document.cookie
      .split("; ")
      .find((row) => row.startsWith("auth_user="))

    if (!token || !user) {
      setIsAuthenticated(false)
      router.push(`/login?callbackUrl=${encodeURIComponent(pathname)}`)
    } else {
      setIsAuthenticated(true)
    }
  }

  if (isAuthenticated === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Acesso Restrito</h2>
          <p className="text-muted-foreground mb-6">
            Voce precisa fazer login para acessar esta pagina.
          </p>
          <AlertCircle className="w-5 h-5 text-yellow-500 mr-2" />
          <span className="text-sm text-muted-foreground">Redirecionando para o login...</span>
        </div>
      </div>
    )
  }

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return <>{children}</>
}
