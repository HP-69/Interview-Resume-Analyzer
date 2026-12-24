const puppeteer = require("puppeteer")

/**
 * @description Render HTML to an A4 PDF. The HTML is written by the AI from user supplied
 * text, so it is treated as untrusted: scripts are disabled and nothing may be loaded.
 */
async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch()

    try {
        const page = await browser.newPage()
        await page.setJavaScriptEnabled(false)
        await page.setRequestInterception(true)
        page.on("request", (request) => {
            const isInline = request.url().startsWith("data:") || request.url() === "about:blank"
            // 204 rather than abort(): aborting a <meta> refresh replaces the page with an error page.
            const action = isInline ? request.continue() : request.respond({ status: 204 })
            action.catch(() => { })
        })

        await page.setContent(htmlContent, { waitUntil: "load", timeout: 15_000 })

        const pdf = await page.pdf({
            format: "A4",
            printBackground: true,
            margin: {
                top: "20mm",
                bottom: "20mm",
                left: "15mm",
                right: "15mm"
            }
        })

        return Buffer.from(pdf)
    } finally {
        await browser.close()
    }
}

module.exports = { generatePdfFromHtml }
