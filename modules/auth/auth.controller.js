import * as authService from './auth.service.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export async function register(req, res) {
    const result = await authService.register(req.body)
    res.status(201).json(result)
}

export async function login(req, res) {
    const result = await authService.login(req.body)
    res.json(result)
}

export const logout = asyncHandler(async (req, res) => {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(400).json({ error: 'No token provided' })
    const token = authHeader.split(' ')[1]
    const result = await authService.logout(token)
    res.json(result)
})


// export const logout = async (req, res) => {
//     const result = await authService.logout(req.token)
//     res.json(result)
// }
