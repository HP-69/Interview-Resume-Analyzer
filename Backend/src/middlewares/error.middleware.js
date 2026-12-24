const multer = require("multer")
const AppError = require("../utils/AppError")

function notFoundHandler(req, res) {
    res.status(404).json({ message: "Route not found." })
}

/**
 * @description Turn every error into a JSON response without leaking internals.
 */
// Express recognises error handlers by their four arguments, so `next` has to stay.
function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err)
    }

    if (err instanceof AppError) {
        if (err.cause) {
            console.error(err.message, err.cause)
        }

        return res.status(err.status).json({ message: err.message })
    }

    if (err instanceof multer.MulterError) {
        const isTooLarge = err.code === "LIMIT_FILE_SIZE"

        return res.status(isTooLarge ? 413 : 400).json({
            message: isTooLarge ? "Resume must be 5MB or smaller." : "Invalid file upload."
        })
    }

    // Client errors raised by body parsers, e.g. malformed JSON.
    if (err.expose && err.status >= 400 && err.status < 500) {
        return res.status(err.status).json({ message: "Invalid request body." })
    }

    console.error(err)
    res.status(500).json({ message: "Something went wrong. Please try again." })
}

module.exports = { notFoundHandler, errorHandler }
