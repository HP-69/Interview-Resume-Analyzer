const http = require("http")
const mongoose = require("mongoose")
const request = require("supertest")
const { MongoMemoryServer } = require("mongodb-memory-server-core")

const REPORT = {
    title: "Backend Engineer",
    matchScore: 72.4,
    technicalQuestions: [ { question: "What is an index?", intention: "Database basics", answer: "Explain B-trees" } ],
    behavioralQuestions: [ { question: "Tell me about a conflict", intention: "Teamwork", answer: "Use STAR" } ],
    skillGaps: [ { skill: "Kubernetes", severity: "high" } ],
    preparationPlan: [ { day: 1, focus: "Databases", tasks: [ "Read about indexes" ] } ]
}

/**
 * Stand-in for the Gemini HTTP API, so the real SDK and our parsing code are exercised.
 * Set `gemini.reply` to choose the model's output, or `gemini.status` to make it fail.
 */
async function startFakeGemini() {
    const gemini = { requests: [], reply: REPORT, status: 200 }

    const server = http.createServer((req, res) => {
        let body = ""
        req.on("data", (chunk) => { body += chunk })
        req.on("end", () => {
            gemini.requests.push({ url: req.url, body: JSON.parse(body) })
            res.writeHead(gemini.status, { "Content-Type": "application/json" })

            if (gemini.status !== 200) {
                return res.end(JSON.stringify({ error: { code: gemini.status, message: "secret upstream detail" } }))
            }

            const text = typeof gemini.reply === "string" ? gemini.reply : JSON.stringify(gemini.reply)
            res.end(JSON.stringify({ candidates: [ { content: { role: "model", parts: [ { text } ] } } ] }))
        })
    })

    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
    gemini.url = `http://127.0.0.1:${server.address().port}`
    gemini.close = () => new Promise((resolve) => {
        server.closeAllConnections()
        server.close(resolve)
    })

    return gemini
}

async function startTestApp() {
    const [ mongo, gemini ] = await Promise.all([ MongoMemoryServer.create(), startFakeGemini() ])

    process.env.JWT_SECRET = "test-secret"
    process.env.GOOGLE_GENAI_API_KEY = "test-key"
    process.env.GOOGLE_GEMINI_BASE_URL = gemini.url

    await mongoose.connect(mongo.getUri())
    const app = require("../src/app")
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()))

    return {
        app,
        gemini,
        async stop() {
            await mongoose.disconnect()
            await Promise.all([ mongo.stop(), gemini.close() ])
        }
    }
}

/** Register a user and return an agent that keeps their session cookie. */
async function registerAgent(app, username) {
    const agent = request.agent(app)
    await agent
        .post("/api/auth/register")
        .send({ username, email: `${username}@example.com`, password: "password123" })
        .expect(201)

    return agent
}

module.exports = { REPORT, startTestApp, registerAgent }
