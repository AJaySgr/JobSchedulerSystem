import mongoose from 'mongoose'
import { JobExecution } from '../jobexecution/jobexecution.model.js'

const { Schema, model } = mongoose

const UserSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            index: true
        },

        passwordHash: {
            type: String,
            required: true,
            select: false
        },

        role: {
            type: String,
            enum: ['USER', 'ADMIN'],
            default: 'USER'
        },

        isActive: {
            type: Boolean,
            default: true
        },

        lastLoginAt: Date
    },
    { timestamps: true }
)

export const User = model('User', UserSchema)






