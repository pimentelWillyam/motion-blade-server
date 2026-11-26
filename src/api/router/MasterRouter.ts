import * as express from 'express'
import { type Router } from 'express'
import type MasterController from '../controller/MasterController'
import { asyncHandler } from '../http/asyncHandler'

class MasterRouter {
  readonly routes: Router
  constructor (readonly masterController: MasterController) {
    this.routes = express.Router()
    this.routes.post('/masters', asyncHandler(masterController.create.bind(masterController)))
    this.routes.get('/masters', asyncHandler(masterController.getAll.bind(masterController)))
    this.routes.get('/masters/:login', asyncHandler(masterController.get.bind(masterController)))
    this.routes.patch('/masters/:login', asyncHandler(masterController.update.bind(masterController)))
    this.routes.delete('/masters/:login', asyncHandler(masterController.delete.bind(masterController)))

    // Backward compatibility
    this.routes.post('/master', asyncHandler(masterController.create.bind(masterController)))
    this.routes.get('/master', asyncHandler(masterController.getAll.bind(masterController)))
    this.routes.get('/master/:login', asyncHandler(masterController.get.bind(masterController)))
    this.routes.patch('/master/:login', asyncHandler(masterController.update.bind(masterController)))
    this.routes.delete('/master/:login', asyncHandler(masterController.delete.bind(masterController)))
  }
}

export default MasterRouter
