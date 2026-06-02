"use server"

import { prisma } from "@/lib/prisma"
import { signIn } from "@/lib/auth"
import { AuthError } from "next-auth"
import bcrypt from "bcryptjs"

type AuthState = { error: string } | undefined

export async function registerUser(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const currency = formData.get("currency") as string

  if (!email || !password) {
    return { error: "Email y contraseña son requeridos" }
  }
  if (password.length < 8) {
    return { error: "La contraseña debe tener al menos 8 caracteres" }
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return { error: "Ya existe una cuenta con ese email" }
  }

  const hashed = await bcrypt.hash(password, 12)
  await prisma.user.create({
    data: { name, email, password: hashed, currency: currency || "USD" },
  })

  try {
    await signIn("credentials", { email, password, redirectTo: "/" })
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Error al iniciar sesión automáticamente" }
    }
    throw error // re-throw redirect errors so Next.js can handle them
  }
}

export async function loginUser(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  try {
    await signIn("credentials", { email, password, redirectTo: "/" })
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Email o contraseña incorrectos" }
    }
    throw error // re-throw redirect errors so Next.js can handle them
  }
}
