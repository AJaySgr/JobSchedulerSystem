import * as rbacService from './rbac.service.js'

export const createRole = async (req, res) => {
    const role = await rbacService.createRole(req.body)
    res.json(role)
}

export const listRoles = async (req, res) => {
    res.json(await rbacService.listRoles())
}

export const updateRole = async (req, res) => {
    res.json(await rbacService.updateRole(req.params.id, req.body))
}

export const listPermissions = async (req, res) => {
    res.json(await rbacService.listPermissions())
}
