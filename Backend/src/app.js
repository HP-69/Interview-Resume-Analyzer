const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const helmet = require("helmet")
const { notFoundHandler, errorHandler } = require("./middlewares/error.middleware")

const app = express()

// Number of reverse proxies in front of the app, so rate limiting sees the real client IP.
if (process.env.TRUST_PROXY_HOPS) {
    app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS))
}

app.use(helmet())
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}))
app.use(express.json())
app.use(cookieParser())

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")


/* using all the routes here */
app.get("/api/health", (req, res) => res.status(200).json({ status: "ok" }))
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

/* must stay last */
app.use(notFoundHandler)
app.use(errorHandler)

module.exports = app
