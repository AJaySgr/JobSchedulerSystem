import { getSystemMetrics, getWorkerMetrics, systemHealth } from './monitoring.service.js'
import { requirePermission } from '../../middlewares/rbac.middleware.js'

/**
 * GET /api/monitoring/metrics
 * Admin-only system health endpoint
 */

export async function getSystemHealth(req, res) {
    try {
        // Actual logic
        const workers = await systemHealth()
        res.json({ workers })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

export async function fullMetrics(req, res) {
    try {
        // Actual logic
        const metrics = await getSystemMetrics()
        const workers = await getWorkerMetrics()
        res.json({ metrics, workers })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

export async function workerMetrics(req, res) {
    try {
        // Actual logic
        const workers = await getWorkerMetrics()
        res.json({ workers })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}
