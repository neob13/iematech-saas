"use client"

import { useEffect, useState } from "react"
import { ShieldAlert, LogOut, Target, User, ShieldCheck, Target as TargetIcon, Plus, Loader2 } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface UserRow {
  id: string
  email: string
  role: string
  created_at: string
  email_confirmed_at: string | null
}

export default function AdminPage() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<UserRow[]>([])
  const [creating, setCreating] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState("user")
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [supabaseConfigError, setSupabaseConfigError] = useState<string | null>(null)

  useEffect(() => {
    checkAuth()
  }, [])

  async function checkAuth() {
    try {
      const res = await fetch("/api/auth/me")
      if (res.ok) {
        const data = await res.json()
        setIsAdmin(data.user === "admin")
      } else {
        setIsAdmin(false)
      }
    } catch {
      setIsAdmin(false)
    } finally {
      setLoading(false)
    }
  }

  async function fetchUsers() {
    try {
      const res = await fetch("/api/admin/users")
      const data = await res.json()
      if (res.ok) {
        setUsers(data.users || [])
        setSupabaseConfigError(null)
      } else {
        setSupabaseConfigError(data.error || "Erro ao carregar usuários")
      }
    } catch {
      setSupabaseConfigError("Erro ao carregar usuários")
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    setMessage(null)
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setMessage({ type: "success", text: `Usuário ${email} criado com sucesso!` })
        setEmail("")
        setPassword("")
        setRole("user")
        await fetchUsers()
      } else {
        setMessage({ type: "error", text: data.error || "Erro ao criar usuário" })
      }
    } catch (e: any) {
      setMessage({ type: "error", text: e.message })
    } finally {
      setCreating(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <div className="px-4 py-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold tracking-tight">Painel Administrativo</h1>
          </div>
          <Separator />
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-red-100/50 mx-auto mb-4 flex items-center justify-center">
              <ShieldAlert className="w-10 h-10 text-red-400" />
            </div>
            <h2 className="text-xl font-bold text-red-600">Acesso Negado</h2>
            <p className="text-muted-foreground mb-4">Você precisa estar logado como administrador para acessar este painel.</p>
            <button
              onClick={() => window.location.href="/login"}
              className="bg-primary text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-all flex items-center gap-2 mx-auto"
            >
              <LogOut className="w-4 h-4" /> Fazer Login Admin
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Fetch users on first render when admin
  useEffect(() => {
    fetchUsers()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Painel Administrativo</h1>
            <p className="text-muted-foreground">Gerenciamento de usuários e permissões</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-medium text-foreground">Conectado como: admin</span>
          </div>
        </div>

        <Separator />

        {supabaseConfigError && (
          <div className="mb-6 p-4 rounded-xl border border-yellow-200 bg-yellow-50 text-yellow-800 text-sm">
            <div className="font-semibold mb-1">⚠️ Configuração do Supabase incompleta</div>
            <p>{supabaseConfigError}</p>
            <p className="mt-1 text-yellow-600">Adicione a variável SUPABASE_SERVICE_ROLE_KEY nas configurações de Environment Variables do Vercel (Settings → Environment Variables).</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Criar Novo Usuário */}
          <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Plus className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Criar Novo Usuário</h3>
                <p className="text-sm text-gray-500">Adicionar acesso ao sistema</p>
              </div>
            </div>

            {message && (
              <div
                className={`mb-4 p-3 rounded-lg text-sm ${
                  message.type === "success"
                    ? "bg-green-50 text-green-800 border border-green-100"
                    : "bg-red-50 text-red-800 border border-red-100"
                }`}
              >
                {message.text}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@iematech.com"
                  required
                  disabled={creating}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  required
                  minLength={6}
                  disabled={creating}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="role">Função</Label>
                <Select value={role} onValueChange={setRole} disabled={creating}>
                  <SelectTrigger id="role" className="w-full">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">Usuário (acesso restrito)</SelectItem>
                    <SelectItem value="admin">Administrador (acesso total)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={creating}>
                {creating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                {creating ? "Criando..." : "Criar Usuário"}
              </Button>
            </form>
          </div>

          {/* Usuários existentes + Permissões */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center gap-3 mb-4">
                <User className="w-5 h-5 text-primary" />
                <div>
                  <h3 className="font-medium text-gray-900">Usuários Cadastrados</h3>
                  <p className="text-sm text-gray-500">Lista de acessos ativos</p>
                </div>
              </div>
              <div className="rounded-xl border border-border overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Email</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Função</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Criado em</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Confirmado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                          Nenhum usuário encontrado.
                        </td>
                      </tr>
                    ) : (
                      users.map((u) => (
                        <tr key={u.id} className="hover:bg-muted/30">
                          <td className="px-4 py-3 text-sm font-medium">{u.email}</td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                u.role === "admin"
                                  ? "bg-purple-100 text-purple-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {new Date(u.created_at).toLocaleDateString("pt-BR")}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {u.email_confirmed_at ? (
                              <span className="text-green-600">Sim</span>
                            ) : (
                              <span className="text-yellow-600">Não</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Permissões */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center gap-3 mb-4">
                <ShieldCheck className="w-5 h-5 text-green-500" />
                <div>
                  <h3 className="font-medium text-gray-900">Permissões por Função</h3>
                  <p className="text-sm text-gray-500">Controle de acesso granular</p>
                </div>
              </div>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>
                  <span className="font-bold text-primary">admin</span>: Acesso total — dashboard, propriedades, auditoria, painel admin, criação de usuários
                </li>
                <li>
                  <span className="font-bold text-primary">user</span>: Acesso restrito — propriedades, auditoria (somente leitura), mapas, match
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}