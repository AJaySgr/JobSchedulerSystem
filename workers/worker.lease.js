import { leaseCache } from '../config/cache.js'
/**
 * Acquire a worker lease.
 * Ensures only one worker processes jobs/retries at a time.
 */
// export async function acquireWorkerLease(workerId) {
//     const key = `worker-lease:${workerId}`

//     // setIfNotExists pattern
//     const acquired = leaseCache.set(key, true, 15, leaseCache.prototype.setNX)

//     return acquired
//         ? { workerId, expiresAt: Date.now() + 15000 }
//         : null
// }

export async function acquireWorkerLease(workerId) {
    const token = crypto.randomUUID()
    const key = `worker-lease:${workerId}`

    const acquired = await leaseCache.set(
        key,
        token,
        'NX',
        'PX',
        15_000
    )

    return acquired ? { key, token } : null
}

/**
 * Renew lease (heartbeat)
 */
export function renewWorkerLease(workerId) {
    const key = `worker-lease:${workerId}`
    if (!leaseCache.has(key)) return false

    leaseCache.ttl(key, 15)
    return true
}

/**
 * Release lease manually (graceful shutdown)
 */
export function releaseWorkerLease(workerId) {
    const key = `worker-lease:${workerId}`
    leaseCache.del(key)
}

/**
 * Cleanup stale leases (optional safety)
 */
export function releaseStaleRetryLeases() {
    // node-cache auto-cleans expired entries
    return
}
