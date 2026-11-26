import * as express from 'express'
import { type Router } from 'express'
import type UserController from '../controller/UserController'
import { asyncHandler } from '../http/asyncHandler'

class UserRouter {
  readonly routes: Router
  constructor (readonly userController: UserController) {
    this.routes = express.Router()
    // Canonical RESTful collection
    this.routes.post('/users', asyncHandler(userController.create.bind(userController)))
    this.routes.get('/users', asyncHandler(userController.getAll.bind(userController)))
    this.routes.get('/users/:login', asyncHandler(userController.get.bind(userController)))
    this.routes.patch('/users/:login', asyncHandler(userController.update.bind(userController)))
    this.routes.delete('/users/:login', asyncHandler(userController.delete.bind(userController)))

    // Backward compatibility
    this.routes.post('/user', asyncHandler(userController.create.bind(userController)))
    this.routes.get('/user', asyncHandler(userController.getAll.bind(userController)))
    this.routes.get('/user/:login', asyncHandler(userController.get.bind(userController)))
    this.routes.patch('/user/:login', asyncHandler(userController.update.bind(userController)))
    this.routes.delete('/user/:login', asyncHandler(userController.delete.bind(userController)))
  }
}

export default UserRouter
