export class ApiError extends Error {
  readonly statusCode: number
  readonly code: string
  readonly details?: unknown

  constructor (statusCode: number, code: string, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.code = code
    this.details = details
  }

  static badRequest (message = 'Requisição inválida', details?: unknown): ApiError {
    return new ApiError(400, 'BAD_REQUEST', message, details)
  }

  static unauthorized (message = 'Autenticação necessária'): ApiError {
    return new ApiError(401, 'UNAUTHORIZED', message)
  }

  static forbidden (message = 'Acesso negado'): ApiError {
    return new ApiError(403, 'FORBIDDEN', message)
  }

  static notFound (resource = 'Recurso', message?: string): ApiError {
    return new ApiError(404, 'NOT_FOUND', message ?? `${resource} não encontrado`)
  }

  static conflict (message = 'Conflito de estado do recurso', details?: unknown): ApiError {
    return new ApiError(409, 'CONFLICT', message, details)
  }

  static unprocessable (message = 'Entidade não processável', details?: unknown): ApiError {
    return new ApiError(422, 'UNPROCESSABLE_ENTITY', message, details)
  }

  static internal (message = 'Erro interno do servidor'): ApiError {
    return new ApiError(500, 'INTERNAL_SERVER_ERROR', message)
  }
}
