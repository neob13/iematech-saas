import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const response = NextResponse.redirect(new URL("/login", url.origin), 302)

  response.cookies.set("auth_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })

  response.cookies.set("auth_user", "", {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })

  return response
}