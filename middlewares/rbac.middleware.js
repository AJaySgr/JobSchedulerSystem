import { Role } from '../modules/rbac/role.model.js'

export const authorize = (permission) => (req, res, next) => {
    if (!req.user?.permissions?.includes(permission)) {
        return res.sendStatus(403)
    }
    next()
}


export function requirePermission(permission) {
    return async (req, res, next) => {
        const roleName = req.user.role

        const role = await Role.findOne({ name: roleName })
        if (!role) {
            return res.status(403).json({ message: 'Role not found' })
        }
        if (!role.permissions.includes(permission)) {
            return res.status(403).json({ message: 'Forbidden' })
        }

        next()
    }
}
