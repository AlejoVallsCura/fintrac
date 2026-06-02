# Fintrac — Finanzas Personales

Aplicación web de finanzas personales para registrar ingresos y gastos, visualizar hábitos de consumo y mantener el control de tu presupuesto.

![Dashboard](docs/dashboard.png)

## Funcionalidades

- **Dashboard** — Resumen mensual con ingresos, gastos y balance neto, gráfico de torta por categoría y barras de los últimos 6 meses
- **Transacciones** — ABM completo con filtros por tipo, categoría y mes
- **Autenticación** — Registro e inicio de sesión con email y contraseña, selector de moneda por usuario

## Capturas

| Login | Transacciones |
|-------|--------------|
| ![Login](docs/login.png) | ![Transacciones](docs/transactions.png) |

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js 16 (App Router) |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS v4 + shadcn/ui |
| ORM | Prisma 7 |
| Base de datos | PostgreSQL (Neon) |
| Autenticación | NextAuth.js v5 |
| Gráficos | Recharts |
| Deploy | Vercel + Neon |

## Instalación

### Requisitos

- Node.js 18+
- Base de datos PostgreSQL (local o [Neon](https://neon.tech) gratis)

### Pasos

```bash
# 1. Clonar e instalar dependencias
git clone https://github.com/AlejoVallsCura/fintrac.git
cd fintrac
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Completar DATABASE_URL y NEXTAUTH_SECRET en .env
```

```bash
# 3. Crear las tablas
npm run db:push

# 4. Cargar datos de demo (opcional)
npm run db:seed

# 5. Iniciar servidor
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

## Estructura

```
src/
├── app/
│   ├── (auth)/           # Login y registro
│   └── (dashboard)/      # Dashboard y transacciones
├── components/
│   ├── charts/           # Gráficos Recharts
│   └── transactions/     # Formulario CRUD
└── lib/
    ├── auth.ts           # Configuración NextAuth
    ├── constants.ts      # Categorías y monedas
    └── prisma.ts         # Cliente Prisma
```

## Deploy

1. Subir a GitHub
2. Importar en [Vercel](https://vercel.com)
3. Agregar variables: `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`
4. Deploy automático en cada push

## Licencia

MIT
