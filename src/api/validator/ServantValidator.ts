export interface ValidationResult {
  valid: boolean
  message?: string
  details?: unknown
}

class ServantValidator {
  validateCreate (body: any): ValidationResult {
    if (body == null || typeof body !== 'object') return { valid: false, message: 'Body JSON é obrigatório' }
    if (typeof body.masterId !== 'string' || body.masterId.trim() === '') return { valid: false, message: 'Campo "masterId" é obrigatório' }
    if (typeof body.name !== 'string' || body.name.trim() === '') return { valid: false, message: 'Campo "name" é obrigatório' }
    const attrs = ['agility', 'technique', 'strength', 'fortitude']
    const hasAnyAttr = attrs.some(a => body[a] !== undefined)
    if (hasAnyAttr) {
      for (const a of attrs) {
        if (body[a] !== undefined && typeof body[a] !== 'number') return { valid: false, message: `Campo "${a}" deve ser numérico` }
      }
    } else {
      if (body.fatherProfession !== undefined && typeof body.fatherProfession !== 'string') return { valid: false, message: 'Campo "fatherProfession" inválido' }
      if (body.youthProfession !== undefined && typeof body.youthProfession !== 'string') return { valid: false, message: 'Campo "youthProfession" inválido' }
    }
    return { valid: true }
  }

  validateUpdate (body: any): ValidationResult {
    if (body == null || typeof body !== 'object') return { valid: false, message: 'Body JSON é obrigatório' }
    const allowed = ['agility', 'technique', 'strength', 'fortitude']
    const keys = Object.keys(body)
    if (keys.length === 0) return { valid: false, message: 'Informe ao menos um campo para atualização' }
    const invalid = keys.filter(k => !allowed.includes(k))
    if (invalid.length > 0) return { valid: false, message: 'Campos inválidos para atualização', details: { invalid } }
    for (const k of keys) {
      if (typeof body[k] !== 'number') return { valid: false, message: `Campo "${k}" deve ser numérico` }
    }
    return { valid: true }
  }
}

export default ServantValidator
