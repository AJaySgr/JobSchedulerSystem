import { JobExecution } from './jobexecution.model.js'


export function createExecution(data, session) {
    return JobExecution.create([data], { session })
}

export function updateExecution(id, data) {
    return JobExecution.updateOne({ _id: id }, { $set: data })
}

export function findByJobId(jobId) {
    return JobExecution.find({ jobId })
        .sort({ startedAt: -1 })
        .lean()
}

export function findByRunId(runId) {
    return JobExecution.findOne({ runId }).lean()
}


export function findjob(jobId) {
    return JobExecution.findOne({ jobId })
}

export async function releaseJobLocks(jobId) {
    await JobExecution.updateMany(
        { jobId: jobId, status: 'RUNNING' },
        { $set: { status: 'FAILED' } } // Remove workerId if you want
    )
}

/**
 * Mark all executions of a job as DEAD
 */
export async function markJobDead(jobId) {
    await JobExecution.updateMany(
        { jobId: jobId },
        {
            $set: {
                status: 'DEAD',
                finishedAt: new Date()
            }
        }
    )
}