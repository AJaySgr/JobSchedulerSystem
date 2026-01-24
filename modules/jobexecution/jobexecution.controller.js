import * as repo from '../jobexecution/jobexecution.repository.js'
import { Job } from '../job/job.model.js'
import RetryQueue from '../retry/retryQueue.model.js'

import * as service from './jobexecution.service.js'

export async function listExecutionsByJob(req, res) {
    try {
        const executions = await service.listExecutionsByJob(
            req.user,
            req.params.jobId
        )
        res.json({ success: true, data: executions })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}

export async function getExecutionByRunId(req, res) {
    try {
        const execution = await service.getExecutionByRunId(
            req.user,
            req.params.runId
        )

        if (!execution) {
            return res.status(404).json({ error: 'Execution not found' })
        }

        res.json({ success: true, data: execution })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}

export async function listPendingRetries(req, res) {
    try {
        const retries = await service.listPendingRetries()
        res.json({ success: true, data: retries })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}

export async function forceRetry(req, res) {
    try {
        const result = await service.forceRetry(req.params.id)
        res.json({ success: true, data: result })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}
