const { test, before, after } = require("node:test")
const assert = require("node:assert/strict")
const request = require("supertest")
const bcrypt = require("bcryptjs")
const { startTestApp, registerAgent } = require("./helpers")

let ctx

before(async () => { ctx = await startTestApp() })
after(() => ctx.stop())

const register = (body) => request(ctx.app).post("/api/auth/register").send(body)
const login = (body) => request(ctx.app).post("/api/auth/login").send(body)

test("register sets an httpOnly cookie and never returns the password", async () => {
    const res = await register({ username: "alice", email: "Alice@Example.com", password: "password123" }).expect(201)

    assert.match(res.headers[ "set-cookie" ][ 0 ], /^token=.*HttpOnly; SameSite=Lax/)
    assert.deepEqual(Object.keys(res.body.user).sort(), [ "email", "id", "username" ])
    assert.equal(res.body.user.email, "alice@example.com")
})

test("register rejects invalid input", async () => {
    const valid = { username: "valid", email: "valid@example.com", password: "password123" }

    await request(ctx.app).post("/api/auth/register").expect(400)
    await register({ ...valid, email: "nope" }).expect(400)
    await register({ ...valid, password: "short" }).expect(400)
    await register({ ...valid, username: { $ne: null } }).expect(400)
})

test("register rejects duplicates, also when requests race", async () => {
    const body = { username: "racer", email: "racer@example.com", password: "password123" }
    const results = await Promise.all([ register(body), register(body), register(body) ])

    assert.deepEqual(results.map((res) => res.status).sort(), [ 201, 409, 409 ])
    await register({ ...body, username: "other", email: "RACER@example.com" }).expect(409)
})

test("login ignores email casing and rejects bad credentials", async () => {
    await registerAgent(ctx.app, "bob")

    await login({ email: "BOB@example.com", password: "password123" }).expect(200)
    await login({ email: "bob@example.com", password: "wrong-password" }).expect(401)
    await login({ email: "nobody@example.com", password: "password123" }).expect(401)
})

test("login still works for accounts stored with a mixed-case email", async () => {
    const userModel = require("../src/models/user.model")
    await userModel.create({
        username: "legacy",
        email: "Legacy@Example.com",
        password: await bcrypt.hash("password123", 4)
    })

    await login({ email: "Legacy@Example.com", password: "password123" }).expect(200)
})

test("login rejects query operators instead of passing them to MongoDB", async () => {
    await login({ email: { $ne: null }, password: "password123" }).expect(400)
})

test("logout invalidates the token, not just the cookie", async () => {
    const agent = await registerAgent(ctx.app, "carol")
    const loginRes = await login({ email: "carol@example.com", password: "password123" })
    const cookie = loginRes.headers[ "set-cookie" ][ 0 ].split(";")[ 0 ]

    await agent.get("/api/auth/get-me").expect(200)
    await request(ctx.app).get("/api/auth/get-me").set("Cookie", cookie).expect(200)
    await request(ctx.app).post("/api/auth/logout").set("Cookie", cookie).expect(200)
    await request(ctx.app).get("/api/auth/get-me").set("Cookie", cookie).expect(401)
})

test("logout tolerates missing and invalid tokens", async () => {
    await request(ctx.app).post("/api/auth/logout").expect(200)
    await request(ctx.app).post("/api/auth/logout").set("Cookie", "token=garbage").expect(200)
})

test("get-me returns 401 without a session or once the account is gone", async () => {
    await request(ctx.app).get("/api/auth/get-me").expect(401)

    const agent = await registerAgent(ctx.app, "dave")
    await require("../src/models/user.model").deleteOne({ username: "dave" })
    await agent.get("/api/auth/get-me").expect(401)
})

test("unknown routes and malformed JSON get JSON errors", async () => {
    const missing = await request(ctx.app).get("/api/nope").expect(404)
    assert.equal(missing.body.message, "Route not found.")

    const malformed = await request(ctx.app)
        .post("/api/auth/login").set("Content-Type", "application/json").send("{oops").expect(400)
    assert.equal(malformed.body.message, "Invalid request body.")
})

// Keep last: it uses up the limit for this process.
test("repeated failed logins are rate limited", async () => {
    let res

    for (let i = 0; i < 21; i++) {
        res = await login({ email: "nobody@example.com", password: "password123" })
    }

    assert.equal(res.status, 429)
    assert.match(res.body.message, /Too many attempts/)
})
