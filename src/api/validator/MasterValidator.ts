export interface ValidationResult {
  valid: boolean
  message?: string
  details?: unknown
}

class MasterValidator {
  validateCreate (body: any): ValidationResult {
    if (body == null || typeof body !== 'object') return { valid: false, message: 'Body JSON é obrigatório' }
    if (typeof body.login !== 'string' || body.login.trim() === '') return { valid: false, message: 'Campo "login" é obrigatório' }
    if (typeof body.password !== 'string' || body.password.length < 1) return { valid: false, message: 'Campo "password" é obrigatório' }
    if (typeof body.type !== 'string' || body.type.trim() === '') return { valid: false, message: 'Campo "type" é obrigatório' }
    return { valid: true }
  }

  validateUpdate (body: any): ValidationResult {
    if (body == null || typeof body !== 'object') return { valid: false, message: 'Body JSON é obrigatório' }
    const allowed = ['password', 'type', 'servantNameList']
    const keys = Object.keys(body)
    if (keys.length === 0) return { valid: false, message: 'Informe ao menos um campo para atualização' }
    const invalid = keys.filter(k => !allowed.includes(k))
    if (invalid.length > 0) return { valid: false, message: 'Campos inválidos para atualização', details: { invalid } }
    if (body.password !== undefined && (typeof body.password !== 'string' || body.password.length < 1)) return { valid: false, message: 'Campo "password" inválido' }
    if (body.type !== undefined && typeof body.type !== 'string') return { valid: false, message: 'Campo "type" inválido' }
    if (body.servantNameList !== undefined && !Array.isArray(body.servantNameList)) return { valid: false, message: 'Campo "servantNameList" deve ser array' }
    return { valid: true }
  }
}

export default MasterValidator
