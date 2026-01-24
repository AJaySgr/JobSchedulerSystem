import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import cors from 'cors'

import routes from './routes/index.js'
import errorMiddleware from './middlewares/error.middleware.js'
import bodyParser from 'body-parser'
import { startScheduler } from './modules/scheduler/scheduler.service.js'
import { seedRBAC } from './modules/rbac/rbac.seed.js'

const app = express()
app.use(cors())
app.use(helmet())
app.use(express.json())
app.use(bodyParser.json())
app.use(morgan('dev'))
app.use(errorMiddleware)

startScheduler() //the cron job starter
//seedRBAC()    Initial required for the permission and role 

app.use('/api/v1', routes)
app.get('/health', async (req, res) => {
    res.status(200).send('Api health is Fine  :>()')
})


export default app
