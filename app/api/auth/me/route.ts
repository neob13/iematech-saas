import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function GET() {
  const cookieStore = await cookies()
  const authUser = cookieStore.get("auth_user")?.value
  const authToken = cookieStore.get("auth_token")?.value

  const isAdmin = authUser === "admin"

  if (authToken && authUser) {
    // user is authenticated (custom auth)
    return NextResponse.json({ user: authUser, authenticated: true, isAdmin })
  }

  return NextResponse.json({ user: null, authenticated: false, isAdmin: false })
}
