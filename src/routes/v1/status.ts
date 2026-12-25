import { type Request, type Response, Router } from 'express'
import { getReasonPhrase, StatusCodes } from 'http-status-codes'
import { ROUTES } from '../../constants.js'
import { fahrenheitQuote, teapotArt } from '../../shared/constants.js'
import { send } from '../../shared/send.js'
import { getURL } from '../../url.js'

export const statusRouter = Router()

const supportedCodes = new Set<number>(
  Object.values(StatusCodes).filter((code): code is number => typeof code === 'number'),
)

const handleStatus = (req: Request, res: Response) => {
  const rawCode = req.params.code
  const codeParam = Number(rawCode)

  if (
    typeof rawCode !== 'string' ||
    !/^[1-5]\d{2}$/.test(rawCode) ||
    !supportedCodes.has(codeParam)
  ) {
    /*
    TODO: Где лучше оставить ссылку на коды???
    */

    const statusCodesLink = getURL(req, '/status-codes')

    const error =
      rawCode === undefined
        ? `Missing HTTP status code. Use /status/{code} with a supported three-digit HTTP status code.\n\nSee ${statusCodesLink}`
        : `Invalid HTTP status code: ${JSON.stringify(rawCode)}. Expected a supported three-digit HTTP status code.\n\nSee ${statusCodesLink}`

    res.set('X-See', statusCodesLink)
    send({ res, status: 400, json: { error }, text: error })
    return
  }

  const reasonPhrase = getReasonPhrase(codeParam)
  const easterEgg = codeParam === 418 ? teapotArt : codeParam === 451 ? fahrenheitQuote : ''

  res.set('X-See', `https://developer.mozilla.org/docs/Web/HTTP/Reference/Status/${codeParam}`)

  send({
    res,
    json: { code: codeParam, reason: reasonPhrase },
    text: `${codeParam} ${reasonPhrase}${easterEgg ? `\n\n${easterEgg}` : ''}`,
    status: Math.max(codeParam, 200),
  })
}

statusRouter.get([ROUTES.statusRoot, ROUTES.status], handleStatus)
statusRouter.post([ROUTES.statusRoot, ROUTES.status], handleStatus)
statusRouter.put([ROUTES.statusRoot, ROUTES.status], handleStatus)
statusRouter.patch([ROUTES.statusRoot, ROUTES.status], handleStatus)
statusRouter.delete([ROUTES.statusRoot, ROUTES.status], handleStatus)
