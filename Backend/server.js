require("dotenv").config({ quiet: true })
const mongoose = require("mongoose")
const app = require("./src/app")
const connectToDB = require("./src/config/database")
const { assertRequiredEnv } = require("./src/config/env")

const PORT = process.env.PORT || 3000

async function start() {
    assertRequiredEnv()
    await connectToDB()

    const server = app.listen(PORT, (err) => {
        if (err) {
            console.error("Failed to start server:", err.message)
            process.exit(1)
        }

        console.log(`Server is running on port ${PORT}`)
    })

    const shutdown = () => {
        server.close(async () => {
            await mongoose.disconnect()
            process.exit(0)
        })
    }

    process.on("SIGINT", shutdown)
    process.on("SIGTERM", shutdown)
}

start().catch((err) => {
    console.error("Failed to start server:", err.message)
    process.exit(1)
})
