import * as service from './user.service.js'

export const listUsers = async (req, res) => {
    res.json(await service.getUsers())
}

export const getUserById = async (req, res) => {
    const { id } = req.params
    if (req.user.role !== 'ADMIN' && req.user.userId !== id) {
        return res.status(403).json({ error: 'Forbidden' })
    }

    const user = await service.getUserById(id)
    res.json(user)
}

export const updateUser = async (req, res) => {
    const user = await service.updateUser(req.params.id, req.body)
    res.json(user)
}

export const deleteUser = async (req, res) => {
    const user = await service.deactivateUser(req.params.id)
    res.json(user)
}

export async function killJob(req, res) {
    try {
        const result = await service.killthejob(req.params.workerId)
        res.json({ success: true, data: result })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}