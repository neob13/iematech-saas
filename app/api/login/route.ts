import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json()

    const validUsers: Record<string, string> = {
      aluno: "aluno",
      admin: "#admin",
    }

    if (validUsers[username] === password) {
      const response = NextResponse.json({
        success: true,
        user: { username, role: username === "admin" ? "admin" : "user" },
      })

      response.cookies.set("auth_token", "auth_" + username + "_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      })

      response.cookies.set("auth_user", username, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      })

      return response
    }

    return NextResponse.json(
      { success: false, message: "Usuário ou senha incorretos" },
      { status: 401 }
    )
  } catch {
    return NextResponse.json(
      { success: false, message: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
