import { type Request, type Response } from 'express'

import type ServantValidator from '../validator/ServantValidator'
import type ServantService from '../../service/ServantService'
import { ApiError } from '../error/ApiError'
import { resourcePath, withCollectionLinks, withLinks } from '../http/response'

class ServantController {
  constructor (readonly servantService: ServantService, readonly servantValidator: ServantValidator) {}

  private toRepresentation (servant: any): Record<string, unknown> {
    const { ...data } = servant
    return data
  }

  private links (name: string): Record<string, { href: string; method?: string }> {
    return {
      update: { href: resourcePath('servants', name), method: 'PATCH' },
      delete: { href: resourcePath('servants', name), method: 'DELETE' }
    }
  }

  async create (req: Request, res: Response): Promise<Response> {
    const validation = this.servantValidator.validateCreate(req.body)
    if (!validation.valid) throw ApiError.badRequest(validation.message, validation.details)

    const hasAttributes = [req.body.agility, req.body.technique, req.body.strength, req.body.fortitude].every(v => typeof v === 'number')
    const servant = hasAttributes
      ? await this.servantService.create(req.body.masterId, req.body.name, 'soldado', 'soldado', true, { agility: req.body.agility, technique: req.body.technique, strength: req.body.strength, fortitude: req.body.fortitude })
      : await this.servantService.create(req.body.masterId, req.body.name, req.body.fatherProfession ?? 'soldado', req.body.youthProfession ?? 'soldado', false)

    const body = withLinks(req, 'servants', servant.name, this.toRepresentation(servant), this.links(servant.name))
    return res.status(201).location(resourcePath('servants', servant.name)).json(body)
  }

  async getAll (req: Request, res: Response): Promise<Response> {
    const masterId = typeof req.query.masterId === 'string' ? req.query.masterId : undefined
    const servantList = masterId != null
      ? await this.servantService.getAllByUser(masterId)
      : await this.servantService.getAll()
    const data = servantList.map(s => this.toRepresentation(s))
    return res.status(200).json(withCollectionLinks(req, 'servants', data))
  }

  async get (req: Request, res: Response): Promise<Response> {
    const servant = await this.servantService.get(req.params.name)
    if (servant == null) throw ApiError.notFound('Servo')
    return res.status(200).json(withLinks(req, 'servants', servant.name, this.toRepresentation(servant), this.links(servant.name)))
  }

  async update (req: Request, res: Response): Promise<Response> {
    const validation = this.servantValidator.validateUpdate(req.body)
    if (!validation.valid) throw ApiError.badRequest(validation.message, validation.details)

    const updated = await this.servantService.updateAttributes(req.params.name, req.body)
    if (updated == null) throw ApiError.notFound('Servo')
    return res.status(200).json(withLinks(req, 'servants', updated.name, this.toRepresentation(updated), this.links(updated.name)))
  }

  async delete (req: Request, res: Response): Promise<Response> {
    const deleted = await this.servantService.delete(req.params.name)
    if (deleted == null) throw ApiError.notFound('Servo')
    return res.status(204).send()
  }
}

export default ServantController
