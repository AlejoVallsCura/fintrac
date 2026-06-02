"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, TrendingUp, TrendingDown, Wallet, Plus } from "lucide-react"
import { StatCard } from "@/components/dashboard/stat-card"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { CategoryDonut } from "@/components/charts/category-donut"
import { MonthlyBar } from "@/components/charts/monthly-bar"
import { Button } from "@/components/ui/button"
import { useSession } from "next-auth/react"
import { TransactionDialog } from "@/components/transactions/transaction-dialog"

interface DashboardData {
  income: number
  expenses: number
  balance: number
  categoryBreakdown: { name: string; value: number }[]
  recentTransactions: {
    id: string
    amount: string
    type: string
    category: string
    note: string | null
    date: string
  }[]
  monthlyChart: { month: string; income: number; expenses: number }[]
}

const formatCurrency = (value: number, currency: string) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value)

export default function DashboardPage() {
  const { data: session } = useSession()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)

  const currency = session?.user?.currency ?? "USD"

  async function load() {
    setLoading(true)
    const res = await fetch("/api/dashboard")
    if (res.ok) setData(await res.json())
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const now = new Date()
  const monthLabel = now.toLocaleDateString("es-AR", { month: "long", year: "numeric" })

  return (
    <>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white capitalize">
              {monthLabel}
            </h1>
            <p className="text-sm text-zinc-500 mt-0.5">
              Hola, {session?.user?.name || "bienvenido"} 👋
            </p>
          </div>
          <Button
            onClick={() => setDialogOpen(true)}
            className="bg-emerald-500 hover:bg-emerald-400 text-white gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nueva
          </Button>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : (
            <>
              <StatCard
                title="Ingresos"
                value={formatCurrency(data?.income ?? 0, currency)}
                icon={TrendingUp}
                trend="positive"
              />
              <StatCard
                title="Gastos"
                value={formatCurrency(data?.expenses ?? 0, currency)}
                icon={TrendingDown}
                trend="negative"
              />
              <StatCard
                title="Balance neto"
                value={formatCurrency(data?.balance ?? 0, currency)}
                icon={Wallet}
                trend={(data?.balance ?? 0) >= 0 ? "positive" : "negative"}
              />
            </>
          )}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <h2 className="text-sm font-medium text-zinc-400 mb-4">
              Gastos por categoría — {monthLabel}
            </h2>
            {loading ? (
              <div className="h-64 animate-pulse bg-zinc-800 rounded-xl" />
            ) : (
              <CategoryDonut data={data?.categoryBreakdown ?? []} currency={currency} />
            )}
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <h2 className="text-sm font-medium text-zinc-400 mb-4">
              Ingresos vs Gastos — últimos 6 meses
            </h2>
            {loading ? (
              <div className="h-64 animate-pulse bg-zinc-800 rounded-xl" />
            ) : (
              <MonthlyBar data={data?.monthlyChart ?? []} currency={currency} />
            )}
          </div>
        </div>

        {/* Recent transactions */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-zinc-400">Últimas transacciones</h2>
            <Link
              href="/transactions"
              className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              Ver todas
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 animate-pulse bg-zinc-800 rounded-xl" />
              ))}
            </div>
          ) : (
            <RecentTransactions
              transactions={data?.recentTransactions ?? []}
              currency={currency}
            />
          )}
        </div>
      </div>

      <TransactionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={load}
      />
    </>
  )
}

function SkeletonCard() {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 animate-pulse">
      <div className="h-3 w-20 bg-zinc-800 rounded mb-3" />
      <div className="h-7 w-32 bg-zinc-800 rounded" />
    </div>
  )
}
