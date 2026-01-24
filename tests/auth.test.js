import request from 'supertest'
import app from '../src/app.js'

it('login api works', async () => {
    const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'test@test.com' })

    expect(res.statusCode).toBe(200)
})
