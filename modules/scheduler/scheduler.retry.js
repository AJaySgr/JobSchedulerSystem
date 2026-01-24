import RetryQueue from '../retry/retryQueue.model.js'
import { executeJob } from '../jobexecution/jobexecution.service.js'
import { acquireWorkerLease, renewWorkerLease } from '../../workers/worker.lease.js'
import { audit } from '../logs/log.service.js'

const BATCH_SIZE = 10

export async function processRetryQueue(workerId) {
    const lease = await acquireWorkerLease(workerId)
    if (!lease) return

    const now = new Date()

    const retries = await RetryQueue.find({
        status: 'PENDING',
        scheduledRetryAt: { $lte: now }
    })
        .sort({ scheduledRetryAt: 1 })
        .limit(BATCH_SIZE)

    for (const retry of retries) {
        // Renew lease to avoid expiration mid-loop
        await renewWorkerLease(workerId)

        const claimed = await RetryQueue.findOneAndUpdate(
            {
                _id: retry._id,
                status: 'PENDING'
            },
            {
                $set: {
                    status: 'PROCESSING',
                    lockedBy: workerId,
                    lockedAt: new Date()
                }
            },
            { new: true }
        )

        if (!claimed) continue // another worker won

        try {
            await audit({
                action: 'RETRY_EXECUTION_STARTED',
                jobId: claimed.jobId,
                executionId: claimed.executionId,
                meta: { attempt: claimed.attemptNumber }
            })

            /**
             * executeJob MUST be idempotent
             * Execution guard lives inside jobExecution.service
             */
            await executeJob({
                jobId: claimed.jobId,
                executionId: claimed.executionId,
                attempt: claimed.attemptNumber
            })

            // Mark retry consumed (do NOT delete blindly)
            await RetryQueue.updateOne(
                { _id: claimed._id },
                { $set: { status: 'DONE' } }
            )

            await audit({
                action: 'RETRY_EXECUTION_SUCCESS',
                jobId: claimed.jobId,
                executionId: claimed.executionId
            })

        } catch (err) {
            /**
             * Retry failure is handled centrally
             * This will enqueue next retry or DLQ
             */
            await RetryQueue.updateOne(
                { _id: claimed._id },
                { $set: { status: 'FAILED' } }
            )

            await audit({
                action: 'RETRY_EXECUTION_FAILED',
                jobId: claimed.jobId,
                executionId: claimed.executionId,
                meta: { error: err.message }
            })

            // DO NOT rethrow → scheduler must continue
        }
    }
}



/*
PENDING
  ↓ (scheduler)
PROCESSING
  ↓ success
DONE
  ↓ failure
FAILED → retry.service → PENDING | DEAD

*/