import { Router } from 'express'
import { authMiddleware, checkAuth } from '../../middlewares/auth.middleware.js'
import { authorize, requirePermission } from '../../middlewares/rbac.middleware.js'
import * as controller from './user.controller.js'

const router = Router()

router.get('/list', checkAuth, requirePermission('user:read'), controller.listUsers)
router.get('/:id', checkAuth, controller.getUserById)

//creates the job
router.post(
    '/jobs',
    checkAuth,
    requirePermission('JOB:CREATE'),
)

router.get(
    '/',
    checkAuth,
    requirePermission('USER:MANAGE'),  // Admin permission
    controller.listUsers
)

// Get user by ID → Admin or self
router.get(
    '/:id',
    checkAuth,
    controller.getUserById  // inside controller, check if admin or self
)

// Update user → Admin only
router.patch(
    '/:id',
    checkAuth,
    requirePermission('USER:MANAGE'),
    controller.updateUser
)

// Deactivate user → Admin only
router.delete(
    '/:id',
    checkAuth,
    requirePermission('USER:MANAGE'),
    controller.deleteUser
)



router.post(
    '/kill-job/:jobId',
    checkAuth,
    requirePermission('USER:MANAGE'),
    controller.killJob
)

export default router
