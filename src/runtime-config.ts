const host = process.env.HOST
if (typeof host !== 'string' || !host.trim()) throw new Error('HOST must be set')
export const HOST = host

export const PORT = Number(process.env.PORT)
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535')
}

if (process.env.TRUST_PROXY === undefined) {
  throw new Error('TRUST_PROXY must be set; use an empty value to disable proxy trust')
}
export const TRUST_PROXY = process.env.TRUST_PROXY.trim()

export const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX ?? 60)
export const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000)

if (!Number.isSafeInteger(RATE_LIMIT_MAX) || RATE_LIMIT_MAX < 1) {
  throw new Error('RATE_LIMIT_MAX must be a positive safe integer')
}
if (
  !Number.isInteger(RATE_LIMIT_WINDOW_MS) ||
  RATE_LIMIT_WINDOW_MS < 1 ||
  RATE_LIMIT_WINDOW_MS > 2_147_483_647
) {
  throw new Error('RATE_LIMIT_WINDOW_MS must be an integer between 1 and 2147483647')
}
