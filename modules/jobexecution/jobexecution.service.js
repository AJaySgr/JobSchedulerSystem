import { JobExecution } from './jobexecution.model.js'
import { rescheduleJob } from '../job/job.service.js'
import { handleFailure } from '../retry/retry.service.js'
import { Log } from '../logs/log.model.js'
import crypto from 'crypto'

export function generateRunId(jobId) {
    return `${jobId}-${crypto.randomUUID()}`
}

const WORKER_ID = `worker-${process.pid}`

export async function executeJob(job, runId) {
    const start = Date.now()

    //  Exactly-once guard
    const execution = await JobExecution.findOneAndUpdate(
        {
            runId,
            status: { $in: ['RUNNING', 'RETRYING'] }
        },
        {
            $set: { workerId: WORKER_ID }
        },
        { new: true }
    )

    if (!execution) {
        // Already processed or invalid state
        return
    }

    try {
        // Execute handler with timeout guard
        await Promise.race([
            jobHandlers[job.type](job.payload),
            timeout(job.timeoutMs || 30000)
        ])

        //  Mark success
        await JobExecution.updateOne(
            { runId },
            {
                $set: {
                    status: 'SUCCESS',
                    finishedAt: new Date(),
                    durationMs: Date.now() - start
                }
            }
        )

        // Recurring reschedule
        await rescheduleJob(job)

        // 5️ Audit log
        await Log.create({
            level: 'INFO',
            source: 'JOB_EXECUTION',
            message: 'Job executed successfully',
            meta: {
                jobId: job._id,
                runId,
                workerId: WORKER_ID
            }
        })

    } catch (error) {
        await handleFailure(job, runId, error)
    }
}

/**
 * Timeout helper
 */
function timeout(ms) {
    return new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Job execution timeout')), ms)
    )
}
import * as repo from './jobexecution.repository.js'
import { Job } from '../job/job.model.js'
import RetryQueue from '../retry/retryQueue.model.js'

export async function listExecutionsByJob(user, jobId) {
    const job = await Job.findById(jobId)
    if (!job) throw new Error('Job not found')

    // Owner or admin
    if (user.role !== 'ADMIN' && job.ownerId.toString() !== user.userId) {
        throw new Error('Forbidden')
    }

    return repo.findByJobId(jobId)
}

export async function getExecutionByRunId(user, runId) {
    const execution = await repo.findByRunId(runId)
    if (!execution) return null

    const job = await Job.findById(execution.jobId)

    if (user.role !== 'ADMIN' && job.ownerId.toString() !== user.userId) {
        throw new Error('Forbidden')
    }

    return execution
}

export async function listPendingRetries() {
    return RetryQueue.find({ status: 'PENDING' }).lean()
}

export async function forceRetry(retryId) {
    const retry = await RetryQueue.findById(retryId)
    if (!retry) throw new Error('Retry entry not found')

    retry.status = 'PENDING'
    retry.scheduledRetryAt = new Date()
    await retry.save()

    return { message: 'Retry scheduled' }
}
