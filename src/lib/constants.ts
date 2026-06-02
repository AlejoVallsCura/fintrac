export const EXPENSE_CATEGORIES = [
  "Comida y bebida",
  "Transporte",
  "Entretenimiento",
  "Salud",
  "Educación",
  "Hogar",
  "Ropa",
  "Tecnología",
  "Otros gastos",
] as const

export const INCOME_CATEGORIES = [
  "Salario",
  "Freelance",
  "Inversiones",
  "Regalo",
  "Otros ingresos",
] as const

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]

export const CURRENCIES = [
  { code: "USD", symbol: "$", label: "USD — Dólar estadounidense" },
  { code: "ARS", symbol: "$", label: "ARS — Peso argentino" },
  { code: "EUR", symbol: "€", label: "EUR — Euro" },
  { code: "BRL", symbol: "R$", label: "BRL — Real brasileño" },
  { code: "MXN", symbol: "$", label: "MXN — Peso mexicano" },
  { code: "CLP", symbol: "$", label: "CLP — Peso chileno" },
  { code: "COP", symbol: "$", label: "COP — Peso colombiano" },
  { code: "GBP", symbol: "£", label: "GBP — Libra esterlina" },
] as const

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]
export type IncomeCategory = (typeof INCOME_CATEGORIES)[number]
export type Currency = (typeof CURRENCIES)[number]["code"]

export const CATEGORY_COLORS: Record<string, string> = {
  "Comida y bebida": "#f59e0b",
  "Transporte": "#3b82f6",
  "Entretenimiento": "#8b5cf6",
  "Salud": "#ec4899",
  "Educación": "#06b6d4",
  "Hogar": "#84cc16",
  "Ropa": "#f97316",
  "Tecnología": "#6366f1",
  "Otros gastos": "#6b7280",
  "Salario": "#10b981",
  "Freelance": "#14b8a6",
  "Inversiones": "#a78bfa",
  "Regalo": "#fb7185",
  "Otros ingresos": "#34d399",
}
