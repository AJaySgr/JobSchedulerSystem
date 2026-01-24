import { Router } from 'express'
import * as controller from './auth.controller.js'
import { checkAuth, authMiddleware } from '../../middlewares/auth.middleware.js'


const router = Router()

router.post('/register', controller.register)
router.post('/login', controller.login)
router.post('/logout', checkAuth, controller.logout)

export default router
