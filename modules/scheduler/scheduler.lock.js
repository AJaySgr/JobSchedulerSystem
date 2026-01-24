import { Log } from '../logs/log.model.js'
import { SchedulerLock } from './scheduler.lock.model.js'

const LOCK_TTL_MS = 10_000 // 10 seconds

/**
 * Acquire a distributed lock for a resource
 * @param {string} resource
 * @param {string} workerId
 * @returns {boolean} true if lock acquired, false otherwise
 */
export async function acquireLock(resource, workerId) {
    const now = new Date()
    const expiresAt = new Date(now.getTime() + LOCK_TTL_MS)

    try {
        const lock = await SchedulerLock.findOneAndUpdate(
            {
                resource,
                $or: [
                    { expiresAt: { $lte: now } }, // expired lock
                    { expiresAt: { $exists: false } } // no lock
                ]
            },
            {
                $set: {
                    lockedBy: workerId,
                    lockedAt: now,
                    expiresAt
                }
            },
            {
                upsert: true,
                new: true,
                setDefaultsOnInsert: true
            }
        )

        await Log.create({
            level: 'INFO',
            source: 'SchedulerLock',
            message: 'Lock acquired',
            meta: { resource, workerId, expiresAt }
        })

        // Only return true if this worker successfully owns the lock
        return lock.lockedBy === workerId
    } catch (err) {
        await Log.create({
            level: 'ERROR',
            source: 'SchedulerLock',
            message: 'Failed to acquire lock',
            meta: { resource, workerId, error: err.message }
        })

        // Handle duplicate key (race condition)
        if (err.code === 11000) return false

        throw err
    }
}

/**
 * Refresh lock TTL for heartbeat
 */
export async function refreshLock(resource, workerId) {
    const now = new Date()
    const newExpiresAt = new Date(now.getTime() + LOCK_TTL_MS)

    const lock = await SchedulerLock.findOneAndUpdate(
        { resource, lockedBy: workerId },
        { $set: { expiresAt: newExpiresAt, lockedAt: now } },
        { new: true }
    )

    if (lock) {
        await Log.create({
            level: 'INFO',
            source: 'SchedulerLock',
            message: 'Lock refreshed',
            meta: { resource, workerId, newExpiresAt }
        })
        return true
    }

    return false
}

/**
 * Release a lock explicitly
 */
export async function releaseLock(resource, workerId) {
    await SchedulerLock.deleteOne({ resource, lockedBy: workerId })

    await Log.create({
        level: 'INFO',
        source: 'SchedulerLock',
        message: 'Lock released',
        meta: { resource, workerId }
    })
}