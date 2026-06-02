"use client"

import { useActionState } from "react"
import Link from "next/link"
import { registerUser } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TrendingUp } from "lucide-react"
import { CURRENCIES } from "@/lib/constants"

export default function RegisterPage() {
  const [state, action, pending] = useActionState(registerUser, undefined)

  return (
    <div className="w-full max-w-sm">
      <div className="flex items-center gap-2 justify-center mb-8">
        <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-semibold text-white tracking-tight">Fintrac</span>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-white">Crear cuenta</h1>
          <p className="text-sm text-zinc-400 mt-1">Empezá a controlar tus finanzas</p>
        </div>

        <form action={action} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-zinc-300 text-sm">Nombre</Label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="Tu nombre"
              autoComplete="name"
              className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-emerald-500 h-11"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-zinc-300 text-sm">
              Email <span className="text-rose-400">*</span>
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="vos@ejemplo.com"
              required
              autoComplete="email"
              className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-emerald-500 h-11"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-zinc-300 text-sm">
              Contraseña <span className="text-rose-400">*</span>
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Mínimo 8 caracteres"
              required
              autoComplete="new-password"
              className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-emerald-500 h-11"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="currency" className="text-zinc-300 text-sm">Moneda</Label>
            <Select name="currency" defaultValue="USD">
              <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white h-11 focus:ring-emerald-500/20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800 border-zinc-700 text-white">
                {CURRENCIES.map((c) => (
                  <SelectItem key={c.code} value={c.code} className="focus:bg-zinc-700 focus:text-white">
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {state?.error && (
            <p className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
              {state.error}
            </p>
          )}

          <Button
            type="submit"
            disabled={pending}
            className="w-full h-11 bg-emerald-500 hover:bg-emerald-400 text-white font-medium transition-colors cursor-pointer mt-2"
          >
            {pending ? "Creando cuenta..." : "Crear cuenta"}
          </Button>
        </form>

        <p className="text-center text-sm text-zinc-500 mt-6">
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="text-emerald-400 hover:text-emerald-300 transition-colors">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  )
}
