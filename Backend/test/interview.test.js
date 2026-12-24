const { test, before, after, beforeEach } = require("node:test")
const assert = require("node:assert/strict")
const http = require("node:http")
const path = require("node:path")
const request = require("supertest")
const { REPORT, startTestApp, registerAgent } = require("./helpers")
const { generatePdfFromHtml } = require("../src/services/pdf.service")
const { extractResumeText } = require("../src/services/resume.service")

let ctx
let alice
let bob

before(async () => {
    ctx = await startTestApp()
    alice = await registerAgent(ctx.app, "alice")
    bob = await registerAgent(ctx.app, "bob")
})

after(() => ctx.stop())

beforeEach(() => {
    ctx.gemini.reply = REPORT
    ctx.gemini.status = 200
    ctx.gemini.requests.length = 0
})

const generate = (agent) => agent.post("/api/interview")
    .field("jobDescription", "Backend role")
    .field("selfDescription", "Five years of Node.js")

const createReport = async (agent) => (await generate(agent).expect(201)).body.interviewReport

test("every interview route requires a session", async () => {
    const id = "507f1f77bcf86cd799439011"

    await request(ctx.app).get("/api/interview").expect(401)
    await request(ctx.app).post("/api/interview").expect(401)
    await request(ctx.app).get(`/api/interview/report/${id}`).expect(401)
    await request(ctx.app).delete(`/api/interview/report/${id}`).expect(401)
    await request(ctx.app).post(`/api/interview/resume/pdf/${id}`).expect(401)
})

test("generates a report from a PDF resume and sends its text to Gemini", async () => {
    const pdf = await generatePdfFromHtml("<h1>Jane Doe</h1><p>Kafka expert</p>")
    const res = await alice.post("/api/interview")
        .field("jobDescription", "Backend role").attach("resume", pdf, "resume.pdf").expect(201)

    assert.equal(res.body.interviewReport.title, "Backend Engineer")
    assert.equal(res.body.interviewReport.matchScore, 72)

    const [ { url, body } ] = ctx.gemini.requests
    assert.match(url, /gemini-3\.8-flash:generateContent/)
    assert.match(body.contents[ 0 ].parts[ 0 ].text, /Kafka expert/)
    assert.equal(body.generationConfig.responseJsonSchema.type, "object")
})

test("generates a report from a DOCX resume", async () => {
    await alice.post("/api/interview")
        .field("jobDescription", "Backend role")
        .attach("resume", path.join(__dirname, "fixtures/resume.docx")).expect(201)

    assert.match(ctx.gemini.requests[ 0 ].body.contents[ 0 ].parts[ 0 ].text, /Terraform specialist/)
})

test("generates a report from a self description alone", async () => {
    const report = await createReport(alice)

    assert.equal(report.selfDescription, "Five years of Node.js")
    assert.match(ctx.gemini.requests[ 0 ].body.contents[ 0 ].parts[ 0 ].text, /<resume>\nNot provided/)
})

test("rejects incomplete or invalid submissions without calling Gemini", async () => {
    const post = () => alice.post("/api/interview").field("jobDescription", "Backend role")

    await alice.post("/api/interview").field("selfDescription", "Me").expect(400)
    await post().expect(400)
    await post().attach("resume", Buffer.from("hello"), "resume.txt").expect(400)
    await post().attach("resume", Buffer.from("not a pdf"), "resume.pdf").expect(400)
    await post().attach("resume", Buffer.from("%PDF-1.4 broken"), "resume.pdf").expect(422)
    await post().attach("resume", Buffer.alloc(5 * 1024 * 1024 + 1), "resume.pdf").expect(413)

    assert.equal(ctx.gemini.requests.length, 0)
})

test("counts a line break as one character, like the browser does", async () => {
    const jobDescription = "a\r\n".repeat(2500)
    await alice.post("/api/interview")
        .field("jobDescription", jobDescription).field("selfDescription", "Me").expect(201)
})

test("reports a PDF without text as unreadable", async () => {
    const blank = await generatePdfFromHtml("<div></div>")
    await assert.rejects(extractResumeText(blank), { status: 422, message: /No text found/ })
})

test("turns AI failures into a 502 without leaking details", async () => {
    ctx.gemini.status = 400
    const failed = await generate(alice).expect(502)
    assert.doesNotMatch(failed.text, /secret/)

    ctx.gemini.status = 200
    ctx.gemini.reply = "not json"
    await generate(alice).expect(502)

    ctx.gemini.reply = { ...REPORT, matchScore: 400 }
    await generate(alice).expect(502)
})

test("users can only see, export and delete their own reports", async () => {
    const { _id } = await createReport(alice)

    await bob.get(`/api/interview/report/${_id}`).expect(404)
    await bob.post(`/api/interview/resume/pdf/${_id}`).expect(404)
    await bob.delete(`/api/interview/report/${_id}`).expect(404)
    assert.deepEqual((await bob.get("/api/interview").expect(200)).body.interviewReports, [])

    await alice.get(`/api/interview/report/${_id}`).expect(200)
    await alice.delete(`/api/interview/report/${_id}`).expect(200)
    await alice.get(`/api/interview/report/${_id}`).expect(404)
})

test("lists report summaries, newest first", async () => {
    const older = await createReport(alice)
    const newer = await createReport(alice)
    const { interviewReports } = (await alice.get("/api/interview").expect(200)).body

    assert.deepEqual(interviewReports.slice(0, 2).map((report) => report._id), [ newer._id, older._id ])
    assert.deepEqual(Object.keys(interviewReports[ 0 ]).sort(), [ "_id", "createdAt", "matchScore", "title" ])
})

test("malformed report ids are a 404", async () => {
    await alice.get("/api/interview/report/not-an-id").expect(404)
})

test("exports a tailored resume as a PDF", async () => {
    const { _id } = await createReport(alice)
    ctx.gemini.reply = { html: "<h1>Alice Tailored</h1>" }

    const res = await alice.post(`/api/interview/resume/pdf/${_id}`).expect(200).expect("Content-Type", "application/pdf")
    assert.match(await extractResumeText(res.body), /Alice Tailored/)
})

test("PDF rendering neither runs scripts nor loads resources", async (t) => {
    let hits = 0
    const server = http.createServer((req, res) => { hits++; res.end() })
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
    t.after(() => server.close())
    const url = `http://127.0.0.1:${server.address().port}`

    const pdf = await generatePdfFromHtml(`
        <p id="a">Safe</p><img src="${url}/img"><iframe src="${url}/frame"></iframe>
        <link rel="stylesheet" href="${url}/css"><meta http-equiv="refresh" content="0;url=${url}/refresh">
        <script>document.getElementById("a").textContent = "Hacked"</script>`)
    const text = await extractResumeText(pdf)

    assert.match(text, /Safe/)
    assert.doesNotMatch(text, /Hacked/)
    assert.equal(hits, 0)
})
