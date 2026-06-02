import { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = request.nextUrl
  const page = parseInt(searchParams.get("page") ?? "1")
  const limit = parseInt(searchParams.get("limit") ?? "20")
  const type = searchParams.get("type")
  const category = searchParams.get("category")
  const month = searchParams.get("month") // "YYYY-MM"

  const where: Record<string, unknown> = { userId: session.user.id }
  if (type) where.type = type
  if (category) where.category = category
  if (month) {
    const [year, mon] = month.split("-").map(Number)
    where.date = {
      gte: new Date(year, mon - 1, 1),
      lt: new Date(year, mon, 1),
    }
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.transaction.count({ where }),
  ])

  return Response.json({ transactions, total, page, limit })
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json()
  const { amount, type, category, note, date } = body

  if (!amount || !type || !category || !date) {
    return Response.json({ error: "Faltan campos requeridos" }, { status: 400 })
  }
  if (!["income", "expense"].includes(type)) {
    return Response.json({ error: "Tipo inválido" }, { status: 400 })
  }

  const transaction = await prisma.transaction.create({
    data: {
      amount,
      type,
      category,
      note: note || null,
      date: new Date(date),
      userId: session.user.id,
    },
  })

  return Response.json(transaction, { status: 201 })
}
