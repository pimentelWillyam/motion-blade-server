export interface ValidationResult {
  valid: boolean
  message?: string
  details?: unknown
}

class UserValidator {
  validateCreate (body: any): ValidationResult {
    if (body == null || typeof body !== 'object') return { valid: false, message: 'Body JSON é obrigatório' }
    if (typeof body.login !== 'string' || body.login.trim() === '') return { valid: false, message: 'Campo "login" é obrigatório' }
    if (typeof body.password !== 'string' || body.password.length < 1) return { valid: false, message: 'Campo "password" é obrigatório' }
    return { valid: true }
  }

  validateUpdate (body: any): ValidationResult {
    if (body == null || typeof body !== 'object') return { valid: false, message: 'Body JSON é obrigatório' }
    const allowed = ['password', 'battleList', 'servantList']
    const keys = Object.keys(body)
    if (keys.length === 0) return { valid: false, message: 'Informe ao menos um campo para atualização' }
    const invalid = keys.filter(k => !allowed.includes(k))
    if (invalid.length > 0) return { valid: false, message: 'Campos inválidos para atualização', details: { invalid } }
    if (body.password !== undefined && (typeof body.password !== 'string' || body.password.length < 1)) return { valid: false, message: 'Campo "password" inválido' }
    return { valid: true }
  }
}

export default UserValidator
