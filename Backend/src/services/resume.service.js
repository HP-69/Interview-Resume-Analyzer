const mammoth = require("mammoth")
const { PDFParse } = require("pdf-parse")
const AppError = require("../utils/AppError")

const MAX_RESUME_CHARACTERS = 50_000

const startsWith = (buffer, signature) => buffer.subarray(0, signature.length).equals(Buffer.from(signature))

async function extractPdfText(buffer) {
    const parser = new PDFParse({ data: Uint8Array.from(buffer) })

    try {
        // Without this, "-- 1 of 2 --" page markers end up in the resume text.
        const { text } = await parser.getText({ pageJoiner: "" })
        return text
    } finally {
        await parser.destroy()
    }
}

async function extractDocxText(buffer) {
    const { value } = await mammoth.extractRawText({ buffer })
    return value
}

/**
 * @description Extract plain text from an uploaded resume. The type is detected from the
 * file's content, because the name and mime type are chosen by the client.
 */
async function extractResumeText(buffer) {
    let extract

    if (startsWith(buffer, "%PDF-")) {
        extract = extractPdfText
    } else if (startsWith(buffer, "PK")) {
        extract = extractDocxText
    } else {
        throw new AppError(400, "Resume must be a valid PDF or DOCX file.")
    }

    let text

    try {
        text = (await extract(buffer)).trim()
    } catch (err) {
        throw new AppError(422, "We couldn't read that resume. Please try another file.", { cause: err })
    }

    if (!text) {
        throw new AppError(422, "No text found in that resume. Scanned documents are not supported.")
    }

    if (text.length > MAX_RESUME_CHARACTERS) {
        throw new AppError(422, "That resume is too long. Please upload a shorter one.")
    }

    return text
}

module.exports = { extractResumeText }
