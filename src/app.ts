import { fileURLToPath } from 'node:url'
import cors from 'cors'
import express from 'express'
import { undevice } from 'undevice/express'
import { ROOT_API_PATHS, ROUTES } from './constants.js'
import { apiError, apiNotFound } from './middleware/api-error.js'
import { documentation } from './middleware/documentation.js'
import { requestRateLimit } from './middleware/rate-limit.js'
import { responseFormat } from './middleware/response-format.js'
import { healthRouter } from './routes/health.js'
import { v1Router } from './routes/v1/index.js'
import { TRUST_PROXY } from './runtime-config.js'

export const app = express()

export const undeviceMiddleware = undevice({
  isRawClient: ['curl', 'wget', 'httpie'],
})

app.disable('x-powered-by')

app.set('trust proxy', TRUST_PROXY || false)

app.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  res.set('X-Content-Type-Options', 'nosniff')
  res.set('Referrer-Policy', 'no-referrer')
  res.set('Date', new Date().toLocaleString())
  res.set('Timestamp', `${Date.now()}`)
  res.set('X-GLHF', 'teplostanski coded this')
  next()
})

app.all([ROUTES.headers, `${ROUTES.apiV1}${ROUTES.headers}`], (_req, res, next) => {
  res.removeHeader('x-glhf')
  next()
})

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: false,
    exposedHeaders: ['Retry-After', 'RateLimit', 'RateLimit-Policy', 'X-See', 'Timestamp'],
    preflightContinue: true,
  }),
)

app.use(responseFormat, requestRateLimit)
app.use((req, res, next) => {
  if (
    req.method === 'OPTIONS' &&
    req.headers.origin &&
    req.headers['access-control-request-method']
  ) {
    res.status(204).end()
    return
  }
  next()
})
app.use(undeviceMiddleware)

app.use(healthRouter)
app.use(ROUTES.health, responseFormat, apiNotFound, apiError)
app.use(ROUTES.apiV1, v1Router)
app.use((req, res, next) => {
  const root = `/${req.path.split('/')[1]?.toLowerCase()}`
  if (ROOT_API_PATHS.some(path => path === root)) {
    v1Router(req, res, next)
    return
  }
  next()
})

const docsDirectory = fileURLToPath(new URL('../dist/docs/', import.meta.url))
app.use(documentation(docsDirectory))
app.use(express.static(docsDirectory, { cacheControl: false }))

app.use(responseFormat)
app.use(apiNotFound)
app.use(apiError)
