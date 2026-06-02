import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const userId = session.user.id
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)

  // Current month stats + last 5 transactions + monthly chart (6 months) in parallel
  const [allThisMonth, recentTransactions, monthlySums] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId, date: { gte: startOfMonth, lt: endOfMonth } },
      select: { amount: true, type: true, category: true },
    }),
    prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 5,
    }),
    // 6 months of data
    prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: new Date(now.getFullYear(), now.getMonth() - 5, 1),
          lt: endOfMonth,
        },
      },
      select: { amount: true, type: true, date: true },
    }),
  ])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const toNum = (d: any) => parseFloat(d.toString())

  // Current month summary
  const income = allThisMonth
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + toNum(t.amount), 0)
  const expenses = allThisMonth
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + toNum(t.amount), 0)

  // Category breakdown for expenses this month
  const categoryMap: Record<string, number> = {}
  allThisMonth
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + toNum(t.amount)
    })
  const categoryBreakdown = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  // Monthly chart: last 6 months
  const monthlyMap: Record<string, { income: number; expenses: number }> = {}
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    monthlyMap[key] = { income: 0, expenses: 0 }
  }
  monthlySums.forEach((t) => {
    const d = new Date(t.date)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    if (monthlyMap[key]) {
      if (t.type === "income") monthlyMap[key].income += toNum(t.amount)
      else monthlyMap[key].expenses += toNum(t.amount)
    }
  })
  const monthlyChart = Object.entries(monthlyMap).map(([month, data]) => ({
    month,
    ...data,
  }))

  return Response.json({
    income,
    expenses,
    balance: income - expenses,
    categoryBreakdown,
    recentTransactions,
    monthlyChart,
  })
}
