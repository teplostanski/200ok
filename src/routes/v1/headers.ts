import type { IncomingHttpHeaders } from 'node:http'
import { trainCase } from 'change-case/keys'
import { type Request, Router } from 'express'
import pc from 'picocolors'
import { ROUTES } from '../../constants.js'
import { send } from '../../shared/send.js'

export const headersRouter = Router()

const isDisabledANSIColor = (req: Request) => {
  const noColor = req.headers['x-no-ansi-color']
  return Boolean(noColor !== 'true') && Boolean(noColor !== '1')
}

headersRouter.get(ROUTES.headers, (req, res) => {
  const headers = trainCase(req.headers) as IncomingHttpHeaders
  const hasColored = res.locals.undevice.isRawClient && isDisabledANSIColor(req)

  const text = Object.entries(headers)
    .map(([key, value]) => `${hasColored ? pc.blue(key) : key}:  ${value}`)
    .join(hasColored ? '\n' : '\n\n')

  send({ res, json: headers, text })
})
