import { type NextFunction, type Request, type Response } from 'express'
import { ApiError } from '../error/ApiError'

export interface ApiErrorBody {
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction): Response<ApiErrorBody> => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {})
      }
    })
  }

  console.error(err)
  return res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Erro interno do servidor'
    }
  })
}
