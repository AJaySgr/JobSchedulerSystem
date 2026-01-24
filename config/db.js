import mongoose from 'mongoose'
import { env } from './env.js'

let isConnected = false
export async function connectDB() {
    if (isConnected) return

    try {
        mongoose.set('strictQuery', true)

        await mongoose.connect(env.MONGO_URL)

        isConnected = true
        console.log('DataBase connected')
    } catch (error) {
        console.error('DataBase connection failed:', error)
        process.exit(1) // fail fast
    }
}
