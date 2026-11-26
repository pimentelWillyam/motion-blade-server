import { type NextFunction, type Request, type Response } from 'express'
import type TokenManager from '../../helper/TokenManager'
import { ApiError } from '../error/ApiError'

export interface AuthenticatedRequest extends Request {
  auth?: { id: string }
}

export const createAuthenticateMiddleware = (tokenManager: TokenManager) => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    const authorization = req.headers.authorization
    if (authorization == null || !authorization.startsWith('Bearer ')) {
      next(ApiError.unauthorized('Token Bearer ausente ou inválido'))
      return
    }

    const token = authorization.substring('Bearer '.length).trim()
    const payload = tokenManager.verify(token)
    if (payload == null) {
      next(ApiError.unauthorized('Token inválido ou expirado'))
      return
    }

    req.auth = payload
    next()
  }
}
