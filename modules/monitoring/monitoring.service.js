import { Job } from '../job/job.model.js'
import RetryQueue from '../retry/retryQueue.model.js'
import { JobExecution } from '../jobexecution/jobexecution.model.js'
import { SchedulerLock } from '../scheduler/scheduler.lock.model.js'

export async function systemHealth() {
    return {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        jobs: {
            total: await Job.countDocuments(),
            running: await JobExecution.countDocuments({ status: 'RUNNING' }),
            failed: await JobExecution.countDocuments({ status: 'FAILED' })
        }
    }
}

/**
 * Returns high-level system health metrics for monitoring
 */
export async function getSystemMetrics() {
    const [jobs, retryQueue, deadRetries, activeLocks] = await Promise.all([
        Job.find({}, 'status priority schedule nextRunAt').lean(),
        RetryQueue.find({ status: 'PENDING' }).lean(),
        RetryQueue.find({ status: 'DEAD' }).lean(),
        SchedulerLock ? SchedulerLock.countDocuments({ expiresAt: { $gt: new Date() } }) : 0
    ])

    const scheduledJobs = jobs.filter(j => j.status === 'SCHEDULED')
    const highPriorityPending = scheduledJobs.filter(j => j.priority === 'HIGH')
    const recurringJobs = jobs.filter(j => j.schedule?.type === 'RECURRING')

    return {
        process: {
            uptime: process.uptime(),
            memory: process.memoryUsage()
        },
        jobs: {
            total: jobs.length,
            scheduled: scheduledJobs.length,
            running: await JobExecution.countDocuments({ status: 'RUNNING' }),
            failed: await JobExecution.countDocuments({ status: 'FAILED' }),
            highPriorityPending: highPriorityPending.length,
            recurring: recurringJobs.length
        },
        retryQueue: {
            pending: retryQueue.length,
            dead: deadRetries.length
        },
        locks: {
            active: activeLocks
        },
        timestamp: new Date()
    }
}

export async function getWorkerMetrics() {
    if (!SchedulerLock) return []

    // Aggregate active locks by worker
    const activeLeases = await SchedulerLock.aggregate([
        { $match: { expiresAt: { $gt: new Date() } } },
        { $group: { _id: '$lockedBy', count: { $sum: 1 } } }
    ])

    return activeLeases.map(item => ({
        workerId: item._id,
        activeLocks: item.count
    }))
}
