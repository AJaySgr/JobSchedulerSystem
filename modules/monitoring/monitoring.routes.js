import express from 'express'
import * as controller from './monitoring.controller.js'
import { checkAuth } from '../../middlewares/auth.middleware.js'
import { requirePermission } from '../../middlewares/rbac.middleware.js'

const router = express.Router()

// System health snapshot
router.get(
    '/system',
    checkAuth,
    requirePermission('SYSTEM:MONITOR'),
    controller.getSystemHealth
)

// // Worker metrics
router.get(
    '/workers',
    checkAuth,
    requirePermission('SYSTEM:MONITOR'),
    controller.workerMetrics
)

// // Full metrics
router.get(
    '/full',
    checkAuth,
    requirePermission('SYSTEM:MONITOR'),
    controller.fullMetrics
)

export default router
