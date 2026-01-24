import cron from 'node-cron'
import mongoose from 'mongoose'
import { Job } from '../job/job.model.js'
import { JobExecution } from '../jobexecution/jobexecution.model.js'
import { acquireLock, releaseLock } from './scheduler.lock.js'
import { generateRunId, executeJob } from '../jobexecution/jobexecution.service.js'
import { processRetryQueue } from './scheduler.retry.js'
import { releaseStaleRetryLeases } from './scheduler.lease.js'
import { CronExpressionParser } from 'cron-parser';





const WORKER_ID = `worker-${process.pid}`
const MAX_JOB_BATCH = 5

/* ----------------------------------
   PRIMARY JOB SCHEDULER
----------------------------------- */
// Retry wrapper for transient transaction errors
async function withTransactionRetry(fn, maxRetries = 3) {
    let attempt = 0
    while (attempt < maxRetries) {
        const session = await mongoose.startSession()
        try {
            session.startTransaction()
            const result = await fn(session)
            await session.commitTransaction()
            return result
        } catch (err) {
            if (session.inTransaction()) await session.abortTransaction()

            if (
                err.errorLabels?.includes('TransientTransactionError') &&
                attempt < maxRetries - 1
            ) {
                attempt++
                console.warn(`[Scheduler] Transaction conflict, retrying ${attempt}...`)
                continue
            }
            throw err
        } finally {
            session.endSession()
        }
    }
}

// Production-safe scheduler tick
export async function runSchedulerTick() {
    if (!acquireLock('scheduler', WORKER_ID)) return

    try {
        await withTransactionRetry(async (session) => {
            // Atomic job pickup
            const job = await Job.findOneAndUpdate(
                {
                    status: 'SCHEDULED',
                    isActive: true,
                    nextRunAt: { $lte: new Date() }
                },
                {
                    $set: { status: 'RUNNING', lastRunAt: new Date() }
                },
                {
                    sort: { priority: -1, nextRunAt: 1 },
                    new: true,
                    session
                }
            )

            if (!job) return

            // Create JobExecution inside transaction
            const runId = generateRunId(job._id)
            await JobExecution.create(
                [
                    {
                        jobId: job._id,
                        runId,
                        status: 'RUNNING',
                        attempt: 1,
                        startedAt: new Date(),
                        workerId: WORKER_ID
                    }
                ],
                { session }
            )

            // Execute job asynchronously outside transaction
            setImmediate(() => executeJob(job, runId))
        })

        // Reschedule recurring jobs safely outside transaction
        const recurringJobs = await Job.find({
            'schedule.type': 'RECURRING',
            'schedule.cron': { $exists: true },
            isActive: true,
            nextRunAt: { $lte: new Date() }
        })

        for (const job of recurringJobs) {
            const nextRun = getNextCronRun(job.schedule.cron, job.schedule.timezone)
            if (nextRun) {
                await Job.updateOne(
                    { _id: job._id },
                    { $set: { nextRunAt: nextRun, status: 'SCHEDULED' } }
                )
            }
        }
    } catch (err) {
        console.error('[Scheduler Tick Error]', err)
    } finally {
        releaseLock('scheduler', WORKER_ID)
    }
}





/* ----------------------------------
   BOOTSTRAP ALL SCHEDULERS
----------------------------------- */
export function startScheduler() {

    // 1️ Job scheduler (every second)
    cron.schedule('* * * * * *', async () => {
        await runSchedulerTick()
    })

    // 2️ Retry scheduler (every 5 seconds)
    cron.schedule('*/5 * * * * *', async () => {
        await processRetryQueue(WORKER_ID)
    })

    // 3️ Worker lease cleanup (every minute)
    cron.schedule('* * * * *', async () => {
        await releaseStaleRetryLeases()
    })
}

/* ----------------------------------
   RECURRING JOB HELPER
function getNextCronRun(cronExpression, tz = 'UTC') {
    try {
        const interval = CronExpressionParser.parse(cronExpression, {
            tz,
        });

        return interval.next().toDate();
    } catch (err) {
        console.error('[Cron Parser Error]', err);
        return null;
    }
}


/*
startScheduler()
   │
   ├── runSchedulerTick() ──► JobExecution ──► executeJob
   │
   ├── processRetryQueue() ──► retry execution
   │
   └── releaseStaleRetryLeases()

*/
