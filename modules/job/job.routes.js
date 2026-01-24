import { Router } from 'express'
import * as controller from './job.controller.js'
import { authMiddleware } from '../../middlewares/auth.middleware.js'
import { requirePermission } from '../../middlewares/rbac.middleware.js'
import { validatejob, createJobSchema, updateJobSchema } from './job.validation.js'

const router = Router()

router.post(
    '/',
    authMiddleware,
    requirePermission('JOB:CREATE'),
    validatejob(createJobSchema),
    controller.create
)

router.get(
    '/list',
    authMiddleware,
    requirePermission('JOB:READ'),
    controller.list
)

router.get(
    '/:id',
    authMiddleware,
    requirePermission('JOB:READ'),
    controller.getJob
)

router.put(
    '/:id',
    authMiddleware,
    requirePermission('JOB:UPDATE'),
    validatejob(updateJobSchema),
    controller.update
)

router.delete(
    '/:id',
    authMiddleware,
    requirePermission('JOB:DELETE'),
    controller.cancel
)

export default router
