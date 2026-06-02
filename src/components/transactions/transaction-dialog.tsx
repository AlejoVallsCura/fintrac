"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/constants"
import { toast } from "sonner"
import { format } from "date-fns"

interface Transaction {
  id: string
  amount: string | number
  type: string
  category: string
  note: string | null
  date: string
}

interface TransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  transaction?: Transaction
}

export function TransactionDialog({
  open,
  onOpenChange,
  onSuccess,
  transaction,
}: TransactionDialogProps) {
  const { data: session } = useSession()
  const isEdit = !!transaction

  const [type, setType] = useState<"expense" | "income">("expense")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("")
  const [note, setNote] = useState("")
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (transaction) {
      setType(transaction.type as "expense" | "income")
      setAmount(String(parseFloat(String(transaction.amount))))
      setCategory(transaction.category)
      setNote(transaction.note ?? "")
      setDate(format(new Date(transaction.date), "yyyy-MM-dd"))
    } else {
      setType("expense")
      setAmount("")
      setCategory("")
      setNote("")
      setDate(format(new Date(), "yyyy-MM-dd"))
    }
  }, [transaction, open])

  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || !category || !date) return

    setLoading(true)
    const body = { amount: parseFloat(amount), type, category, note: note || null, date }

    const url = isEdit ? `/api/transactions/${transaction!.id}` : "/api/transactions"
    const method = isEdit ? "PATCH" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    setLoading(false)

    if (res.ok) {
      toast.success(isEdit ? "Transacción actualizada" : "Transacción agregada")
      onOpenChange(false)
      onSuccess()
    } else {
      const err = await res.json()
      toast.error(err.error ?? "Ocurrió un error")
    }
  }

  const currency = session?.user?.currency ?? "USD"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">
            {isEdit ? "Editar transacción" : "Nueva transacción"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Type toggle */}
          <div className="grid grid-cols-2 gap-2">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => { setType(t); setCategory("") }}
                className={`py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  type === t
                    ? t === "expense"
                      ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                      : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "bg-zinc-800 text-zinc-400 border border-transparent hover:bg-zinc-700"
                }`}
              >
                {t === "expense" ? "Gasto" : "Ingreso"}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <Label className="text-zinc-300 text-sm">
              Monto ({currency}) <span className="text-rose-400">*</span>
            </Label>
            <Input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-emerald-500 h-11 tabular-nums"
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label className="text-zinc-300 text-sm">
              Categoría <span className="text-rose-400">*</span>
            </Label>
            <Select value={category} onValueChange={(v) => setCategory(v ?? "")} required>
              <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white h-11">
                <SelectValue placeholder="Seleccioná una categoría" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800 border-zinc-700 text-white">
                {categories.map((c) => (
                  <SelectItem key={c} value={c} className="focus:bg-zinc-700 focus:text-white">
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <Label className="text-zinc-300 text-sm">
              Fecha <span className="text-rose-400">*</span>
            </Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="bg-zinc-800 border-zinc-700 text-white h-11 [color-scheme:dark]"
            />
          </div>

          {/* Note */}
          <div className="space-y-1.5">
            <Label className="text-zinc-300 text-sm">Nota (opcional)</Label>
            <Input
              type="text"
              placeholder="Descripción breve..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={120}
              className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-emerald-500 h-11"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white cursor-pointer"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading || !category}
              className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white cursor-pointer"
            >
              {loading ? "Guardando..." : isEdit ? "Guardar" : "Agregar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
