import express from 'express'
import * as controller from './jobexecution.controller.js'
import { authMiddleware, checkAuth } from '../../middlewares/auth.middleware.js'
import { requirePermission } from '../../middlewares/rbac.middleware.js'

const router = express.Router()
// List executions of a job
router.get(
    '/job/:jobId',
    checkAuth,
    controller.listExecutionsByJob
)

// Get execution by runId
router.get(
    '/run/:runId',
    checkAuth,
    controller.getExecutionByRunId
)

// Retry queue (admin)
router.get(
    '/retry-queue',
    checkAuth,
    requirePermission('SYSTEM:MONITOR'),
    controller.listPendingRetries
)

// Force retry (admin)
router.post(
    '/retry-queue/:id/retry',
    checkAuth,
    requirePermission('SYSTEM:MONITOR'),
    controller.forceRetry
)

export default router