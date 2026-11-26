import * as jsonwebtoken from 'jsonwebtoken'
import config from '../config'

export interface AuthPayload {
  id: string
}

class TokenManager {
  generate (id: string): string {
    return jsonwebtoken.sign({ id }, config.json.secret, { expiresIn: '12h' })
  }

  verify (token: string): AuthPayload | null {
    try {
      const payload = jsonwebtoken.verify(token, config.json.secret)
      if (typeof payload === 'object' && payload !== null && 'id' in payload && typeof payload.id === 'string') {
        return { id: payload.id }
      }
      return null
    } catch {
      return null
    }
  }

  isValid (token: string): boolean {
    return this.verify(token) !== null
  }
}

export default TokenManager
