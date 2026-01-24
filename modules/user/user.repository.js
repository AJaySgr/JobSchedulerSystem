import { User } from './user.model.js'

export const userRepository = {
    createUser(data) {
        return User.create(data)
    },

    findUserByEmail(email) {
        return User.findOne({ email }).select('+passwordHash')
    },

    findUserById(id) {
        return User.findById(id)
    },

    listUsers(query = {}) {
        return User.find(query).select('-passwordHash')
    },

    getUserById(id) {
        return User.findById(id).select('-passwordHash')
    },

    updateUser(id, data) {
        return User.findByIdAndUpdate(id, data, { new: true })
    },

    deactivateUser(id) {
        return User.findByIdAndUpdate(
            id,
            { isActive: false },
            { new: true }
        )
    },
}

