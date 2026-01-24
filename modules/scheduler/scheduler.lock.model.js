import mongoose from 'mongoose'

const { Schema, model } = mongoose

/**
 * SchedulerLock
 * Used for:
 *  - Distributed locks for scheduler & workers
 *  - Worker heartbeat / lease
 *  - Admin kill-switch
 */
const SchedulerLockSchema = new Schema(
    {
        resource: {
            type: String,
            required: true,
            unique: true, // each resource has one lock
        },
        lockedBy: {
            type: String, // workerId
            required: true,
        },
        lockedAt: {
            type: Date,
            required: true,
            default: Date.now,
        },
        expiresAt: {
            type: Date,
            required: true, // TTL for lock
            index: true,
        },
    },
    {
        timestamps: false, // createdAt / updatedAt not needed
    }
)

export const SchedulerLock = model('SchedulerLock', SchedulerLockSchema)

const fun = async () => {
    try {
        const lock = await SchedulerLock.create({
            resource: 'scheduler',
            lockedBy: 'worker-1',
            lockedAt: new Date(),
            expiresAt: new Date(Date.now() + 10000) // 10 seconds TTL
        })
        console.log(lock)
    } catch (error) {
        console.log(error)
    }

}

