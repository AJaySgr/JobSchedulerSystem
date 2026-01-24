import mongoose from 'mongoose'
import { Permission } from './permission.model.js'
import { Role } from './role.model.js'

const PERMISSIONS = [
    // ───── JOB ─────
    { key: 'JOB:CREATE', description: 'Create jobs' },
    { key: 'JOB:READ', description: 'View jobs' },
    { key: 'JOB:UPDATE', description: 'Update jobs' },
    { key: 'JOB:DELETE', description: 'Delete jobs' },
    { key: 'JOB:EXECUTE', description: 'Execute jobs manually' },

    // ───── USER ─────
    { key: 'USER:READ', description: 'View users' },
    { key: 'USER:MANAGE', description: 'Create / update / deactivate users' },

    // ───── RBAC ─────
    { key: 'RBAC:READ', description: 'View roles and permissions' },
    { key: 'RBAC:WRITE', description: 'Manage roles and permissions' },

    // ───── SYSTEM ─────
    { key: 'SYSTEM:MONITOR', description: 'View system metrics' }
]

export async function seedRBAC() {
    const session = await mongoose.startSession()
    session.startTransaction()

    try {
        /* -----------------------------
           1️⃣ Seed Permissions
        ------------------------------ */
        for (const perm of PERMISSIONS) {
            await Permission.updateOne(
                { key: perm.key },
                { $setOnInsert: { ...perm, key: perm.key.toUpperCase() } },
                { upsert: true, session }
            )
        }

        /* -----------------------------
           2️⃣ Fetch ALL permissions
        ------------------------------ */
        const allPermissions = await Permission
            .find({}, { key: 1, _id: 0 })
            .session(session)

        const allPermissionKeys = allPermissions.map(p => p.key)

        /* -----------------------------
           3️⃣ ADMIN Role (AUTO-SYNC)
           Always receives ALL permissions
        ------------------------------ */
        await Role.updateOne(
            { name: 'ADMIN' },
            {
                $set: {
                    name: 'ADMIN',
                    permissions: allPermissionKeys,
                    isSystemRole: true
                }
            },
            { upsert: true, session }
        )

        /* -----------------------------
           4️⃣ USER Role (STABLE)
        ------------------------------ */
        await Role.updateOne(
            { name: 'USER' },
            {
                $setOnInsert: {
                    name: 'USER',
                    permissions: [
                        'JOB:CREATE',
                        'JOB:READ',
                        'JOB:UPDATE',
                        'JOB:DELETE'
                    ],
                    isSystemRole: true
                }
            },
            { upsert: true, session }
        )

        await session.commitTransaction()
        console.log(' RBAC seeded successfully')
    } catch (err) {
        await session.abortTransaction()
        console.error(' RBAC seeding failed', err)
        throw err
    } finally {
        session.endSession()
    }
}