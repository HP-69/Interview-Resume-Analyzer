const { z } = require("zod")

// Browsers send line breaks in multipart fields as \r\n, which would make the
// server count more characters than the textarea did.
const multilineText = (error) => z.string(error).transform((value) => value.replace(/\r\n/g, "\n").trim())

const generateReportSchema = z.object({
    jobDescription: multilineText("Please provide a job description").pipe(
        z.string()
            .min(1, "Please provide a job description")
            .max(5000, "Job description must be at most 5000 characters")
    ),
    selfDescription: multilineText("Self description must be text").pipe(
        z.string().max(5000, "Self description must be at most 5000 characters")
    ).default("")
})

module.exports = { generateReportSchema }
