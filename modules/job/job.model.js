import mongoose from 'mongoose'
import {
    JOB_STATUS,
    SCHEDULE_TYPE,
    RETRY_STRATEGY,
    PRIORITY
} from './job.constants.js'

const { Schema, model } = mongoose

const JobSchema = new Schema(
    {
        name: { type: String, required: true, trim: true },

        type: {
            type: String,
            required: true,
            index: true
        },

        payload: {
            type: Schema.Types.Mixed,
            default: {}
        },

        schedule: {
            type: {
                type: String,
                enum: Object.values(SCHEDULE_TYPE),
                required: true
            },
            runAt: Date,
            cron: String,
            timezone: { type: String, default: 'UTC' }
        },

        status: {
            type: String,
            enum: Object.values(JOB_STATUS),
            default: JOB_STATUS.SCHEDULED,
            index: true
        },

        retryPolicy: {
            maxRetries: { type: Number, default: 3 },
            strategy: {
                type: String,
                enum: Object.values(RETRY_STRATEGY),
                default: RETRY_STRATEGY.EXPONENTIAL
            },
            delayMs: { type: Number, default: 1000 }
        },

        priority: {
            type: String,
            enum: Object.values(PRIORITY),
            default: PRIORITY.MEDIUM
        },

        nextRunAt: { type: Date, index: true },
        lastRunAt: Date,

        ownerId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },

        isActive: { type: Boolean, default: true }
    },
    { timestamps: true }
)

export const Job = model('Job', JobSchema)
