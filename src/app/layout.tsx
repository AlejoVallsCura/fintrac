import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { SessionProvider } from "next-auth/react"
import { Toaster } from "@/components/ui/sonner"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: "Fintrac — Finanzas personales",
  description: "Controlá tus ingresos y gastos con Fintrac",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-zinc-950">
        <SessionProvider>
          {children}
          <Toaster theme="dark" position="bottom-right" richColors />
        </SessionProvider>
      </body>
    </html>
  )
}
