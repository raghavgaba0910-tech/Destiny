import { PrismaClient } from '@prisma/client'

const TRANSIENT_ERROR_CODES = new Set(['P1001', 'P1002', 'P1008', 'P1017', 'P2024'])
const READ_OPERATIONS = new Set([
  'findFirst',
  'findFirstOrThrow',
  'findUnique',
  'findUniqueOrThrow',
  'findMany',
  'count',
  'aggregate',
  'groupBy',
])

function isTransientConnectionError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const code = 'code' in error && typeof error.code === 'string' ? error.code : ''
  if (TRANSIENT_ERROR_CODES.has(code)) return true
  const message =
    'message' in error && typeof error.message === 'string'
      ? error.message.toLowerCase()
      : ''
  return (
    message.includes('server has closed the connection') ||
    message.includes("can't reach database server") ||
    message.includes('connection pool') ||
    message.includes('econnreset') ||
    message.includes('etimedout') ||
    message.includes('socket hang up')
  )
}

function createPrismaClient() {
  const base = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

  return base.$extends({
    query: {
      $allModels: {
        async $allOperations({ operation, args, query }) {
          try {
            return await query(args)
          } catch (error) {
            if (READ_OPERATIONS.has(operation) && isTransientConnectionError(error)) {
              await new Promise((resolve) => setTimeout(resolve, 150))
              return await query(args)
            }
            throw error
          }
        },
      },
    },
  })
}

export type DestinyDbClient = ReturnType<typeof createPrismaClient>

const globalForPrisma = globalThis as unknown as { prisma?: DestinyDbClient }

export const db: DestinyDbClient = globalForPrisma.prisma ?? createPrismaClient()

// Always reuse the PrismaClient singleton across warm serverless invocations in production too.
globalForPrisma.prisma = db
