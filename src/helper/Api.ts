import { type Express } from 'express'

import * as cors from 'cors'
import { json } from 'express'
import type ServantRouter from '../api/router/ServantRouter'
import type BattleRouter from '../api/router/BattleRouter'
import type MasterRouter from '../api/router/MasterRouter'
import type UserRouter from '../api/router/UserRouter'
import type AuthRouter from '../api/router/AuthRouter'
import { registerSwaggerDocs } from '../api/docs/swagger'
import { errorHandler } from '../api/middleware/errorHandler'
import { ApiError } from '../api/error/ApiError'

class Api {
  constructor (readonly server: Express, readonly servantRouter: ServantRouter, readonly battleRouter: BattleRouter, readonly masterRouter: MasterRouter, readonly userRouter: UserRouter, readonly authRouter: AuthRouter) {
    this.server.use(json())
    this.server.use(cors())
    registerSwaggerDocs(this.server)
    this.server.use('/api', servantRouter.routes)
    this.server.use('/api', battleRouter.routes)
    this.server.use('/api', masterRouter.routes)
    this.server.use('/api', userRouter.routes)
    this.server.use('/api', authRouter.routes)

    this.server.use((_req, _res, next) => {
      next(ApiError.notFound('Rota'))
    })
    this.server.use(errorHandler)
  }
}

export default Api
