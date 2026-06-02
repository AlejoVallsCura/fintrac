"use client"

import { useEffect, useState, useCallback } from "react"
import { useSession } from "next-auth/react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { TransactionDialog } from "@/components/transactions/transaction-dialog"
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, CATEGORY_COLORS } from "@/lib/constants"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface Transaction {
  id: string
  amount: string
  type: string
  category: string
  note: string | null
  date: string
  createdAt: string
}

const PAGE_SIZE = 20

const formatCurrency = (value: number, currency: string) =>
  new Intl.NumberFormat("es-AR", { style: "currency", currency, maximumFractionDigits: 2 }).format(value)

export default function TransactionsPage() {
  const { data: session } = useSession()
  const currency = session?.user?.currency ?? "USD"

  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const [filterType, setFilterType] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterMonth, setFilterMonth] = useState("")

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editTx, setEditTx] = useState<Transaction | undefined>()
  const [deleteTx, setDeleteTx] = useState<Transaction | undefined>()
  const [deleteLoading, setDeleteLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    })
    if (filterType !== "all") params.set("type", filterType)
    if (filterCategory !== "all") params.set("category", filterCategory)
    if (filterMonth) params.set("month", filterMonth)

    const res = await fetch(`/api/transactions?${params}`)
    if (res.ok) {
      const json = await res.json()
      setTransactions(json.transactions)
      setTotal(json.total)
    }
    setLoading(false)
  }, [page, filterType, filterCategory, filterMonth])

  useEffect(() => { load() }, [load])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  async function handleDelete() {
    if (!deleteTx) return
    setDeleteLoading(true)
    const res = await fetch(`/api/transactions/${deleteTx.id}`, { method: "DELETE" })
    setDeleteLoading(false)
    if (res.ok) {
      toast.success("Transacción eliminada")
      setDeleteTx(undefined)
      load()
    } else {
      toast.error("Error al eliminar")
    }
  }

  const allCategories = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]
  const categoryOptions = filterType === "expense"
    ? EXPENSE_CATEGORIES
    : filterType === "income"
    ? INCOME_CATEGORIES
    : allCategories

  // Month options: last 12 months
  const monthOptions = Array.from({ length: 12 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    const label = format(d, "MMMM yyyy", { locale: es })
    return { key, label }
  })

  return (
    <>
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-white">Transacciones</h1>
          <Button
            onClick={() => { setEditTx(undefined); setDialogOpen(true) }}
            className="bg-emerald-500 hover:bg-emerald-400 text-white gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nueva
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <Select value={filterType} onValueChange={(v) => { setFilterType(v ?? "all"); setFilterCategory("all"); setPage(1) }}>
            <SelectTrigger className="w-36 bg-zinc-900 border-zinc-800 text-zinc-300 h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-800 border-zinc-700 text-white">
              <SelectItem value="all" className="focus:bg-zinc-700">Todos</SelectItem>
              <SelectItem value="income" className="focus:bg-zinc-700">Ingresos</SelectItem>
              <SelectItem value="expense" className="focus:bg-zinc-700">Gastos</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterCategory} onValueChange={(v) => { setFilterCategory(v ?? "all"); setPage(1) }}>
            <SelectTrigger className="w-48 bg-zinc-900 border-zinc-800 text-zinc-300 h-9 text-sm">
              <SelectValue placeholder="Categoría" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-800 border-zinc-700 text-white">
              <SelectItem value="all" className="focus:bg-zinc-700">Todas las categorías</SelectItem>
              {categoryOptions.map((c) => (
                <SelectItem key={c} value={c} className="focus:bg-zinc-700">{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterMonth || "all"} onValueChange={(v) => { setFilterMonth(v && v !== "all" ? v : ""); setPage(1) }}>
            <SelectTrigger className="w-44 bg-zinc-900 border-zinc-800 text-zinc-300 h-9 text-sm capitalize">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-800 border-zinc-700 text-white">
              <SelectItem value="all" className="focus:bg-zinc-700">Todos los meses</SelectItem>
              {monthOptions.map(({ key, label }) => (
                <SelectItem key={key} value={key} className="focus:bg-zinc-700 capitalize">{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-12 animate-pulse bg-zinc-800 rounded-xl" />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
              <p className="text-sm">Sin transacciones</p>
              <button
                onClick={() => { setEditTx(undefined); setDialogOpen(true) }}
                className="mt-3 text-sm text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
              >
                Agregar la primera
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-800">
                    <th className="text-left px-5 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider">Fecha</th>
                    <th className="text-left px-5 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider">Categoría</th>
                    <th className="text-left px-5 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider hidden md:table-cell">Nota</th>
                    <th className="text-right px-5 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider">Monto</th>
                    <th className="px-5 py-3 w-16" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {transactions.map((tx) => {
                    const amount = parseFloat(tx.amount)
                    const isIncome = tx.type === "income"
                    return (
                      <tr key={tx.id} className="hover:bg-zinc-800/30 transition-colors group">
                        <td className="px-5 py-3.5 text-zinc-400 whitespace-nowrap">
                          {format(new Date(tx.date), "d MMM yyyy", { locale: es })}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: CATEGORY_COLORS[tx.category] ?? "#6b7280" }}
                            />
                            <span className="text-zinc-200">{tx.category}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-zinc-500 hidden md:table-cell max-w-48 truncate">
                          {tx.note || "—"}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <span className={cn(
                            "font-medium tabular-nums",
                            isIncome ? "text-emerald-400" : "text-rose-400"
                          )}>
                            {isIncome ? "+" : "−"}{formatCurrency(amount, currency)}
                          </span>
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => { setEditTx(tx); setDialogOpen(true) }}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-700 transition-colors cursor-pointer"
                              aria-label="Editar"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeleteTx(tx)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                              aria-label="Eliminar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-500">
              {total} transacciones · Página {page} de {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit dialog */}
      <TransactionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={load}
        transaction={editTx}
      />

      {/* Delete confirm dialog */}
      <Dialog open={!!deleteTx} onOpenChange={(o) => !o && setDeleteTx(undefined)}>
        <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">¿Eliminar transacción?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-zinc-400">
            Esta acción no se puede deshacer.
          </p>
          <div className="flex gap-2 mt-2">
            <Button
              variant="outline"
              onClick={() => setDeleteTx(undefined)}
              className="flex-1 border-zinc-700 text-zinc-300 hover:bg-zinc-800 cursor-pointer"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleDelete}
              disabled={deleteLoading}
              className="flex-1 bg-rose-500 hover:bg-rose-400 text-white cursor-pointer"
            >
              {deleteLoading ? "Eliminando..." : "Eliminar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
