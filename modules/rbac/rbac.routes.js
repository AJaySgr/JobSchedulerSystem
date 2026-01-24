import { Router } from 'express'
import * as controller from './rbac.controller.js'
import { checkAuth } from '../../middlewares/auth.middleware.js'
import { requirePermission } from '../../middlewares/rbac.middleware.js'

const router = Router()

router.get('/', checkAuth, requirePermission('RBAC:READ'), controller.listRoles)
router.post('/roles', checkAuth, requirePermission('RBAC:WRITE'), controller.createRole)
router.patch('/roles/:id', checkAuth, requirePermission('RBAC:WRITE'), controller.updateRole)
router.get('/permissions', checkAuth, requirePermission('RBAC:READ'), controller.listPermissions)

export default router


