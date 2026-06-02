import { format } from "date-fns"
import { es } from "date-fns/locale"
import { CATEGORY_COLORS } from "@/lib/constants"
import { cn } from "@/lib/utils"

interface Transaction {
  id: string
  amount: string | number
  type: string
  category: string
  note: string | null
  date: string
}

interface RecentTransactionsProps {
  transactions: Transaction[]
  currency: string
}

const formatCurrency = (value: number, currency: string) =>
  new Intl.NumberFormat("es-AR", { style: "currency", currency, maximumFractionDigits: 2 }).format(value)

export function RecentTransactions({ transactions, currency }: RecentTransactionsProps) {
  if (!transactions.length) {
    return (
      <div className="flex items-center justify-center py-12 text-zinc-500 text-sm">
        Sin transacciones todavía
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {transactions.map((tx) => {
        const amount = parseFloat(String(tx.amount))
        const isIncome = tx.type === "income"
        return (
          <div
            key={tx.id}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-zinc-800/50 transition-colors"
          >
            <div
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: CATEGORY_COLORS[tx.category] ?? "#6b7280" }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-zinc-200 truncate">{tx.category}</p>
              {tx.note && <p className="text-xs text-zinc-500 truncate">{tx.note}</p>}
            </div>
            <div className="text-right shrink-0">
              <p className={cn(
                "text-sm font-medium tabular-nums",
                isIncome ? "text-emerald-400" : "text-rose-400"
              )}>
                {isIncome ? "+" : "−"}{formatCurrency(amount, currency)}
              </p>
              <p className="text-xs text-zinc-500">
                {format(new Date(tx.date), "d MMM", { locale: es })}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
