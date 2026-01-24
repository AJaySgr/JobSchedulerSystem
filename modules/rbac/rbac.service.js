import { Role } from './role.model.js'
import { Permission } from './permission.model.js'

export const createRole = (data) => Role.create(data)
export const listRoles = () => Role.find()
export const updateRole = (id, data) =>
    Role.findByIdAndUpdate(id, data, { new: true })

export const listPermissions = () => Permission.find()
