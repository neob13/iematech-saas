import { createAdminClient } from "@/lib/supabase-admin"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

async function isAdmin() {
  const cookieStore = await cookies()
  return cookieStore.get("auth_user")?.value === "admin"
}

async function checkSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    return { error: "Configuração do Supabase ausente. Configure SUPABASE_SERVICE_ROLE_KEY nas variáveis de ambiente do Vercel." }
  }
  return null
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  }

  const configError = await checkSupabaseConfig()
  if (configError) {
    return NextResponse.json(configError, { status: 500 })
  }

  try {
    const { email, password, role } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email e senha são obrigatórios" }, { status: 400 })
    }

    const supabase = createAdminClient()

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { role: role || "user" },
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true, user: data.user })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  }

  const configError = await checkSupabaseConfig()
  if (configError) {
    return NextResponse.json(configError, { status: 500 })
  }

  const supabase = createAdminClient()

  const { data, error } = await supabase.auth.admin.listUsers()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ users: data.users })
}