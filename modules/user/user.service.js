import { userRepository } from './user.repository.js'
import { JobExecution } from '../jobexecution/jobexecution.model.js'
import * as repo from '../jobexecution/jobexecution.repository.js'

export const getUsers = (query) =>
    userRepository.listUsers(query)

export const createUser = (data) =>
    userRepository.createUser(data)

export const findUserByEmail = (email) =>
    userRepository.findUserByEmail(email)

export const getUserById = (id) =>
    userRepository.getUserById(id)

export const updateUser = (id, data) =>
    userRepository.updateUser(id, data)

export const deactivateUser = (id) =>
    userRepository.deactivateUser(id)


export async function killthejob(jobId) {
    const worker = await repo.findjob(jobId)
    if (!worker) throw new Error('Job not found')
    await repo.releaseJobLocks(jobId)
    await repo.markJobDead(jobId)
    return { message: 'Job terminated and locks released' }

}
