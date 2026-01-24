import * as service from './job.service.js'

export async function create(req, res) {
    const job = await service.createJob(req.user, req.body)
    res.status(201).json(job)
}

export async function list(req, res) {
    const jobs = await service.listJobs(req.user)
    res.json(jobs)
}

export async function getJob(req, res) {
    const jobs = await service.getJobById(req.user, req.params.id)
    res.json(jobs)
}

export async function update(req, res) {
    const job = await service.updateJob(
        req.user,
        req.params.id,
        req.body
    )
    res.json(job)
}

export async function cancel(req, res) {
    const job = await service.cancelJob(req.user, req.params.id)
    res.json(job)
}
