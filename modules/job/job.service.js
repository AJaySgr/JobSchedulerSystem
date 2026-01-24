import * as repo from './job.repository.js'
import cronParser from 'cron-parser'
import { JOB_STATUS } from './job.constants.js'

export async function createJob(user, data) {
    return repo.createJob({
        ...data,
        ownerId: user.userId,
        nextRunAt: resolveNextRun(data.schedule)
    })
}

export async function listJobs(user) {
    const filter =
        user.role === 'ADMIN'
            ? {}
            : { ownerId: user.userId }

    return repo.findJobs(filter)
}
export async function getJobById(user, jobId) {
    const job = await repo.findJobById(jobId)

    // Check existence
    if (!job) {
        throw new NotFoundError('Job not found')
    }

    //Ownership / Admin check
    if (user.role !== 'ADMIN' && job.ownerId.toString() !== user.userId) {
        throw new ForbiddenError('Access denied')
    }

    return job
}

export async function updateJob(user, jobId, data) {
    const job = await repo.findJobById(jobId)
    authorize(user, job)

    return repo.findJobById(jobId)
}

export async function cancelJob(user, jobId) {
    const job = await repo.findJobById(jobId)
    authorize(user, job)

    return repo.updateJob(jobId, {
        status: JOB_STATUS.CANCELLED,
        isActive: false
    })
}

/* ---------- helpers ---------- */

function authorize(user, job) {
    if (!job) throw new Error('Job not found')

    if (
        user.role !== 'ADMIN' &&
        job.ownerId.toString() !== user.userId
    ) {
        throw new Error('Forbidden')
    }
}

function resolveNextRun(schedule) {
    if (schedule.type === 'IMMEDIATE') return new Date()
    if (schedule.type === 'ONE_TIME') return schedule.runAt
    if (schedule.type === 'RECURRING') return new Date() // worker computes next
}



/**
 * Calculate next run for recurring job
 */
export function rescheduleJob(job) {
    if (job.schedule.type !== 'RECURRING' || !job.schedule.cron) return

    try {
        const interval = cronParser.parseExpression(job.schedule.cron, { tz: job.schedule.timezone || 'UTC' })
        job.nextRunAt = interval.next().toDate()
        return job.save()
    } catch (err) {
        console.error('[Recurring Job Reschedule Error]', err)
    }
}
