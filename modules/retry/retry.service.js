import mongoose from 'mongoose'
import { executeJob } from '../jobexecution/jobexecution.service.js'
import RetryQueue from './retryQueue.model.js'
import { computeBackoff } from '../../utils/backoff.js'
import { audit } from '../logs/log.service.js'
import { JobExecution } from '../jobexecution/jobexecution.model.js'
/**
 * Handles job execution failure
 * - Decides retry vs permanent failure
 * - Applies backoff strategy
 * - Enqueues retry durably
 * - Transaction-safe
 */
export async function handleFailure(job, runId, error) {
    const session = await mongoose.startSession()
    session.startTransaction()

    try {
        const execution = await JobExecution
            .findOne({ runId })
            .session(session)
            .exec();

        if (!execution) {
            throw new Error(`JobExecution not found for runId=${runId}`)
        }

        const nextAttempt = execution.attempt + 1

        /**
         * Retry exhausted → permanent failure
         */
        if (nextAttempt > job.retryPolicy.maxRetries) {
            await JobExecution.updateOne(
                { runId },
                {
                    $set: {
                        status: 'FAILED',
                        finishedAt: new Date(),
                        error: {
                            message: error.message,
                            stack: error.stack
                        }
                    }
                },
                { session }
            )

            await audit({
                action: 'JOB_FAILED_PERMANENTLY',
                jobId: job._id,
                executionId: execution._id,
                meta: {
                    attempts: execution.attemptNumber,
                    reason: error.message
                }
            })

            await session.commitTransaction()
            return
        }

        /**
         * Compute backoff & retry time
         */
        const delayMs = computeBackoff(job.retryPolicy, nextAttempt)
        const scheduledRetryAt = new Date(Date.now() + delayMs)

        /**
         * Mark execution retrying
         */
        await JobExecution.updateOne(
            { runId },
            {
                $set: {
                    status: 'RETRYING',
                    error: { message: error.message }
                }
            },
            { session }
        )

        /**
         * Enqueue retry (durable)
         */
        await RetryQueue.create(
            [{
                jobId: job._id,
                executionId: execution._id,
                attemptNumber: nextAttempt,
                scheduledRetryAt,
                status: 'PENDING'
            }],
            { session }
        )

        await audit({
            action: 'JOB_RETRY_SCHEDULED',
            jobId: job._id,
            executionId: execution._id,
            meta: {
                attempt: nextAttempt,
                scheduledRetryAt,
                delayMs
            }
        })

        await session.commitTransaction()
    } catch (err) {
        await session.abortTransaction()
        throw err
    } finally {
        session.endSession()
    }
}
