import { Router } from 'express'
import authRoutes from '../modules/auth/auth.routes.js'
import userRoutes from '../modules/user/user.routes.js'
import rbacRoutes from '../modules/rbac/rbac.routes.js'
import jobRoutes from '../modules/job/job.routes.js'
import jobExecution from '../modules/jobexecution/jobexecution.routes.js'
import monitoringRoutes from '../modules/monitoring/monitoring.routes.js'


const router = Router()

router.use('/auth', authRoutes)
router.use('/users', userRoutes)
router.use('/roles', rbacRoutes)
router.use('/jobs', jobRoutes)
router.use('/job-execution', jobExecution)
router.use('/monitoring', monitoringRoutes)

export default router
