import mongoose from 'mongoose'

const { Schema, model } = mongoose

const JobExecutionSchema = new Schema(
    {
        jobId: {
            type: Schema.Types.ObjectId,
            ref: 'Job',
            index: true,
            required: true
        },

        runId: {
            type: String,
            unique: true,
            required: true
        },

        status: {
            type: String,
            enum: ['RUNNING', 'SUCCESS', 'FAILED', 'RETRYING'],
            index: true,
            required: true
        },

        attempt: {
            type: Number,
            required: true
        },

        startedAt: {
            type: Date,
            required: true
        },

        finishedAt: Date,
        durationMs: Number,

        error: {
            message: String,
            stack: String,
            code: String
        },

        workerId: String
    },
    {
        timestamps: false,
        versionKey: false
    }
)

export const JobExecution = model('JobExecution', JobExecutionSchema)
