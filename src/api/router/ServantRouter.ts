import * as express from 'express'
import { type Router, type Request, type Response, type NextFunction } from 'express'
import type ServantController from '../controller/ServantController'
import { asyncHandler } from '../http/asyncHandler'

class ServantRouter {
  readonly routes: Router
  constructor (readonly servantController: ServantController) {
    this.routes = express.Router()
    this.routes.post('/servants', asyncHandler(servantController.create.bind(servantController)))
    this.routes.get('/servants', asyncHandler(servantController.getAll.bind(servantController)))
    this.routes.get('/servants/:name', asyncHandler(servantController.get.bind(servantController)))
    this.routes.patch('/servants/:name', asyncHandler(servantController.update.bind(servantController)))
    this.routes.delete('/servants/:name', asyncHandler(servantController.delete.bind(servantController)))

    // Backward compatibility
    this.routes.post('/servant', asyncHandler(servantController.create.bind(servantController)))
    this.routes.get('/servant', asyncHandler(servantController.getAll.bind(servantController)))
    this.routes.get('/servants/:login', (req: Request, res: Response, next: NextFunction) => {
      // Legacy: /api/servants/:login listed servants by user; map to query form.
      req.query.masterId = req.params.login
      Promise.resolve(servantController.getAll(req, res)).catch(next)
    })
    this.routes.get('/servant/:name', asyncHandler(servantController.get.bind(servantController)))
    this.routes.patch('/servant/:name', asyncHandler(servantController.update.bind(servantController)))
    this.routes.delete('/servant/:name', asyncHandler(servantController.delete.bind(servantController)))
  }
}

export default ServantRouter
