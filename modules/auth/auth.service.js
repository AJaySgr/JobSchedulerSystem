import * as userRepo from '../user/user.service.js'
import { hashPassword, comparePassword } from '../../utils/password.js'
import { signToken } from '../../utils/jwt.js'
import { User } from '../user/user.model.js'
import { tokenCache } from '../../config/cache.js'
import jwt from 'jsonwebtoken'



const ADMIN_EMAILS = ['admin@company.com']

export async function register({ name, email, password }) {
    const existing = await userRepo.findUserByEmail(email)
    const isFirstUser = (await User.countDocuments()) === 0
    const role = isFirstUser || ADMIN_EMAILS.includes(email)
        ? 'ADMIN'
        : 'USER'
    if (existing) throw new Error('User already exists')

    const passwordHash = await hashPassword(password)

    const user = await userRepo.createUser({
        name,
        email,
        passwordHash,
        role
    })

    const token = signToken({ userId: user._id, role: user.role })

    return { user, token }
}

export async function login({ email, password }) {
    const user = await userRepo.findUserByEmail(email)
    if (!user) throw new Error('Invalid credentials')

    const isValid = await comparePassword(password, user.passwordHash)
    if (!isValid) throw new Error('Invalid credentials')

    user.lastLoginAt = new Date()
    await user.save()

    const token = signToken({ userId: user._id, role: user.role })

    return { user, token }
}

export async function logout(token) {
    if (!token) {
        throw new Error('No token provided')
    }

    const decoded = jwt.decode(token)
    if (!decoded || !decoded.exp) {
        throw new Error('Invalid token')
    }

    const ttl = decoded.exp - Math.floor(Date.now() / 1000)
    if (ttl <= 0) {
        throw new Error('Token already expired')
    }

    // Blacklist token until it naturally expires
    tokenCache.set(token, true, ttl)

    return { message: 'Logged out successfully' }
}



