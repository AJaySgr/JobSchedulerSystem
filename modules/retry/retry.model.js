import mongoose from 'mongoose'
const { Schema, model } = mongoose

const RetryQueueSchema = new Schema(
    {
        jobId: {
            type: Schema.Types.ObjectId,
            ref: 'Job',
            required: true,
            index: true
        },

        executionId: {
            type: Schema.Types.ObjectId,
            ref: 'JobExecution',
            required: true
        },

        attemptNumber: {
            type: Number,
            required: true
        },

        scheduledRetryAt: {
            type: Date,
            required: true,
            index: true
        },

        status: {
            type: String,
            enum: ['PENDING', 'PROCESSING', 'DEAD'],
            default: 'PENDING'
        }
    },
    { timestamps: true }
)
export const RetryQueue = model('RetryQueue', RetryQueueSchema)
