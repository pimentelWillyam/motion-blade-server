import { type Request, type Response } from 'express'

import type MasterValidator from '../validator/MasterValidator'
import type MasterService from '../../service/MasterService'
import { ApiError } from '../error/ApiError'
import { resourcePath, withCollectionLinks, withLinks } from '../http/response'

class MasterController {
  constructor (readonly masterService: MasterService, readonly masterValidator: MasterValidator) {}

  private toRepresentation (master: any): Record<string, unknown> {
    return {
      id: master.id,
      login: master.login,
      type: master.type,
      servantNameList: master.servantNameList ?? []
    }
  }

  private links (login: string): Record<string, { href: string; method?: string }> {
    return {
      update: { href: resourcePath('masters', login), method: 'PATCH' },
      delete: { href: resourcePath('masters', login), method: 'DELETE' }
    }
  }

  async create (req: Request, res: Response): Promise<Response> {
    const validation = this.masterValidator.validateCreate(req.body)
    if (!validation.valid) throw ApiError.badRequest(validation.message, validation.details)
    const master = await this.masterService.create(req.body.login, req.body.password, req.body.type)
    const body = withLinks(req, 'masters', master.login, this.toRepresentation(master), this.links(master.login))
    return res.status(201).location(resourcePath('masters', master.login)).json(body)
  }

  async getAll (req: Request, res: Response): Promise<Response> {
    const masterList = await this.masterService.getAll()
    return res.status(200).json(withCollectionLinks(req, 'masters', masterList.map(m => this.toRepresentation(m))))
  }

  async get (req: Request, res: Response): Promise<Response> {
    const master = await this.masterService.get(req.params.login)
    if (master == null) throw ApiError.notFound('Master')
    return res.status(200).json(withLinks(req, 'masters', master.login, this.toRepresentation(master), this.links(master.login)))
  }

  async update (req: Request, res: Response): Promise<Response> {
    const validation = this.masterValidator.validateUpdate(req.body)
    if (!validation.valid) throw ApiError.badRequest(validation.message, validation.details)
    const updated = await this.masterService.update(req.params.login, req.body)
    if (updated == null) throw ApiError.notFound('Master')
    return res.status(200).json(withLinks(req, 'masters', updated.login, this.toRepresentation(updated), this.links(updated.login)))
  }

  async delete (req: Request, res: Response): Promise<Response> {
    const deleted = await this.masterService.delete(req.params.login)
    if (deleted == null) throw ApiError.notFound('Master')
    return res.status(204).send()
  }
}

export default MasterController
