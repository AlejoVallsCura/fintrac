import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import bcrypt from "bcryptjs"
import "dotenv/config"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

const EXPENSE_DATA: [string, number, number][] = [
  // [category, minAmount, maxAmount]
  ["Comida y bebida", 500, 4500],
  ["Transporte", 200, 2000],
  ["Entretenimiento", 1000, 8000],
  ["Salud", 500, 5000],
  ["Educación", 2000, 15000],
  ["Hogar", 1000, 12000],
  ["Ropa", 2000, 10000],
  ["Tecnología", 5000, 40000],
  ["Otros gastos", 200, 3000],
]

const INCOME_DATA: [string, number, number][] = [
  ["Salario", 120000, 180000],
  ["Freelance", 20000, 60000],
  ["Inversiones", 5000, 25000],
]

const NOTES: Record<string, string[]> = {
  "Comida y bebida": ["Almuerzo", "Supermercado", "Delivery", "Café", "Cena con amigos"],
  "Transporte": ["SUBE", "Uber", "Nafta", "Estacionamiento"],
  "Entretenimiento": ["Netflix", "Spotify", "Cine", "Concierto", "Videojuego"],
  "Salud": ["Médico", "Farmacia", "Prepaga", "Gimnasio"],
  "Educación": ["Curso online", "Libros", "Taller"],
  "Hogar": ["Alquiler", "Luz", "Gas", "Internet", "Limpieza"],
  "Ropa": ["Ropa de trabajo", "Zapatillas", "Accesorios"],
  "Tecnología": ["Teclado mecánico", "Monitor", "Auriculares", "Software"],
  "Otros gastos": ["Varios", "Regalo", "Imprevisto"],
  "Salario": ["Sueldo mensual"],
  "Freelance": ["Proyecto web", "Consultoría", "Diseño UI"],
  "Inversiones": ["Dividendos", "Crypto", "Fondos"],
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randDate(year: number, month: number) {
  const daysInMonth = new Date(year, month, 0).getDate()
  return new Date(year, month - 1, rand(1, daysInMonth))
}

async function main() {
  console.log("🌱 Seeding Fintrac demo data...")

  await prisma.transaction.deleteMany()
  await prisma.user.deleteMany()

  const password = await bcrypt.hash("demo1234", 12)
  const user = await prisma.user.create({
    data: {
      name: "Demo User",
      email: "demo@fintrac.app",
      password,
      currency: "ARS",
    },
  })

  const now = new Date()
  const transactions: {
    amount: number
    type: string
    category: string
    note: string | null
    date: Date
    userId: string
  }[] = []

  // 6 months of data
  for (let m = 0; m < 6; m++) {
    let month = now.getMonth() + 1 - m
    let year = now.getFullYear()
    if (month <= 0) { month += 12; year -= 1 }

    // 1-2 income transactions per month
    const incomeCount = rand(1, 2)
    for (let i = 0; i < incomeCount; i++) {
      const [cat, min, max] = INCOME_DATA[i % INCOME_DATA.length]
      const notes = NOTES[cat] ?? []
      transactions.push({
        amount: rand(min, max),
        type: "income",
        category: cat,
        note: notes[rand(0, notes.length - 1)] ?? null,
        date: randDate(year, month),
        userId: user.id,
      })
    }

    // 15-25 expense transactions per month
    const expenseCount = rand(15, 25)
    for (let i = 0; i < expenseCount; i++) {
      const [cat, min, max] = EXPENSE_DATA[rand(0, EXPENSE_DATA.length - 1)]
      const notes = NOTES[cat] ?? []
      transactions.push({
        amount: rand(min, max),
        type: "expense",
        category: cat,
        note: Math.random() > 0.4 ? notes[rand(0, notes.length - 1)] : null,
        date: randDate(year, month),
        userId: user.id,
      })
    }
  }

  await prisma.transaction.createMany({ data: transactions })

  console.log(`✅ Created user: demo@fintrac.app / demo1234`)
  console.log(`✅ Created ${transactions.length} transactions`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
