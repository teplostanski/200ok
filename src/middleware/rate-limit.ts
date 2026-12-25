import { rateLimit } from 'express-rate-limit'
import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS } from '../runtime-config.js'
import { send } from '../shared/send.js'

export const requestRateLimit = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  limit: RATE_LIMIT_MAX,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, res) => {
    const error = 'Too many requests. Try again later.'
    send({ res, status: 429, json: { error }, text: error })
  },
})
