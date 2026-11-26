import { type Request, type Response } from 'express'

import type UserService from '../../service/UserService'
import type TokenManager from '../../helper/TokenManager'
import { ApiError } from '../error/ApiError'
import { getBaseUrl } from '../http/response'

class AuthController {
  constructor (readonly userService: UserService, readonly tokenManager: TokenManager) {}

  async login (req: Request, res: Response): Promise<Response> {
    const { login, password } = req.body ?? {}
    if (typeof login !== 'string' || login.trim() === '' || typeof password !== 'string' || password === '') {
      throw ApiError.badRequest('Campos "login" e "password" são obrigatórios')
    }

    const user = await this.userService.getByLogin(login)
    if (user == null || user.password !== password) {
      throw ApiError.unauthorized('Credenciais inválidas')
    }

    const token = this.tokenManager.generate(user.login)
    const baseUrl = getBaseUrl(req)
    return res.status(200).json({
      data: {
        tokenType: 'Bearer',
        accessToken: token,
        expiresIn: '12h',
        user: { login: user.login }
      },
      links: {
        self: { href: `${baseUrl}/api/auth/login`, method: 'POST' },
        user: { href: `${baseUrl}/api/users/${encodeURIComponent(user.login)}`, method: 'GET' }
      }
    })
  }
}

export default AuthController
