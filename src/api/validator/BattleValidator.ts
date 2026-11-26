export interface ValidationResult {
  valid: boolean
  message?: string
  details?: unknown
}

class BattleValidator {
  validateCreate (body: any): ValidationResult {
    if (body == null || typeof body !== 'object') return { valid: false, message: 'Body JSON é obrigatório' }
    if (typeof body.name !== 'string' || body.name.trim() === '') return { valid: false, message: 'Campo "name" é obrigatório' }
    return { valid: true }
  }

  validateUpdate (body: any): ValidationResult {
    if (body == null || typeof body !== 'object') return { valid: false, message: 'Body JSON é obrigatório' }
    const allowed = ['participantsNameList', 'map', 'turnInfo']
    const keys = Object.keys(body)
    if (keys.length === 0) return { valid: false, message: 'Informe ao menos um campo para atualização' }
    const invalid = keys.filter(k => !allowed.includes(k))
    if (invalid.length > 0) return { valid: false, message: 'Campos inválidos para atualização', details: { invalid } }
    if (body.participantsNameList !== undefined && !Array.isArray(body.participantsNameList)) return { valid: false, message: 'Campo "participantsNameList" deve ser array' }
    if (body.map !== undefined && !Array.isArray(body.map)) return { valid: false, message: 'Campo "map" deve ser array' }
    return { valid: true }
  }
}

export default BattleValidator
