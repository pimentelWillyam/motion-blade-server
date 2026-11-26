import { type Request, type Response } from 'express'

import type BattleValidator from '../validator/BattleValidator'
import type BattleService from '../../service/BattleService'
import { ApiError } from '../error/ApiError'
import { resourcePath, withCollectionLinks, withLinks } from '../http/response'

class BattleController {
  constructor (readonly battleService: BattleService, readonly battleValidator: BattleValidator) {}

  private toRepresentation (battle: any): Record<string, unknown> {
    return { ...battle }
  }

  private links (name: string): Record<string, { href: string; method?: string }> {
    return {
      update: { href: resourcePath('battles', name), method: 'PATCH' },
      delete: { href: resourcePath('battles', name), method: 'DELETE' }
    }
  }

  async create (req: Request, res: Response): Promise<Response> {
    const validation = this.battleValidator.validateCreate(req.body)
    if (!validation.valid) throw ApiError.badRequest(validation.message, validation.details)
    const battle = await this.battleService.create(req.body.name)
    const body = withLinks(req, 'battles', battle.name, this.toRepresentation(battle), this.links(battle.name))
    return res.status(201).location(resourcePath('battles', battle.name)).json(body)
  }

  async getAll (req: Request, res: Response): Promise<Response> {
    const battleList = await this.battleService.getAll()
    return res.status(200).json(withCollectionLinks(req, 'battles', battleList.map(b => this.toRepresentation(b))))
  }

  async get (req: Request, res: Response): Promise<Response> {
    const battle = await this.battleService.get(req.params.name)
    if (battle == null) throw ApiError.notFound('Batalha')
    return res.status(200).json(withLinks(req, 'battles', battle.name, this.toRepresentation(battle), this.links(battle.name)))
  }

  async update (req: Request, res: Response): Promise<Response> {
    const validation = this.battleValidator.validateUpdate(req.body)
    if (!validation.valid) throw ApiError.badRequest(validation.message, validation.details)
    const updated = await this.battleService.update(req.params.name, req.body)
    if (updated == null) throw ApiError.notFound('Batalha')
    return res.status(200).json(withLinks(req, 'battles', updated.name, this.toRepresentation(updated), this.links(updated.name)))
  }

  async delete (req: Request, res: Response): Promise<Response> {
    const deleted = await this.battleService.delete(req.params.name)
    if (deleted == null) throw ApiError.notFound('Batalha')
    return res.status(204).send()
  }
}

export default BattleController
