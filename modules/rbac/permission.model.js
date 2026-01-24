import mongoose from 'mongoose'

const { Schema, model } = mongoose

const PermissionSchema = new Schema(
    {
        key: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            index: true
        },

        description: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: false,
        versionKey: false
    }
)

export const Permission = model('Permission', PermissionSchema)
