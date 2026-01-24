import { Job } from './job.model.js'

export function createJob(data) {
    return Job.create(data)
}

export function findJobById(id) {
    return Job.findById(id)
}

export function findJobs(filter) {
    return Job.find(filter).sort({ createdAt: -1 })
}

export function updateJob(id, data) {
    return Job.findByIdAndUpdate(id, data, { new: true })
}

export function deleteJob(id) {
    return Job.findByIdAndDelete(id)
}
