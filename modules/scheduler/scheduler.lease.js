import RetryQueue from '../retry/retryQueue.model.js'

const LEASE_TIMEOUT_MS = 60_000

export async function releaseStaleRetryLeases() {
  const expiry = new Date(Date.now() - LEASE_TIMEOUT_MS)

  await RetryQueue.updateMany(
    {
      status: 'PROCESSING',
      lockedAt: { $lt: expiry }
    },
    {
      $set: {
        status: 'PENDING',
        lockedBy: null,
        lockedAt: null
      }
    }
  )
}
