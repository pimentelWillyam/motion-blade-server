import * as express from 'express'
import { type Router } from 'express'
import type AuthController from '../controller/AuthController'
import { asyncHandler } from '../http/asyncHandler'

class AuthRouter {
  readonly routes: Router
  constructor (readonly authController: AuthController) {
    this.routes = express.Router()
    // Canonical RESTful endpoint
    this.routes.post('/auth/login', asyncHandler(authController.login.bind(authController)))
    // Backward compatibility
    this.routes.post('/auth', asyncHandler(authController.login.bind(authController)))
  }
}

export default AuthRouter
