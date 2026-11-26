import { type Request, type Response } from 'express'

import type UserValidator from '../validator/UserValidator'
import type UserService from '../../service/UserService'
import { ApiError } from '../error/ApiError'
import { resourcePath, withCollectionLinks, withLinks } from '../http/response'

class UserController {
  constructor (readonly userService: UserService, readonly userValidator: UserValidator) {}

  private toRepresentation (user: any): Record<string, unknown> {
    return {
      id: user.id,
      login: user.login,
      servantList: user.servantList ?? [],
      battleList: user.battleList ?? []
    }
  }

  private userLinks (login: string): Record<string, { href: string; method?: string }> {
    return {
      update: { href: resourcePath('users', login), method: 'PATCH' },
      delete: { href: resourcePath('users', login), method: 'DELETE' }
    }
  }

  async create (req: Request, res: Response): Promise<Response> {
    const validation = this.userValidator.validateCreate(req.body)
    if (!validation.valid) throw ApiError.badRequest(validation.message, validation.details)

    const user = await this.userService.create(req.body.login, req.body.password)
    const body = withLinks(req, 'users', user.login, this.toRepresentation(user), this.userLinks(user.login))
    return res.status(201).location(resourcePath('users', user.login)).json(body)
  }

  async getAll (req: Request, res: Response): Promise<Response> {
    const userList = await this.userService.getAll()
    const data = userList.map(u => this.toRepresentation(u))
    return res.status(200).json(withCollectionLinks(req, 'users', data))
  }

  async get (req: Request, res: Response): Promise<Response> {
    const user = await this.userService.get(req.params.login)
    if (user == null) throw ApiError.notFound('Usuário')
    return res.status(200).json(withLinks(req, 'users', user.login, this.toRepresentation(user), this.userLinks(user.login)))
  }

  async update (req: Request, res: Response): Promise<Response> {
    const validation = this.userValidator.validateUpdate(req.body)
    if (!validation.valid) throw ApiError.badRequest(validation.message, validation.details)

    const updated = await this.userService.update(req.params.login, req.body)
    if (updated == null) throw ApiError.notFound('Usuário')
    return res.status(200).json(withLinks(req, 'users', updated.login, this.toRepresentation(updated), this.userLinks(updated.login)))
  }

  async delete (req: Request, res: Response): Promise<Response> {
    const deleted = await this.userService.delete(req.params.login)
    if (deleted == null) throw ApiError.notFound('Usuário')
    return res.status(204).send()
  }
}

export default UserController
