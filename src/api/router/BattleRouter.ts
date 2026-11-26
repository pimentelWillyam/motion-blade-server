import * as express from 'express'
import { type Router } from 'express'
import type BattleController from '../controller/BattleController'
import { asyncHandler } from '../http/asyncHandler'

class BattleRouter {
  readonly routes: Router
  constructor (readonly battleController: BattleController) {
    this.routes = express.Router()
    this.routes.post('/battles', asyncHandler(battleController.create.bind(battleController)))
    this.routes.get('/battles', asyncHandler(battleController.getAll.bind(battleController)))
    this.routes.get('/battles/:name', asyncHandler(battleController.get.bind(battleController)))
    this.routes.patch('/battles/:name', asyncHandler(battleController.update.bind(battleController)))
    this.routes.delete('/battles/:name', asyncHandler(battleController.delete.bind(battleController)))

    // Backward compatibility
    this.routes.post('/battle', asyncHandler(battleController.create.bind(battleController)))
    this.routes.get('/battle', asyncHandler(battleController.getAll.bind(battleController)))
    this.routes.get('/battle/:name', asyncHandler(battleController.get.bind(battleController)))
    this.routes.patch('/battle/:name', asyncHandler(battleController.update.bind(battleController)))
    this.routes.delete('/battle/:name', asyncHandler(battleController.delete.bind(battleController)))
  }
}

export default BattleRouter
