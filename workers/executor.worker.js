async function executeJob(job, runId) {
    const start = Date.now()

    try {
        await jobHandlers[job.type](job.payload)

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

        await rescheduleJob(job)

    } catch (error) {
        await handleFailure(job, runId, error)
    }
}
