import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string
  value: string
  icon: LucideIcon
  trend?: "positive" | "negative" | "neutral"
  className?: string
}

export function StatCard({ title, value, icon: Icon, trend = "neutral", className }: StatCardProps) {
  return (
    <div className={cn(
      "bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex items-start justify-between gap-4",
      className
    )}>
      <div className="min-w-0">
        <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{title}</p>
        <p className={cn(
          "text-2xl font-semibold mt-1.5 tabular-nums truncate",
          trend === "positive" && "text-emerald-400",
          trend === "negative" && "text-rose-400",
          trend === "neutral" && "text-white",
        )}>
          {value}
        </p>
      </div>
      <div className={cn(
        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
        trend === "positive" && "bg-emerald-500/15",
        trend === "negative" && "bg-rose-500/15",
        trend === "neutral" && "bg-zinc-800",
      )}>
        <Icon className={cn(
          "w-5 h-5",
          trend === "positive" && "text-emerald-400",
          trend === "negative" && "text-rose-400",
          trend === "neutral" && "text-zinc-400",
        )} />
      </div>
    </div>
  )
}
