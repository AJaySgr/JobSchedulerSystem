import mongoose from 'mongoose'

const { Schema, model } = mongoose

const RoleSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            index: true
        },

        permissions: [
            {
                type: String,
                required: true
            }
        ],

        isSystemRole: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: false,
        versionKey: false
    }
)


// Prevent system role mutation
RoleSchema.pre('save', function (next) {
    if (this.isSystemRole && this.isModified('permissions')) {
        return next(new Error('System roles cannot be modified'))
    }
    next()
})

// Permission helper
RoleSchema.methods.hasPermission = function (permission) {
    return this.permissions.includes(permission)
}

export const Role = model('Role', RoleSchema)
